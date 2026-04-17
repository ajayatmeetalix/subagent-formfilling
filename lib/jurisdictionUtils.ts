import type {
  JurisdictionState,
  JurisdictionCounty,
  JurisdictionFilterOptions,
} from "@/types/jurisdiction"

const STATE_ABBR: Record<string, string> = {
  "alabama": "AL",
  "alaska": "AK",
  "arizona": "AZ",
  "arkansas": "AR",
  "california": "CA",
  "colorado": "CO",
  "connecticut": "CT",
  "delaware": "DE",
  "district-of-columbia": "DC",
  "florida": "FL",
  "georgia": "GA",
  "hawaii": "HI",
  "idaho": "ID",
  "illinois": "IL",
  "indiana": "IN",
  "iowa": "IA",
  "kansas": "KS",
  "kentucky": "KY",
  "louisiana": "LA",
  "maine": "ME",
  "maryland": "MD",
  "massachusetts": "MA",
  "michigan": "MI",
  "minnesota": "MN",
  "mississippi": "MS",
  "missouri": "MO",
  "montana": "MT",
  "nebraska": "NE",
  "nevada": "NV",
  "new-hampshire": "NH",
  "new-jersey": "NJ",
  "new-mexico": "NM",
  "new-york": "NY",
  "north-carolina": "NC",
  "north-dakota": "ND",
  "ohio": "OH",
  "oklahoma": "OK",
  "oregon": "OR",
  "pennsylvania": "PA",
  "rhode-island": "RI",
  "south-carolina": "SC",
  "south-dakota": "SD",
  "tennessee": "TN",
  "texas": "TX",
  "utah": "UT",
  "vermont": "VT",
  "virginia": "VA",
  "washington": "WA",
  "west-virginia": "WV",
  "wisconsin": "WI",
  "wyoming": "WY",
}

/**
 * Convert a slug to a display name.
 * "harris-county" → "Harris County"
 */
export function slugToDisplayName(slug: string): string {
  return slug
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ")
}

/**
 * Convert a state slug to its 2-letter postal abbreviation.
 * Returns null if slug is not recognized.
 */
export function stateSlugToAbbr(slug: string): string | null {
  return STATE_ABBR[slug] ?? null
}

/**
 * Find a state by its slug. Returns undefined if not found.
 */
export function findState(
  data: JurisdictionState[],
  stateSlug: string | null | undefined
): JurisdictionState | undefined {
  if (!stateSlug) return undefined
  return data.find((s) => s.slug === stateSlug)
}

/**
 * Find a county by state slug + county slug. Returns undefined if not found.
 */
export function findCounty(
  data: JurisdictionState[],
  stateSlug: string | null | undefined,
  countySlug: string | null | undefined
): JurisdictionCounty | undefined {
  if (!stateSlug || !countySlug) return undefined
  const state = findState(data, stateSlug)
  return state?.counties.find((c) => c.slug === countySlug)
}

/**
 * Get the best available phone number for a county.
 * Uses county.courthouse.phone.
 */
export function getPrimaryPhone(county: JurisdictionCounty): string | null {
  return county.courthouse?.phone ?? null
}

/**
 * Get the best available fax number for a county.
 * Uses county.courthouse.fax.
 */
export function getPrimaryFax(county: JurisdictionCounty): string | null {
  return county.courthouse?.fax ?? null
}

/**
 * Clean a URL string that may have trailing scraped punctuation.
 * "https://example.com/)." → "https://example.com/"
 * Returns null if input is null/undefined/empty or does not start with "http".
 */
export function cleanUrl(raw: string | null | undefined): string | null {
  if (!raw) return null
  const trimmed = raw.trim()
  if (!trimmed.startsWith("http")) return null
  return trimmed.replace(/[).]+$/, "")
}

/**
 * Extract the domain name from a URL for display as a label.
 * "https://www.jeffcoprobatecourt.com/home/forms/" → "jeffcoprobatecourt.com"
 * Returns the full input string if URL parsing fails.
 */
export function urlToDisplayLabel(url: string): string {
  try {
    const parsed = new URL(url)
    return parsed.hostname.replace(/^www\./, "")
  } catch {
    return url
  }
}

/**
 * Normalize scraped prose where sentences are concatenated without spaces
 * and split them into individual sentence-level paragraphs.
 *
 * Correctly preserves:
 *   - Decimal numbers: "0.25%", "1.5" (never split inside a number)
 *   - Chained single-letter abbreviations: "C.G.S.", "U.S.C.", "U.S.A."
 *     (statutes, Latin terms, acronyms with trailing dots)
 *   - Common prose abbreviations: "e.g.", "i.e.", "etc.", "vs.", "Mr.",
 *     "Dr.", "St.", "Inc.", "Co.", "Ltd.", "a.m.", "p.m.", "No.", "Vol."
 *
 * "death.Alabama" → "death. Alabama"
 * "governed by C.G.S. Title 45a." → one sentence, not four
 * "(e.g., $150 plus 0.25% of excess)" → one sentence, not three
 */
export function formatProse(text: string): string[] {
  if (!text?.trim()) return []

  // Non-printing sentinel used to temporarily hide periods that must not
  // act as sentence boundaries. Restored at the end.
  const DOT = "\u0001"
  const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")

  let protectedText = text

  // 1. Protect decimal numbers: 0.25, 1.5, 500,000.00, etc.
  protectedText = protectedText.replace(/(\d)\.(\d)/g, `$1${DOT}$2`)

  // 2. Protect chained single-letter abbreviations anywhere in the string:
  //    "C.G.S.", "U.S.C.", "U.S.A.", "I.R.S.", etc. (≥2 letter-dot groups).
  protectedText = protectedText.replace(
    /(?:\b[A-Z]\.){2,}/g,
    (match) => match.replace(/\./g, DOT)
  )

  // 3. Protect common prose abbreviations (case-insensitive match).
  const ABBRS = [
    "e.g.", "i.e.", "etc.", "vs.", "cf.",
    "Mr.", "Mrs.", "Ms.", "Dr.", "Jr.", "Sr.",
    "St.", "Ste.", "Ave.", "Blvd.", "Rd.",
    "Inc.", "Co.", "Ltd.", "Corp.",
    "a.m.", "p.m.",
    "No.", "Nos.", "Vol.", "pp.", "approx.",
  ]
  for (const abbr of ABBRS) {
    const re = new RegExp(escapeRe(abbr), "gi")
    protectedText = protectedText.replace(re, (match) => match.replace(/\./g, DOT))
  }

  // 4. Normalize: ensure a space between a sentence-ending period and the
  //    next capital letter (scraped text often lacks this).
  protectedText = protectedText.replace(/([.!?])([A-Z])/g, "$1 $2").trim()

  // 5. Split into sentences on real sentence-ending punctuation.
  const sentences =
    protectedText.match(/[^.!?]*[.!?]+\s*/g) ?? [protectedText]

  // 6. Restore the protected periods.
  return sentences
    .map((s) => s.replace(new RegExp(DOT, "g"), ".").trim())
    .filter((s) => s.length > 0)
}

/**
 * Convert a camelCase key to Title Case with spaces.
 * "lettersTestamentary" → "Letters Testamentary"
 */
export function camelToTitleCase(str: string): string {
  return str
    .replace(/([A-Z])/g, " $1")
    .replace(/^./, (c) => c.toUpperCase())
    .trim()
}

/**
 * Filter the full jurisdiction data array.
 * Returns a NEW array — does not mutate the input.
 *
 * Logic:
 * 1. If stateSlug is set: only include that state
 * 2. For each state, filter its counties by query and/or efilingFilter
 * 3. Exclude states where all counties were filtered out (unless stateSlug is set)
 * 4. Return filtered states with their filtered county arrays
 */
export function filterJurisdictions(
  data: JurisdictionState[],
  options: JurisdictionFilterOptions
): JurisdictionState[] {
  const { query, stateSlug, efilingFilter } = options
  const lowerQuery = query.toLowerCase().trim()

  const states = stateSlug ? data.filter((s) => s.slug === stateSlug) : data

  return states.reduce<JurisdictionState[]>((acc, state) => {
    const stateDisplayName = slugToDisplayName(state.slug).toLowerCase()

    const filteredCounties = state.counties.filter((county) => {
      if (lowerQuery) {
        const countyDisplayName = slugToDisplayName(county.slug).toLowerCase()
        const matchesQuery =
          countyDisplayName.includes(lowerQuery) ||
          stateDisplayName.includes(lowerQuery)
        if (!matchesQuery) return false
      }

      if (efilingFilter) {
        if (efilingFilter === "required" && county.efilingRequired !== true) return false
        if (efilingFilter === "not-required" && county.efilingRequired !== false) return false
        if (efilingFilter === "unknown" && county.efilingRequired !== null) return false
      }

      return true
    })

    if (filteredCounties.length > 0) {
      acc.push({ ...state, counties: filteredCounties })
    }

    return acc
  }, [])
}
