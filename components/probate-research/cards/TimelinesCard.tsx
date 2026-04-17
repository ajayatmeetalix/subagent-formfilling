type Props = {
  timelines: string[]
}

export function TimelinesCard({ timelines }: Props) {
  if (timelines.length === 0) return null

  return (
    <div className="border border-border rounded-lg p-4 bg-card">
      <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3">
        Estimated Timelines
      </p>
      <div className="flex flex-col">
        {timelines.map((value, i) => (
          <div key={i}>
            <div className="py-2">
              <p className="text-sm text-foreground">{value}</p>
            </div>
            {i < timelines.length - 1 && <hr className="border-secondary" />}
          </div>
        ))}
      </div>
    </div>
  )
}
