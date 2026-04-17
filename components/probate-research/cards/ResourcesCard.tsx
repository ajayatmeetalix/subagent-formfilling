import { ExternalLink } from "lucide-react"
import type { CountyResource } from "@/types/jurisdiction"

type Props = {
  resources: CountyResource[]
}

export function ResourcesCard({ resources }: Props) {
  if (resources.length === 0) return null

  return (
    <div className="border border-border rounded-lg p-4 bg-card">
      <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3">
        Resources
      </p>
      <nav className="flex flex-col">
        {resources.map((resource) => (
          <a
            key={resource.url}
            href={resource.url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-between py-1.5 text-sm text-foreground hover:text-primary transition-colors group"
          >
            <span>{resource.label}</span>
            <ExternalLink
              size={12}
              className="text-muted-foreground group-hover:text-primary shrink-0 ml-2"
            />
          </a>
        ))}
      </nav>
    </div>
  )
}
