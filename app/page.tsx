"use client"

import { useState } from "react"
import { List, CalendarDays, BookOpenCheck } from "lucide-react"
import { Header } from "@/components/header"
import { SyllabusInput } from "@/components/syllabus-input"
import { TaskList } from "@/components/task-list"
import { AssessmentCalendar } from "@/components/assessment-calendar"
import { WeeklyGuide } from "@/components/weekly-guide"
import { UnitInfoModal } from "@/components/unit-info-modal"
import { EmptyState } from "@/components/empty-state"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import type { SyllabusData } from "@/lib/types"

export default function Home() {
  const [syllabusText, setSyllabusText] = useState("")
  const [data, setData] = useState<SyllabusData | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [hasSliced, setHasSliced] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSlice() {
    setIsLoading(true)
    setError(null)

    try {
      const res = await fetch("/api/parse-syllabus", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: syllabusText }),
      })

      const json = await res.json()

      if (!res.ok) {
        setError(json.error ?? "Something went wrong.")
        return
      }

      setData({
        tasks: json.tasks ?? [],
        weeklySchedule: json.weeklySchedule ?? [],
        latePolicy: json.latePolicy ?? {
          penaltyPerDay: 0,
          maxLateDays: 0,
          details: "",
        },
        contacts: json.contacts ?? [],
        resources: json.resources ?? {
          textbooks: [],
          software: [],
          links: [],
        },
        workloadByWeek: json.workloadByWeek ?? [],
      })
      setHasSliced(true)
    } catch {
      setError("Failed to connect. Please try again.")
    } finally {
      setIsLoading(false)
    }
  }

  const hasTasks = data && data.tasks.length > 0
  const hasWeekly = data && data.weeklySchedule.length > 0
  const hasUnitInfo =
    data &&
    (data.contacts.length > 0 ||
      data.resources.textbooks.length > 0 ||
      data.resources.software.length > 0 ||
      data.resources.links.length > 0)

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="mx-auto max-w-6xl px-6 py-8">
        <div className="grid gap-8 lg:grid-cols-2 lg:gap-10">
          {/* Left: Input */}
          <section>
            <SyllabusInput
              value={syllabusText}
              onChange={setSyllabusText}
              onSlice={handleSlice}
              isLoading={isLoading}
            />
            {error && (
              <div className="mt-3 rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">
                {error}
              </div>
            )}
          </section>

          {/* Right: Output */}
          <section className="min-h-[400px]">
            {isLoading ? (
              <div className="flex h-full flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card/50 p-12 text-center">
                <div className="size-10 animate-spin rounded-full border-4 border-secondary border-t-primary" />
                <p className="mt-4 text-sm font-medium text-muted-foreground">
                  Slicing your syllabus...
                </p>
              </div>
            ) : hasSliced && data ? (
              <div className="flex flex-col gap-4">
                {/* Unit Info button - floats next to tabs */}
                <Tabs defaultValue="list" className="gap-4">
                  <div className="flex items-center gap-2">
                    <TabsList className="flex-1 rounded-xl">
                      <TabsTrigger
                        value="list"
                        className="gap-1.5 rounded-lg"
                      >
                        <List className="size-4" />
                        Tasks
                      </TabsTrigger>
                      <TabsTrigger
                        value="calendar"
                        className="gap-1.5 rounded-lg"
                      >
                        <CalendarDays className="size-4" />
                        Calendar
                      </TabsTrigger>
                      {hasWeekly && (
                        <TabsTrigger
                          value="weekly"
                          className="gap-1.5 rounded-lg"
                        >
                          <BookOpenCheck className="size-4" />
                          <span className="hidden sm:inline">Weekly</span>
                        </TabsTrigger>
                      )}
                    </TabsList>
                    {hasUnitInfo && (
                      <UnitInfoModal
                        contacts={data.contacts}
                        resources={data.resources}
                      />
                    )}
                  </div>

                  <TabsContent value="list">
                    {hasTasks ? (
                      <TaskList
                        tasks={data.tasks}
                        latePolicy={data.latePolicy}
                      />
                    ) : (
                      <div className="rounded-xl border border-dashed border-border bg-card/50 p-8 text-center">
                        <p className="text-sm text-muted-foreground">
                          No assessments found in this syllabus.
                        </p>
                      </div>
                    )}
                  </TabsContent>

                  <TabsContent value="calendar">
                    {hasTasks ? (
                      <AssessmentCalendar
                        tasks={data.tasks}
                        workloadByWeek={data.workloadByWeek}
                      />
                    ) : (
                      <div className="rounded-xl border border-dashed border-border bg-card/50 p-8 text-center">
                        <p className="text-sm text-muted-foreground">
                          No assessment dates to display.
                        </p>
                      </div>
                    )}
                  </TabsContent>

                  {hasWeekly && (
                    <TabsContent value="weekly">
                      <WeeklyGuide weeks={data.weeklySchedule} />
                    </TabsContent>
                  )}
                </Tabs>
              </div>
            ) : (
              <EmptyState />
            )}
          </section>
        </div>
      </main>
    </div>
  )
}
