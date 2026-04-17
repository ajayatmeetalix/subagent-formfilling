import type { CountyFilingStep } from "@/types/jurisdiction"

type Props = {
  steps: CountyFilingStep[]
}

export function FilingStepsCard({ steps }: Props) {
  if (steps.length === 0) return null

  return (
    <div className="border border-border rounded-lg p-5 bg-card">
      <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-4">
        Filing Steps
      </p>
      <ol className="flex flex-col gap-5">
        {steps.map((item, i) => (
          <li key={i} className="flex gap-4">
            <span className="flex-shrink-0 w-7 h-7 rounded-full bg-primary/10 text-primary text-sm font-semibold flex items-center justify-center">
              {i + 1}
            </span>
            <div className="flex-1 pt-0.5">
              <p className="text-sm font-semibold text-foreground mb-1.5">{item.step}</p>
              {item.detail && (
                <p className="text-sm text-secondary-foreground/80 leading-relaxed">{item.detail}</p>
              )}
            </div>
          </li>
        ))}
      </ol>
    </div>
  )
}
