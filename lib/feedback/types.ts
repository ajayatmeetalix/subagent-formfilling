export type FeedbackEntityType = "jurisdiction" | "institution"

export type FeedbackIssueType =
  | "wrong"
  | "missing"
  | "outdated"
  | "scraped_noise"
  | "broken_link"
  | "formatting"
  | "other"

export const ISSUE_TYPE_LABELS: Record<FeedbackIssueType, string> = {
  wrong: "Wrong value",
  missing: "Missing information",
  outdated: "Outdated",
  scraped_noise: "Scraped noise / junk",
  broken_link: "Broken link",
  formatting: "Formatting issue",
  other: "Other",
}

export const ISSUE_TYPE_ORDER: FeedbackIssueType[] = [
  "wrong",
  "missing",
  "outdated",
  "scraped_noise",
  "broken_link",
  "formatting",
  "other",
]

export type FeedbackPayload = {
  entity_type: FeedbackEntityType
  entity_slug: string
  entity_label: string
  /**
   * Optional human-readable context shown alongside the entity label, e.g.
   * an institution category ("Life insurance company") or a county's state
   * ("California"). Helps reviewers disambiguate entries by name alone.
   */
  entity_context: string | null
  field_path: string | null
  field_label: string | null
  issue_type: FeedbackIssueType
  current_value: string | null
  suggested_value: string | null
  comment: string
  submitted_by: string
  /** window.location.href — the page the flagger was on */
  page_url: string
  /** evidence URL pasted by the flagger (optional) */
  source_url: string | null
}
