import type { JurisdictionState } from "@/types/jurisdiction"

type Props = {
  state: JurisdictionState
}

export function QuickReferenceCard({ state }: Props) {
  const qr = state.quickReference
  if (!qr) return null

  const rows = [
    { label: "Small Estate Threshold", value: qr.smallEstateThreshold },
    { label: "Filing Deadline", value: qr.filingDeadline },
    { label: "Creditor Claim Period", value: qr.creditorClaimPeriod },
  ]

  return (
    <div className="border border-border rounded-lg p-4 bg-card">
      <div className="flex items-center justify-between mb-3">
        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
          Quick Reference
        </p>
        <span className="text-xs border border-border rounded-full px-2 py-0.5 text-muted-foreground">
          State-wide
        </span>
      </div>
      <div className="flex flex-col divide-y divide-secondary">
        {rows.map((row) => (
          <div key={row.label} className="flex justify-between items-start py-1.5">
            <span className="text-sm text-muted-foreground">{row.label}</span>
            <span className="text-sm font-medium text-foreground text-right ml-4">
              {row.value}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}
