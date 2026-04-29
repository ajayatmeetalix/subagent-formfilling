// scripts/validate-institutions.mjs
//
// Validates swiftprobate_institutions.json for the class of data-quality
// issues that produced the "Institution GuideTIAA" name corruption in the
// Life Insurance Companies category.
//
// Run with:
//   node scripts/validate-institutions.mjs
//
// Exits non-zero if any record fails a check, so it can be wired into CI.

import { readFile } from "node:fs/promises"
import { fileURLToPath } from "node:url"
import { dirname, resolve } from "node:path"

const __dirname = dirname(fileURLToPath(import.meta.url))
const DATA_PATH = resolve(__dirname, "..", "swiftprobate_institutions.json")

const REQUIRED_FIELDS = ["slug", "url", "institution_name", "category"]

// Strings that should never appear in institution_name. These are scraping
// artifacts (sidebar / breadcrumb labels) that leaked into the name field.
const FORBIDDEN_NAME_SUBSTRINGS = ["Institution Guide", "Breadcrumb", "Skip to"]

const raw = await readFile(DATA_PATH, "utf8")
const records = JSON.parse(raw)

const errors = []
const warnings = []
const slugSeen = new Map()

for (let i = 0; i < records.length; i++) {
  const r = records[i]
  const where = `record #${i} (slug=${r?.slug ?? "<missing>"})`

  // 1. Required fields
  for (const f of REQUIRED_FIELDS) {
    if (!r?.[f] || typeof r[f] !== "string" || r[f].trim() === "") {
      errors.push(`${where}: missing or empty required field "${f}"`)
    }
  }

  if (!r?.institution_name) continue

  // 2. Forbidden substrings in institution_name
  for (const bad of FORBIDDEN_NAME_SUBSTRINGS) {
    if (r.institution_name.includes(bad)) {
      errors.push(
        `${where}: institution_name "${r.institution_name}" contains forbidden substring "${bad}" — likely scraper picked up a nav element`,
      )
    }
  }

  // 3. Duplicate slug detection
  if (r.slug) {
    if (slugSeen.has(r.slug)) {
      errors.push(`${where}: duplicate slug "${r.slug}" (also at record #${slugSeen.get(r.slug)})`)
    } else {
      slugSeen.set(r.slug, i)
    }
  }

  // 4. Cross-field consistency: institution_name should appear in page_title
  // OR be a reasonable derivation of slug. Warn (not error) since some
  // legitimate names won't appear verbatim in the page title.
  if (r.page_title && r.institution_name) {
    const nameLc = r.institution_name.toLowerCase()
    const titleLc = r.page_title.toLowerCase()
    const slugWords = (r.slug || "").split("-").filter(Boolean)
    const slugInTitle = slugWords.every((w) => titleLc.includes(w))
    if (!titleLc.includes(nameLc) && !slugInTitle) {
      warnings.push(
        `${where}: institution_name "${r.institution_name}" does not appear in page_title "${r.page_title}"`,
      )
    }
  }
}

// 5. Duplicate institution_name within the same category — surfaces the
// exact pattern that caused this incident (3 different rows all named
// "Institution GuideTIAA" inside Life Insurance Companies).
const byCategory = new Map()
for (const r of records) {
  if (!r?.category || !r?.institution_name) continue
  const key = r.category
  if (!byCategory.has(key)) byCategory.set(key, new Map())
  const nameMap = byCategory.get(key)
  const list = nameMap.get(r.institution_name) ?? []
  list.push(r.slug)
  nameMap.set(r.institution_name, list)
}
for (const [category, nameMap] of byCategory) {
  for (const [name, slugs] of nameMap) {
    if (slugs.length > 1) {
      errors.push(
        `category "${category}": institution_name "${name}" appears ${slugs.length} times across slugs [${slugs.join(", ")}]`,
      )
    }
  }
}

console.log(`Validated ${records.length} institution records.`)
if (warnings.length) {
  console.log(`\nWarnings (${warnings.length}):`)
  for (const w of warnings) console.log("  - " + w)
}
if (errors.length) {
  console.log(`\nErrors (${errors.length}):`)
  for (const e of errors) console.log("  - " + e)
  process.exit(1)
}
console.log("\nAll checks passed.")
