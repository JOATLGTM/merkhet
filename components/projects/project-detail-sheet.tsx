"use client";

import Link from "next/link";
import {
  ArrowUpRight,
  CalendarRange,
  CirclePause,
  ExternalLink,
  FileUp,
  Receipt,
  Trash2,
  X,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { toast } from "sonner";

import {
  attachConsultantAction,
  createAndAttachConsultantAction,
  detachConsultantAction,
} from "@/app/actions/consultants";
import { unwrap } from "@/lib/action-result";
import { report } from "@/lib/action-toast";
import {
  changeProjectCustomerAction,
  clearApprovalAction,
  deleteProjectAction,
  getContractViewUrlAction,
  markProjectCompleteAction,
  moveProjectAction,
  recordApprovalAction,
  rejectGateAction,
  setPhaseRecipientsAction,
  toggleHoldAction,
  updateAssigneeAction,
  updatePhaseHoursAction,
  updateProjectFieldAction,
  uploadContractAction,
} from "@/app/actions/projects";
import { DelegationDialog } from "@/components/projects/delegation-dialog";
import { SchedulePhaseDialog } from "@/components/projects/schedule-phase-dialog";
import { PhaseDates } from "@/components/projects/phase-dates";
import { Checkbox } from "@/components/ui/checkbox";
import { PhaseRecipientsPicker } from "@/components/projects/phase-recipients-picker";
import { PhaseRule } from "@/components/projects/phase-rule";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import { formatActivity } from "@/lib/activity";
import { formatFullDate } from "@/lib/dates";
import {
  BOARD_COLUMNS,
  COLUMN_LABELS,
  DELEGATED_PHASES,
  CHOSEN_PARTY,
  CLIENT_APPROVER,
  GATE_PARTIES,
  approverName,
  GATE_REJECT_TARGET,
  PARTY_LABELS,
  blockingGate,
  boardColumnOf,
  hasAnySchedule,
  isDesignPhase,
  isGatePhase,
  isPhaseScheduled,
  phaseNeedingSchedule,
} from "@/lib/types";
import type {
  ApprovalParty,
  BoardColumn,
  Consultant,
  Customer,
  DesignPhase,
  GatePhase,
  ProjectWithRelations,
  User,
} from "@/lib/types";
import { ProjectContactFields } from "@/components/projects/project-contact-fields";
import { cn } from "@/lib/utils";

type ProjectDetailSheetProps = {
  project: ProjectWithRelations | null;
  users: User[];
  /** Every customer, for re-parenting a project filed under the wrong one. */
  customers: Customer[];
  consultants: Consultant[];
  open: boolean;
  onClose: () => void;
};

function FieldLabel({ children }: { children: React.ReactNode }) {
  return <div className="label-caps text-ink-soft">{children}</div>;
}

/** Hours are stored to one decimal; whole numbers shouldn't render "40.0". */
function formatHours(value: number): string {
  return Number.isInteger(value) ? String(value) : value.toFixed(1);
}

function InlineText({
  value,
  onSave,
  multiline,
  className,
  placeholder,
}: {
  value: string;
  onSave: (value: string) => Promise<void>;
  multiline?: boolean;
  className?: string;
  placeholder?: string;
}) {
  const [local, setLocal] = useState(value);

  useEffect(() => setLocal(value), [value]);

  const save = async () => {
    if (local === value) return;
    await onSave(local);
  };

  if (multiline) {
    return (
      <Textarea
        value={local}
        onChange={(e) => setLocal(e.target.value)}
        onBlur={save}
        placeholder={placeholder}
        className={cn(
          "min-h-[56px] resize-none rounded-none border-0 bg-transparent p-0 text-[14px] text-ink shadow-none focus-visible:ring-0",
          className,
        )}
      />
    );
  }

  return (
    <Input
      value={local}
      onChange={(e) => setLocal(e.target.value)}
      onBlur={save}
      placeholder={placeholder}
      className={cn(
        "h-auto rounded-none border-0 bg-transparent p-0 text-[14px] text-ink shadow-none focus-visible:ring-0",
        className,
      )}
    />
  );
}

export function ProjectDetailSheet({
  project,
  users,
  customers,
  consultants,
  open,
  onClose,
}: ProjectDetailSheetProps) {
  const [, startTransition] = useTransition();
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [attachId, setAttachId] = useState("none");
  const [completeOpen, setCompleteOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState("");
  const [rejectOpen, setRejectOpen] = useState(false);
  // Off by default: dates are typed in now, and a rejection must not wipe
  // them without being asked (PHASE_DATES_APPLY).
  const [rejectReflow, setRejectReflow] = useState(false);
  /** Who to record the chosen third sign-off for. Reset once it is recorded. */
  const [chosenApprover, setChosenApprover] = useState("none");
  const [delegationOpen, setDelegationOpen] = useState(false);
  /** Move to a phase that needs its person and dates first. */
  const [scheduling, setScheduling] = useState<DesignPhase | null>(null);
  const [newName, setNewName] = useState("");
  const [newDiscipline, setNewDiscipline] = useState("");
  const [newCompany, setNewCompany] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newPhone, setNewPhone] = useState("");
  const usersById = new Map(users.map((u) => [u.id, u]));
  const assigneeItems = [
    { label: "Unassigned", value: "none" },
    ...users.map((u) => ({ label: u.name, value: u.id })),
  ];

  // Delegation is raised on entry to Active (WORKFLOW-2 §3). The board routes
  // there by opening this sheet, so raising it here covers every path in —
  // drag, ⌘K, and contract upload. Once per project, so dismissing it sticks.
  // Since 2026-12-02 every phase in it is optional, so it is raised only
  // when nothing at all has been planned yet.
  const raisedFor = useRef<string | null>(null);
  const projectId = project?.id ?? null;
  const needsDelegation = Boolean(
    project &&
      boardColumnOf(project) === "active" &&
      !hasAnySchedule(project.phases),
  );
  useEffect(() => {
    if (!open || !projectId) {
      raisedFor.current = null;
      return;
    }
    if (needsDelegation && raisedFor.current !== projectId) {
      raisedFor.current = projectId;
      setDelegationOpen(true);
    }
  }, [open, projectId, needsDelegation]);

  if (!project) {
    return (
      <Sheet open={open} onOpenChange={(v) => !v && onClose()}>
        <SheetContent className="w-full data-[side=right]:sm:max-w-2xl" />
      </Sheet>
    );
  }

  const NEW_CONSULTANT = "__new__";
  const attachedIds = new Set(project.consultants.map((c) => c.id));
  const availableConsultants = consultants.filter((c) => !attachedIds.has(c.id));
  const creatingConsultant = attachId === NEW_CONSULTANT;
  const attachItems = [
    { label: "Select consultant…", value: "none" },
    ...availableConsultants.map((c) => ({
      label: c.discipline ? `${c.name} · ${c.discipline}` : c.name,
      value: c.id,
    })),
    { label: "+ New consultant", value: NEW_CONSULTANT },
  ];

  // The current customer is always offered, even if the list handed in is
  // stale and no longer carries it, so the trigger never renders blank.
  const customerItems = (
    customers.some((c) => c.id === project.customer_id)
      ? customers
      : [project.customer, ...customers]
  ).map((c) => ({ label: c.name, value: c.id }));

  const changeCustomer = (customerId: string | null) => {
    if (!customerId || customerId === project.customer_id) return;
    const target = customers.find((c) => c.id === customerId);
    startTransition(async () => {
      try {
        unwrap(await changeProjectCustomerAction(project.id, customerId));
        toast.success(
          target ? `Moved to ${target.name}` : "Customer changed",
        );
        router.refresh();
      } catch (e) {
        toast.error(
          e instanceof Error ? e.message : "Could not change the customer.",
        );
      }
    });
  };

  const resetNewConsultant = () => {
    setNewName("");
    setNewDiscipline("");
    setNewCompany("");
    setNewEmail("");
    setNewPhone("");
  };

  // Null (not 0) when nothing is budgeted anywhere — "no hours planned" and
  // "0 hours planned" are different states and the header says which.
  const plannedHoursTotal = project.phases.reduce<number | null>(
    (sum, ph) => (ph.planned_hours == null ? sum : (sum ?? 0) + ph.planned_hours),
    null,
  );

  const column = boardColumnOf(project);
  // "Plan schedule" turns red only when the team is stuck without a plan:
  // the phase the project sits in has nobody/no dates, or it is in Active
  // with nothing planned at all. Blank later phases are fine (2026-12-02).
  const planned = hasAnySchedule(project.phases);
  const planMissing =
    column === "active"
      ? !planned
      : column != null &&
        isDesignPhase(column) &&
        !isPhaseScheduled(project.phases, column);

  /**
   * Move to any column from the sheet — forward or back, not just the next
   * one (2026-12-02). Same rules as a drag: the sign-off gates hold, and a
   * phase nobody planned asks for its person and dates first.
   */
  const moveTo = (to: BoardColumn) => {
    if (!project || to === column) return;
    const unscheduled = blockingGate(project, to)
      ? null
      : phaseNeedingSchedule(project, to);
    if (unscheduled) {
      setScheduling(unscheduled);
      return;
    }
    startTransition(async () => {
      try {
        unwrap(await moveProjectAction(project.id, to));
        toast.success(`Moved to ${COLUMN_LABELS[to]}`);
        router.refresh();
      } catch (e) {
        toast.error(e instanceof Error ? e.message : "Could not move project.");
      }
    });
  };
  const moveItems = [
    { label: "Move to…", value: "none" },
    ...BOARD_COLUMNS.filter((c) => c !== column && c !== "pending").map(
      (c) => ({ label: COLUMN_LABELS[c], value: c }),
    ),
  ];
  const statusLabel = column
    ? COLUMN_LABELS[column]
    : project.status === "completed"
      ? "Complete"
      : "—";
  const isPending =
    project.status === "pending" || project.status === "backlog";

  // Sign-offs are actionable only while the project is parked on the gate.
  // `column` is null once archived, which is what keeps this off completed
  // projects that happen to still carry `current_phase`.
  const gate: GatePhase | null =
    column != null && isGatePhase(project.current_phase)
      ? project.current_phase
      : null;
  // Rows exist only when approved — a missing row *is* pending (SLICE_4_SCOPE).
  const approvalByParty = new Map(
    project.approvals
      .filter((a) => a.phase === gate && a.status === "approved")
      .map((a) => [a.party as ApprovalParty, a]),
  );
  const gateParties = gate ? GATE_PARTIES[gate] : [];

  /**
   * The chosen third is picked at the moment of recording — it is whoever
   * Austin or Ryan settled on for this project, which is not knowable earlier.
   * Active staff plus the client, who has no user row and so has a sentinel.
   */
  const approverItems = [
    { label: "Select person…", value: "none" },
    ...users
      .filter((u) => u.is_active)
      .map((u) => ({ label: u.name, value: u.id })),
    { label: "The client", value: CLIENT_APPROVER },
  ];
  const recordedCount = gateParties.filter((p) =>
    approvalByParty.has(p),
  ).length;

  const phaseFill =
    project.status === "completed"
      ? 5
      : project.current_phase
        ? undefined
        : project.status === "active"
          ? 0
          : -1;

  return (
    <Sheet open={open} onOpenChange={(v) => !v && onClose()}>
      {/* The variant prefix has to match sheet.tsx's own
          `data-[side=right]:sm:max-w-sm`, or tailwind-merge keeps both classes
          and the more specific base rule wins — which is how this panel was
          rendering at --container-sm (384px) despite asking for wider. */}
      <SheetContent className="w-full gap-0 overflow-y-auto border-l border-rule bg-surface p-0 data-[side=right]:sm:max-w-2xl">
        <SheetHeader className="space-y-0 border-b border-rule px-6 py-5 text-left">
          <SheetTitle className="sr-only">{project.name}</SheetTitle>
          <Input
            defaultValue={project.name}
            key={`${project.id}-name`}
            className="h-auto border-0 px-0 text-[22px] font-semibold leading-tight tracking-tight text-ink shadow-none focus-visible:ring-0"
            onBlur={(e) => {
              if (e.target.value !== project.name) {
                startTransition(async () => {
                  report(await updateProjectFieldAction(
                    project.id,
                    "name",
                    e.target.value,
                  ));
                });
              }
            }}
          />
          <Link
            href={`/customers/${project.customer_id}`}
            className="mt-1.5 inline-flex items-center gap-1 text-[13px] text-ink-mid hover:text-ink"
          >
            {project.customer.name}
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="label-caps border border-rule-strong px-2 py-1.5 text-ink-mid">
              {statusLabel}
            </span>
            <Button
              type="button"
              variant="outline"
              className="h-auto rounded-none border-rule-strong px-2.5 py-1.5 text-[13px] font-normal text-ink"
              onClick={() => {
                const next = !project.on_hold;
                const reason =
                  next && typeof window !== "undefined"
                    ? window.prompt("Reason (optional)") || null
                    : null;
                startTransition(async () => {
                  report(await toggleHoldAction(project.id, next, reason));
                  toast.success(next ? "On hold" : "Off hold");
                });
              }}
            >
              <CirclePause className="h-3.5 w-3.5 text-ink-mid" />
              {project.on_hold ? "Resume" : "Put on hold"}
            </Button>
            {/* Any phase, not only Permitting (2026-12-02): later phases are
                optional, so a job paid through DD is finished from DD. */}
            {column != null && isDesignPhase(column) && (
              <Button
                type="button"
                className="h-auto rounded-none bg-emerald-700 px-2.5 py-1.5 text-[13px] font-normal text-white hover:bg-emerald-800"
                onClick={() => setCompleteOpen(true)}
              >
                Mark Complete
              </Button>
            )}
            <Button
              type="button"
              variant="outline"
              className="h-auto rounded-none border-rule-strong px-2.5 py-1.5 text-[13px] font-normal text-ink"
              onClick={() => router.push(`/bill?project=${project.id}`)}
            >
              <Receipt className="h-3.5 w-3.5 text-ink-mid" />
              Hours
            </Button>
            {/* Available at any phase, not just Active — the projects that
                most need planning are the ones already past it. */}
            {!isPending && (
              <Button
                type="button"
                variant="outline"
                className={cn(
                  "h-auto rounded-none px-2.5 py-1.5 text-[13px] font-normal",
                  planMissing
                    ? "border-redline text-redline"
                    : "border-rule-strong text-ink",
                )}
                onClick={() => setDelegationOpen(true)}
              >
                <CalendarRange className="h-3.5 w-3.5" />
                {planned ? "Re-plan schedule" : "Plan schedule"}
              </Button>
            )}
            {!isPending && column != null && (
              <Select
                items={moveItems}
                value="none"
                onValueChange={(value) => {
                  if (value && value !== "none") moveTo(value as BoardColumn);
                }}
              >
                <SelectTrigger
                  aria-label="Move to phase"
                  className="h-auto rounded-none border-rule-strong px-2.5 py-1.5 text-[13px] font-normal text-ink"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {moveItems
                    .filter((item) => item.value !== "none")
                    .map((item) => (
                      <SelectItem key={item.value} value={item.value}>
                        {item.label}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            )}
          </div>

          <PhaseRule
            currentPhase={project.current_phase}
            filledThrough={phaseFill}
            className="mt-4"
          />
        </SheetHeader>

        <SchedulePhaseDialog
          key={`${project.id}-schedule-${scheduling ?? "none"}`}
          target={scheduling ? { project, phase: scheduling } : null}
          users={users}
          onOpenChange={(v) => !v && setScheduling(null)}
          onMoved={() => router.refresh()}
        />

        <DelegationDialog
          // Keyed so switching projects resets the form state inside.
          key={`${project.id}-delegation`}
          project={project}
          users={users}
          open={delegationOpen}
          onOpenChange={setDelegationOpen}
        />

        <Dialog open={completeOpen} onOpenChange={setCompleteOpen}>
          <DialogContent className="rounded-none sm:max-w-sm">
            <DialogHeader>
              <DialogTitle>Is this project finished?</DialogTitle>
              <DialogDescription>
                Marking complete archives {project.name} and removes it from
                the board. You can still find it under Completed projects.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter className="gap-2 sm:justify-end">
              <Button
                type="button"
                variant="outline"
                className="rounded-none"
                onClick={() => setCompleteOpen(false)}
              >
                No
              </Button>
              <Button
                type="button"
                className="rounded-none bg-emerald-700 text-white hover:bg-emerald-800"
                onClick={() => {
                  startTransition(async () => {
                    try {
                      unwrap(await markProjectCompleteAction(project.id));
                      setCompleteOpen(false);
                      toast.success("Project marked complete");
                      onClose();
                      router.refresh();
                    } catch (e) {
                      toast.error(
                        e instanceof Error
                          ? e.message
                          : "Could not mark complete.",
                      );
                    }
                  });
                }}
              >
                Yes
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <Dialog
          open={deleteOpen}
          onOpenChange={(v) => {
            setDeleteOpen(v);
            if (!v) setDeleteConfirm("");
          }}
        >
          <DialogContent className="rounded-none sm:max-w-sm">
            <DialogHeader>
              <DialogTitle>Delete {project.project_number}?</DialogTitle>
              <DialogDescription>
                This permanently removes {project.name} — its phases, schedule,
                sign-offs, activity history and uploaded contract. It cannot be
                undone. To keep the record, mark the project complete instead.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-1.5">
              <label
                htmlFor="delete-confirm"
                className="label-caps block text-ink-soft"
              >
                Type DELETE to confirm
              </label>
              <Input
                id="delete-confirm"
                value={deleteConfirm}
                placeholder="DELETE"
                autoComplete="off"
                autoCapitalize="characters"
                spellCheck={false}
                className="rounded-none font-mono"
                onChange={(e) => setDeleteConfirm(e.target.value)}
              />
            </div>
            <DialogFooter className="gap-2 sm:justify-end">
              <Button
                type="button"
                variant="outline"
                className="rounded-none"
                onClick={() => setDeleteOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type="button"
                // The word, in capitals, as the label shows it. Replaced
                // retyping the project number (2026-09-02): one fixed word is
                // the same speed bump without the copy-and-paste.
                disabled={deleteConfirm.trim() !== "DELETE"}
                className="rounded-none bg-redline text-white hover:opacity-90"
                onClick={() => {
                  startTransition(async () => {
                    const result = await deleteProjectAction(project.id);
                    if (!result.ok) {
                      toast.error(result.error);
                      return;
                    }
                    setDeleteOpen(false);
                    setDeleteConfirm("");
                    toast.success(`${project.project_number} deleted`);
                    onClose();
                    router.refresh();
                  });
                }}
              >
                Delete
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {gate && (
          <Dialog open={rejectOpen} onOpenChange={setRejectOpen}>
            <DialogContent className="rounded-none sm:max-w-sm">
              <DialogHeader>
                <DialogTitle>
                  Send this back to {COLUMN_LABELS[GATE_REJECT_TARGET[gate]]}?
                </DialogTitle>
                <DialogDescription>
                  {project.name} returns to{" "}
                  {COLUMN_LABELS[GATE_REJECT_TARGET[gate]]} for rework. Any
                  sign-offs already recorded at {COLUMN_LABELS[gate]} are
                  cleared.
                </DialogDescription>
              </DialogHeader>
              <label className="flex items-start gap-2 text-[13px] text-ink">
                <Checkbox
                  checked={rejectReflow}
                  onCheckedChange={(v) => setRejectReflow(Boolean(v))}
                  className="mt-0.5"
                />
                <span>
                  Re-plan the remaining dates from today, back to back.
                  <span className="block text-[11px] text-ink-soft">
                    Leave off to keep the dates as entered.
                  </span>
                </span>
              </label>
              <DialogFooter className="gap-2 sm:justify-end">
                <Button
                  type="button"
                  variant="outline"
                  className="rounded-none"
                  onClick={() => setRejectOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  type="button"
                  className="rounded-none bg-redline text-white hover:opacity-90"
                  onClick={() => {
                    startTransition(async () => {
                      try {
                        unwrap(await rejectGateAction(project.id, gate, rejectReflow));
                        setRejectOpen(false);
                        setRejectReflow(false);
                        toast.success(
                          `Back to ${COLUMN_LABELS[GATE_REJECT_TARGET[gate]]}`,
                        );
                        router.refresh();
                      } catch (e) {
                        toast.error(
                          e instanceof Error ? e.message : "Could not reject.",
                        );
                      }
                    });
                  }}
                >
                  Reject
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        )}

        <div className="px-6">
          {isPending && (
            <section className="border-b border-rule py-5">
              <FieldLabel>Contract / LOI</FieldLabel>
              <p className="mt-2 text-[13px] text-ink-mid">
                Upload a PDF to move this project to Active. Dragging out of
                Pending is blocked until then.
              </p>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/pdf,.pdf"
                className="sr-only"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  e.target.value = "";
                  if (!file) return;
                  startTransition(async () => {
                    try {
                      const fd = new FormData();
                      fd.set("projectId", project.id);
                      fd.set("file", file);
                      unwrap(await uploadContractAction(fd));
                      toast.success("Contract uploaded — project is Active");
                      router.refresh();
                    } catch (err) {
                      toast.error(
                        err instanceof Error
                          ? err.message
                          : "Upload failed.",
                      );
                    }
                  });
                }}
              />
              <Button
                type="button"
                variant="outline"
                className="mt-4 h-auto rounded-none border-rule-strong px-3 py-2 text-[13px] font-normal text-ink"
                onClick={() => fileInputRef.current?.click()}
              >
                <FileUp className="h-3.5 w-3.5 text-ink-mid" />
                Upload PDF
              </Button>
            </section>
          )}

          {!isPending && project.contract_path && (
            <section className="border-b border-rule py-5">
              <FieldLabel>Contract / LOI</FieldLabel>
              <p className="mt-2 font-mono text-[12px] text-ink-mid">
                {project.contract_filename ?? "contract.pdf"}
                {project.contract_uploaded_at
                  ? ` · ${formatFullDate(project.contract_uploaded_at)}`
                  : null}
              </p>
              <Button
                type="button"
                variant="outline"
                className="mt-3 h-auto rounded-none border-rule-strong px-3 py-2 text-[13px] font-normal text-ink"
                onClick={() => {
                  startTransition(async () => {
                    try {
                      const { url } = unwrap(await getContractViewUrlAction(
                        project.id,
                      ));
                      window.open(url, "_blank", "noopener,noreferrer");
                    } catch (err) {
                      toast.error(
                        err instanceof Error
                          ? err.message
                          : "Could not open contract.",
                      );
                    }
                  });
                }}
              >
                <ExternalLink className="h-3.5 w-3.5 text-ink-mid" />
                View PDF
              </Button>
            </section>
          )}

          {gate && (
            <section className="border-b border-rule py-5">
              <div className="flex items-baseline justify-between gap-3">
                <FieldLabel>{COLUMN_LABELS[gate]} sign-offs</FieldLabel>
                <span className="font-mono text-[11px] text-ink-soft tabular-nums">
                  {recordedCount}/{gateParties.length} recorded
                </span>
              </div>
              <p className="mt-2 text-[12px] text-ink-soft">
                All three have to sign off before this project can leave{" "}
                {COLUMN_LABELS[gate]}. The third is whoever Austin or Ryan
                chose — a colleague, or the client. Nobody outside the firm
                uses Merkhet, so a client sign-off is recorded by staff on
                their behalf once it comes in.
              </p>

              <ul className="mt-3 space-y-2">
                {gateParties.map((party) => {
                  const approval = approvalByParty.get(party);
                  const recorder = approval?.recorded_by
                    ? (usersById.get(approval.recorded_by)?.name ?? "someone")
                    : null;
                  // Austin and Ryan are the party; the third is a person.
                  const isChosen = party === CHOSEN_PARTY;

                  return (
                    <li
                      key={party}
                      className="flex items-center justify-between gap-3 border border-rule bg-paper px-3 py-2"
                    >
                      <div className="min-w-0">
                        <p className="text-[13px] font-medium text-ink">
                          {approval
                            ? approverName(
                                approval,
                                (id) => usersById.get(id)?.name,
                              )
                            : PARTY_LABELS[party]}
                        </p>
                        <p className="text-[12px] text-ink-mid">
                          {approval
                            ? `Approved${recorder ? ` · recorded by ${recorder}` : ""}${
                                approval.approved_at
                                  ? ` · ${formatFullDate(approval.approved_at)}`
                                  : ""
                              }`
                            : isChosen
                              ? "Pending · pick who signs off"
                              : "Pending"}
                        </p>
                      </div>
                      {approval ? (
                        <button
                          type="button"
                          className="shrink-0 font-mono text-[11px] uppercase tracking-[0.08em] text-ink-soft hover:text-ink"
                          onClick={() => {
                            startTransition(async () => {
                              try {
                                unwrap(await clearApprovalAction(
                                  project.id,
                                  gate,
                                  party,
                                ));
                                toast.success(
                                  `${PARTY_LABELS[party]} sign-off cleared`,
                                );
                                router.refresh();
                              } catch (e) {
                                toast.error(
                                  e instanceof Error
                                    ? e.message
                                    : "Could not clear the sign-off.",
                                );
                              }
                            });
                          }}
                        >
                          Clear
                        </button>
                      ) : (
                        <div className="flex shrink-0 items-center gap-2">
                          {isChosen && (
                            <Select
                              items={approverItems}
                              value={chosenApprover}
                              onValueChange={(v) =>
                                setChosenApprover(v ?? "none")
                              }
                            >
                              <SelectTrigger className="h-8 w-44 rounded-none border-rule-strong text-[13px]">
                                <SelectValue placeholder="Select person…" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="none">
                                  Select person…
                                </SelectItem>
                                {users
                                  .filter((u) => u.is_active)
                                  .map((u) => (
                                    <SelectItem key={u.id} value={u.id}>
                                      {u.name}
                                    </SelectItem>
                                  ))}
                                <SelectItem value={CLIENT_APPROVER}>
                                  The client
                                </SelectItem>
                              </SelectContent>
                            </Select>
                          )}
                        <Button
                          type="button"
                          variant="outline"
                          disabled={isChosen && chosenApprover === "none"}
                          className="h-auto shrink-0 rounded-none border-rule-strong px-2.5 py-1.5 text-[13px] font-normal text-ink"
                          onClick={() => {
                            startTransition(async () => {
                              try {
                                // Null is the client — they have no user row.
                                const approver = !isChosen
                                  ? null
                                  : chosenApprover === CLIENT_APPROVER
                                    ? null
                                    : chosenApprover;
                                unwrap(await recordApprovalAction(
                                  project.id,
                                  gate,
                                  party,
                                  approver,
                                ));
                                setChosenApprover("none");
                                toast.success(
                                  isChosen
                                    ? `${
                                        approver
                                          ? (usersById.get(approver)?.name ??
                                            "Sign-off")
                                          : "The client"
                                      }'s sign-off recorded`
                                    : `${PARTY_LABELS[party]} sign-off recorded`,
                                );
                                router.refresh();
                              } catch (e) {
                                toast.error(
                                  e instanceof Error
                                    ? e.message
                                    : "Could not record the sign-off.",
                                );
                              }
                            });
                          }}
                        >
                          Record approval
                        </Button>
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>

              <div className="mt-4 flex items-center justify-between gap-3">
                <p className="text-[12px] text-ink-soft">
                  Rejecting returns this to{" "}
                  {COLUMN_LABELS[GATE_REJECT_TARGET[gate]]}.
                </p>
                <Button
                  type="button"
                  variant="outline"
                  className="h-auto shrink-0 rounded-none border-redline px-2.5 py-1.5 text-[13px] font-normal text-redline"
                  onClick={() => setRejectOpen(true)}
                >
                  Reject
                </Button>
              </div>
            </section>
          )}

          <section className="border-b border-rule py-5">
            <FieldLabel>Details</FieldLabel>
            <div className="mt-4">
              <FieldLabel>Description</FieldLabel>
              <div className="mt-1.5">
                <InlineText
                  value={project.description ?? ""}
                  multiline
                  placeholder="Add a description…"
                  onSave={async (value) => {
                    report(await updateProjectFieldAction(
                      project.id,
                      "description",
                      value,
                    ));
                  }}
                />
              </div>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-x-6 gap-y-4">
              <div>
                <FieldLabel>Start date</FieldLabel>
                <Input
                  type="date"
                  defaultValue={project.start_date ?? ""}
                  key={`${project.id}-start`}
                  className="mt-1.5 h-9 rounded-none border-rule-strong bg-paper font-mono text-[12px]"
                  onBlur={(e) => {
                    if (e.target.value !== (project.start_date ?? "")) {
                      startTransition(async () => {
                        report(await updateProjectFieldAction(
                          project.id,
                          "start_date",
                          e.target.value || null,
                        ));
                      });
                    }
                  }}
                />
              </div>
              <div>
                <FieldLabel>Target completion</FieldLabel>
                <Input
                  type="date"
                  defaultValue={project.target_completion ?? ""}
                  key={`${project.id}-target`}
                  className="mt-1.5 h-9 rounded-none border-rule-strong bg-paper font-mono text-[12px]"
                  onBlur={(e) => {
                    if (e.target.value !== (project.target_completion ?? "")) {
                      startTransition(async () => {
                        report(await updateProjectFieldAction(
                          project.id,
                          "target_completion",
                          e.target.value || null,
                        ));
                      });
                    }
                  }}
                />
              </div>
              {/* `hours_per_week` retired from the UI (2026-08-14). Hours are
                  now budgeted per phase in the Phases section below; keeping
                  both on screen read as two competing answers to the same
                  question. The column stays for the legacy values. */}
            </div>

            <div className="mt-5 border-t border-rule pt-4">
              <FieldLabel>Address &amp; contact</FieldLabel>
              <ProjectContactFields project={project} />
            </div>
          </section>

          <section className="border-b border-rule py-5">
            <FieldLabel>Customer</FieldLabel>
            <p className="mt-2 text-[12px] text-ink-soft">
              Filed under the wrong customer? Pick the right one here. The
              project&rsquo;s own address and contact stay as entered.
            </p>
            <dl className="mt-4 space-y-2.5 text-[13px]">
              <div className="grid grid-cols-[88px_1fr] items-center gap-3">
                <dt className="text-ink-soft">Name</dt>
                <dd>
                  <Select
                    items={customerItems}
                    value={project.customer_id}
                    onValueChange={changeCustomer}
                  >
                    <SelectTrigger
                      aria-label="Customer"
                      className="h-9 w-full rounded-none border-rule-strong text-[13px]"
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {customerItems.map((c) => (
                        <SelectItem key={c.value} value={c.value}>
                          {c.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </dd>
              </div>
              <div className="grid grid-cols-[88px_1fr] gap-3">
                <dt className="text-ink-soft">Address</dt>
                <dd className="text-ink">{project.customer.address ?? "—"}</dd>
              </div>
              <div className="grid grid-cols-[88px_1fr] gap-3">
                <dt className="text-ink-soft">Contact</dt>
                <dd className="text-ink">
                  {project.customer.contact_name ?? "—"}
                </dd>
              </div>
              <div className="grid grid-cols-[88px_1fr] gap-3">
                <dt className="text-ink-soft">Email</dt>
                <dd className="font-mono text-[12px] text-ink">
                  {project.customer.contact_email ?? "—"}
                </dd>
              </div>
              <div className="grid grid-cols-[88px_1fr] gap-3">
                <dt className="text-ink-soft">Phone</dt>
                <dd className="font-mono text-[12px] text-ink">
                  {project.customer.contact_phone ?? "—"}
                </dd>
              </div>
            </dl>
            <Link
              href={`/customers/${project.customer_id}`}
              className="mt-4 inline-flex items-center gap-1 font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-phase-5 hover:underline"
            >
              Full record
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </section>

          <section className="border-b border-rule py-5">
            <FieldLabel>Consultants</FieldLabel>
            <p className="mt-2 text-[12px] text-ink-soft">
              External specialists on this project. Pick an existing one or add
              a new contact here.
            </p>
            <ul className="mt-3 space-y-2">
              {project.consultants.length === 0 && (
                <li className="text-[13px] text-ink-soft">None attached.</li>
              )}
              {project.consultants.map((c) => (
                <li
                  key={c.id}
                  className="flex items-start justify-between gap-2 border border-rule bg-paper px-3 py-2"
                >
                  <div>
                    <Link
                      href={`/consultants/${c.id}`}
                      className="text-[13px] font-medium text-ink hover:underline"
                    >
                      {c.name}
                    </Link>
                    <p className="text-[12px] text-ink-mid">
                      {[c.discipline, c.company].filter(Boolean).join(" · ") ||
                        "—"}
                    </p>
                  </div>
                  <button
                    type="button"
                    className="shrink-0 p-1 text-ink-soft hover:text-ink"
                    aria-label={`Remove ${c.name}`}
                    onClick={() => {
                      startTransition(async () => {
                        try {
                          unwrap(await detachConsultantAction(project.id, c.id));
                          toast.success("Consultant removed");
                          router.refresh();
                        } catch (e) {
                          toast.error(
                            e instanceof Error
                              ? e.message
                              : "Could not remove consultant.",
                          );
                        }
                      });
                    }}
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </li>
              ))}
            </ul>

            <div className="mt-3 space-y-3">
              <Select
                items={attachItems}
                value={attachId}
                onValueChange={(v) => {
                  const next = v ?? "none";
                  setAttachId(next);
                  if (next !== NEW_CONSULTANT) resetNewConsultant();
                }}
              >
                <SelectTrigger className="h-9 w-full rounded-none border-rule-strong text-[13px]">
                  <SelectValue placeholder="Select consultant…" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Select consultant…</SelectItem>
                  {availableConsultants.map((c) => (
                    <SelectItem key={c.id} value={c.id}>
                      {c.discipline ? `${c.name} · ${c.discipline}` : c.name}
                    </SelectItem>
                  ))}
                  <SelectItem value={NEW_CONSULTANT}>
                    + New consultant
                  </SelectItem>
                </SelectContent>
              </Select>

              {creatingConsultant && (
                <div className="space-y-3 border border-rule bg-paper p-3">
                  <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-ink-soft">
                    New consultant
                  </p>
                  <div className="space-y-2">
                    <FieldLabel>Name</FieldLabel>
                    <Input
                      value={newName}
                      onChange={(e) => setNewName(e.target.value)}
                      className="h-9 rounded-none border-rule-strong"
                    />
                  </div>
                  <div className="space-y-2">
                    <FieldLabel>Discipline</FieldLabel>
                    <Input
                      value={newDiscipline}
                      onChange={(e) => setNewDiscipline(e.target.value)}
                      placeholder="e.g. Soil engineer"
                      className="h-9 rounded-none border-rule-strong"
                    />
                  </div>
                  <div className="space-y-2">
                    <FieldLabel>Company</FieldLabel>
                    <Input
                      value={newCompany}
                      onChange={(e) => setNewCompany(e.target.value)}
                      className="h-9 rounded-none border-rule-strong"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-2">
                      <FieldLabel>Email</FieldLabel>
                      <Input
                        type="email"
                        value={newEmail}
                        onChange={(e) => setNewEmail(e.target.value)}
                        className="h-9 rounded-none border-rule-strong"
                      />
                    </div>
                    <div className="space-y-2">
                      <FieldLabel>Phone</FieldLabel>
                      <Input
                        value={newPhone}
                        onChange={(e) => setNewPhone(e.target.value)}
                        className="h-9 rounded-none border-rule-strong"
                      />
                    </div>
                  </div>
                  <Button
                    type="button"
                    className="h-auto rounded-none bg-ink px-3 py-2 text-[13px] text-surface"
                    onClick={() => {
                      if (!newName.trim()) {
                        toast.error("Consultant name is required.");
                        return;
                      }
                      startTransition(async () => {
                        try {
                          unwrap(await createAndAttachConsultantAction(project.id, {
                            name: newName.trim(),
                            discipline: newDiscipline.trim() || null,
                            company: newCompany.trim() || null,
                            email: newEmail.trim() || null,
                            phone: newPhone.trim() || null,
                          }));
                          setAttachId("none");
                          resetNewConsultant();
                          toast.success("Consultant added to project");
                          router.refresh();
                        } catch (e) {
                          toast.error(
                            e instanceof Error
                              ? e.message
                              : "Could not add consultant.",
                          );
                        }
                      });
                    }}
                  >
                    Create & attach
                  </Button>
                </div>
              )}

              {!creatingConsultant && attachId !== "none" && (
                <Button
                  type="button"
                  variant="outline"
                  className="h-9 rounded-none border-rule-strong px-3 text-[13px] font-normal"
                  onClick={() => {
                    startTransition(async () => {
                      try {
                        unwrap(await attachConsultantAction(project.id, attachId));
                        setAttachId("none");
                        toast.success("Consultant attached");
                        router.refresh();
                      } catch (e) {
                        toast.error(
                          e instanceof Error
                            ? e.message
                            : "Could not attach consultant.",
                        );
                      }
                    });
                  }}
                >
                  Attach
                </Button>
              )}
            </div>
          </section>

          <section className="border-b border-rule py-5">
            <div className="flex items-baseline justify-between gap-3">
              <FieldLabel>Phases</FieldLabel>
              <span className="font-mono text-[11px] text-ink-soft tabular-nums">
                {plannedHoursTotal == null
                  ? "No hours budgeted"
                  : `${formatHours(plannedHoursTotal)} h budgeted total`}
              </span>
            </div>
            <p className="mt-2 max-w-[52ch] text-[12px] leading-relaxed text-ink-soft">
              Start and end dates are derived from the durations set in Plan
              schedule. Planned hours is the hour budget for the phase — the
              whole phase, not per week.
            </p>
            {/* The hours box read as an unlabelled fourth date field, so the
                grid now carries headers. Keep these columns in step with the
                row grid below. */}
            <div className="mt-4 grid grid-cols-[1.3fr_1fr_1fr_0.85fr] gap-2 pl-3.5">
              <span className="label-caps text-ink-soft">Delegate</span>
              <span className="label-caps text-ink-soft">Starts</span>
              <span className="label-caps text-ink-soft">Ends</span>
              <span className="label-caps text-right text-ink-soft">
                Planned hrs
              </span>
            </div>
            <div className="mt-2 space-y-4">
              {project.phases.map((phase) => {
                // Review is a gate, not work: no delegate, no duration, no
                // hours. See WORKFLOW-2 §3.
                const takesHours = DELEGATED_PHASES.includes(phase.phase);

                return (
                <div key={phase.id}>
                  <div className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 shrink-0 bg-ink-soft" />
                    <span className="flex-1 text-[14px] text-ink">
                      {COLUMN_LABELS[phase.phase]}
                    </span>
                    <span className="label-caps text-ink-soft">
                      {phase.status.replaceAll("_", " ")}
                    </span>
                  </div>
                  <div className="mt-2 grid grid-cols-[1.3fr_1fr_1fr_0.85fr] gap-2 pl-3.5">
                    <Select
                      // Base UI renders the raw value in the trigger without
                      // an items map — this showed user ids, not names.
                      items={assigneeItems}
                      value={phase.assignee_id ?? "none"}
                      onValueChange={(value) => {
                        startTransition(async () => {
                          report(await updateAssigneeAction(
                            project.id,
                            phase.phase as DesignPhase,
                            value === "none" ? null : value,
                          ));
                        });
                      }}
                    >
                      <SelectTrigger className="h-9 rounded-none border-rule-strong text-[13px]">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">Unassigned</SelectItem>
                        {users.map((u) => (
                          <SelectItem key={u.id} value={u.id}>
                            {u.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {takesHours ? (
                      // Dates are typed in since 2026-09-02 (PHASE_DATES_APPLY).
                      // Keyed on the server values so a save resets the cells.
                      <PhaseDates
                        key={`${project.id}-${phase.phase}-${phase.planned_start ?? ""}-${phase.planned_end ?? ""}`}
                        projectId={project.id}
                        phase={phase}
                      />
                    ) : (
                      // Review is the milestone on the end of Design
                      // development; it moves when DD does, not by hand.
                      <>
                        <div
                          className="flex h-9 items-center border border-rule bg-muted-fill px-2 font-mono text-[11px] text-ink-mid tabular-nums"
                          title="Follows the end of Design development"
                        >
                          {phase.planned_start ?? (
                            <span className="text-ink-soft">—</span>
                          )}
                        </div>
                        <div
                          className="flex h-9 items-center border border-rule bg-muted-fill px-2 font-mono text-[11px] text-ink-mid tabular-nums"
                          title="Follows the end of Design development"
                        >
                          {phase.planned_end ?? (
                            <span className="text-ink-soft">—</span>
                          )}
                        </div>
                      </>
                    )}
                    {takesHours ? (
                      // Suffixed rather than bare: a right-aligned number with
                      // no unit next to two dates reads as a third date.
                      <div
                        className="relative"
                        title={`Hours budgeted for ${COLUMN_LABELS[phase.phase]}`}
                      >
                        <Input
                          type="number"
                          min={0}
                          step="0.5"
                          inputMode="decimal"
                          aria-label={`Planned hours — ${COLUMN_LABELS[phase.phase]}`}
                          placeholder="0"
                          // Keyed on the value too: after a save the server row
                          // changes, and an uncontrolled input whose
                          // defaultValue moves under it warns and can desync.
                          key={`${project.id}-${phase.phase}-hours-${phase.planned_hours ?? ""}`}
                          defaultValue={
                            phase.planned_hours != null
                              ? String(phase.planned_hours)
                              : ""
                          }
                          className="h-9 w-full rounded-none border-rule-strong pr-5 text-right font-mono text-[11px] tabular-nums"
                          onBlur={(e) => {
                            const raw = e.target.value.trim();
                            const next = raw === "" ? null : Number(raw);
                            if (next != null && (!Number.isFinite(next) || next < 0)) {
                              e.target.value =
                                phase.planned_hours != null
                                  ? String(phase.planned_hours)
                                  : "";
                              toast.error("Planned hours must be zero or more.");
                              return;
                            }
                            if (next === phase.planned_hours) return;
                            startTransition(async () => {
                              try {
                                unwrap(await updatePhaseHoursAction(
                                  project.id,
                                  phase.phase,
                                  next,
                                ));
                              } catch (err) {
                                toast.error(
                                  err instanceof Error
                                    ? err.message
                                    : "Could not save planned hours.",
                                );
                              }
                            });
                          }}
                        />
                        <span className="pointer-events-none absolute inset-y-0 right-1.5 flex items-center font-mono text-[11px] text-ink-soft">
                          h
                        </span>
                      </div>
                    ) : (
                      <div
                        className="flex h-9 items-center justify-end pr-1.5 font-mono text-[11px] text-ink-soft"
                        title="Review is an approval gate — it takes no planned hours."
                      >
                        —
                      </div>
                    )}
                  </div>
                  {takesHours && (
                    // Who else hears about this phase starting, on this
                    // project. Saved in place like the assignee above.
                    <PhaseRecipientsPicker
                      className="mt-1.5 pl-3.5"
                      users={users}
                      selected={phase.notify_ids}
                      assigneeId={phase.assignee_id}
                      phaseLabel={COLUMN_LABELS[phase.phase]}
                      onChange={(next) => {
                        startTransition(async () => {
                          try {
                            unwrap(await setPhaseRecipientsAction(
                              project.id,
                              phase.phase as DesignPhase,
                              next,
                            ));
                          } catch (err) {
                            toast.error(
                              err instanceof Error
                                ? err.message
                                : "Could not save who to notify.",
                            );
                          }
                        });
                      }}
                    />
                  )}
                </div>
                );
              })}
            </div>
          </section>

          <section className="py-5">
            <FieldLabel>Activity</FieldLabel>
            <div className="mt-4 space-y-3">
              {project.activity.length === 0 && (
                <p className="text-[13px] text-ink-soft">No activity yet.</p>
              )}
              {project.activity.map((event) => (
                <div key={event.id} className="flex gap-3 text-[13px]">
                  <span className="w-24 shrink-0 font-mono text-[11px] text-ink-soft tabular-nums">
                    {formatFullDate(event.created_at)}
                  </span>
                  <p className="text-ink-mid">
                    {formatActivity(event, usersById)}
                  </p>
                </div>
              ))}
            </div>
          </section>

          <section className="border-t border-rule py-5">
            <FieldLabel>Danger zone</FieldLabel>
            <div className="mt-3 flex items-start justify-between gap-4">
              <p className="max-w-[38ch] text-[13px] leading-relaxed text-ink-mid">
                Deleting is permanent and takes the phases, schedule, sign-offs,
                activity history and contract with it.
              </p>
              <Button
                type="button"
                variant="outline"
                className="h-auto shrink-0 rounded-none border-redline px-2.5 py-1.5 text-[13px] font-normal text-redline"
                onClick={() => setDeleteOpen(true)}
              >
                <Trash2 className="h-3.5 w-3.5" />
                Delete project
              </Button>
            </div>
          </section>
        </div>
      </SheetContent>
    </Sheet>
  );
}
