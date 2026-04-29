import type { CountyFilingStep } from "@/types/jurisdiction"

type Props = {
  steps: CountyFilingStep[]
}

type ParsedSubStep = {
  number: number
  paragraphs: string[]
}

/**
 * The scraped `detail` strings are frequently run-together prose that lost
 * spaces during extraction (e.g. `will)Original`, `certificateProposed`).
 * This restores the most common missing-space patterns so downstream parsing
 * and reading work correctly.
 */
function normalizeText(text: string): string {
  return text
    .replace(/\)([A-Z])/g, ") $1")
    .replace(/([a-z])([A-Z][a-z]{2,})/g, "$1 $2")
    .replace(/\s+/g, " ")
    .trim()
}

/**
 * Splits a sub-step body into paragraphs at definition-list pivots like
 * "Independent Administration (most common): ..." which appear in-line in
 * the source data without line breaks.
 */
function splitParagraphs(text: string): string[] {
  const parts = text
    .split(/\s+(?=[A-Z][\w'-]+(?:\s+[A-Z][\w'-]+){0,3}\s*(?:\([^)]+\))?\s*:)/)
    .map((s) => s.trim())
    .filter(Boolean)
  return parts.length > 1 ? parts : [text]
}

/**
 * The county `detail` field often contains an entire "Step 1: ... Step 2: ..."
 * sequence concatenated into a single string. We split on those inline
 * markers so each sub-step can be rendered as its own row.
 */
function parseSubSteps(detail: string): ParsedSubStep[] {
  const cleaned = normalizeText(detail)
  const matches = Array.from(
    cleaned.matchAll(/Step\s+(\d+):\s*([\s\S]*?)(?=\s*Step\s+\d+:|$)/g),
  )
  if (matches.length === 0) return []
  return matches.map((m) => ({
    number: Number.parseInt(m[1], 10),
    paragraphs: splitParagraphs(m[2].trim()),
  }))
}

export function FilingStepsCard({ steps }: Props) {
  if (steps.length === 0) return null

  return (
    <div className="rounded-lg border border-border bg-card p-5">
      <p className="text-overline text-muted-foreground mb-4">Filing Steps</p>

      <div className="flex flex-col gap-6">
        {steps.map((item, i) => {
          const subSteps = parseSubSteps(item.detail)

          return (
            <div key={i} className="flex flex-col gap-4">
              <h3 className="font-serif text-xl text-foreground">{item.step}</h3>

              {subSteps.length > 0 ? (
                <ol className="flex flex-col gap-3">
                  {subSteps.map((sub) => (
                    <li
                      key={sub.number}
                      className="rounded-md border border-border bg-background p-4"
                    >
                      <div className="flex gap-4">
                        <span
                          aria-hidden="true"
                          className="flex-shrink-0 inline-flex h-8 w-8 items-center justify-center rounded-full bg-primary font-sans text-sm font-semibold text-primary-foreground"
                        >
                          {sub.number}
                        </span>
                        <div className="flex flex-1 flex-col gap-2 min-w-0 pt-1">
                          <p className="text-overline text-muted-foreground">
                            {`Step ${sub.number}`}
                          </p>
                          <div className="flex flex-col gap-2">
                            {sub.paragraphs.map((p, pi) => (
                              <p
                                key={pi}
                                className="text-sm leading-relaxed text-foreground"
                              >
                                {p}
                              </p>
                            ))}
                          </div>
                        </div>
                      </div>
                    </li>
                  ))}
                </ol>
              ) : (
                item.detail && (
                  <p className="text-sm leading-relaxed text-foreground">
                    {normalizeText(item.detail)}
                  </p>
                )
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
