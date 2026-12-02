# Flexible phase scheduling — schedule what you know, move anywhere

Decided 2026-12-02 (Austin's request, confirmed by Chris). Until now a project could not leave
Active until all five delegated phases had a person and dates, so the team scheduled whole
projects with guessed dates — including phases some clients never pay for (a floor-plan job
that stops at DD). Now only the phase a project is moving **into** has to be scheduled.

## What changed

| Area | Before | Now |
| --- | --- | --- |
| Leaving Active | All five phases need a person + dates | Only the phase being entered |
| Any other move into a phase | No check | That phase needs a person + dates |
| Unscheduled target on the board | Server error | *Schedule and move* dialog asks, then moves |
| Plan schedule dialog | Every row required | Every row optional; half-typed dates still refused |
| Where moves happen | Drag, ⌘K | Drag, ⌘K, and **Move to** on the project sheet |
| Mark complete | Permitting only | Any phase; unreached phases recorded as skipped |
| Gates | — | Unchanged: contract for Pending → Active; three sign-offs to pass Review / Final review |

Emails: the dialog saves the person **before** the move, so the normal phase-entry mail goes to
whoever was just put on the phase. Who can move: any staff member, as before.

## SQL — run before deploying the app

`supabase/migrations/20261202100000_flexible_phase_scheduling.sql`. Rebuilds `move_project`
in full (house pattern). Differences from `20260821120100_gate_parties.sql`:

1. The Active → work check ("every phase needs a person and a duration") is replaced by a
   check on the target phase only: `assignee_id`, `planned_start`, `planned_end` all set.
   It runs after the gate checks, so a move that skips a sign-off reports the sign-off.
   Error text: `Schedule <Phase> first — it needs a person and dates`.
2. The `completed` branch marks `not_started` phases `skipped` before closing the rest.

No data change. Idempotent (`create or replace`).

**Deploy order:** SQL first. Old app + new SQL is fine (the old Plan schedule dialog still
fills all five). New app + old SQL refuses to leave Active until all five are planned.

## Verify

Offline: `npm run check` (includes the new `check:flexible`, which mirrors the database rules).
Live: `npm run check:gates` — its scheduling block now plans one phase at a time.

By hand:

1. New project, upload a contract → Active. Plan schedule: fill **only** Schematic design. Save.
2. Drag to Schematic design. It moves.
3. Drag to Design development. The *Schedule Design development* dialog opens; pick a person
   and dates, **Schedule and move**. It lands in DD and that person gets the DD email.
4. Drag DD → Construction documents. Refused: Review needs all three sign-offs.
5. Sheet → **Move to → Schematic design** (backward). It moves.
6. Sheet → **Mark Complete** from DD. Archived; CD, Final review and Permitting show skipped.
