import { formatProse } from "@/lib/jurisdictionUtils"

type Props = {
  overview: string
}

export function OverviewCard({ overview }: Props) {
  const paragraphs = formatProse(overview)
  if (paragraphs.length === 0) return null

  return (
    <div className="border border-border rounded-lg p-5 bg-card">
      <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-4">
        Overview
      </p>
      <div className="flex flex-col gap-3">
        {paragraphs.map((p, i) => (
          <p key={i} className="text-sm text-secondary-foreground/90 leading-relaxed">{p}</p>
        ))}
      </div>
    </div>
  )
}
