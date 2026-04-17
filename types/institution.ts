export type InstitutionCategory =
  | "Banks"
  | "Brokerages & Investment Firms"
  | "Life Insurance Companies"
  | "Retirement Plan Providers"
  | "Credit Unions"
  | "Mortgage Servicers"
  | "HSA & FSA Providers"
  | "Auto Lenders"
  | "Student Loan Servicers"
  | "Annuity Providers"

export type InstitutionFaq = {
  question: string
  answer: string
}

export type Institution = {
  slug: string
  url: string
  error: string
  page_title: string
  institution_name: string
  category: InstitutionCategory | string
  last_updated: string
  estate_phone: string
  hours: string
  fax: string
  mailing_address: string
  overnight_address: string
  online_notification_url: string
  overview: string
  notification_process: string
  required_documents: string
  account_types: string
  state_considerations: string
  timelines: string
  tips_and_pitfalls: string
  faq: InstitutionFaq[] | null
  required_docs_table: unknown
  document_checklist_table: unknown
  account_types_table: unknown
  timelines_table: unknown
  state_table: unknown
  always_required_docs: string
  full_page_text: string
}

export type InstitutionFilterOptions = {
  query: string
  category: string | null
}
