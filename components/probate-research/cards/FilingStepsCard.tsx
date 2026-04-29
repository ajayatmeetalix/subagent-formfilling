import type { CountyFilingStep } from "@/types/jurisdiction"

type Props = {
  steps: CountyFilingStep[]
}

type ParsedStep = {
  number: number
  title?: string
  body: string
}

type Block =
  | { kind: "p"; text: string }
  | { kind: "dl"; term: string; description: string }
  | { kind: "header"; term: string }

/**
 * The scraped `detail` payload commonly arrives as one wall of text where
 * bullet boundaries were dropped. Restore them using a small set of *safe*
 * heuristics tied to punctuation/casing tells in the source data.
 *
 *   1. Period directly followed by a capital letter (no space) → boundary.
 *   2. Closing paren directly followed by a capital letter → boundary.
 *   3. Long lowercase run welded to a TitleCase word → boundary.
 *   4. Sentence boundary (". " followed by capital) → paragraph break.
 *   5. A label that immediately follows another label (": " followed by a
 *      short TitleCase chain ending in another colon) → paragraph break.
 *
 * We deliberately do NOT try to detect inline labels mid-sentence because
 * that fires inside legitimate phrases like "the Type of Administration
 * Independent Administration (most common)" and shreds them word-by-word.
 */
function normalizeBody(text: string): string {
  if (!text) return ""
  let s = text.trim()

  // 1. ".Capital" — concatenated sentence boundary.
  s = s.replace(/\.([A-Z])/g, ".\n\n$1")

  // 2. ")Capital" — concatenated bullet boundary.
  s = s.replace(/\)([A-Z])/g, ")\n\n$1")

  // 3. "lowercaseTitleCase" with ≥4 lowercase letters (guards against
  //    legitimate camelCase brand names like "eFileIL").
  s = s.replace(/([a-z]{4,})([A-Z][a-z])/g, "$1\n\n$2")

  // 4. Sentence boundary inside a bullet run: ". Capital".
  s = s.replace(/\.\s+([A-Z])/g, ".\n\n$1")

  // 5. Label-after-label: ":\s+TitleCaseChain:\s". The lookbehind anchor on
  //    `:` ensures we never split inside a multi-word phrase — the previous
  //    chain must already have terminated with its own colon.
  s = s.replace(
    /(:)\s+([A-Z][A-Za-z']+(?:\s+(?:[A-Z][A-Za-z'&]+|\([^)]*\))){0,4}:\s)/g,
    "$1\n\n$2",
  )

  // Collapse internal whitespace and tidy paragraphs.
  return s
    .split(/\n{2,}/)
    .map((p) => p.replace(/\s+/g, " ").trim())
    .filter(Boolean)
    .join("\n\n")
}

/**
 * Some counties (≈30 in the dataset) ship the entire filing flow in a single
 * record where `detail` contains inline "Step 1: … Step 2: …" markers. Most
 * other counties ship one record per step. This unifies both shapes.
 */
function parseFilingSteps(items: CountyFilingStep[]): {
  outerTitle?: string
  steps: ParsedStep[]
} {
  if (items.length === 1) {
    const only = items[0]
    const detail = only.detail ?? ""
    const stepMarker = /\bStep\s+(\d+)\s*:\s*/g
    const matches = Array.from(detail.matchAll(stepMarker))

    if (matches.length >= 2) {
      const steps: ParsedStep[] = matches.map((m, i) => {
        const start = (m.index ?? 0) + m[0].length
        const end =
          i + 1 < matches.length
            ? (matches[i + 1].index ?? detail.length)
            : detail.length
        return {
          number: Number.parseInt(m[1], 10),
          body: normalizeBody(detail.slice(start, end)),
        }
      })
      return { outerTitle: only.step?.trim() || undefined, steps }
    }

    return {
      outerTitle: only.step?.trim() || undefined,
      steps: [{ number: 1, body: normalizeBody(detail) }],
    }
  }

  const steps: ParsedStep[] = items.map((item, idx) => {
    const raw = (item.step ?? "").trim()
    const m = raw.match(/^Step\s*(\d+)\s*[:\.\)\-]?\s*(.*)$/i)
    const number = m ? Number.parseInt(m[1], 10) : idx + 1
    const title = m && m[2] ? m[2].trim() : raw || undefined
    return {
      number,
      title,
      body: normalizeBody(item.detail ?? ""),
    }
  })
  return { steps }
}

const MAX_LABEL_LEN = 60

/**
 * Splits a normalized step body into renderable blocks. A leading
 * "Label: description" pattern (with a reasonably short label) becomes a
 * bold lead-in. A bare paragraph that is just "Label:" becomes a sub-header.
 */
function parseBlocks(body: string): Block[] {
  if (!body) return []
  return body
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean)
    .map<Block>((para) => {
      const bare = para.match(/^([A-Z][A-Za-z][^:\n]{0,80}?):\s*$/)
      if (bare && bare[1].length <= MAX_LABEL_LEN) {
        return { kind: "header", term: bare[1].trim() }
      }
      const dl = para.match(/^([A-Z][A-Za-z][^:\n]{0,80}?):\s+(.+)$/s)
      if (dl && dl[1].length <= MAX_LABEL_LEN) {
        return { kind: "dl", term: dl[1].trim(), description: dl[2].trim() }
      }
      return { kind: "p", text: para }
    })
}

export function FilingStepsCard({ steps }: Props) {
  if (!steps || steps.length === 0) return null

  const { outerTitle, steps: parsed } = parseFilingSteps(steps)

  return (
    <section
      aria-labelledby="filing-steps-heading"
      className="rounded-lg border border-border bg-card p-5"
    >
      <header className="flex flex-col gap-2">
        <p
          id="filing-steps-heading"
          className="text-overline text-muted-foreground"
        >
          Filing Steps
        </p>
        {outerTitle && (
          <h3 className="font-serif text-xl text-foreground text-balance">
            {outerTitle}
          </h3>
        )}
      </header>

      <ol className="mt-4 flex flex-col gap-3">
        {parsed.map((step, idx) => {
          const blocks = parseBlocks(step.body)
          return (
            <li
              key={idx}
              className="rounded-md border border-border bg-background p-4"
            >
              <div className="flex items-start gap-4">
                <span
                  aria-hidden="true"
                  className="mt-0.5 inline-flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-primary font-sans text-sm font-semibold text-primary-foreground tabular-nums"
                >
                  {step.number}
                </span>
                <div className="flex min-w-0 flex-1 flex-col gap-1">
                  <p className="text-overline text-muted-foreground">
                    Step {step.number}
                  </p>
                  {step.title && (
                    <h4 className="font-serif text-lg text-foreground text-pretty">
                      {step.title}
                    </h4>
                  )}
                </div>
              </div>

              {blocks.length > 0 && (
                <div className="mt-3 flex flex-col gap-2 pl-12 text-sm leading-relaxed text-foreground">
                  {blocks.map((block, bi) => {
                    if (block.kind === "header") {
                      return (
                        <p
                          key={bi}
                          className="font-semibold text-foreground text-pretty"
                        >
                          {block.term}
                        </p>
                      )
                    }
                    if (block.kind === "dl") {
                      return (
                        <p key={bi} className="text-pretty">
                          <span className="font-semibold text-foreground">
                            {block.term}:
                          </span>{" "}
                          {block.description}
                        </p>
                      )
                    }
                    return (
                      <p key={bi} className="text-pretty">
                        {block.text}
                      </p>
                    )
                  })}
                </div>
              )}
            </li>
          )
        })}
      </ol>
    </section>
  )
}
