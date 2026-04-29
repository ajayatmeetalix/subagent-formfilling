"use client"

import { formatProse } from "@/lib/jurisdictionUtils"

type Props = {
  overview: string
}

type Chip = { label: string; value: string; caption?: string }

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
 * Parse an effective-date phrase into a comparable Date. Handles three
 * shapes seen in the dataset:
 *   - "August 15, 2025" → exact day
 *   - "August 2025"     → first of month
 *   - "late 2025" / "early 2026" / bare "2025" → quarter-resolved year
 *
 * Returns null if no recognizable date is present. Vague phrases resolve
 * conservatively: "late YYYY" → Dec 1, "mid YYYY" → Jul 1, "early YYYY"
 * → Feb 1, bare year → Jan 1.
 */
function parseEffectiveDate(phrase: string): Date | null {
  const monthDay = phrase.match(
    /\b(January|February|March|April|May|June|July|August|September|October|November|December)\s+(\d{1,2}),?\s+(\d{4})\b/i,
  )
  if (monthDay) {
    const d = new Date(`${monthDay[1]} ${monthDay[2]}, ${monthDay[3]}`)
    return isNaN(d.getTime()) ? null : d
  }
  const monthYear = phrase.match(
    /\b(January|February|March|April|May|June|July|August|September|October|November|December)\s+(\d{4})\b/i,
  )
  if (monthYear) {
    const d = new Date(`${monthYear[1]} 1, ${monthYear[2]}`)
    return isNaN(d.getTime()) ? null : d
  }
  const vague = phrase.match(/\b(early|mid|late)\s+(\d{4})\b/i)
  if (vague) {
    const month = vague[1].toLowerCase() === "early" ? 1 : vague[1].toLowerCase() === "mid" ? 6 : 11
    const d = new Date(Number.parseInt(vague[2], 10), month, 1)
    return isNaN(d.getTime()) ? null : d
  }
  const year = phrase.match(/\b(20\d{2})\b/)
  if (year) {
    const d = new Date(Number.parseInt(year[1], 10), 0, 1)
    return isNaN(d.getTime()) ? null : d
  }
  return null
}

/** Format a Date back to a short human-readable string for chip captions. */
function formatEffectiveDate(d: Date): string {
  const month = d.toLocaleString("en-US", { month: "short" })
  // If the parsed date landed on the 1st, the source phrase was likely
  // month/year-only — drop the day for readability ("Aug 2025" not
  // "Aug 1, 2025"). The Aug 15, 2025 case still renders fully.
  if (d.getDate() === 1) return `${month} ${d.getFullYear()}`
  return `${month} ${d.getDate()}, ${d.getFullYear()}`
}

type ThresholdChip = { value: string; caption?: string }

/**
 * Extract the small-estate dollar threshold, accounting for transitional
 * statutory increases that ship in the prose. Scans sentence-by-sentence
 * inside small-estate context, then resolves three shapes:
 *
 *   1. "valued at $X" with no transition → emit $X.
 *
 *   2. "valued at $X (increasing to $Y for decedents dying on or after
 *       <date>)" — the Illinois SB 1881 pattern. Compares <date> to
 *       today: if past, emit $Y with an "Effective <date>" caption; if
 *       future, emit $X with a "Increases to $Y on <date>" caption.
 *
 *   3. "have increased to $Y" past-tense (Arizona / Nevada pattern) —
 *       always emit $Y, with an "Effective <phrase>" caption when an
 *       effective phrase like "as of late 2025" is present.
 *
 * The sentence-context guard is preserved to avoid false positives from
 * fee-schedule tiers (e.g. California's "4% of the first $100,000...").
 */
function extractSmallEstateThreshold(overview: string): ThresholdChip | null {
  const sentences = overview.split(/(?<=[.!?])\s+/)
  const today = new Date()

  for (const s of sentences) {
    if (
      !/(small estate|summary distribution|affidavit procedure|excluding real estate|\bthreshold\b)/i.test(
        s,
      )
    ) {
      continue
    }

    const dollars = Array.from(s.matchAll(/\$[\d,]+(?:\.\d+)?/g))
    if (dollars.length === 0) continue

    // Past-tense "have increased to $Y" — already in effect.
    const pastTense = s.match(
      /\b(?:have\s+)?(?:been\s+)?increased\s+to\s+(\$[\d,]+(?:\.\d+)?)/i,
    )
    if (pastTense) {
      // Look for an "as of …" / "effective …" phrase.
      const effPhrase = s.match(
        /(?:as of|effective(?:\s+as\s+of)?|beginning|starting)\s+([^.,;()]{1,40})/i,
      )
      const effDate = effPhrase ? parseEffectiveDate(effPhrase[1]) : null
      return {
        value: pastTense[1],
        caption: effDate ? `Effective ${formatEffectiveDate(effDate)}` : undefined,
      }
    }

    // Future-tense "increasing to $Y [for decedents dying] on or after <date>".
    const futureTense = s.match(
      /\bincreasing\s+to\s+(\$[\d,]+(?:\.\d+)?)([^)]*)/i,
    )
    if (futureTense) {
      const newValue = futureTense[1]
      const tail = futureTense[2] ?? ""
      const effDate = parseEffectiveDate(tail)
      // First non-future dollar figure is the current ("pre-increase") value.
      const currentValue =
        dollars.find((m) => (m.index ?? 0) < (futureTense.index ?? 0))?.[0] ?? null

      if (effDate && effDate <= today) {
        return {
          value: newValue,
          caption: `Effective ${formatEffectiveDate(effDate)}`,
        }
      }
      if (currentValue) {
        return {
          value: currentValue,
          caption: effDate
            ? `Increases to ${newValue} on ${formatEffectiveDate(effDate)}`
            : `Increases to ${newValue}`,
        }
      }
      // No clearly-distinct current value present — surface the new one.
      return {
        value: newValue,
        caption: effDate ? `Effective ${formatEffectiveDate(effDate)}` : undefined,
      }
    }

    // No transition language — first dollar figure is the threshold.
    return { value: dollars[0][0] }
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
  if (se) chips.push({ label: "Small Estate", value: se.value, caption: se.caption })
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
              {c.caption && (
                <p className="mt-1 text-[11px] leading-snug text-muted-foreground">
                  {c.caption}
                </p>
              )}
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
