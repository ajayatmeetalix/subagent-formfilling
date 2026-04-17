import { Newspaper, CreditCard, FileText } from "lucide-react"
import { formatProse } from "@/lib/jurisdictionUtils"

type Props = {
  localRequirements: string | null
  paymentMethods: string | null
  publicationNewspaper: string | null
}

type ParsedItem = {
  label: string | null
  content: string
}

// Pre-process scraped text to fix common concatenation issues where a header
// is smooshed into the next sentence, e.g. "ProceduresE-Filing:" -> "Procedures. E-Filing:"
function preprocessRequirements(text: string): string {
  return text
    // Insert sentence break when "Procedures" is directly followed by a capital letter
    .replace(/Procedures([A-Z])/g, "Procedures. $1")
    // Same pattern for other common scraped header endings
    .replace(/Requirements([A-Z])/g, "Requirements. $1")
    .replace(/Rules([A-Z])/g, "Rules. $1")
}

// Parse "Label: content" pattern at the start of a sentence.
// Label is 1-5 words of Title Case, possibly with hyphens or slashes.
function parseItems(paragraphs: string[]): ParsedItem[] {
  const labelPattern = /^([A-Z][A-Za-z]+(?:[\s/-][A-Za-z]+){0,4}):\s+(.+)$/

  return paragraphs.map((p) => {
    const match = p.match(labelPattern)
    if (match) {
      return { label: match[1].trim(), content: match[2].trim() }
    }
    return { label: null, content: p.trim() }
  })
}

export function LocalRequirementsCard({
  localRequirements,
  paymentMethods,
  publicationNewspaper,
}: Props) {
  const hasContent = localRequirements || paymentMethods || publicationNewspaper
  if (!hasContent) return null

  const requirementItems = localRequirements
    ? parseItems(formatProse(preprocessRequirements(localRequirements)))
    : []

  // Split the first "leading header" item (one without a colon label) from the rest.
  // Typically this is the "XXX County-Specific Procedures" intro line.
  const leadingHeader =
    requirementItems.length > 0 && !requirementItems[0].label && /Procedures$/i.test(requirementItems[0].content.replace(/\.$/, ""))
      ? requirementItems[0].content.replace(/\.$/, "")
      : null
  const listItems = leadingHeader ? requirementItems.slice(1) : requirementItems

  return (
    <div className="border border-border rounded-lg p-5 bg-card">
      <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-4">
        Local Requirements
      </p>
      <div className="flex flex-col gap-5">
        {requirementItems.length > 0 && (
          <div className="flex items-start gap-3">
            <FileText size={16} className="text-primary shrink-0 mt-0.5" />
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-3">
                Requirements
              </p>

              {leadingHeader && (
                <p className="text-sm font-medium text-foreground mb-3">{leadingHeader}</p>
              )}

              <ul className="flex flex-col gap-2.5">
                {listItems.map((item, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-2.5 text-sm leading-relaxed"
                  >
                    <span
                      className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary/60"
                      aria-hidden="true"
                    />
                    <span className="text-foreground/90">
                      {item.label && (
                        <span className="font-semibold text-foreground">
                          {item.label}:{" "}
                        </span>
                      )}
                      {item.content}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {paymentMethods && (
          <div className="flex items-start gap-3 pt-3 border-t border-border">
            <CreditCard size={16} className="text-primary shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-1.5">
                Payment Methods
              </p>
              <p className="text-sm text-foreground/90 leading-relaxed">{paymentMethods}</p>
            </div>
          </div>
        )}

        {publicationNewspaper && (
          <div className="flex items-start gap-3 pt-3 border-t border-border">
            <Newspaper size={16} className="text-primary shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-1.5">
                Publication Newspaper
              </p>
              <p className="text-sm text-foreground/90 leading-relaxed">{publicationNewspaper}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
