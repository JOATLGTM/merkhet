/**
 * Flexible phase scheduling (2026-12-02) — the client-side mirror of
 * `move_project`. The board, ⌘K and the sheet use these to decide whether a
 * move asks for the target phase's person and dates first, so they have to
 * agree with the database: only the phase being entered must be scheduled,
 * Review never is, and a missing sign-off wins over missing dates.
 *
 * Offline: builds projects in memory, touches no database.
 */
import {
  DESIGN_PHASES,
  blockingGate,
  hasAnySchedule,
  isPhaseScheduled,
  phaseNeedingSchedule,
  type DesignPhase,
  type ProjectApproval,
  type ProjectPhase,
  type ProjectWithRelations,
} from "../lib/types";

let failures = 0;
const check = (label: string, got: unknown, want: unknown) => {
  const g = JSON.stringify(got);
  const w = JSON.stringify(want);
  if (g !== w) {
    failures += 1;
    console.log(`FAIL ${label}\n  got  ${g}\n  want ${w}`);
  } else {
    console.log(`ok   ${label}`);
  }
};

function phaseRow(phase: DesignPhase, scheduled: boolean): ProjectPhase {
  return {
    id: `ph-${phase}`,
    project_id: "p1",
    phase,
    assignee_id: scheduled ? "u1" : null,
    status: "not_started",
    planned_start: scheduled ? "2026-12-07" : null,
    planned_end: scheduled ? "2026-12-18" : null,
    duration_days: scheduled ? 10 : null,
    planned_hours: null,
    entered_at: null,
    completed_at: null,
    sort_order: DESIGN_PHASES.indexOf(phase),
    notify_ids: [],
  };
}

function project(
  current: DesignPhase | null,
  scheduled: DesignPhase[],
  signedGates: ("review" | "final_review")[] = [],
): ProjectWithRelations {
  const approvals: ProjectApproval[] = signedGates.flatMap((gate) =>
    (["austin", "ryan", "chosen"] as const).map((party) => ({
      id: `${gate}-${party}`,
      project_id: "p1",
      phase: gate,
      party,
      approver_user_id: null,
      status: "approved" as const,
      approved_at: "2026-12-01",
      recorded_by: "u1",
      created_at: "2026-12-01",
    })),
  );
  return {
    status: "active",
    current_phase: current,
    archived_at: null,
    phases: DESIGN_PHASES.map((ph) => phaseRow(ph, scheduled.includes(ph))),
    approvals,
  } as unknown as ProjectWithRelations;
}

// --- what counts as scheduled ---------------------------------------------
const bare = project(null, []);
check("nothing planned: no schedule", hasAnySchedule(bare.phases), false);
check("Review always counts as scheduled", isPhaseScheduled(bare.phases, "review"), true);
const sdOnly = project(null, ["schematic_design"]);
check("SD planned: has a schedule", hasAnySchedule(sdOnly.phases), true);
check("SD planned: DD is not", isPhaseScheduled(sdOnly.phases, "design_development"), false);
const personOnly = project(null, []);
personOnly.phases[0].assignee_id = "u1";
check("a person without dates is not scheduled", isPhaseScheduled(personOnly.phases, "schematic_design"), false);

// --- only the phase being entered -----------------------------------------
check("Active → SD, nothing planned: asks for SD", phaseNeedingSchedule(bare, "schematic_design"), "schematic_design");
check("Active → SD, only SD planned: moves", phaseNeedingSchedule(sdOnly, "schematic_design"), null);
check("Active → DD directly, DD unplanned: asks for DD", phaseNeedingSchedule(sdOnly, "design_development"), "design_development");
check("Review never asks", phaseNeedingSchedule(bare, "review"), null);
check("Active / Pending never ask", [phaseNeedingSchedule(bare, "active"), phaseNeedingSchedule(bare, "pending")], [null, null]);
const inCd = project("construction_documents", ["construction_documents"], ["review"]);
check("backward CD → SD, SD unplanned: asks for SD", phaseNeedingSchedule(inCd, "schematic_design"), "schematic_design");
check("staying put never asks", phaseNeedingSchedule(inCd, "construction_documents"), null);

// --- gates still hold ------------------------------------------------------
check("Active → CD crosses Review", blockingGate(bare, "construction_documents"), "review");
check("SD → DD crosses nothing", blockingGate(sdOnly, "design_development"), null);
check("DD → Permitting stops at Review first", blockingGate(project("design_development", []), "permitting"), "review");
check("CD → Permitting with Review signed stops at Final review", blockingGate(inCd, "permitting"), "final_review");
check("Final review → Permitting with both signed", blockingGate(project("final_review", [], ["review", "final_review"]), "permitting"), null);
check("backward moves are never gated", blockingGate(inCd, "design_development"), null);
check("Review → CD signed is clear", blockingGate(project("review", [], ["review"]), "construction_documents"), null);

console.log(failures === 0 ? "\nflexible scheduling: all checks passed" : `\n${failures} FAILURES`);
process.exit(failures === 0 ? 0 : 1);
