-- Restore a completed project from the archive.
--
-- Decided 2026-12-01 (Austin, via Chris). A client pays for a floor plan only,
-- the work is finished and archived, and months later the city asks for
-- structural documents. The firm wants the ORIGINAL project back on the board,
-- in whichever phase the new work belongs to — not a new project, and not a
-- dozen dormant projects parked "on hold" in DD just in case.
--
-- Decisions this encodes:
--
--   * Admins only (`isAdmin`: role admin or developer). Checked here as well as
--     in the server action, because the function is granted to every
--     authenticated user.
--   * The project keeps everything: phases, dates, assignees, sign-offs,
--     activity, contract. Nothing is cleared — "keep it until Austin says so".
--   * The restore is recorded: one `project.restored` activity entry and one
--     `phase_transitions` row (completed -> active, backward), so the history
--     reads "completed, then brought back".
--   * It can go back into any phase under the SAME rules as an ordinary move.
--     That is why this function does not re-implement any gate: it un-archives
--     the project into the Active holding column and then calls
--     `move_project` for the rest, in the same transaction. Whatever
--     `move_project` refuses (a review gate without its sign-offs, a phase with
--     no person or dates) rolls the whole restore back, and any later change
--     to `move_project`'s rules applies to restores automatically.
--
-- This file does not touch `move_project` or any table. It only adds a
-- function, so it can be applied before or after other move_project changes
-- (notably 20261202100000_flexible_phase_scheduling.sql, which restores pick
-- up automatically: its target-phase scheduling check applies to a restore
-- exactly as it does to a move).

create or replace function public.restore_project(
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
  phase_order text[] := array[
    'schematic_design',
    'design_development',
    'review',
    'construction_documents',
    'final_review',
    'permitting'
  ];
  was_archived_at timestamptz;
begin
  if not exists (
    select 1
    from public.users u
    where u.id = coalesce(auth.uid(), p_actor_id)
      and u.role::text in ('admin', 'developer')
      and u.is_active
  ) then
    raise exception 'Only an admin can restore a completed project';
  end if;

  if p_to_column is null
     or not (p_to_column = 'active' or p_to_column = any (phase_order)) then
    raise exception 'Restore into Active or one of the six phases, not %',
      coalesce(p_to_column, 'nothing');
  end if;

  select * into proj from public.projects where id = p_project_id for update;
  if not found then
    raise exception 'Project not found';
  end if;

  if proj.archived_at is null and proj.status <> 'completed' then
    raise exception 'Only a completed project can be restored';
  end if;

  was_archived_at := proj.archived_at;

  -- Phases the project never reached were closed off by completion: swept to
  -- 'completed' by the original move_project, or to 'skipped' once the
  -- flexible-scheduling change (20261202100000) is in. Either way they were
  -- never worked, and the ones AHEAD of where the project resumes are now
  -- upcoming work, so they go back to 'not_started'. Otherwise the phase rule,
  -- the workload and the forward-skip logic treat them as done. A phase that
  -- was actually entered has `entered_at` set and keeps its status; phases
  -- before the restore point keep theirs too. Dates and assignees are not
  -- touched on any row.
  update public.project_phases
  set status = 'not_started',
      completed_at = null
  where project_id = p_project_id
    and status in ('completed', 'skipped')
    and entered_at is null
    and (
      p_to_column = 'active'
      or array_position(phase_order, phase::text)
         > array_position(phase_order, p_to_column)
    );

  -- Back into the Active holding column; move_project claims the target phase
  -- below.
  update public.projects
  set status = 'active',
      current_phase = null,
      archived_at = null,
      updated_at = now()
  where id = p_project_id
  returning * into proj;

  -- Every row this transaction writes gets the same now(), and the feed sorts
  -- by created_at. Stamping the restore a millisecond earlier keeps it ahead
  -- of the move_project entries that follow, so the history reads
  -- "restored, then moved into CD" rather than in arbitrary order.
  insert into public.activity_log (
    project_id, actor_id, event_type, payload, created_at
  )
  values (
    p_project_id,
    p_actor_id,
    'project.restored',
    jsonb_build_object(
      'to', p_to_column,
      'archived_at', was_archived_at
    ),
    now() - interval '1 millisecond'
  );

  insert into public.phase_transitions (
    project_id, from_column, to_column, direction, actor_id, created_at
  ) values (
    p_project_id, 'completed', 'active', 'backward', p_actor_id,
    now() - interval '1 millisecond'
  );

  if p_to_column <> 'active' then
    proj := public.move_project(p_project_id, p_to_column, p_actor_id);
  end if;

  return proj;
end;
$$;

revoke all on function public.restore_project(uuid, text, uuid) from public;
grant execute on function public.restore_project(uuid, text, uuid) to authenticated;
