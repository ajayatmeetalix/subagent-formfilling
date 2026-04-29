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

/**
 * Restore missing whitespace that the scraper dropped between bullet items
 * and concatenated sentences, while leaving normal prose untouched.
 */
function normalizeBody(text: string): string {
  if (!text) return ""
  let s = text.trim()

  // Period followed immediately by a capital letter (sentence/bullet boundary
  // with no space): "hearing.Solemn Form" -> paragraph break.
  s = s.replace(/\.([A-Z])/g, ".\n\n$1")

  // Closing paren followed immediately by a capital letter (bullet boundary):
  // "if testate)Certified copy" -> paragraph break.
  s = s.replace(/\)([A-Z])/g, ")\n\n$1")

  // Long lowercase run concatenated with a TitleCase word (≥4 lowercase
  // letters guards against acronyms like "eFileIL" and brand names):
  // "transactionsSupervised" -> "transactions" + "Supervised".
  s = s.replace(/([a-z]{4,})([A-Z][a-z])/g, "$1\n\n$2")

  // Inline definition-list label preceded by sentence content. Lookbehind
  // restricts the split to the *start* of the TitleCase chain, not inside
  // it — so "Independent Administration (most common):" stays intact while
  // a paragraph break is inserted before it.
  s = s.replace(
    /([\.\?\!,a-z\)])\s+([A-Z][A-Za-z]+(?:\s+(?:[A-Z][A-Za-z]+|\([^)]*\)))*:\s)/g,
    "$1\n\n$2",
  )

  // Collapse any runs of whitespace inside paragraphs and any extra blank
  // lines created above.
  s = s
    .split(/\n{2,}/)
    .map((p) => p.replace(/\s+/g, " ").trim())
    .filter(Boolean)
    .join("\n\n")

  return s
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
        const end = i + 1 < matches.length ? (matches[i + 1].index ?? detail.length) : detail.length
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

/**
 * Splits a normalized step body into renderable blocks. Paragraphs that
 * begin with a "Label: description" pattern become definition-list rows so
 * the term reads as a bold lead-in.
 */
function parseBlocks(body: string): Block[] {
  if (!body) return []
  return body
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean)
    .map<Block>((para) => {
      const m = para.match(/^([A-Z][A-Za-z][^:\n]{0,140}?):\s+(.+)$/s)
      if (m) {
        return { kind: "dl", term: m[1].trim(), description: m[2].trim() }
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
              <div className="flex gap-4">
                <span
                  aria-hidden="true"
                  className="inline-flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-primary font-sans text-sm font-semibold text-primary-foreground tabular-nums"
                >
                  {step.number}
                </span>
                <div className="flex min-w-0 flex-1 flex-col gap-1 pt-1">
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
                  {blocks.map((block, bi) =>
                    block.kind === "p" ? (
                      <p key={bi} className="text-pretty">
                        {block.text}
                      </p>
                    ) : (
                      <p key={bi} className="text-pretty">
                        <span className="font-semibold text-foreground">
                          {block.term}:
                        </span>{" "}
                        {block.description}
                      </p>
                    ),
                  )}
                </div>
              )}
            </li>
          )
        })}
      </ol>
    </section>
  )
}
