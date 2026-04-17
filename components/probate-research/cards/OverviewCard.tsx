import { formatProse } from "@/lib/jurisdictionUtils"

type Props = {
  overview: string
}

export function OverviewCard({ overview }: Props) {
  const paragraphs = formatProse(overview)
  if (paragraphs.length === 0) return null

  return (
    <div className="border border-border rounded-lg p-4 bg-card">
      <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3">
        Overview
      </p>
      <div className="flex flex-col gap-2">
        {paragraphs.map((p, i) => (
          <p key={i} className="text-sm text-foreground leading-relaxed">{p}</p>
        ))}
      </div>
    </div>
  )
}
