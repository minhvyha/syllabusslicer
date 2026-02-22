"use client"

import { Sparkles } from "lucide-react"
import { Button } from "@/components/ui/button"

interface SyllabusInputProps {
  value: string
  onChange: (value: string) => void
  onSlice: () => void
  isLoading: boolean
}

export function SyllabusInput({
  value,
  onChange,
  onSlice,
  isLoading,
}: SyllabusInputProps) {
  return (
    <div className="flex flex-col gap-4">
      <div>
        <h2 className="text-lg font-semibold text-foreground">
          Paste Your Syllabus
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Copy and paste your assessment schedule, unit guide, or syllabus text
          below.
        </p>
      </div>

      <div className="relative">
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Paste your Assessment Schedule or Syllabus text here..."
          className="min-h-[320px] w-full resize-none rounded-2xl border border-border bg-secondary/50 p-5 text-sm leading-relaxed text-foreground placeholder:text-muted-foreground/60 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all"
        />
      </div>

      <Button
        onClick={onSlice}
        disabled={!value.trim() || isLoading}
        size="lg"
        className="w-full rounded-xl py-6 text-base font-semibold shadow-md hover:shadow-lg transition-shadow"
      >
        <Sparkles className="size-5" />
        {isLoading ? "Slicing..." : "Slice Syllabus"}
      </Button>
    </div>
  )
}
