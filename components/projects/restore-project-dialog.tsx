"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";

import { restoreProjectAction } from "@/app/actions/projects";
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
import { unwrap } from "@/lib/action-result";
import { phaseDateError } from "@/lib/dates";
import {
  COLUMN_LABELS,
  DELEGATED_PHASES,
  DESIGN_PHASES,
  type DesignPhase,
  type ProjectWithRelations,
  type User,
} from "@/lib/types";
import { cn } from "@/lib/utils";

type RestoreTarget = "active" | DesignPhase;

const TARGETS: RestoreTarget[] = ["active", ...DESIGN_PHASES];

const NO_ONE = "none";

/**
 * Brings a completed project back onto the board, in the phase the new work
 * belongs to. Admins only — the caller decides whether to render it.
 *
 * For a phase that has a delegate, the person and dates are shown prefilled
 * with whatever the project already holds for that phase (nothing is cleared
 * on restore), so the old schedule can be kept or replaced in the same step.
 */
export function RestoreProjectDialog({
  project,
  users,
  open,
  onOpenChange,
}: {
  project: ProjectWithRelations;
  users: User[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [target, setTarget] = useState<RestoreTarget>("schematic_design");

  const rowFor = (phase: RestoreTarget) =>
    phase === "active"
      ? null
      : (project.phases.find((p) => p.phase === phase) ?? null);

  const [assigneeId, setAssigneeId] = useState(
    rowFor(target)?.assignee_id ?? NO_ONE,
  );
  const [start, setStart] = useState(rowFor(target)?.planned_start ?? "");
  const [end, setEnd] = useState(rowFor(target)?.planned_end ?? "");

  const pickTarget = (next: RestoreTarget) => {
    setTarget(next);
    const row = rowFor(next);
    setAssigneeId(row?.assignee_id ?? NO_ONE);
    setStart(row?.planned_start ?? "");
    setEnd(row?.planned_end ?? "");
  };

  const delegated =
    target !== "active" && DELEGATED_PHASES.includes(target);
  const dateProblem = delegated ? phaseDateError(start || null, end || null) : null;

  const targetItems = TARGETS.map((t) => ({
    label: t === "active" ? "Active (plan it later)" : COLUMN_LABELS[t],
    value: t,
  }));
  const people = users.filter((u) => u.is_active);
  const assigneeItems = [
    { label: "Unassigned", value: NO_ONE },
    ...people.map((u) => ({ label: u.name, value: u.id })),
  ];

  const submit = () => {
    if (dateProblem) return;
    startTransition(async () => {
      try {
        unwrap(
          await restoreProjectAction(
            project.id,
            target,
            delegated
              ? {
                  assigneeId: assigneeId === NO_ONE ? null : assigneeId,
                  plannedStart: start || null,
                  plannedEnd: end || null,
                }
              : null,
          ),
        );
        toast.success(
          `${project.name} is back on the board in ${COLUMN_LABELS[target]}`,
        );
        onOpenChange(false);
        router.refresh();
      } catch (e) {
        toast.error(e instanceof Error ? e.message : "Could not restore.");
      }
    });
  };

  const dateCell =
    "mt-1 h-9 rounded-none border-rule-strong bg-paper px-2 font-mono text-[11px] tabular-nums";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="rounded-none sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Restore {project.project_number}?</DialogTitle>
          <DialogDescription>
            {project.name} goes back on the board with its history, schedule,
            sign-offs and contract kept. The activity log will show it was
            completed and then restored.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div>
            <div className="label-caps text-ink-soft">Put it back in</div>
            <Select
              items={targetItems}
              value={target}
              onValueChange={(value) => value && pickTarget(value as RestoreTarget)}
            >
              <SelectTrigger className="mt-1 h-9 w-full rounded-none border-rule-strong text-[13px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {targetItems.map((item) => (
                  <SelectItem key={item.value} value={item.value}>
                    {item.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {delegated && (
            <div className="space-y-3 border-t border-rule pt-4">
              <div>
                <div className="label-caps text-ink-soft">
                  Who is on {COLUMN_LABELS[target]}
                </div>
                <Select
                  items={assigneeItems}
                  value={assigneeId}
                  onValueChange={(value) => setAssigneeId(value ?? NO_ONE)}
                >
                  <SelectTrigger className="mt-1 h-9 w-full rounded-none border-rule-strong text-[13px]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {assigneeItems.map((item) => (
                      <SelectItem key={item.value} value={item.value}>
                        {item.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <span className="label-caps text-ink-soft">Start</span>
                  <Input
                    type="date"
                    value={start}
                    onChange={(e) => setStart(e.target.value)}
                    className={cn(dateCell, dateProblem && "border-redline")}
                  />
                </label>
                <label className="block">
                  <span className="label-caps text-ink-soft">End</span>
                  <Input
                    type="date"
                    value={end}
                    onChange={(e) => setEnd(e.target.value)}
                    className={cn(dateCell, dateProblem && "border-redline")}
                  />
                </label>
              </div>
              <p
                className={cn(
                  "text-[12px]",
                  dateProblem ? "text-redline" : "text-ink-soft",
                )}
              >
                {dateProblem ??
                  "Filled in from the project's existing schedule. Change them if the new work runs on different dates."}
              </p>
            </div>
          )}

          <p className="text-[12px] text-ink-soft">
            Moving past Review or Final review still needs those sign-offs.
            {delegated && assigneeId !== NO_ONE
              ? " The person on this phase gets an email."
              : " The admins get an email."}
          </p>
        </div>

        <DialogFooter className="gap-2 sm:justify-end">
          <Button
            type="button"
            variant="outline"
            className="rounded-none"
            onClick={() => onOpenChange(false)}
            disabled={pending}
          >
            Cancel
          </Button>
          <Button
            type="button"
            className="rounded-none"
            onClick={submit}
            disabled={pending || Boolean(dateProblem)}
          >
            {pending ? "Restoring…" : "Restore"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
