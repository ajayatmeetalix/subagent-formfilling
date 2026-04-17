"use client"

import {
  Building2,
  CalendarDays,
  ExternalLink,
  Phone,
  Printer,
  Clock,
  Mail,
  Package,
  FileText,
  AlertTriangle,
  ListChecks,
} from "lucide-react"
import * as ScrollArea from "@radix-ui/react-scroll-area"
import { cleanUrl, formatProse } from "@/lib/jurisdictionUtils"
import { getCategoryIcon, getCategoryBlurb } from "@/lib/institutionUtils"
import type { Institution } from "@/types/institution"

type Props = {
  institution: Institution | undefined
}

export function InstitutionDetailPanel({ institution }: Props) {
  if (!institution) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
        <Building2 size={40} className="mb-4" />
        <p className="text-sm">Select an institution to view filing details</p>
      </div>
    )
  }

  const CategoryIcon = getCategoryIcon(institution.category)
  const notifyUrl = cleanUrl(institution.online_notification_url)

  return (
    <ScrollArea.Root className="h-full">
      <ScrollArea.Viewport className="h-full w-full">
        {/* Header */}
        <div className="p-6 pb-4">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-3 min-w-0">
              <div className="w-11 h-11 rounded-lg bg-accent/30 text-accent-foreground flex items-center justify-center shrink-0">
                <CategoryIcon size={20} />
              </div>
              <div className="min-w-0">
                <h2 className="text-xl font-semibold text-foreground truncate">
                  {institution.institution_name}
                </h2>
                <p className="text-sm text-muted-foreground mt-0.5">
                  {institution.category}
                </p>
              </div>
            </div>
            <div className="flex flex-col items-end gap-2 shrink-0 mt-1">
              {institution.last_updated && (
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <CalendarDays size={12} />
                  <span>Updated {institution.last_updated}</span>
                </div>
              )}
              {notifyUrl && (
                <a
                  href={notifyUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-primary hover:underline inline-flex items-center gap-1"
                >
                  Online Notification Portal <ExternalLink size={11} />
                </a>
              )}
            </div>
          </div>
          <hr className="border-border mt-4" />
        </div>

        {/* Cards */}
        <div className="px-6 pb-6 flex flex-col gap-4">
          {/* Category context */}
          {getCategoryBlurb(institution.category) && (
            <section className="border border-border rounded-xl px-5 py-4 bg-card shadow-[0_1px_0_0_rgba(0,0,0,0.02)]">
              <header className="flex items-center gap-2 mb-2">
                <span
                  aria-hidden="true"
                  className="inline-block h-3.5 w-[3px] rounded-full bg-muted-foreground/40"
                />
                <h3 className="text-[11px] font-semibold text-muted-foreground uppercase tracking-[0.14em]">
                  Category
                </h3>
              </header>
              <p className="text-[15px] leading-6 text-foreground/85">
                {getCategoryBlurb(institution.category)}
              </p>
            </section>
          )}

          {/* Contact */}
          <ContactCard institution={institution} />

          {/* Overview */}
          {institution.overview && (
            <ProseCard title="Overview" text={institution.overview} />
          )}

          {/* Notification process */}
          {institution.notification_process && (
            <ProseCard
              title="Notification Process"
              text={institution.notification_process}
              icon={<ListChecks size={14} />}
            />
          )}

          {/* Required documents */}
          {institution.required_documents && (
            <ProseCard
              title="Required Documents"
              text={institution.required_documents}
              icon={<FileText size={14} />}
            />
          )}

          {/* Account types */}
          {institution.account_types && (
            <ProseCard
              title="Account Types"
              text={institution.account_types}
              icon={<Package size={14} />}
            />
          )}

          {/* Timelines */}
          {institution.timelines && (
            <ProseCard
              title="Timelines"
              text={institution.timelines}
              icon={<Clock size={14} />}
            />
          )}

          {/* State considerations */}
          {institution.state_considerations && (
            <ProseCard
              title="State Considerations"
              text={institution.state_considerations}
            />
          )}

          {/* Tips and pitfalls */}
          {institution.tips_and_pitfalls && (
            <ProseCard
              title="Tips & Pitfalls"
              text={institution.tips_and_pitfalls}
              icon={<AlertTriangle size={14} />}
              accent
            />
          )}

          {/* FAQ */}
          <FaqCard text={institution.faq} />
        </div>
      </ScrollArea.Viewport>
      <ScrollArea.Scrollbar
        orientation="vertical"
        className="flex select-none touch-none p-0.5 w-2 bg-transparent transition-colors hover:bg-secondary"
      >
        <ScrollArea.Thumb className="flex-1 bg-muted rounded-full relative" />
      </ScrollArea.Scrollbar>
    </ScrollArea.Root>
  )
}

function ContactCard({ institution }: { institution: Institution }) {
  const { estate_phone, fax, hours, mailing_address, overnight_address } =
    institution
  const hasAny =
    estate_phone || fax || hours || mailing_address || overnight_address
  if (!hasAny) return null

  return (
    <section className="border border-border rounded-xl px-5 py-5 bg-card shadow-[0_1px_0_0_rgba(0,0,0,0.02)]">
      <header className="flex items-center gap-2 mb-4">
        <span
          aria-hidden="true"
          className="inline-block h-3.5 w-[3px] rounded-full bg-muted-foreground/40"
        />
        <h3 className="text-[11px] font-semibold text-muted-foreground uppercase tracking-[0.14em]">
          Estate Services Contact
        </h3>
      </header>
      <dl className="flex flex-col divide-y divide-border/60">
        {estate_phone && (
          <ContactRow icon={<Phone size={14} />} label="Phone" value={estate_phone} />
        )}
        {hours && (
          <ContactRow icon={<Clock size={14} />} label="Hours" value={hours} />
        )}
        {fax && (
          <ContactRow icon={<Printer size={14} />} label="Fax" value={fax} />
        )}
        {mailing_address && (
          <ContactRow
            icon={<Mail size={14} />}
            label="Mailing"
            value={mailing_address}
            multiline
          />
        )}
        {overnight_address && (
          <ContactRow
            icon={<Mail size={14} />}
            label="Overnight"
            value={overnight_address}
            multiline
          />
        )}
      </dl>
    </section>
  )
}

function ContactRow({
  icon,
  label,
  value,
  multiline = false,
}: {
  icon: React.ReactNode
  label: string
  value: string
  multiline?: boolean
}) {
  return (
    <div className="flex items-start gap-3 py-2.5 first:pt-0 last:pb-0">
      <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground">
        {icon}
      </div>
      <div className="min-w-0 flex-1">
        <dt className="text-[11px] font-semibold text-muted-foreground uppercase tracking-[0.08em]">
          {label}
        </dt>
        <dd
          className={
            multiline
              ? "text-sm text-foreground whitespace-pre-line leading-6 mt-0.5"
              : "text-sm text-foreground leading-6 mt-0.5"
          }
        >
          {value}
        </dd>
      </div>
    </div>
  )
}

function FaqCard({ text }: { text: string }) {
  const pairs = parseFaq(text)
  if (pairs.length === 0) return null

  return (
    <section className="border border-border rounded-xl px-5 py-5 bg-card shadow-[0_1px_0_0_rgba(0,0,0,0.02)]">
      <header className="flex items-center gap-2 mb-4">
        <span
          aria-hidden="true"
          className="inline-block h-3.5 w-[3px] rounded-full bg-muted-foreground/40"
        />
        <h3 className="text-[11px] font-semibold text-muted-foreground uppercase tracking-[0.14em]">
          Frequently Asked
        </h3>
      </header>
      <div className="flex flex-col divide-y divide-border/60">
        {pairs.map((p, i) => (
          <div key={i} className="py-4 first:pt-0 last:pb-0">
            <p className="text-[14px] font-semibold text-foreground leading-snug mb-1.5 tracking-tight">
              {p.question}
            </p>
            <p className="text-[14px] text-foreground/80 leading-6">
              {p.answer}
            </p>
          </div>
        ))}
      </div>
    </section>
  )
}

// Parse scraped FAQ blob into question/answer pairs.
// Heuristic: split on "?" — everything preceding "?" (back to the last
// sentence boundary) is the question; text until the next "?" question start
// is the answer.
function parseFaq(raw: string): { question: string; answer: string }[] {
  if (!raw) return []
  let text = raw.trim()
  // Strip a leading "Frequently Asked Questions" heading if present
  text = text.replace(/^frequently asked questions[:\s-]*/i, "").trim()
  if (!text) return []

  const pairs: { question: string; answer: string }[] = []
  // Match a question: start after a sentence boundary, ends at "?"
  const regex = /(?:^|(?<=[.!?]\s)|(?<=\n))([A-Z][^?]*\?)/g
  const matches: { q: string; start: number; end: number }[] = []
  let m: RegExpExecArray | null
  while ((m = regex.exec(text)) !== null) {
    matches.push({
      q: m[1].trim(),
      start: m.index,
      end: m.index + m[1].length,
    })
  }
  for (let i = 0; i < matches.length; i++) {
    const cur = matches[i]
    const next = matches[i + 1]
    const answer = text
      .slice(cur.end, next ? next.start : text.length)
      .trim()
    if (!answer) continue
    pairs.push({ question: cur.q, answer })
  }
  return pairs
}

function ProseCard({
  title,
  text,
  icon,
  accent = false,
}: {
  title: string
  text: string
  icon?: React.ReactNode
  accent?: boolean
}) {
  const cleaned = stripLeadingHeadings(text, title)
  if (!cleaned) return null

  const parsed = parseSteps(cleaned)
  const hasSteps = parsed.steps.length > 0

  return (
    <section
      className={
        accent
          ? "border border-accent/40 rounded-xl px-5 py-5 bg-accent/10 shadow-[0_1px_0_0_rgba(0,0,0,0.02)]"
          : "border border-border rounded-xl px-5 py-5 bg-card shadow-[0_1px_0_0_rgba(0,0,0,0.02)]"
      }
    >
      <header className="flex items-center gap-2 mb-4">
        <span
          className={
            accent
              ? "inline-block h-3.5 w-[3px] rounded-full bg-accent/70"
              : "inline-block h-3.5 w-[3px] rounded-full bg-muted-foreground/40"
          }
          aria-hidden="true"
        />
        <h3 className="text-[11px] font-semibold text-muted-foreground uppercase tracking-[0.14em] flex items-center gap-1.5">
          {icon}
          {title}
        </h3>
      </header>

      {hasSteps ? (
        <StepList intro={parsed.intro} steps={parsed.steps} />
      ) : (
        <Prose paragraphs={formatProse(cleaned)} />
      )}
    </section>
  )
}

function Prose({ paragraphs }: { paragraphs: string[] }) {
  if (paragraphs.length === 0) return null
  return (
    <div className="flex flex-col gap-3">
      {paragraphs.map((p, i) => (
        <p
          key={i}
          className={
            i === 0
              ? "text-[15px] leading-7 text-foreground"
              : "text-[15px] leading-7 text-foreground/80"
          }
        >
          {p}
        </p>
      ))}
    </div>
  )
}

function StepList({
  intro,
  steps,
}: {
  intro: string
  steps: { num: string; title: string; body: string }[]
}) {
  return (
    <div className="flex flex-col gap-4">
      {intro && <Prose paragraphs={formatProse(intro)} />}
      <ol className="flex flex-col gap-3">
        {steps.map((s, i) => (
          <li
            key={i}
            className="flex items-start gap-3 rounded-lg border border-border/70 bg-background/60 px-4 py-3.5"
          >
            <span
              aria-hidden="true"
              className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-accent/25 text-[11px] font-semibold text-foreground"
            >
              {s.num}
            </span>
            <div className="min-w-0 flex-1">
              {s.title && (
                <p className="text-[13px] font-semibold text-foreground leading-snug mb-1.5 tracking-tight">
                  {s.title}
                </p>
              )}
              {s.body && (
                <div className="flex flex-col gap-2">
                  {formatProse(s.body).map((p, j) => (
                    <p
                      key={j}
                      className="text-[14px] leading-6 text-foreground/80"
                    >
                      {p}
                    </p>
                  ))}
                </div>
              )}
            </div>
          </li>
        ))}
      </ol>
    </div>
  )
}

/**
 * Strip scraped leading headings from a card body.
 * Removes the card's own title prefix (e.g. "Overview ", "Notification Process ")
 * and, when applicable, the "How to Notify X of a Death" sub-heading that
 * often follows. Also collapses redundant whitespace.
 */
function stripLeadingHeadings(text: string, title: string): string {
  if (!text) return ""
  let t = text.replace(/\s+/g, " ").trim()

  // Strip the exact title prefix (case-insensitive) if it leads the text.
  const titleEsc = title.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
  const titleRe = new RegExp(`^${titleEsc}\\s*[:\\-]?\\s*`, "i")
  t = t.replace(titleRe, "").trim()

  // Strip a trailing "How to <verb> ... of a Death" sub-heading that often
  // appears right after the "Notification Process" title.
  t = t.replace(/^How to [A-Z][^.]*?of a Death\s*/i, "").trim()

  return t
}

/**
 * Parse a scraped body that uses "Step N:" markers into an intro block and
 * a list of { num, title, body } steps. When no "Step N:" markers are
 * present, returns the original text as intro with an empty steps array.
 */
function parseSteps(text: string): {
  intro: string
  steps: { num: string; title: string; body: string }[]
} {
  const regex = /\bStep\s+(\d+|[A-Za-z]+)\s*:\s*/g
  const markers: { num: string; start: number; end: number }[] = []
  let m: RegExpExecArray | null
  while ((m = regex.exec(text)) !== null) {
    markers.push({ num: m[1], start: m.index, end: m.index + m[0].length })
  }
  if (markers.length === 0) return { intro: text, steps: [] }

  const intro = text.slice(0, markers[0].start).trim()
  const steps = markers.map((mk, i) => {
    const bodyEnd = i + 1 < markers.length ? markers[i + 1].start : text.length
    const raw = text.slice(mk.end, bodyEnd).trim()
    const { title, body } = splitStepTitle(raw)
    return { num: mk.num, title, body }
  })

  return { intro, steps }
}

/**
 * Split a step body into a short title + remaining body. Heuristic:
 * the first 3 words are the title, unless an earlier "sentence starter"
 * word (Before, When, You, Mail, Phone, etc.) appears within the first
 * 5 words — in which case the title ends at that word.
 */
function splitStepTitle(raw: string): { title: string; body: string } {
  const words = raw.split(/\s+/).filter(Boolean)
  if (words.length === 0) return { title: "", body: "" }

  const BODY_STARTERS = new Set([
    "Before", "When", "Once", "If", "After", "While",
    "You", "Your", "This", "These", "The", "A", "An",
    "Mail", "Fax", "Phone", "Email", "Hours",
    "For", "To", "From", "In",
    "Typically", "Note", "Include", "Most",
    "It", "They", "Because",
  ])

  const max = Math.min(5, words.length)
  let titleEnd = Math.min(3, words.length)
  for (let i = 2; i < max; i++) {
    if (BODY_STARTERS.has(words[i])) {
      titleEnd = i
      break
    }
  }
  // Don't let punctuation leak into the title
  const title = words.slice(0, titleEnd).join(" ").replace(/[.,;:]+$/, "")
  const body = words.slice(titleEnd).join(" ")
  return { title, body }
}
