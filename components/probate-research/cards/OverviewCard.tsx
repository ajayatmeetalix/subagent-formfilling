"use client"

import { formatProse } from "@/lib/jurisdictionUtils"

type Props = {
  overview: string
}

type Chip = { label: string; value: string }

/**
 * Tail sentences that are boilerplate across every county overview and
 * carry no locally-specific information. These get filtered out.
 */
const DISCLAIMER_PATTERNS = [
  /not legal advice/i,
  /not a substitute/i,
  /consult.*attorney/i,
  /laws.*may change/i,
  /verify.*with.*court/i,
  /informational.*only/i,
  /informational overview/i,
]

/**
 * The canonical lead sentence — "{County} is located in {State} with a
 * population of approximately {N}." — contributes no information beyond
 * what is already in the panel header (county + state name) and the
 * Population chip. We drop it so the prose starts at the first
 * substantive sentence about the probate court itself.
 *
 * Note: counties with non-boilerplate lead sentences (e.g. Los Angeles:
 * "...is the most populous county in California and in the entire
 * United States...") intentionally do NOT match and are preserved —
 * those sentences carry qualitative framing that chips can't replace.
 */
const BOILERPLATE_LEAD = /^[\w\s]+ County is located in [\w\s]+ with a population of/i

function isDisclaimer(text: string): boolean {
  return DISCLAIMER_PATTERNS.some((p) => p.test(text))
}

function isBoilerplate(text: string): boolean {
  return BOILERPLATE_LEAD.test(text)
}

/**
 * Extract the governing statute citation from the overview prose.
 *
 * Captures text following "governed by" up to the next sentence
 * boundary, then accepts it only if it contains a legal-reference
 * keyword (Title / Code / Act / Law / Statute / Section / Chapter /
 * Article). This filter is what keeps us from surfacing generic phrases
 * like "a combination of federal and state laws" while still catching
 * the three main shapes we see in the dataset:
 *   - "Title 43 of the Code of Alabama"
 *   - "the California Probate Code"
 *   - "the Texas Estates Code"
 */
function extractStatute(overview: string): string | null {
  const m = overview.match(/governed by (?:the )?([^.]{1,90}?)[.,]/i)
  if (!m) return null
  const candidate = m[1].trim()
  if (!/\b(Title|Code|Act|Law|Statute|Section|Chapter|Article)\b/i.test(candidate)) {
    return null
  }
  return candidate
}

/**
 * Extract the population figure. Handles both the "AL/Bibb" shape
 * ("population of approximately 22,258") and the "CA/LA" shape ("with
 * over 9.7 million residents").
 */
function extractPopulation(overview: string): string | null {
  // Strip any trailing sentence-terminator dot the greedy `[\d,.]+`
  // character class inadvertently captures (e.g. "665,000." → "665,000"),
  // while leaving legitimate decimal separators untouched ("9.7 million").
  const clean = (s: string) => s.replace(/[.,]+$/, "").trim()
  const m1 = overview.match(
    /population of (?:approximately |over |nearly |about )?([\d,.]+(?:\s*(?:million|thousand|billion))?)/i,
  )
  if (m1) return clean(m1[1])
  const m2 = overview.match(
    /with (?:over |nearly |approximately |about )?([\d,.]+\s*(?:million|thousand|billion)) residents/i,
  )
  if (m2) return clean(m2[1])
  return null
}

/**
 * Extract the small-estate dollar threshold. Scans sentence-by-sentence
 * and only picks up a dollar figure when the sentence is in a
 * small-estate context — prevents false positives from fee-schedule
 * tiers (e.g. California's "4% of the first $100,000...").
 */
function extractSmallEstateThreshold(overview: string): string | null {
  const sentences = overview.split(/(?<=[.!?])\s+/)
  for (const s of sentences) {
    if (
      !/(small estate|summary distribution|affidavit procedure|excluding real estate|\bthreshold\b)/i.test(
        s,
      )
    ) {
      continue
    }
    const d = s.match(/\$[\d,]+(?:\.\d+)?/)
    if (d) return d[0]
  }
  return null
}

/**
 * Extract a single-headline statutory fee percent. Scans the fee /
 * commission / compensation sentence and only emits a chip when the
 * sentence has a single canonical percent (e.g. "2.5% of receipts and
 * 2.5% of disbursements"). Tiered schedules like CA's "4% of the first
 * $100,000, 3% of the next $100,000..." are deliberately skipped — a
 * single chip would mislead; those jurisdictions let the prose carry
 * the schedule.
 */
function extractStatutoryFee(overview: string): string | null {
  const sentences = overview.split(/(?<=[.!?])\s+/)
  for (const s of sentences) {
    if (
      !/(commission|statutory (?:fee|attorney|executor)|compensation|entitled to)/i.test(s)
    ) {
      continue
    }
    const percents = s.match(/\d+(?:\.\d+)?%/g)
    if (!percents) continue
    if (new Set(percents).size === 1) return percents[0]
    // Tiered schedule — skip.
  }
  return null
}

function parseOverview(overview: string): {
  statute: string | null
  chips: Chip[]
  paragraphs: string[]
} {
  const statute = extractStatute(overview)

  const chips: Chip[] = []
  const pop = extractPopulation(overview)
  if (pop) chips.push({ label: "Population", value: pop })
  const se = extractSmallEstateThreshold(overview)
  if (se) chips.push({ label: "Small Estate", value: se })
  const fee = extractStatutoryFee(overview)
  if (fee) chips.push({ label: "Statutory Fee", value: fee })

  const paragraphs = formatProse(overview)
    .filter((p) => !isDisclaimer(p))
    .filter((p) => !isBoilerplate(p))

  return { statute, chips, paragraphs }
}

export function OverviewCard({ overview }: Props) {
  const { statute, chips, paragraphs } = parseOverview(overview)
  if (paragraphs.length === 0 && chips.length === 0 && !statute) return null

  return (
    <section className="border border-border rounded-xl px-5 py-5 bg-card shadow-[0_1px_0_0_rgba(0,0,0,0.02)]">
      <header className="mb-4 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1.5">
        <div className="flex items-center gap-2 min-w-0">
          <span
            aria-hidden="true"
            className="inline-block h-3.5 w-[3px] rounded-full bg-muted-foreground/40"
          />
          <h3 className="text-[11px] font-semibold text-muted-foreground uppercase tracking-[0.14em]">
            Overview
          </h3>
        </div>
        {statute && (
          <p className="shrink-0 text-[12px] text-muted-foreground leading-tight">
            <span className="uppercase tracking-[0.08em] font-semibold mr-2">
              Statute
            </span>
            <span className="font-medium text-foreground/85">{statute}</span>
          </p>
        )}
      </header>

      {chips.length > 0 && (
        <dl
          className={
            "mb-5 grid gap-3 " +
            (chips.length === 1
              ? "grid-cols-1"
              : chips.length === 2
                ? "grid-cols-2"
                : "grid-cols-3")
          }
        >
          {chips.map((c, i) => (
            <div
              key={i}
              className="rounded-lg border border-border/70 bg-background/60 px-3.5 py-3"
            >
              <dt className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground leading-tight">
                {c.label}
              </dt>
              <dd className="mt-1 text-[17px] font-semibold text-foreground leading-tight tracking-tight tabular-nums">
                {c.value}
              </dd>
            </div>
          ))}
        </dl>
      )}

      {paragraphs.length > 0 && (
        <div className="flex flex-col gap-4">
          {paragraphs.map((p, i) => (
            <p key={i} className="text-sm leading-relaxed text-foreground/85">
              {p}
            </p>
          ))}
        </div>
      )}
    </section>
  )
}
