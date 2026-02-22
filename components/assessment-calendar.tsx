"use client"

import { useMemo, useState, useCallback } from "react"
import {
  ChevronLeft,
  ChevronRight,
  CalendarDays,
  Weight,
  Download,
  FileJson,
  FileSpreadsheet,
  Users,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  Tooltip,
  TooltipTrigger,
  TooltipContent,
} from "@/components/ui/tooltip"
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu"
import type { Task, WorkloadWeek } from "@/lib/types"

/* ------------------------------------------------------------------ */
/*  Props                                                              */
/* ------------------------------------------------------------------ */

interface AssessmentCalendarProps {
  tasks: Task[]
  workloadByWeek?: WorkloadWeek[]
}

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

const DAY_NAMES = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]

function getMonthData(year: number, month: number) {
  const firstDay = new Date(year, month, 1)
  const lastDay = new Date(year, month + 1, 0)
  let startDow = firstDay.getDay() - 1
  if (startDow < 0) startDow = 6
  return { startDow, totalDays: lastDay.getDate() }
}

function isSameDay(d1: Date, d2: Date) {
  return (
    d1.getFullYear() === d2.getFullYear() &&
    d1.getMonth() === d2.getMonth() &&
    d1.getDate() === d2.getDate()
  )
}

function isToday(year: number, month: number, day: number) {
  const now = new Date()
  return (
    now.getFullYear() === year &&
    now.getMonth() === month &&
    now.getDate() === day
  )
}

function getWeightColor(weight: number) {
  if (weight >= 30) return "bg-primary text-primary-foreground"
  if (weight >= 20) return "bg-primary/80 text-primary-foreground"
  if (weight >= 10) return "bg-primary/60 text-primary-foreground"
  return "bg-primary/40 text-primary-foreground"
}

function getHeatIntensity(weight: number, max: number) {
  if (max === 0) return 0
  return Math.min(1, weight / max)
}

function formatShortDate(date: string) {
  return new Date(date).toLocaleDateString("en-AU", {
    day: "numeric",
    month: "short",
  })
}

/* ------------------------------------------------------------------ */
/*  CSV / JSON Export                                                   */
/* ------------------------------------------------------------------ */

function exportCSV(tasks: Task[], workload: WorkloadWeek[]) {
  const header = "Name,Due Date,Weight (%),Type,Group Work"
  const rows = tasks.map(
    (t) =>
      `"${t.name.replace(/"/g, '""')}",${t.dueDate},${t.weighting},${t.type},${t.isGroupWork ? "Yes" : "No"}`
  )

  const workloadHeader = "\n\nWeekly Workload Summary\nWeek Start,Tasks,Total Weight (%),Task Names"
  const workloadRows = workload.map(
    (w) =>
      `${w.weekStart},${w.taskCount},${w.totalWeight},"${w.taskNames.join("; ").replace(/"/g, '""')}"`
  )

  const csv = [header, ...rows, workloadHeader, ...workloadRows].join("\n")
  downloadFile(csv, "syllabus-calendar.csv", "text/csv")
}

function exportJSON(tasks: Task[], workload: WorkloadWeek[]) {
  const json = JSON.stringify(
    {
      assessments: tasks.map((t) => ({
        name: t.name,
        dueDate: t.dueDate,
        weight: t.weighting,
        type: t.type,
        isGroupWork: t.isGroupWork,
      })),
      weeklyWorkload: workload,
    },
    null,
    2
  )
  downloadFile(json, "syllabus-calendar.json", "application/json")
}

function downloadFile(content: string, name: string, type: string) {
  const blob = new Blob([content], { type })
  const url = URL.createObjectURL(blob)
  const a = document.createElement("a")
  a.href = url
  a.download = name
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export function AssessmentCalendar({
  tasks,
  workloadByWeek = [],
}: AssessmentCalendarProps) {
  /* ---------- derived state ---------- */

  const dateRange = useMemo(() => {
    if (tasks.length === 0) return null
    const dates = tasks
      .map((t) => new Date(t.dueDate))
      .filter((d) => !isNaN(d.getTime()))
    if (dates.length === 0) return null
    const min = new Date(Math.min(...dates.map((d) => d.getTime())))
    return { min }
  }, [tasks])

  const initialDate = dateRange ? dateRange.min : new Date()
  const [currentYear, setCurrentYear] = useState(initialDate.getFullYear())
  const [currentMonth, setCurrentMonth] = useState(initialDate.getMonth())
  const [selectedDay, setSelectedDay] = useState<Date | null>(null)

  const tasksByDate = useMemo(() => {
    const map = new Map<string, Task[]>()
    for (const task of tasks) {
      const d = new Date(task.dueDate)
      if (isNaN(d.getTime())) continue
      const key = `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`
      const existing = map.get(key) ?? []
      existing.push(task)
      map.set(key, existing)
    }
    return map
  }, [tasks])

  const { startDow, totalDays } = getMonthData(currentYear, currentMonth)

  /* ---------- nav ---------- */

  function prevMonth() {
    if (currentMonth === 0) {
      setCurrentMonth(11)
      setCurrentYear((y) => y - 1)
    } else {
      setCurrentMonth((m) => m - 1)
    }
    setSelectedDay(null)
  }

  function nextMonth() {
    if (currentMonth === 11) {
      setCurrentMonth(0)
      setCurrentYear((y) => y + 1)
    } else {
      setCurrentMonth((m) => m + 1)
    }
    setSelectedDay(null)
  }

  const monthLabel = new Date(currentYear, currentMonth).toLocaleDateString(
    "en-AU",
    { month: "long", year: "numeric" }
  )

  /* ---------- grid cells ---------- */

  const cells: (number | null)[] = []
  for (let i = 0; i < startDow; i++) cells.push(null)
  for (let d = 1; d <= totalDays; d++) cells.push(d)
  while (cells.length % 7 !== 0) cells.push(null)

  function getTasksForDay(day: number) {
    const key = `${currentYear}-${currentMonth}-${day}`
    return tasksByDate.get(key) ?? []
  }

  const selectedTasks = selectedDay
    ? getTasksForDay(selectedDay.getDate()).filter(
        (t) =>
          new Date(t.dueDate).getMonth() === selectedDay.getMonth() &&
          new Date(t.dueDate).getFullYear() === selectedDay.getFullYear()
      )
    : []

  /* ---------- month stats ---------- */

  const totalWeight = tasks.reduce((sum, t) => sum + t.weighting, 0)
  const monthTasks = tasks.filter((t) => {
    const d = new Date(t.dueDate)
    return d.getMonth() === currentMonth && d.getFullYear() === currentYear
  })
  const monthWeight = monthTasks.reduce((sum, t) => sum + t.weighting, 0)

  /* ---------- workload ---------- */

  const maxWeekWeight = useMemo(
    () =>
      workloadByWeek.length > 0
        ? Math.max(...workloadByWeek.map((w) => w.totalWeight))
        : 0,
    [workloadByWeek]
  )

  /* ---------- export ---------- */

  const handleExportCSV = useCallback(
    () => exportCSV(tasks, workloadByWeek),
    [tasks, workloadByWeek]
  )
  const handleExportJSON = useCallback(
    () => exportJSON(tasks, workloadByWeek),
    [tasks, workloadByWeek]
  )

  return (
    <div className="flex flex-col gap-5">
      {/* Header row */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-foreground">
            Assessment Calendar
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {monthTasks.length} assessment{monthTasks.length !== 1 ? "s" : ""}{" "}
            this month &middot; {monthWeight}% of {totalWeight}% total
          </p>
        </div>

        {/* Export dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="outline"
              size="sm"
              className="gap-1.5 rounded-lg"
            >
              <Download className="size-4" />
              <span className="hidden sm:inline">Export</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-52 rounded-xl">
            <DropdownMenuLabel className="text-xs text-muted-foreground">
              Export calendar data
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={handleExportCSV} className="gap-2 rounded-lg">
              <FileSpreadsheet className="size-4 text-accent-foreground" />
              Download as CSV
            </DropdownMenuItem>
            <DropdownMenuItem onClick={handleExportJSON} className="gap-2 rounded-lg">
              <FileJson className="size-4 text-accent-foreground" />
              Download as JSON
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Month navigation */}
      <div className="flex items-center justify-between rounded-xl border border-border bg-card p-3">
        <Button
          variant="ghost"
          size="icon"
          onClick={prevMonth}
          className="size-9 rounded-lg"
          aria-label="Previous month"
        >
          <ChevronLeft className="size-4" />
        </Button>
        <span className="text-sm font-semibold text-foreground">
          {monthLabel}
        </span>
        <Button
          variant="ghost"
          size="icon"
          onClick={nextMonth}
          className="size-9 rounded-lg"
          aria-label="Next month"
        >
          <ChevronRight className="size-4" />
        </Button>
      </div>
      {/* Legend */}
      <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
        <div className="flex items-center gap-1.5">
          <span className="flex size-5 items-center justify-center rounded-full bg-primary text-[10px] font-medium text-primary-foreground">
            22
          </span>
          <span>Today</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="size-3 rounded-sm bg-primary" />
          <span>{"Weight >= 30%"}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="size-3 rounded-sm bg-primary/80" />
          <span>{"Weight >= 20%"}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="size-3 rounded-sm bg-primary/60" />
          <span>{"Weight >= 10%"}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="size-3 rounded-sm bg-primary/40" />
          <span>{"Weight < 10%"}</span>
        </div>
      </div>
      {/* Calendar grid */}
      <div className="overflow-hidden rounded-xl border border-border bg-card">
        {/* Day name headers */}
        <div className="grid grid-cols-7 border-b border-border bg-secondary/50">
          {DAY_NAMES.map((name) => (
            <div
              key={name}
              className="px-1 py-2.5 text-center text-xs font-medium text-muted-foreground"
            >
              {name}
            </div>
          ))}
        </div>

        {/* Day cells */}
        <div className="grid grid-cols-7">
          {cells.map((day, idx) => {
            if (day === null) {
              return (
                <div
                  key={`empty-${idx}`}
                  className="min-h-[72px] border-b border-r border-border bg-muted/20 sm:min-h-[88px]"
                />
              )
            }

            const dayTasks = getTasksForDay(day)
            const hasAssessments = dayTasks.length > 0
            const today = isToday(currentYear, currentMonth, day)
            const thisDate = new Date(currentYear, currentMonth, day)
            const isSelected =
              selectedDay !== null && isSameDay(selectedDay, thisDate)
            const dayTotalWeight = dayTasks.reduce(
              (s, t) => s + t.weighting,
              0
            )

            return (
              <Tooltip key={`day-${day}`}>
                <TooltipTrigger asChild>
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedDay(isSelected ? null : thisDate)
                    }
                    className={`relative flex min-h-[72px] flex-col items-start border-b border-r border-border p-1.5 text-left transition-colors sm:min-h-[88px] sm:p-2 ${
                      isSelected
                        ? "bg-primary/5 ring-2 ring-inset ring-primary/30"
                        : hasAssessments
                          ? "bg-card hover:bg-secondary/60"
                          : "bg-card hover:bg-secondary/40"
                    }`}
                    aria-label={`${day} ${monthLabel}${hasAssessments ? `, ${dayTasks.length} assessment${dayTasks.length !== 1 ? "s" : ""}, ${dayTotalWeight}% weight` : ""}`}
                  >
                    {/* Day number */}
                    <span
                      className={`flex size-6 items-center justify-center rounded-full text-xs font-medium sm:size-7 sm:text-sm ${
                        today
                          ? "bg-primary text-primary-foreground"
                          : hasAssessments
                            ? "font-bold text-foreground"
                            : "text-foreground/80"
                      }`}
                    >
                      {day}
                    </span>

                    {/* Assessment indicators */}
                    {hasAssessments && (
                      <div className="mt-1 flex w-full flex-col gap-0.5">
                        {dayTasks.slice(0, 2).map((task) => (
                          <div
                            key={task.id}
                            className={`flex items-center gap-1 rounded-md px-1 py-0.5 ${getWeightColor(task.weighting)}`}
                          >
                            {task.isGroupWork && (
                              <Users className="size-2.5 shrink-0" />
                            )}
                            <span className="truncate text-[10px] font-medium leading-tight sm:text-xs">
                              {task.weighting > 0
                                ? `${task.weighting}%`
                                : task.name.slice(0, 8)}
                            </span>
                          </div>
                        ))}
                        {dayTasks.length > 2 && (
                          <span className="px-1 text-[10px] font-medium text-muted-foreground">
                            {`+${dayTasks.length - 2} more`}
                          </span>
                        )}
                      </div>
                    )}
                  </button>
                </TooltipTrigger>
                {hasAssessments && (
                  <TooltipContent
                    side="top"
                    className="max-w-[240px] rounded-xl px-3 py-2.5"
                  >
                    <div className="flex flex-col gap-1.5">
                      {dayTasks.map((t) => (
                        <div key={t.id} className="flex items-center justify-between gap-3">
                          <span className="truncate text-xs">{t.name}</span>
                          {t.weighting > 0 && (
                            <span className="shrink-0 text-xs font-bold tabular-nums">
                              {t.weighting}%
                            </span>
                          )}
                        </div>
                      ))}
                      {dayTotalWeight > 0 && dayTasks.length > 1 && (
                        <div className="mt-1 flex items-center justify-between border-t border-background/20 pt-1 text-[10px] font-semibold">
                          <span>Total</span>
                          <span className="tabular-nums">
                            {dayTotalWeight}%
                          </span>
                        </div>
                      )}
                    </div>
                  </TooltipContent>
                )}
              </Tooltip>
            )
          })}
        </div>
      </div>

      {/* Selected day detail panel */}
      {selectedDay && selectedTasks.length > 0 && (
        <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4">
          <h3 className="text-sm font-semibold text-foreground">
            {selectedDay.toLocaleDateString("en-AU", {
              weekday: "long",
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
          </h3>
          <div className="flex flex-col gap-2">
            {selectedTasks.map((task) => (
              <div
                key={task.id}
                className="flex items-start justify-between gap-3 rounded-lg border border-border bg-secondary/30 p-3"
              >
                <div className="flex flex-col gap-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-foreground leading-snug">
                      {task.name}
                    </span>
                    {task.isGroupWork && (
                      <Badge
                        variant="outline"
                        className="gap-1 rounded-lg border-primary/30 bg-primary/5 text-[10px] text-primary"
                      >
                        <Users className="size-2.5" />
                        Team
                      </Badge>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge
                      variant="outline"
                      className="rounded-lg text-xs"
                    >
                      {task.type}
                    </Badge>
                    <span className="flex items-center gap-1 text-xs text-muted-foreground">
                      <CalendarDays className="size-3" />
                      {new Date(task.dueDate).toLocaleDateString("en-AU", {
                        weekday: "short",
                        day: "numeric",
                        month: "short",
                      })}
                    </span>
                  </div>
                </div>
                {task.weighting > 0 && (
                  <Badge
                    variant="secondary"
                    className="shrink-0 rounded-lg font-semibold tabular-nums"
                  >
                    <Weight className="size-3" />
                    {task.weighting}%
                  </Badge>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {selectedDay && selectedTasks.length === 0 && (
        <div className="rounded-xl border border-dashed border-border bg-card/50 p-6 text-center">
          <p className="text-sm text-muted-foreground">
            No assessments due on{" "}
            {selectedDay.toLocaleDateString("en-AU", {
              weekday: "long",
              day: "numeric",
              month: "long",
            })}
            .
          </p>
        </div>
      )}




    </div>
  )
}
