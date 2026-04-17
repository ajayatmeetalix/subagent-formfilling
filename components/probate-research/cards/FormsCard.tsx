import { FileText, ExternalLink } from "lucide-react"
import type { CountyForm } from "@/types/jurisdiction"
import { cleanUrl } from "@/lib/jurisdictionUtils"

type Props = {
  forms: CountyForm[]
}

export function FormsCard({ forms }: Props) {
  if (forms.length === 0) return null

  return (
    <div className="border border-border rounded-lg p-4 bg-card">
      <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3">
        Forms
      </p>
      <div className="flex flex-col">
        {forms.map((form, i) => {
          const href = cleanUrl(form.url)
          return (
            <div key={i}>
              <div className="py-2">
                <div className="flex items-start gap-2">
                  <FileText size={14} className="text-muted-foreground shrink-0 mt-0.5" />
                  <div className="flex-1 min-w-0">
                    {href ? (
                      <a
                        href={href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm font-medium text-primary hover:underline inline-flex items-center gap-1"
                      >
                        {form.name}
                        <ExternalLink size={11} className="shrink-0" />
                      </a>
                    ) : (
                      <p className="text-sm font-medium text-foreground">{form.name}</p>
                    )}
                    {form.description && (
                      <p className="text-xs text-muted-foreground mt-0.5">{form.description}</p>
                    )}
                  </div>
                </div>
              </div>
              {i < forms.length - 1 && <hr className="border-secondary" />}
            </div>
          )
        })}
      </div>
    </div>
  )
}
