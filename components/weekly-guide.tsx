"use client"

import { useState } from "react"
import {
  BookOpen,
  ChevronDown,
  ChevronRight,
  CheckSquare,
  FileText,
  Wrench,
} from "lucide-react"
import { Checkbox } from "@/components/ui/checkbox"
import { Badge } from "@/components/ui/badge"
import type { WeeklyItem } from "@/lib/types"

interface WeeklyGuideProps {
  weeks: WeeklyItem[]
}

export function WeeklyGuide({ weeks }: WeeklyGuideProps) {
  const [checkedItems, setCheckedItems] = useState<Set<string>>(new Set())
  const [expandedWeeks, setExpandedWeeks] = useState<Set<number>>(() => {
    // Auto-expand the first 2 weeks
    const initial = new Set<number>()
    weeks.slice(0, 2).forEach((w) => initial.add(w.week))
    return initial
  })

  function toggleExpand(week: number) {
    setExpandedWeeks((prev) => {
      const next = new Set(prev)
      if (next.has(week)) next.delete(week)
      else next.add(week)
      return next
    })
  }

  function toggleChecked(key: string) {
    setCheckedItems((prev) => {
      const next = new Set(prev)
      if (next.has(key)) next.delete(key)
      else next.add(key)
      return next
    })
  }

  // Count total items and checked items
  const totalItems = weeks.reduce(
    (sum, w) => sum + w.readings.length + w.preparation.length,
    0
  )
  const completedItems = checkedItems.size
  const progressPercent =
    totalItems > 0 ? Math.round((completedItems / totalItems) * 100) : 0

  return (
    <div className="flex flex-col gap-4">
      {/* Header */}
      <div>
        <h2 className="text-lg font-semibold text-foreground">
          Weekly Survival Guide
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          {completedItems} of {totalItems} items completed ({progressPercent}%)
        </p>
      </div>

      {/* Progress bar */}
      <div className="h-2 w-full overflow-hidden rounded-full bg-secondary">
        <div
          className="h-full rounded-full bg-accent transition-all duration-500 ease-out"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      {/* Week accordion */}
      <div className="flex flex-col gap-2">
        {weeks.map((week) => {
          const isExpanded = expandedWeeks.has(week.week)
          const weekReadings = week.readings.map(
            (_, i) => `w${week.week}-r${i}`
          )
          const weekPrep = week.preparation.map(
            (_, i) => `w${week.week}-p${i}`
          )
          const allWeekKeys = [...weekReadings, ...weekPrep]
          const checkedInWeek = allWeekKeys.filter((k) =>
            checkedItems.has(k)
          ).length
          const totalInWeek = allWeekKeys.length
          const isWeekComplete =
            totalInWeek > 0 && checkedInWeek === totalInWeek

          return (
            <div
              key={week.week}
              className={`overflow-hidden rounded-2xl border transition-colors ${
                isWeekComplete
                  ? "border-accent/30 bg-accent/5"
                  : "border-border bg-card"
              }`}
            >
              {/* Week header */}
              <button
                type="button"
                onClick={() => toggleExpand(week.week)}
                className="flex w-full items-center gap-3 p-4 text-left hover:bg-secondary/40 transition-colors"
              >
                <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  {isExpanded ? (
                    <ChevronDown className="size-4" />
                  ) : (
                    <ChevronRight className="size-4" />
                  )}
                </div>
                <div className="flex flex-1 flex-col">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-foreground">
                      Week {week.week}
                    </span>
                    {isWeekComplete && (
                      <Badge
                        variant="secondary"
                        className="rounded-lg text-[10px] bg-accent/15 text-accent-foreground"
                      >
                        <CheckSquare className="size-3" />
                        Done
                      </Badge>
                    )}
                    {!isWeekComplete && totalInWeek > 0 && (
                      <span className="text-xs text-muted-foreground">
                        {checkedInWeek}/{totalInWeek}
                      </span>
                    )}
                  </div>
                  <span className="text-sm text-muted-foreground leading-snug">
                    {week.topic}
                  </span>
                </div>
              </button>

              {/* Expanded content */}
              {isExpanded && (
                <div className="flex flex-col gap-4 border-t border-border px-4 py-4">
                  {/* Readings */}
                  {week.readings.length > 0 && (
                    <div className="flex flex-col gap-2">
                      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                        <BookOpen className="size-3.5" />
                        Readings
                      </div>
                      <div className="flex flex-col gap-1.5">
                        {week.readings.map((reading, i) => {
                          const key = `w${week.week}-r${i}`
                          const done = checkedItems.has(key)
                          return (
                            <label
                              key={key}
                              className={`flex cursor-pointer items-start gap-3 rounded-xl px-3 py-2.5 transition-colors hover:bg-secondary/50 ${
                                done ? "opacity-60" : ""
                              }`}
                            >
                              <Checkbox
                                checked={done}
                                onCheckedChange={() => toggleChecked(key)}
                                className="mt-0.5 size-4 rounded"
                              />
                              <div className="flex items-start gap-2">
                                <FileText className="mt-0.5 size-3.5 shrink-0 text-muted-foreground" />
                                <span
                                  className={`text-sm leading-relaxed text-foreground ${
                                    done ? "line-through" : ""
                                  }`}
                                >
                                  {reading}
                                </span>
                              </div>
                            </label>
                          )
                        })}
                      </div>
                    </div>
                  )}

                  {/* Preparation */}
                  {week.preparation.length > 0 && (
                    <div className="flex flex-col gap-2">
                      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                        <Wrench className="size-3.5" />
                        Preparation
                      </div>
                      <div className="flex flex-col gap-1.5">
                        {week.preparation.map((task, i) => {
                          const key = `w${week.week}-p${i}`
                          const done = checkedItems.has(key)
                          return (
                            <label
                              key={key}
                              className={`flex cursor-pointer items-start gap-3 rounded-xl px-3 py-2.5 transition-colors hover:bg-secondary/50 ${
                                done ? "opacity-60" : ""
                              }`}
                            >
                              <Checkbox
                                checked={done}
                                onCheckedChange={() => toggleChecked(key)}
                                className="mt-0.5 size-4 rounded"
                              />
                              <span
                                className={`text-sm leading-relaxed text-foreground ${
                                  done ? "line-through" : ""
                                }`}
                              >
                                {task}
                              </span>
                            </label>
                          )
                        })}
                      </div>
                    </div>
                  )}

                  {/* Empty week */}
                  {week.readings.length === 0 &&
                    week.preparation.length === 0 && (
                      <p className="py-2 text-center text-sm text-muted-foreground">
                        No readings or prep tasks for this week.
                      </p>
                    )}
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
