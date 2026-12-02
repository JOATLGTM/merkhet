"use client";

import { format } from "date-fns";
import { useState, useTransition } from "react";
import { toast } from "sonner";

import { scheduleAndMoveAction } from "@/app/actions/projects";
import { PhaseRecipientsPicker } from "@/components/projects/phase-recipients-picker";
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
import { businessDaysBetween, phaseDateError } from "@/lib/dates";
import { COLUMN_LABELS } from "@/lib/types";
import type { DesignPhase, ProjectWithRelations, User } from "@/lib/types";
import { cn } from "@/lib/utils";

type SchedulePhaseDialogProps = {
  /** The project being moved and the phase it is moving into. */
  target: { project: ProjectWithRelations; phase: DesignPhase } | null;
  users: User[];
  onOpenChange: (open: boolean) => void;
  /** Called after the project has been scheduled and moved. */
  onMoved?: (project: ProjectWithRelations) => void;
};

/**
 * Flexible scheduling (2026-12-02). Later phases are optional, so a project
 * can be moved into a phase nobody planned up front. Instead of refusing the
 * move, every move path — board drag, ⌘K, the sheet's Move to — opens this:
 * one phase, a person and dates (the same two things `move_project` checks),
 * then the move.
 *
 * Keyed by project + phase at the call site, so the form starts fresh.
 */
export function SchedulePhaseDialog({
  target,
  users,
  onOpenChange,
  onMoved,
}: SchedulePhaseDialogProps) {
  const existing = target?.project.phases.find(
    (p) => p.phase === target.phase,
  );
  const [assigneeId, setAssigneeId] = useState(existing?.assignee_id ?? "");
  const [start, setStart] = useState(
    existing?.planned_start ?? format(new Date(), "yyyy-MM-dd"),
  );
  const [end, setEnd] = useState(existing?.planned_end ?? "");
  const [hours, setHours] = useState(
    existing?.planned_hours != null ? String(existing.planned_hours) : "",
  );
  const [notifyIds, setNotifyIds] = useState<string[]>(
    existing?.notify_ids ?? [],
  );
  const [pending, startTransition] = useTransition();

  if (!target) return null;
  const { project, phase } = target;
  const label = COLUMN_LABELS[phase];

  const dateProblem = phaseDateError(start || null, end || null);
  const problem = !assigneeId
    ? "Choose who is doing this phase"
    : !start || !end
      ? "Set a start and end date"
      : dateProblem;
  const days = start && end && !dateProblem ? businessDaysBetween(start, end) : null;

  const submit = () => {
    if (problem) return;
    startTransition(async () => {
      try {
        const moved = unwrap(
          await scheduleAndMoveAction(project.id, {
            phase,
            assignee_id: assigneeId,
            planned_start: start,
            planned_end: end,
            planned_hours: hours ? Number(hours) : null,
            notify_ids: notifyIds.filter((id) => id !== assigneeId),
          }),
        );
        toast.success(`Moved to ${label}`);
        onOpenChange(false);
        onMoved?.(moved);
      } catch (e) {
        toast.error(e instanceof Error ? e.message : "Could not move project.");
      }
    });
  };

  const dateCell =
    "mt-1.5 h-9 rounded-none border-rule-strong bg-paper px-2 font-mono text-[12px] tabular-nums";

  return (
    <Dialog open onOpenChange={onOpenChange}>
      <DialogContent className="rounded-none sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Schedule {label}</DialogTitle>
          <DialogDescription>
            {project.name} has nothing planned for {label} yet. Pick who is
            doing it and when, and it moves straight in. Other phases can stay
            blank until you know them.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div>
            <span className="label-caps text-ink-soft">Person</span>
            <Select
              items={[
                { label: "Choose a person…", value: "" },
                ...users.map((u) => ({ label: u.name, value: u.id })),
              ]}
              value={assigneeId}
              onValueChange={(value) => setAssigneeId(value ?? "")}
            >
              <SelectTrigger
                aria-label={`Person — ${label}`}
                className="mt-1.5 h-9 w-full rounded-none border-rule-strong text-[13px]"
              >
                <SelectValue placeholder="Choose a person…" />
              </SelectTrigger>
              <SelectContent>
                {users
                  .filter((u) => u.is_active || u.id === assigneeId)
                  .map((u) => (
                    <SelectItem key={u.id} value={u.id}>
                      {u.name}
                    </SelectItem>
                  ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-[1fr_1fr_5rem] gap-3">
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
                min={start || undefined}
                onChange={(e) => setEnd(e.target.value)}
                className={cn(dateCell, dateProblem && "border-redline")}
              />
            </label>
            <label className="block">
              <span className="label-caps text-ink-soft">Hours</span>
              <Input
                type="number"
                min={0}
                step="0.5"
                inputMode="decimal"
                placeholder="—"
                value={hours}
                onChange={(e) => setHours(e.target.value)}
                className="mt-1.5 h-9 rounded-none border-rule-strong text-right font-mono text-[12px] tabular-nums"
              />
            </label>
          </div>
          {days != null && (
            <p className="font-mono text-[11px] text-ink-soft tabular-nums">
              {days} working {days === 1 ? "day" : "days"}
            </p>
          )}

          <PhaseRecipientsPicker
            users={users}
            selected={notifyIds}
            assigneeId={assigneeId || null}
            phaseLabel={label}
            onChange={setNotifyIds}
          />
        </div>

        <DialogFooter className="gap-2 sm:justify-between">
          <span className="self-center text-[12px] text-redline">
            {problem}
          </span>
          <div className="flex gap-2">
            <Button
              type="button"
              variant="outline"
              className="rounded-none"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              className="rounded-none"
              disabled={Boolean(problem) || pending}
              onClick={submit}
            >
              {pending ? "Moving…" : `Schedule and move`}
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
