import { ClipboardList } from "lucide-react"

export function EmptyState() {
  return (
    <div className="flex h-full flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card/50 p-12 text-center">
      <div className="flex size-16 items-center justify-center rounded-2xl bg-secondary text-muted-foreground">
        <ClipboardList className="size-8" />
      </div>
      <h3 className="mt-5 text-lg font-semibold text-foreground">
        No tasks yet
      </h3>
      <p className="mt-2 max-w-xs text-sm leading-relaxed text-muted-foreground">
        Paste your syllabus or assessment schedule on the left and hit
        &quot;Slice Syllabus&quot; to generate your task list.
      </p>
    </div>
  )
}
