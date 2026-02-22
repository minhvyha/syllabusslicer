import { GoogleGenAI } from "@google/genai"
import { NextResponse } from "next/server"

const ai = new GoogleGenAI({ apiKey: process.env.GOOGLE_GENAI_API_KEY! })

const SYSTEM_PROMPT = `You are a syllabus parser. Given raw syllabus or unit guide text, extract ALL of the following into a single JSON object.

Return ONLY a valid JSON object with these top-level keys:

1. "tasks": an array of assessment objects, each with:
   - "name": string (assessment name)
   - "dueDate": string (ISO date YYYY-MM-DD, infer year as 2026 if not specified)
   - "weighting": number (percentage, e.g. 20 for 20%)
   - "type": string (one of: "Written Report", "Presentation", "Exam", "Quiz", "Lab", "Project", "Participation", "Other")
   - "isGroupWork": boolean (true if the task involves group/team work)

2. "weeklySchedule": an array of week objects, each with:
   - "week": number (week number)
   - "topic": string (lecture/topic title)
   - "readings": string[] (required readings for that week)
   - "preparation": string[] (tutorial prep tasks, lab tasks, things to install, etc.)

3. "latePolicy": an object with:
   - "penaltyPerDay": number (percentage deduction per day late, e.g. 5 for 5%)
   - "maxLateDays": number (maximum days late allowed before 0 marks, use 0 if not specified)
   - "details": string (the full raw policy text, summarized)

4. "contacts": an array of contact objects, each with:
   - "role": string (e.g. "Unit Convenor", "Tutor", "Lecturer")
   - "name": string
   - "email": string (or empty string if not found)
   - "phone": string (or empty string if not found)
   - "office": string (office location or empty string)
   - "consultationHours": string (or empty string)

5. "resources": an object with:
   - "textbooks": string[] (required textbook titles)
   - "software": string[] (required software / tools)
   - "links": string[] (important URLs mentioned)

Rules:
- If a section has no data, return an empty array or object with zeroes.
- If a due date is vague (e.g. "Week 5"), estimate a reasonable date starting from 2026-02-23 as Week 1.
- If weighting is not specified, use 0.
- For isGroupWork, look for keywords like "group", "team", "collaborative", "partner".
- Return ONLY valid JSON, no markdown fences, no commentary.`

export async function POST(request: Request) {
  try {
    const { text } = await request.json()

    if (!text || typeof text !== "string" || text.trim().length === 0) {
      return NextResponse.json(
        { error: "Please provide syllabus text to parse." },
        { status: 400 }
      )
    }

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: [
        {
          role: "user",
          parts: [
            { text: SYSTEM_PROMPT },
            { text: `\n\nHere is the syllabus text:\n\n${text}` },
          ],
        },
      ],
    })

    const raw = response.text ?? ""
    const cleaned = raw
      .replace(/^```json\s*/i, "")
      .replace(/^```\s*/i, "")
      .replace(/\s*```$/i, "")
      .trim()

    const parsed = JSON.parse(cleaned)

    if (typeof parsed !== "object" || parsed === null) {
      return NextResponse.json(
        { error: "AI returned an unexpected format." },
        { status: 500 }
      )
    }

    // Sanitize tasks
    const tasks = Array.isArray(parsed.tasks)
      ? parsed.tasks.map((t: Record<string, unknown>, i: number) => ({
          id: String(i + 1),
          name: String(t.name ?? "Untitled Assessment"),
          dueDate: String(t.dueDate ?? ""),
          weighting: Number(t.weighting ?? 0),
          type: String(t.type ?? "Other"),
          isGroupWork: Boolean(t.isGroupWork ?? false),
        }))
      : []

    // Sanitize weekly schedule
    const weeklySchedule = Array.isArray(parsed.weeklySchedule)
      ? parsed.weeklySchedule.map((w: Record<string, unknown>) => ({
          week: Number(w.week ?? 0),
          topic: String(w.topic ?? ""),
          readings: Array.isArray(w.readings)
            ? w.readings.map(String)
            : [],
          preparation: Array.isArray(w.preparation)
            ? w.preparation.map(String)
            : [],
        }))
      : []

    // Sanitize late policy
    const lp = parsed.latePolicy ?? {}
    const latePolicy = {
      penaltyPerDay: Number(lp.penaltyPerDay ?? 0),
      maxLateDays: Number(lp.maxLateDays ?? 0),
      details: String(lp.details ?? ""),
    }

    // Sanitize contacts
    const contacts = Array.isArray(parsed.contacts)
      ? parsed.contacts.map((c: Record<string, unknown>) => ({
          role: String(c.role ?? ""),
          name: String(c.name ?? ""),
          email: String(c.email ?? ""),
          phone: String(c.phone ?? ""),
          office: String(c.office ?? ""),
          consultationHours: String(c.consultationHours ?? ""),
        }))
      : []

    // Sanitize resources
    const res = parsed.resources ?? {}
    const resources = {
      textbooks: Array.isArray(res.textbooks)
        ? res.textbooks.map(String)
        : [],
      software: Array.isArray(res.software)
        ? res.software.map(String)
        : [],
      links: Array.isArray(res.links) ? res.links.map(String) : [],
    }

    // Compute workload by ISO week
    const workloadMap = new Map<
      string,
      { weekNumber: number; weekStart: string; totalWeight: number; taskCount: number; taskNames: string[] }
    >()

    for (const t of tasks) {
      const d = new Date(t.dueDate)
      if (isNaN(d.getTime())) continue
      // Get Monday of that week
      const day = d.getDay()
      const diff = d.getDate() - day + (day === 0 ? -6 : 1)
      const monday = new Date(d)
      monday.setDate(diff)
      const key = monday.toISOString().slice(0, 10)
      // Compute ISO week number
      const janFirst = new Date(monday.getFullYear(), 0, 1)
      const weekNum = Math.ceil(
        ((monday.getTime() - janFirst.getTime()) / 86400000 + janFirst.getDay() + 1) / 7
      )
      const existing = workloadMap.get(key) ?? {
        weekNumber: weekNum,
        weekStart: key,
        totalWeight: 0,
        taskCount: 0,
        taskNames: [],
      }
      existing.totalWeight += Number(t.weighting)
      existing.taskCount += 1
      existing.taskNames.push(String(t.name))
      workloadMap.set(key, existing)
    }

    const workloadByWeek = Array.from(workloadMap.values()).sort(
      (a, b) => a.weekStart.localeCompare(b.weekStart)
    )

    return NextResponse.json({
      tasks,
      weeklySchedule,
      latePolicy,
      contacts,
      resources,
      workloadByWeek,
    })
  } catch (err) {
    console.error("Parse syllabus error:", err)
    return NextResponse.json(
      {
        error:
          err instanceof SyntaxError
            ? "AI returned invalid JSON. Please try again."
            : "Something went wrong. Please try again.",
      },
      { status: 500 }
    )
  }
}
