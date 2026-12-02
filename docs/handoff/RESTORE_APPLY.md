# Restore a completed project

Decided 2026-12-01 (Austin, via Chris). A client pays for a floor plan only; the job is
finished and archived. Months later the city asks for structural drawings and the client
comes back. The firm wants the **original** project back on the board, in the phase the new
work belongs to. Not a new project, and not a pile of dormant projects parked on hold in DD.

## What it does

An admin opens **Completed projects**, presses **Restore** on a row, picks the phase to put
it back in (or Active, to plan it later), and for a phase with a delegate, confirms or changes
the person and dates. Those fields come prefilled from the project's existing schedule.

- **Admins only** (`isAdmin`: admin or developer). The server action uses `requireAdmin`, and
  `restore_project` checks the role again because it is granted to every authenticated user.
- **Nothing is cleared.** Phases, dates, assignees, sign-offs, activity and the contract all
  stay ("keep it until Austin says so"). The one exception is phase *status*: completing a
  project closes off the phases it never reached (as `completed` today, as `skipped` once
  `20261202100000_flexible_phase_scheduling.sql` is in). Those ahead of the phase it re-enters,
  with no `entered_at`, were never worked, so restore puts them back to `not_started`.
- **Same rules as an ordinary move.** With the flexible-scheduling migration in, that includes
  its check that the target phase has a person and dates; the dialog collects both. `restore_project` un-archives into Active and then calls
  `move_project` in the same transaction. Restoring into CD needs the Review sign-offs, exactly
  as moving into CD does, and a refusal rolls the whole restore back. Any later change to
  `move_project` applies to restores without touching this function.
- **History.** One `project.restored` activity entry ("restored this from Completed"), then
  the usual `phase.changed` entry from the move. `phase_transitions` gets completed → active
  (backward), then active → the phase.
- **Email.** Internal only, to the person on the phase it re-entered. Review and Active have no
  delegate, so the admins get it instead. No client mail and no copy list.

## SQL

`supabase/migrations/20261202110000_restore_project.sql`. Adds one function,
`restore_project(p_project_id, p_to_column, p_actor_id)`. No table changes and no change to
`move_project`, so it can be applied before or after any other migration.

**Deploy order:** SQL first. Without it the Restore button reports "Could not find the
function public.restore_project".

### Verify

1. As a staff (non-admin) user, Completed projects shows no Restore button.
2. As an admin, restore a project that never passed Review into Construction documents. It
   refuses with "Review needs all three sign-offs…" and the project stays in Completed.
3. Restore it into Review instead. It appears on the board in Review, with its old phase dates
   and people intact, and the activity feed shows "restored this from Completed" then "moved
   this from Active to Review".
4. Restore another into Schematic design and change the dates in the dialog. The phase row
   shows the new dates and the delegate gets one email.

## Where it lives

| Concern | File |
|---|---|
| SQL | `supabase/migrations/20261202110000_restore_project.sql` |
| Repo | `restoreProject` in `lib/db/repo.ts` |
| Action | `restoreProjectAction` in `app/actions/projects.ts` |
| Dialog | `components/projects/restore-project-dialog.tsx` |
| Button | `components/projects/completed-projects-client.tsx` |
| Email routing | `planProjectRestored` in `lib/email/plan.ts`, `notifyProjectRestored` in `lib/notifications.ts` |
| Activity text | `project.restored` in `lib/activity.ts` |
