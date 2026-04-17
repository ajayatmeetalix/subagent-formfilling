import { Newspaper, CreditCard, FileText } from "lucide-react"
import { formatProse } from "@/lib/jurisdictionUtils"

type Props = {
  localRequirements: string | null
  paymentMethods: string | null
  publicationNewspaper: string | null
}

export function LocalRequirementsCard({
  localRequirements,
  paymentMethods,
  publicationNewspaper,
}: Props) {
  const hasContent = localRequirements || paymentMethods || publicationNewspaper
  if (!hasContent) return null

  const requirementParagraphs = localRequirements ? formatProse(localRequirements) : []

  return (
    <div className="border border-border rounded-lg p-5 bg-card">
      <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-4">
        Local Requirements
      </p>
      <div className="flex flex-col gap-5">
        {requirementParagraphs.length > 0 && (
          <div className="flex items-start gap-3">
            <FileText size={16} className="text-primary shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-2">Requirements</p>
              <div className="flex flex-col gap-3">
                {requirementParagraphs.map((p, i) => (
                  <p key={i} className="text-sm text-secondary-foreground/90 leading-relaxed">{p}</p>
                ))}
              </div>
            </div>
          </div>
        )}

        {paymentMethods && (
          <div className="flex items-start gap-3 pt-3 border-t border-border">
            <CreditCard size={16} className="text-primary shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-1.5">Payment Methods</p>
              <p className="text-sm text-secondary-foreground/90 leading-relaxed">{paymentMethods}</p>
            </div>
          </div>
        )}

        {publicationNewspaper && (
          <div className="flex items-start gap-3 pt-3 border-t border-border">
            <Newspaper size={16} className="text-primary shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-1.5">Publication Newspaper</p>
              <p className="text-sm text-secondary-foreground/90 leading-relaxed">{publicationNewspaper}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
