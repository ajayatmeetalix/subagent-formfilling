import { Zap } from "lucide-react"

type Props = {
  efilingRequired: boolean | null
  variant?: "icon-only" | "full"
}

export function EfilingChip({ efilingRequired, variant = "full" }: Props) {
  if (variant === "icon-only") {
    return efilingRequired === true ? (
      <Zap size={12} className="text-accent-foreground" />
    ) : null
  }

  if (efilingRequired === true) {
    return (
      <span className="text-xs bg-accent/30 text-accent-foreground border border-accent rounded-full px-2 py-0.5 inline-flex items-center gap-1">
        <Zap size={10} />
        E-Filing Required
      </span>
    )
  }

  if (efilingRequired === false) {
    return (
      <span className="text-xs border border-border rounded-full px-2 py-0.5 text-muted-foreground">
        E-Filing Not Required
      </span>
    )
  }

  return (
    <span className="text-xs border border-border rounded-full px-2 py-0.5 text-muted-foreground">
      E-Filing Status Unknown
    </span>
  )
}
