-- Flexible phase scheduling (2026-12-02, Austin via Chris).
--
-- Until now a project could not leave Active until every one of the five
-- delegated phases had a person and dates, so the team scheduled whole
-- projects with guessed dates for phases they did not know about yet — or
-- would never do (a client who pays through DD and stops).
--
-- Now:
--   * Only the phase being ENTERED must be scheduled (person + dates). The
--     Active → work check no longer looks at the other phases; later phases
--     are optional. The app asks for the person and dates at the moment of
--     the move when the target phase has none.
--   * The check applies to every move into a worked phase, from any column,
--     forward or backward — it replaces the old Active-only check.
--   * Completing a project from an earlier phase (the app now allows Mark
--     complete from any phase) marks the phases it never reached as
--     skipped rather than completed.
--   * Unchanged: Pending → Active still needs the LOI/contract; moving past
--     Review or Final review still needs all three sign-offs; any staff
--     member can move; the phase-entry email goes to whoever is on the phase
--     the project lands in.
--
-- `move_project` is rebuilt in full, matching the house pattern. Only the
-- scheduling block and the first statement of the 'completed' branch
-- differ from 20260821120100_gate_parties.sql.

create or replace function public.move_project(
  p_project_id uuid,
  p_to_column text,
  p_actor_id uuid
)
returns public.projects
language plpgsql
security invoker
as $$
declare
  proj public.projects%rowtype;
  from_column text;
  from_status project_status;
  from_phase design_phase;
  to_phase design_phase;
  is_phase boolean;
  phase_order text[] := array[
    'schematic_design',
    'design_development',
    'review',
    'construction_documents',
    'final_review',
    'permitting'
  ];
  from_order int;
  to_order int;
  ph record;
  direction transition_direction := 'forward';
begin
  select * into proj from public.projects where id = p_project_id for update;
  if not found then
    raise exception 'Project not found';
  end if;

  if proj.archived_at is not null then
    raise exception 'Cannot move an archived project';
  end if;

  from_status := proj.status;
  from_phase := proj.current_phase;
  if from_status = 'active' and from_phase is null then
    from_column := 'active';
  elsif from_status = 'active' and from_phase is not null then
    from_column := from_phase::text;
  else
    from_column := from_status::text;
  end if;

  -- Pending / backlog: only Active is allowed, and only with a contract.
  if from_column in ('pending', 'backlog') and p_to_column is distinct from from_column then
    if p_to_column <> 'active' then
      raise exception 'Upload an LOI or contract to leave Pending';
    end if;
    if proj.contract_path is null then
      raise exception 'Upload an LOI or contract to leave Pending';
    end if;
  end if;

  is_phase := p_to_column = any (phase_order);

  if p_to_column = 'active' then
    for ph in
      select * from public.project_phases where project_id = p_project_id
    loop
      if ph.status = 'in_progress' then
        update public.project_phases
        set status = 'not_started',
            entered_at = null,
            completed_at = null
        where id = ph.id;
      end if;
    end loop;

    update public.projects
    set status = 'active',
        current_phase = null,
        updated_at = now()
    where id = p_project_id
    returning * into proj;

  elsif is_phase then
    to_phase := p_to_column::design_phase;
    to_order := array_position(phase_order, p_to_column);
    from_order := case
      when from_phase is null then -1
      else array_position(phase_order, from_phase::text)
    end;

    if from_order >= 0 and to_order < from_order then
      direction := 'backward';
    end if;

    -- Approval gates: a forward move that crosses a gate needs its sign-offs.
    -- Both gates now take the same three: Austin, Ryan, and whoever they chose
    -- (party 'chosen'). Identical rules, so the two blocks differ only in the
    -- phase and the position.
    -- Positions are 1-based (array_position), so Review is 3 and Final review
    -- is 5. `greatest(from_order, 0)` folds the Active holding state (-1) in,
    -- so Active -> CD is caught the same way DD -> CD is.
    if to_order > from_order then
      if greatest(from_order, 0) <= 3 and 3 < to_order then
        if exists (
          select 1
          from unnest(array['austin', 'ryan', 'chosen']) as req(party)
          where not exists (
            select 1 from public.project_approvals a
            where a.project_id = p_project_id
              and a.phase = 'review'
              and a.party = req.party::public.approval_party
              and a.status = 'approved'
          )
        ) then
          raise exception 'Review needs all three sign-offs before this project can advance';
        end if;
      end if;

      if greatest(from_order, 0) <= 5 and 5 < to_order then
        if exists (
          select 1
          from unnest(array['austin', 'ryan', 'chosen']) as req(party)
          where not exists (
            select 1 from public.project_approvals a
            where a.project_id = p_project_id
              and a.phase = 'final_review'
              and a.party = req.party::public.approval_party
              and a.status = 'approved'
          )
        ) then
          raise exception 'Final review needs all three sign-offs before this project can advance';
        end if;
      end if;
    end if;

    -- Entering a worked phase needs THAT phase scheduled: a person and dates.
    -- Only the phase being entered (2026-12-02) — later phases are optional
    -- and get planned when the project reaches them, or never, if the client
    -- stops at DD. Review is a gate with no delegate and no dates, so it is
    -- never checked. Backward moves are checked too: a phase skipped on the
    -- way past has nobody on it yet. Runs after the gate checks, so a move
    -- that skips a sign-off says so rather than asking for dates first.
    if p_to_column <> 'review'
       and p_to_column is distinct from from_column
       and not exists (
         select 1
         from public.project_phases pp
         where pp.project_id = p_project_id
           and pp.phase = p_to_column::design_phase
           and pp.assignee_id is not null
           and pp.planned_start is not null
           and pp.planned_end is not null
       )
    then
      raise exception 'Schedule % first — it needs a person and dates',
        case p_to_column
          when 'schematic_design' then 'Schematic design'
          when 'design_development' then 'Design development'
          when 'construction_documents' then 'Construction documents'
          when 'final_review' then 'Final review'
          when 'permitting' then 'Permitting'
          else p_to_column
        end;
    end if;

    -- Release the outgoing phase BEFORE claiming the new one. This used to be
    -- a single unordered `for ph in select * from project_phases` loop, which
    -- meant that whenever the seq scan happened to hand back the target row
    -- first, two rows were 'in_progress' at once and the partial unique index
    -- one_active_phase_per_project raised. Physical row order shifts as tuples
    -- are rewritten by updates, so it surfaced only partway through a
    -- project's life. Set-based and explicitly ordered, it cannot recur.
    -- (reject_gate below has always done it in this order.)
    update public.project_phases
    set status = 'completed',
        completed_at = now()
    where project_id = p_project_id
      and status = 'in_progress'
      and phase <> to_phase;

    -- A forward move marks everything jumped over as skipped.
    if direction = 'forward' and from_order >= 0 then
      update public.project_phases
      set status = 'skipped'
      where project_id = p_project_id
        and status = 'not_started'
        and array_position(phase_order, phase::text) > from_order
        and array_position(phase_order, phase::text) < to_order;
    end if;

    update public.project_phases
    set status = 'in_progress',
        entered_at = now(),
        completed_at = null
    where project_id = p_project_id
      and phase = to_phase;

    update public.projects
    set status = 'active',
        current_phase = to_phase,
        updated_at = now()
    where id = p_project_id
    returning * into proj;

  elsif p_to_column in ('pending', 'backlog') then
    for ph in
      select * from public.project_phases where project_id = p_project_id
    loop
      if ph.status = 'in_progress' then
        update public.project_phases
        set status = 'not_started',
            entered_at = null,
            completed_at = null
        where id = ph.id;
      end if;
    end loop;

    update public.projects
    set status = 'pending',
        current_phase = null,
        updated_at = now()
    where id = p_project_id
    returning * into proj;

  elsif p_to_column = 'completed' then
    -- A project can be finished before Permitting now (a job paid through
    -- DD ends at DD). Phases it never reached were not done — mark them
    -- skipped, not completed, so history and billing do not claim them.
    update public.project_phases
    set status = 'skipped'
    where project_id = p_project_id
      and status = 'not_started';

    for ph in
      select * from public.project_phases where project_id = p_project_id
    loop
      if ph.status <> 'skipped' then
        update public.project_phases
        set status = 'completed',
            completed_at = coalesce(ph.completed_at, now())
        where id = ph.id;
      end if;
    end loop;

    update public.projects
    set status = 'completed',
        current_phase = null,
        archived_at = coalesce(proj.archived_at, now()),
        updated_at = now()
    where id = p_project_id
    returning * into proj;

  else
    raise exception 'Invalid column: %', p_to_column;
  end if;

  insert into public.activity_log (project_id, actor_id, event_type, payload)
  values (
    p_project_id,
    p_actor_id,
    'phase.changed',
    jsonb_build_object(
      'from', from_column,
      'to', p_to_column,
      'from_status', from_status::text,
      'to_status', proj.status::text
    )
  );

  insert into public.phase_transitions (
    project_id, from_column, to_column, direction, actor_id
  ) values (
    p_project_id, from_column, p_to_column, direction, p_actor_id
  );

  return proj;
end;
$$;

revoke all on function public.move_project(uuid, text, uuid) from public;
grant execute on function public.move_project(uuid, text, uuid) to authenticated;
