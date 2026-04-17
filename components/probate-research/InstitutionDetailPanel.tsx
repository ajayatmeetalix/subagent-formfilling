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
            <div className="border border-border rounded-lg p-4 bg-card">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">
                Category
              </p>
              <p className="text-sm text-foreground/85">
                {getCategoryBlurb(institution.category)}
              </p>
            </div>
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
    <div className="border border-border rounded-lg p-4 bg-card">
      <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3">
        Estate Services Contact
      </p>
      <div className="flex flex-col gap-0.5">
        {estate_phone && (
          <div className="flex items-start gap-2 py-1.5">
            <Phone size={14} className="text-muted-foreground shrink-0 mt-0.5" />
            <span className="text-sm text-foreground">{estate_phone}</span>
          </div>
        )}
        {hours && (
          <div className="flex items-start gap-2 py-1.5">
            <Clock size={14} className="text-muted-foreground shrink-0 mt-0.5" />
            <span className="text-sm text-foreground">{hours}</span>
          </div>
        )}
        {fax && (
          <div className="flex items-start gap-2 py-1.5">
            <Printer size={14} className="text-muted-foreground shrink-0 mt-0.5" />
            <span className="text-sm text-foreground">{fax}</span>
          </div>
        )}
        {mailing_address && (
          <div className="flex items-start gap-2 py-1.5">
            <Mail size={14} className="text-muted-foreground shrink-0 mt-0.5" />
            <div className="text-sm text-foreground">
              <div className="text-xs text-muted-foreground mb-0.5">Mailing</div>
              <div className="whitespace-pre-line">{mailing_address}</div>
            </div>
          </div>
        )}
        {overnight_address && (
          <div className="flex items-start gap-2 py-1.5">
            <Mail size={14} className="text-muted-foreground shrink-0 mt-0.5" />
            <div className="text-sm text-foreground">
              <div className="text-xs text-muted-foreground mb-0.5">Overnight</div>
              <div className="whitespace-pre-line">{overnight_address}</div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

function FaqCard({ text }: { text: string }) {
  const pairs = parseFaq(text)
  if (pairs.length === 0) return null

  return (
    <div className="border border-border rounded-lg p-4 bg-card">
      <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3">
        FAQs
      </p>
      <div className="flex flex-col divide-y divide-border">
        {pairs.map((p, i) => (
          <div key={i} className="py-3 first:pt-0 last:pb-0">
            <p className="text-sm font-medium text-foreground mb-1">
              {p.question}
            </p>
            <p className="text-sm text-foreground/80 leading-relaxed">
              {p.answer}
            </p>
          </div>
        ))}
      </div>
    </div>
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
  const paragraphs = formatProse(text)
  if (paragraphs.length === 0) return null

  // Drop the echoed title prefix if the scraped text starts with it
  const cleaned = paragraphs.filter((p, i) => {
    if (i !== 0) return true
    const first = p.trim().toLowerCase()
    const t = title.trim().toLowerCase()
    return first !== t && first !== t + "."
  })

  if (cleaned.length === 0) return null

  return (
    <div
      className={
        accent
          ? "border border-accent/40 rounded-lg p-4 bg-accent/10"
          : "border border-border rounded-lg p-4 bg-card"
      }
    >
      <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3 flex items-center gap-1.5">
        {icon}
        {title}
      </p>
      <div className="flex flex-col gap-3">
        {cleaned.map((p, i) => (
          <p
            key={i}
            className="text-sm leading-relaxed text-foreground/85"
          >
            {p}
          </p>
        ))}
      </div>
    </div>
  )
}
