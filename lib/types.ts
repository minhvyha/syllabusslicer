export interface Task {
  id: string
  name: string
  dueDate: string
  weighting: number
  type: string
  isGroupWork: boolean
}

export interface WeeklyItem {
  week: number
  topic: string
  readings: string[]
  preparation: string[]
}

export interface LatePolicy {
  penaltyPerDay: number
  maxLateDays: number
  details: string
}

export interface Contact {
  role: string
  name: string
  email: string
  phone: string
  office: string
  consultationHours: string
}

export interface Resources {
  textbooks: string[]
  software: string[]
  links: string[]
}

export interface WorkloadWeek {
  weekNumber: number
  weekStart: string
  totalWeight: number
  taskCount: number
  taskNames: string[]
}

export interface SyllabusData {
  tasks: Task[]
  weeklySchedule: WeeklyItem[]
  latePolicy: LatePolicy
  contacts: Contact[]
  resources: Resources
  workloadByWeek: WorkloadWeek[]
}
