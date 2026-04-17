import type {
  Institution,
  InstitutionFilterOptions,
} from "@/types/institution"
import {
  Landmark,
  TrendingUp,
  ShieldCheck,
  PiggyBank,
  Users,
  Home,
  HeartPulse,
  Car,
  GraduationCap,
  Banknote,
  Building2,
  type LucideIcon,
} from "lucide-react"

/**
 * Metadata for each institution category — display icon and short description.
 */
export const CATEGORY_META: Record<
  string,
  { icon: LucideIcon; blurb: string }
> = {
  "Banks": {
    icon: Landmark,
    blurb: "National and regional banks with estate services teams.",
  },
  "Brokerages & Investment Firms": {
    icon: TrendingUp,
    blurb: "Custodians for taxable brokerage and investment accounts.",
  },
  "Life Insurance Companies": {
    icon: ShieldCheck,
    blurb: "Carriers for term, whole, and universal life policies.",
  },
  "Retirement Plan Providers": {
    icon: PiggyBank,
    blurb: "IRA and 401(k) custodians and recordkeepers.",
  },
  "Credit Unions": {
    icon: Users,
    blurb: "Member-owned cooperatives and federal credit unions.",
  },
  "Mortgage Servicers": {
    icon: Home,
    blurb: "Loan servicers handling estate payoffs and assumptions.",
  },
  "HSA & FSA Providers": {
    icon: HeartPulse,
    blurb: "Health and flexible spending account administrators.",
  },
  "Auto Lenders": {
    icon: Car,
    blurb: "Auto loan servicers and dealer finance subsidiaries.",
  },
  "Student Loan Servicers": {
    icon: GraduationCap,
    blurb: "Federal and private student loan servicers.",
  },
  "Annuity Providers": {
    icon: Banknote,
    blurb: "Issuers of fixed, variable, and indexed annuities.",
  },
}

export function getCategoryIcon(category: string): LucideIcon {
  return CATEGORY_META[category]?.icon ?? Building2
}

export function getCategoryBlurb(category: string): string {
  return CATEGORY_META[category]?.blurb ?? ""
}

/**
 * Find an institution by its slug.
 */
export function findInstitution(
  data: Institution[],
  slug: string | null | undefined
): Institution | undefined {
  if (!slug) return undefined
  return data.find((i) => i.slug === slug)
}

/**
 * Sort institutions alphabetically by name.
 */
export function sortInstitutions(data: Institution[]): Institution[] {
  return [...data].sort((a, b) =>
    a.institution_name.localeCompare(b.institution_name)
  )
}

/**
 * Group institutions by category. Returns an ordered array of
 * { category, items } preserving CATEGORY_META key order.
 */
export function groupInstitutionsByCategory(
  data: Institution[]
): { category: string; items: Institution[] }[] {
  const groups = new Map<string, Institution[]>()
  for (const inst of data) {
    const list = groups.get(inst.category) ?? []
    list.push(inst)
    groups.set(inst.category, list)
  }

  const ordered = Object.keys(CATEGORY_META).filter((c) => groups.has(c))
  const extras = [...groups.keys()].filter((c) => !(c in CATEGORY_META))

  return [...ordered, ...extras].map((category) => ({
    category,
    items: sortInstitutions(groups.get(category) ?? []),
  }))
}

/**
 * Filter institutions by query and category.
 * Returns a NEW array — does not mutate the input.
 */
export function filterInstitutions(
  data: Institution[],
  options: InstitutionFilterOptions
): Institution[] {
  const { query, category } = options
  const lowerQuery = query.toLowerCase().trim()

  return data.filter((inst) => {
    if (category && inst.category !== category) return false
    if (!lowerQuery) return true
    return (
      inst.institution_name.toLowerCase().includes(lowerQuery) ||
      inst.category.toLowerCase().includes(lowerQuery) ||
      inst.slug.toLowerCase().includes(lowerQuery)
    )
  })
}

/**
 * List unique categories in display order.
 */
export function listCategories(data: Institution[]): string[] {
  const set = new Set(data.map((i) => i.category))
  const ordered = Object.keys(CATEGORY_META).filter((c) => set.has(c))
  const extras = [...set].filter((c) => !(c in CATEGORY_META))
  return [...ordered, ...extras]
}
