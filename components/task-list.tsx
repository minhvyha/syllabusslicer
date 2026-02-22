"use client"

import { useState } from "react"
import {
  ArrowUpDown,
  Calendar,
  Download,
  CheckCircle2,
  Users,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  Link as LinkIcon,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import {
  Tooltip,
  TooltipTrigger,
  TooltipContent,
} from "@/components/ui/tooltip"
import type { Task, LatePolicy } from "@/lib/types"

interface TaskListProps {
  tasks: Task[]
  latePolicy?: LatePolicy
}

function formatDate(dateString: string) {
  const date = new Date(dateString)
  return date.toLocaleDateString("en-AU", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  })
}

function getDaysUntil(dateString: string) {
  const now = new Date()
  const due = new Date(dateString)
  const diff = Math.ceil(
    (due.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
  )
  return diff
}

function getUrgencyColor(days: number) {
  if (days < 0) return "text-destructive"
  if (days <= 7) return "text-orange-600"
  if (days <= 14) return "text-amber-600"
  return "text-muted-foreground"
}

function buildPenaltyLines(latePolicy: LatePolicy, weighting: number) {
  const lines: { days: number; maxGrade: number; lost: number }[] = []
  const cap = latePolicy.maxLateDays > 0 ? latePolicy.maxLateDays : 7
  for (let d = 1; d <= Math.min(cap, 5); d++) {
    const penalty = d * latePolicy.penaltyPerDay
    const maxGrade = Math.max(0, 100 - penalty)
    const lost = Math.round((penalty / 100) * weighting * 10) / 10
    lines.push({ days: d, maxGrade, lost })
  }
  return lines
}

export function TaskList({ tasks, latePolicy }: TaskListProps) {
  const [checked, setChecked] = useState<Set<string>>(new Set())
  const [sortAsc, setSortAsc] = useState(true)
  const [teamExpanded, setTeamExpanded] = useState<Set<string>>(new Set())
  const [teamNotes, setTeamNotes] = useState<Record<string, string>>({})

  const sortedTasks = [...tasks].sort((a, b) => {
    const dateA = new Date(a.dueDate).getTime()
    const dateB = new Date(b.dueDate).getTime()
    return sortAsc ? dateA - dateB : dateB - dateA
  })

  function toggleChecked(id: string) {
    setChecked((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  function toggleTeamExpand(id: string) {
    setTeamExpanded((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const completedCount = checked.size
  const totalWeight = tasks.reduce((sum, t) => sum + t.weighting, 0)
  const completedWeight = tasks
    .filter((t) => checked.has(t.id))
    .reduce((sum, t) => sum + t.weighting, 0)

  const hasLatePolicy = latePolicy && latePolicy.penaltyPerDay > 0

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-foreground">
            Your Task List
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {completedCount} of {tasks.length} tasks done &middot;{" "}
            {completedWeight}% of {totalWeight}% complete
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setSortAsc(!sortAsc)}
            className="rounded-lg"
          >
            <ArrowUpDown className="size-4" />
            <span className="hidden sm:inline">
              {sortAsc ? "Earliest first" : "Latest first"}
            </span>
          </Button>

        </div>
      </div>

      {/* Progress bar */}
      <div className="h-2 w-full overflow-hidden rounded-full bg-secondary">
        <div
          className="h-full rounded-full bg-primary transition-all duration-500 ease-out"
          style={{
            width: `${tasks.length > 0 ? (completedCount / tasks.length) * 100 : 0}%`,
          }}
        />
      </div>

      {/* Late policy banner */}
      {hasLatePolicy && (
        <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3">
          <AlertTriangle className="mt-0.5 size-4 shrink-0 text-amber-600" />
          <div className="flex flex-col gap-0.5">
            <span className="text-xs font-semibold text-amber-800">
              Late Policy Active
            </span>
            <span className="text-xs text-amber-700 leading-relaxed">
              {latePolicy.penaltyPerDay}% deduction per day late
              {latePolicy.maxLateDays > 0
                ? ` (max ${latePolicy.maxLateDays} days)`
                : ""}
              . Hover any due date to see the cost.
            </span>
          </div>
        </div>
      )}

      {/* Task cards */}
      <div className="flex flex-col gap-3">
        {sortedTasks.map((task) => {
          const isChecked = checked.has(task.id)
          const daysUntil = getDaysUntil(task.dueDate)
          const urgencyColor = getUrgencyColor(daysUntil)
          const isTeamExpanded = teamExpanded.has(task.id)

          return (
            <div
              key={task.id}
              className={`group flex flex-col rounded-2xl border bg-card shadow-sm transition-all hover:shadow-md ${
                isChecked
                  ? "border-primary/20 bg-primary/5 opacity-75"
                  : "border-border"
              }`}
            >
              <div className="flex items-start gap-4 p-4">
                <div className="pt-0.5">
                  <Checkbox
                    checked={isChecked}
                    onCheckedChange={() => toggleChecked(task.id)}
                    className="size-5 rounded-md"
                  />
                </div>

                <div className="flex flex-1 flex-col gap-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <h3
                        className={`font-semibold text-foreground leading-snug ${
                          isChecked ? "line-through opacity-60" : ""
                        }`}
                      >
                        {task.name}
                      </h3>
                      {task.isGroupWork && (
                        <Badge
                          variant="outline"
                          className="gap-1 rounded-lg border-primary/30 bg-primary/5 text-xs text-primary"
                        >
                          <Users className="size-3" />
                          Team
                        </Badge>
                      )}
                    </div>
                    <Badge
                      variant="secondary"
                      className="shrink-0 rounded-lg font-semibold tabular-nums"
                    >
                      {task.weighting}%
                    </Badge>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 text-sm">
                    {/* Due date with procrastination tooltip */}
                    {hasLatePolicy && task.weighting > 0 ? (
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <span className="flex cursor-help items-center gap-1.5 text-muted-foreground underline decoration-dashed decoration-muted-foreground/40 underline-offset-4">
                            <Calendar className="size-3.5" />
                            {formatDate(task.dueDate)}
                          </span>
                        </TooltipTrigger>
                        <TooltipContent
                          side="bottom"
                          className="max-w-xs rounded-xl bg-foreground px-4 py-3 text-background"
                        >
                          <div className="flex flex-col gap-2">
                            <span className="text-xs font-bold">
                              Cost of Procrastination
                            </span>
                            <div className="flex flex-col gap-1">
                              {buildPenaltyLines(latePolicy, task.weighting).map(
                                (line) => (
                                  <div
                                    key={line.days}
                                    className="flex items-center justify-between gap-4 text-xs"
                                  >
                                    <span>
                                      {line.days} day{line.days > 1 ? "s" : ""}{" "}
                                      late
                                    </span>
                                    <span className="font-mono">
                                      max {line.maxGrade}% (-{line.lost}% of
                                      final)
                                    </span>
                                  </div>
                                )
                              )}
                            </div>
                            {latePolicy.maxLateDays > 0 && (
                              <span className="text-[10px] text-background/70">
                                After {latePolicy.maxLateDays} days: 0 marks
                              </span>
                            )}
                          </div>
                        </TooltipContent>
                      </Tooltip>
                    ) : (
                      <span className="flex items-center gap-1.5 text-muted-foreground">
                        <Calendar className="size-3.5" />
                        {formatDate(task.dueDate)}
                      </span>
                    )}

                    <span
                      className={`flex items-center gap-1.5 font-medium ${urgencyColor}`}
                    >
                      {daysUntil < 0 ? (
                        <>Overdue by {Math.abs(daysUntil)} days</>
                      ) : daysUntil === 0 ? (
                        <>Due today</>
                      ) : (
                        <>{daysUntil} days left</>
                      )}
                    </span>
                    <Badge variant="outline" className="rounded-lg text-xs">
                      {task.type}
                    </Badge>
                  </div>


                </div>

                {isChecked && (
                  <CheckCircle2 className="size-5 shrink-0 text-primary" />
                )}
              </div>

              {/* Team details panel */}
              {task.isGroupWork && isTeamExpanded && (
                <div className="flex flex-col gap-3 border-t border-border px-4 py-3 bg-secondary/30 rounded-b-2xl">
                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor={`team-members-${task.id}`}
                      className="text-xs font-semibold text-muted-foreground"
                    >
                      Team Members
                    </label>
                    <Input
                      id={`team-members-${task.id}`}
                      placeholder="e.g. Alex, Jordan, Sam..."
                      value={teamNotes[`${task.id}-members`] ?? ""}
                      onChange={(e) =>
                        setTeamNotes((prev) => ({
                          ...prev,
                          [`${task.id}-members`]: e.target.value,
                        }))
                      }
                      className="h-8 rounded-lg text-sm"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor={`team-link-${task.id}`}
                      className="flex items-center gap-1 text-xs font-semibold text-muted-foreground"
                    >
                      <LinkIcon className="size-3" />
                      Group Chat / Discord Link
                    </label>
                    <Input
                      id={`team-link-${task.id}`}
                      placeholder="https://discord.gg/... or group chat link"
                      value={teamNotes[`${task.id}-link`] ?? ""}
                      onChange={(e) =>
                        setTeamNotes((prev) => ({
                          ...prev,
                          [`${task.id}-link`]: e.target.value,
                        }))
                      }
                      className="h-8 rounded-lg text-sm"
                    />
                  </div>
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
