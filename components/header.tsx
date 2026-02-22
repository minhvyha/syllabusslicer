import { Sparkles, Scissors } from "lucide-react"

export function Header() {
  return (
    <header className="border-b border-border bg-card">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <div className="flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-xl bg-primary text-primary-foreground">
            <Scissors className="size-5" />
          </div>
          <div>
            <h1 className="flex items-center gap-1.5 text-xl font-bold tracking-tight text-foreground">
              SyllabusSlicer
              <Sparkles className="size-4 text-primary" />
            </h1>
            <p className="text-sm text-muted-foreground">
              Turn messy unit guides into actionable tasks.
            </p>
          </div>
        </div>
      </div>
    </header>
  )
}
