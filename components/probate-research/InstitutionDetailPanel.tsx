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
  Ban,
  Lightbulb,
  Info,
  Eye,
  Map as MapIcon,
  Scale,
  CheckCircle2,
} from "lucide-react"
import * as ScrollArea from "@radix-ui/react-scroll-area"
import { cleanUrl, formatProse } from "@/lib/jurisdictionUtils"
import { getCategoryIcon } from "@/lib/institutionUtils"
import { FeedbackButton } from "@/components/feedback/FeedbackButton"
import { FeedbackCardWrapper } from "@/components/feedback/FeedbackCardWrapper"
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

  const entitySlug = institution.slug ?? institution.institution_name
  const entityLabel = institution.institution_name
  const entityContext = institution.category ?? null

  const hasContact =
    Boolean(institution.estate_phone) ||
    Boolean(institution.fax) ||
    Boolean(institution.hours) ||
    Boolean(institution.mailing_address) ||
    Boolean(institution.overnight_address)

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
              <FeedbackButton
                entityType="institution"
                entitySlug={entitySlug}
                entityLabel={entityLabel}
                entityContext={entityContext}
                variant="entity"
              />
            </div>
          </div>
          <hr className="border-border mt-4" />
        </div>

        {/* Cards */}
        <div className="px-6 pb-6 flex flex-col gap-4">
          {/* Contact */}
          {hasContact && (
            <FeedbackCardWrapper
              entityType="institution"
              entitySlug={entitySlug}
              entityLabel={entityLabel}
              entityContext={entityContext}
              fieldPath="contact"
              fieldLabel="Contact"
            >
              <ContactCard institution={institution} />
            </FeedbackCardWrapper>
          )}

          {/* Overview */}
          {institution.overview && (
            <FeedbackCardWrapper
              entityType="institution"
              entitySlug={entitySlug}
              entityLabel={entityLabel}
              entityContext={entityContext}
              fieldPath="overview"
              fieldLabel="Overview"
            >
              <OverviewCard
                text={institution.overview}
                institutionName={institution.institution_name}
              />
            </FeedbackCardWrapper>
          )}

          {/* Notification process */}
          {institution.notification_process && (
            <FeedbackCardWrapper
              entityType="institution"
              entitySlug={entitySlug}
              entityLabel={entityLabel}
              entityContext={entityContext}
              fieldPath="notification_process"
              fieldLabel="Notification process"
            >
              <ProseCard
                title="Notification Process"
                text={institution.notification_process}
                icon={<ListChecks size={14} />}
              />
            </FeedbackCardWrapper>
          )}

          {/* Required documents */}
          {(institution.required_documents ||
            institution.document_checklist_table) && (
            <FeedbackCardWrapper
              entityType="institution"
              entitySlug={entitySlug}
              entityLabel={entityLabel}
              entityContext={entityContext}
              fieldPath="required_documents"
              fieldLabel="Required documents"
            >
              <RequiredDocumentsCard
                text={institution.required_documents}
                checklistTable={institution.document_checklist_table}
                institutionName={institution.institution_name}
              />
            </FeedbackCardWrapper>
          )}

          {/* Account types */}
          {institution.account_types && (
            <FeedbackCardWrapper
              entityType="institution"
              entitySlug={entitySlug}
              entityLabel={entityLabel}
              entityContext={entityContext}
              fieldPath="account_types"
              fieldLabel="Account types"
            >
              <AccountTypesCard text={institution.account_types} />
            </FeedbackCardWrapper>
          )}

          {/* Timelines */}
          {(institution.timelines || institution.timelines_table) && (
            <FeedbackCardWrapper
              entityType="institution"
              entitySlug={entitySlug}
              entityLabel={entityLabel}
              entityContext={entityContext}
              fieldPath="timelines"
              fieldLabel="Timelines"
            >
              <TimelinesCard
                text={institution.timelines}
                table={institution.timelines_table}
              />
            </FeedbackCardWrapper>
          )}

          {/* State considerations */}
          {(institution.state_considerations || institution.state_table) && (
            <FeedbackCardWrapper
              entityType="institution"
              entitySlug={entitySlug}
              entityLabel={entityLabel}
              entityContext={entityContext}
              fieldPath="state_considerations"
              fieldLabel="State considerations"
            >
              <StateConsiderationsCard
                text={institution.state_considerations}
                table={institution.state_table}
                institutionName={institution.institution_name}
              />
            </FeedbackCardWrapper>
          )}

          {/* Tips and pitfalls */}
          {institution.tips_and_pitfalls && (
            <FeedbackCardWrapper
              entityType="institution"
              entitySlug={entitySlug}
              entityLabel={entityLabel}
              entityContext={entityContext}
              fieldPath="tips_and_pitfalls"
              fieldLabel="Tips and pitfalls"
            >
              <TipsCard
                text={institution.tips_and_pitfalls}
                institutionName={institution.institution_name}
              />
            </FeedbackCardWrapper>
          )}

          {/* FAQ */}
          {institution.faq && (
            <FeedbackCardWrapper
              entityType="institution"
              entitySlug={entitySlug}
              entityLabel={entityLabel}
              entityContext={entityContext}
              fieldPath="faq"
              fieldLabel="FAQ"
            >
              <FaqCard text={institution.faq} />
            </FeedbackCardWrapper>
          )}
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
      <header className="flex items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2 min-w-0">
          <span
            aria-hidden="true"
            className="inline-block h-3.5 w-[3px] rounded-full bg-muted-foreground/40"
          />
          <h3 className="text-[11px] font-semibold text-muted-foreground uppercase tracking-[0.14em]">
            Frequently Asked
          </h3>
        </div>
        <span className="shrink-0 text-[11px] text-muted-foreground tabular-nums">
          {pairs.length} {pairs.length === 1 ? "question" : "questions"}
        </span>
      </header>

      <ol className="flex flex-col gap-3">
        {pairs.map((p, i) => (
          <li
            key={i}
            className="rounded-lg border border-border/70 bg-background/60 px-4 py-4"
          >
            <div className="flex items-start gap-3">
              <span
                aria-hidden="true"
                className="mt-0.5 shrink-0 inline-flex h-6 min-w-[24px] items-center justify-center rounded-full bg-muted px-1.5 text-[11px] font-semibold tabular-nums text-foreground/70"
              >
                {String(i + 1).padStart(2, "0")}
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[14px] font-semibold text-foreground leading-snug tracking-tight">
                  {p.question}
                </p>
                <p className="mt-2 text-[14px] leading-6 text-foreground/80">
                  {p.answer}
                </p>
              </div>
            </div>
          </li>
        ))}
      </ol>
    </section>
  )
}

/**
 * Parse the scraped FAQ blob into alternating Q/A pairs.
 *
 * The scraped text is deterministic alternation: "Q? A. Q? A. Q? A."
 * The previous parser tried to locate question *starts* by looking for a
 * capital letter at a sentence boundary, which failed because answers like
 * "Not always. Joint accounts..." also start at a sentence boundary with
 * a capital letter. The regex then greedily matched from the answer's
 * first sentence all the way to the NEXT question's "?", producing a
 * single "mega-question" that absorbed the preceding answer.
 *
 * The correct algorithm anchors on the "?" (question *end*) instead.
 * For each "?" we walk backward only to the last sentence terminator
 * (". ", "! ", "? "), bounded by the end of the previous question. That
 * guarantees the answer to question K can never be absorbed into
 * question K+1.
 */
function parseFaq(raw: string): { question: string; answer: string }[] {
  if (!raw) return []
  let text = raw.replace(/\s+/g, " ").trim()
  // Strip a leading "FAQs" / "Frequently Asked Questions" heading if present.
  text = text.replace(/^frequently asked questions[:\s\-]*/i, "").trim()
  text = text.replace(/^faqs?\s*[:\-]?\s*/i, "").trim()
  if (!text) return []

  // Collect every "?" position in the text.
  const qMarks: number[] = []
  for (let i = 0; i < text.length; i++) {
    if (text[i] === "?") qMarks.push(i)
  }
  if (qMarks.length === 0) return []

  // Walk backward from a "?" to find where this question begins.
  // A question starts right after the nearest preceding sentence
  // terminator followed by a space — but never before `minStart`, which
  // is the end of the previous question.
  const findQuestionStart = (endIdx: number, minStart: number): number => {
    for (let i = endIdx - 1; i > minStart; i--) {
      const ch = text[i]
      const next = text[i + 1]
      if ((ch === "." || ch === "!" || ch === "?") && next === " ") {
        return i + 2
      }
    }
    return minStart
  }

  const pairs: { question: string; answer: string }[] = []
  let prevEnd = 0

  for (let k = 0; k < qMarks.length; k++) {
    const qEnd = qMarks[k] + 1 // include the "?"
    const qStart = findQuestionStart(qMarks[k], prevEnd)
    const question = text.slice(qStart, qEnd).trim()

    const nextQStart =
      k + 1 < qMarks.length
        ? findQuestionStart(qMarks[k + 1], qEnd)
        : text.length
    const answer = text.slice(qEnd, nextQStart).trim()

    if (question && answer) pairs.push({ question, answer })
    prevEnd = qEnd
  }

  return pairs
}

function TimelinesCard({ text, table }: { text: string; table: string }) {
  const rows = parseTimelinesTable(table)
  const lead = extractTimelinesLead(text)
  const note = extractTimelinesNote(text)

  return (
    <section className="border border-border rounded-xl px-5 py-5 bg-card shadow-[0_1px_0_0_rgba(0,0,0,0.02)]">
      <header className="flex items-center gap-2 mb-2">
        <span
          aria-hidden="true"
          className="inline-block h-3.5 w-[3px] rounded-full bg-muted-foreground/40"
        />
        <h3 className="text-[11px] font-semibold text-muted-foreground uppercase tracking-[0.14em] flex items-center gap-1.5">
          <Clock size={14} />
          Timelines
        </h3>
      </header>

      {lead && (
        <p className="text-[14px] leading-6 text-foreground/85 mb-4">
          {lead}
        </p>
      )}

      {rows.length > 0 ? (
        <TimelinesList rows={rows} />
      ) : text ? (
        <Prose paragraphs={formatProse(text)} />
      ) : null}

      {note && (
        <div className="mt-4 flex items-start gap-2.5 rounded-lg border border-border/70 bg-muted/40 px-3.5 py-3">
          <AlertTriangle
            size={14}
            className="text-muted-foreground shrink-0 mt-0.5"
            aria-hidden="true"
          />
          <p className="text-[13px] leading-6 text-foreground/85">
            <span className="font-semibold text-foreground">Note. </span>
            {note}
          </p>
        </div>
      )}
    </section>
  )
}

function TimelinesList({ rows }: { rows: TimelineRow[] }) {
  return (
    <ul className="flex flex-col gap-2.5">
      {rows.map((r, i) => {
        const speed = classifyTimeline(r.timeline)
        return (
          <li
            key={i}
            className="rounded-lg border border-border/70 bg-background/60 px-4 py-3.5"
          >
            {/* Mobile: stack; md+: 3-column row with the label first,
                the timeline pill aligned right, and the factor below. */}
            <div className="flex flex-col gap-2 md:grid md:grid-cols-[1fr_auto] md:gap-x-4 md:items-start">
              <p className="text-[14px] font-semibold text-foreground leading-snug tracking-tight min-w-0">
                {r.label}
              </p>
              <span
                className={
                  "inline-flex self-start items-center gap-1.5 rounded-full px-2.5 py-1 text-[12px] font-medium whitespace-nowrap " +
                  speedPillClass(speed)
                }
              >
                <span
                  aria-hidden="true"
                  className={"h-1.5 w-1.5 rounded-full " + speedDotClass(speed)}
                />
                {r.timeline}
              </span>
              {r.factor && (
                <p className="text-[13px] leading-6 text-foreground/70 md:col-span-2">
                  <span className="text-muted-foreground">Key factor — </span>
                  {r.factor}
                </p>
              )}
            </div>
          </li>
        )
      })}
    </ul>
  )
}

type TimelineRow = { label: string; timeline: string; factor: string }

/**
 * Parse the scraped `timelines_table` pipe-delimited string into rows.
 * Format observed across institutions:
 *   "Header A | Header B | Header C || Row1A | Row1B | Row1C || Row2A ..."
 * The first 3-cell group is the header (e.g. "Account Type | Estimated
 * Timeline | Key Factor"). Some institutions use 2-column tables
 * ("Process | Estimated Timeline"); we tolerate both.
 */
function parseTimelinesTable(raw: string): TimelineRow[] {
  if (!raw || typeof raw !== "string") return []
  const segments = raw
    .split("||")
    .map((s) => s.trim())
    .filter(Boolean)
  if (segments.length < 2) return []

  const rows: TimelineRow[] = []
  // Skip the first segment (the column headers).
  for (let i = 1; i < segments.length; i++) {
    const cells = segments[i]
      .split("|")
      .map((c) => c.trim().replace(/^["'\s]+|["'\s]+$/g, ""))
    if (cells.length < 2) continue
    const [label, timeline, ...rest] = cells
    if (!label || !timeline) continue
    rows.push({ label, timeline, factor: rest.join(" — ").trim() })
  }
  return rows
}

/**
 * Pull the lead paragraph out of the scraped `timelines` prose. The scrape
 * typically prefixes the content with a duplicated heading like:
 *   "Timelines How Long Chase Takes to Release Funds Chase is generally..."
 * We strip the heading, then return the first sentence or two up to the
 * point where the column-header/row dump begins ("Account Type Estimated
 * Timeline Key Factor ..." or "Process Estimated Timeline ...").
 */
function extractTimelinesLead(text: string): string {
  if (!text) return ""
  let t = text.replace(/\s+/g, " ").trim()
  t = t.replace(/^timelines\s*[:\-]?\s*/i, "").trim()
  t = t.replace(/^how long .+?(?:to release funds|to process)\s*/i, "").trim()

  // Cut off at the start of the embedded table dump.
  const cutRe = /\b(Account Type|Process|Stage)\s+Estimated Timeline\b/
  const cut = t.match(cutRe)
  if (cut && typeof cut.index === "number") t = t.slice(0, cut.index).trim()

  // Also stop before a trailing "Note:" block so it doesn't duplicate.
  const noteIdx = t.search(/\bNote\s*:/i)
  if (noteIdx !== -1) t = t.slice(0, noteIdx).trim()

  return t
}

/**
 * Pull the trailing "Note: ..." clause out of the scraped prose, if one
 * exists, so it can be rendered as a distinct callout.
 */
function extractTimelinesNote(text: string): string {
  if (!text) return ""
  const m = text.match(/\bNote\s*:\s*([\s\S]+?)$/i)
  if (!m) return ""
  return m[1].replace(/\s+/g, " ").trim()
}

type TimelineSpeed = "fast" | "medium" | "slow"

function classifyTimeline(s: string): TimelineSpeed {
  const lower = s.toLowerCase()
  if (/\bmonth|year/.test(lower)) return "slow"
  if (/\bweek/.test(lower)) return "medium"
  return "fast"
}

function speedPillClass(speed: TimelineSpeed): string {
  switch (speed) {
    case "fast":
      return "bg-accent/30 text-foreground"
    case "medium":
      return "bg-muted text-foreground/90"
    case "slow":
      return "bg-muted text-foreground/70"
  }
}

function speedDotClass(speed: TimelineSpeed): string {
  switch (speed) {
    case "fast":
      return "bg-primary"
    case "medium":
      return "bg-muted-foreground"
    case "slow":
      return "bg-muted-foreground/60"
  }
}

/* -------------------------------------------------------------------------- */
/*  State Considerations                                                      */
/* -------------------------------------------------------------------------- */

function StateConsiderationsCard({
  text,
  table,
  institutionName,
}: {
  text: string
  table: string
  institutionName: string
}) {
  const parsed = parseStateConsiderations(text, institutionName)
  const stateTable = parseStateTable(table)

  // Nothing to render — bail out rather than showing an empty card.
  if (
    !parsed.intro &&
    parsed.blocks.length === 0 &&
    stateTable.rows.length === 0 &&
    !parsed.cta
  ) {
    return null
  }

  return (
    <section className="border border-border rounded-xl px-5 py-5 bg-card shadow-[0_1px_0_0_rgba(0,0,0,0.02)]">
      <header className="flex items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2 min-w-0">
          <span
            aria-hidden="true"
            className="inline-block h-3.5 w-[3px] rounded-full bg-muted-foreground/40"
          />
          <h3 className="text-[11px] font-semibold text-muted-foreground uppercase tracking-[0.14em] flex items-center gap-1.5">
            <Scale size={14} />
            State Considerations
          </h3>
        </div>
        {stateTable.rows.length > 0 && (
          <span className="shrink-0 text-[11px] text-muted-foreground tabular-nums">
            {stateTable.rows.length}{" "}
            {stateTable.rows.length === 1 ? "state" : "states"}
          </span>
        )}
      </header>

      {parsed.intro && (
        <p className="text-[14px] leading-6 text-foreground/85 mb-4">
          {parsed.intro}
        </p>
      )}

      {parsed.blocks.length > 0 && (
        <dl className="flex flex-col gap-2.5 mb-4">
          {parsed.blocks.map((b, i) => (
            <div
              key={i}
              className="rounded-lg border border-border/70 bg-background/60 px-4 py-3.5"
            >
              <dt className="text-[13px] font-semibold text-foreground leading-snug tracking-tight">
                {b.label}
              </dt>
              <dd className="mt-1.5 flex flex-col gap-1.5">
                {b.body.map((p, j) => (
                  <p
                    key={j}
                    className="text-[14px] leading-6 text-foreground/80"
                  >
                    {p}
                  </p>
                ))}
              </dd>
            </div>
          ))}
        </dl>
      )}

      {stateTable.rows.length > 0 && (
        <StateTable headers={stateTable.headers} rows={stateTable.rows} />
      )}

      {parsed.cta && (
        <div className="mt-4 flex items-start gap-2.5 rounded-lg border border-border/70 bg-muted/40 px-3.5 py-3">
          <MapIcon
            size={14}
            className="text-muted-foreground shrink-0 mt-0.5"
            aria-hidden="true"
          />
          <p className="text-[13px] leading-6 text-foreground/85">
            {parsed.cta}
          </p>
        </div>
      )}
    </section>
  )
}

function StateTable({
  headers,
  rows,
}: {
  headers: string[]
  rows: string[][]
}) {
  if (rows.length === 0) return null
  const firstHeader = headers[0] ?? "State"
  const detailHeaders = headers.slice(1)

  return (
    <div className="rounded-lg border border-border/70 bg-background/60 overflow-hidden">
      <div className="px-4 py-2.5 border-b border-border/70 bg-muted/40 flex items-center gap-2">
        <MapIcon
          size={13}
          className="text-muted-foreground shrink-0"
          aria-hidden="true"
        />
        <h4 className="text-[11px] font-semibold text-muted-foreground uppercase tracking-[0.12em]">
          Key State Variations
        </h4>
      </div>

      {/* Desktop: data table */}
      <div className="hidden md:block">
        <table className="w-full border-collapse text-[13px]">
          <thead>
            <tr className="border-b border-border/70 bg-muted/20">
              {headers.map((h, i) => (
                <th
                  key={i}
                  className="px-4 py-2 text-left text-[11px] font-semibold text-muted-foreground uppercase tracking-[0.08em]"
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr
                key={i}
                className="border-b border-border/60 last:border-b-0 align-top"
              >
                {r.map((cell, j) => (
                  <td
                    key={j}
                    className={
                      "px-4 py-3 leading-6 " +
                      (j === 0
                        ? "font-semibold text-foreground whitespace-nowrap"
                        : "text-foreground/80")
                    }
                  >
                    {cell || "—"}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile: stacked definition cards per state */}
      <ul className="md:hidden divide-y divide-border/60">
        {rows.map((r, i) => (
          <li key={i} className="px-4 py-3">
            <p className="text-[13px] font-semibold text-foreground leading-snug mb-1.5">
              {r[0] ?? "—"}
            </p>
            <dl className="flex flex-col gap-1">
              {r.slice(1).map((cell, j) => (
                <div key={j} className="flex items-start gap-2">
                  <dt className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground shrink-0 w-[110px] pt-0.5">
                    {detailHeaders[j] ?? ""}
                  </dt>
                  <dd className="text-[13px] leading-6 text-foreground/80 min-w-0">
                    {cell || "—"}
                  </dd>
                </div>
              ))}
            </dl>
            <span className="sr-only">{firstHeader}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

type StateBlock = { label: string; body: string[] }
type StateParse = {
  intro: string
  blocks: StateBlock[]
  cta: string
}

/**
 * Parse the scraped `state_considerations` prose into structured
 * intro / labeled blocks / closing CTA.
 *
 * Observed shape across institutions:
 *   "State Considerations How Your State Affects the {Brand} Process
 *    {Brand} operates nationally, ... Label A: body. Label B: body.
 *    Label C: body. Key State Variations {inline table dump}
 *    For detailed probate requirements, see our state and county
 *    probate guides."
 *
 * Algorithm:
 *   1. Strip the duplicated "State Considerations" header and the
 *      "How Your State Affects the X Process" sub-header (the scrape
 *      echoes both).
 *   2. Cut off the inline "Key State Variations" table dump — we
 *      already render it from the structured `state_table` field.
 *   3. Extract the closing "For detailed probate requirements…" CTA.
 *   4. Scan what remains for Label-Case-Words followed by ":" at a
 *      sentence boundary. Those positions split the text into intro
 *      + labeled blocks.
 */
function parseStateConsiderations(
  raw: string,
  institutionName: string
): StateParse {
  const empty: StateParse = { intro: "", blocks: [], cta: "" }
  if (!raw) return empty
  let text = raw.replace(/\s+/g, " ").trim()

  // 1. Strip duplicated heading lines.
  text = text.replace(/^state considerations\s*[:\-]?\s*/i, "").trim()
  // "How Your State Affects the {Brand} Process" — brand is variable,
  // so match non-greedily up to " Process".
  text = text.replace(
    /^how your state affects (?:the\s+)?[^:]+?\bprocess\b\s*/i,
    ""
  )

  // 2. Remove the inline "Key State Variations" table dump. It extends
  //    from that marker up to either the closing CTA or end of text.
  const keyIdx = text.search(/\bkey state variations\b/i)
  const ctaRe =
    /\bfor\s+(?:detailed\s+)?probate\s+(?:requirements|information|laws|rules)[^.]*\.\s*$/i
  const ctaMatch = text.match(ctaRe)
  let cta = ""
  if (ctaMatch) {
    cta = ctaMatch[0].trim()
    // Drop a trailing period artifact like " probate guides ."
    text = text.slice(0, ctaMatch.index).trim()
  }
  if (keyIdx !== -1) {
    text = text.slice(0, keyIdx).trim()
  }

  // 3. Find labeled blocks. A label is 1-6 Title-Case words (spaces and
  //    "&" allowed), directly preceded by a sentence boundary or the
  //    start of the text, directly followed by ": ".
  const labels = findStateLabels(text)

  // Trim stray punctuation / whitespace artifacts left over from the
  // header strips (e.g. Umpqua's scrape leaves a dangling "." because
  // the "How Your State Affects…" header ended with a period).
  const cleanIntro = (s: string): string =>
    s
      .replace(/^[\s.,;:!?—–\-]+/, "")
      .replace(/[\s]+$/, "")
      .trim()

  if (labels.length === 0) {
    return { intro: cleanIntro(text), blocks: [], cta }
  }

  const intro = cleanIntro(text.slice(0, labels[0].start))
  const blocks: StateBlock[] = []
  for (let i = 0; i < labels.length; i++) {
    const cur = labels[i]
    const next = labels[i + 1]
    const bodyRaw = text
      .slice(cur.colonEnd, next ? next.start : text.length)
      .trim()
    const body = formatProse(bodyRaw)
    blocks.push({ label: cur.label, body })
  }

  // The instName shows up at the front of the intro for most rows.
  // Drop a leading duplicate subject like "Guardian Life operates..."
  // that repeats the institution name directly after the header strip.
  // (Kept as informational text — no further cleanup needed here.)
  void institutionName

  return { intro, blocks, cta }
}

/**
 * Locate every "Label: " position in the text where `Label` is a
 * 1–6 word Title-Case phrase at a sentence boundary.
 */
function findStateLabels(
  text: string
): { label: string; start: number; colonEnd: number }[] {
  const results: { label: string; start: number; colonEnd: number }[] = []
  // A label token: Capital letter then [a-z'-]+ or an all-caps acronym.
  // Labels allow internal spaces, ampersands, and apostrophes.
  // The trailing ": " is required and is NOT consumed by the label.
  // A label must sit at a sentence boundary. We accept ". ", "! ",
  // "? ", OR ": " as the preceding boundary — the colon case captures
  // scrapes where the intro's trailing sentence ends with a colon
  // before the first labeled item (e.g. "...state laws impact the claim
  // process: Interest on Claims: Many states...").
  const re =
    /(?:^|(?<=[.?!:]\s))((?:[A-Z][A-Za-z'&]*(?:[- ][A-Z][A-Za-z'&]*){0,5})\??):\s/g
  let m: RegExpExecArray | null
  while ((m = re.exec(text)) !== null) {
    const label = m[1].trim()
    // Labels must be at least 3 chars and contain a letter.
    if (label.length < 3) continue
    // Reject all-caps single-word labels that are state abbreviations,
    // ticker-like tokens, or Roman-numeral artifacts.
    if (/^[A-Z]{2,5}$/.test(label)) continue
    const start = m.index + (m[0].length - m[1].length - 2) // position of the label's first char
    const colonEnd = m.index + m[0].length // right after ": "
    results.push({ label, start, colonEnd })
  }
  return results
}

type StateTableParsed = { headers: string[]; rows: string[][] }

/**
 * Parse the scraped `state_table` pipe-delimited string into headers
 * and rows. Same format shape as `timelines_table`:
 *   "Header A | Header B | Header C || Row1A | Row1B | Row1C || ..."
 * Column counts vary by institution (2–4 columns observed).
 */
function parseStateTable(raw: string): StateTableParsed {
  const empty: StateTableParsed = { headers: [], rows: [] }
  if (!raw || typeof raw !== "string") return empty
  const segs = raw
    .split("||")
    .map((s) => s.trim())
    .filter(Boolean)
  if (segs.length < 2) return empty
  const split = (s: string) =>
    s.split("|").map((c) => c.trim().replace(/^["'\s]+|["'\s]+$/g, ""))
  const headers = split(segs[0])
  const rows: string[][] = []
  for (let i = 1; i < segs.length; i++) {
    const cells = split(segs[i])
    if (cells.every((c) => !c)) continue
    // Normalize cell count to header count.
    while (cells.length < headers.length) cells.push("")
    rows.push(cells.slice(0, headers.length))
  }
  return { headers, rows }
}

/* -------------------------------------------------------------------------- */
/*  Tips & Pitfalls                                                           */
/* -------------------------------------------------------------------------- */

function TipsCard({
  text,
  institutionName,
}: {
  text: string
  institutionName: string
}) {
  const tips = parseTips(text, institutionName)
  if (tips.length === 0) return null

  return (
    <section className="border border-accent/40 rounded-xl px-5 py-5 bg-accent/10 shadow-[0_1px_0_0_rgba(0,0,0,0.02)]">
      <header className="flex items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2 min-w-0">
          <span
            aria-hidden="true"
            className="inline-block h-3.5 w-[3px] rounded-full bg-accent/70"
          />
          <h3 className="text-[11px] font-semibold text-muted-foreground uppercase tracking-[0.14em] flex items-center gap-1.5">
            <AlertTriangle size={14} />
            Tips &amp; Pitfalls
          </h3>
        </div>
        <span className="shrink-0 text-[11px] text-muted-foreground tabular-nums">
          {tips.length} {tips.length === 1 ? "item" : "items"}
        </span>
      </header>

      <ul className="flex flex-col gap-2.5">
        {tips.map((t, i) => {
          const kind = classifyTip(t.headline)
          const style = tipKindStyle(kind)
          const Icon = style.icon
          return (
            <li
              key={i}
              className={
                "rounded-lg border bg-background/80 px-4 py-3.5 " +
                style.border
              }
            >
              <div className="flex items-start gap-3">
                <div
                  className={
                    "shrink-0 mt-0.5 inline-flex h-7 w-7 items-center justify-center rounded-md " +
                    style.iconWrap
                  }
                >
                  <Icon size={14} aria-hidden="true" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="text-[14px] font-semibold text-foreground leading-snug tracking-tight">
                      {t.headline}
                    </p>
                    <span
                      className={
                        "inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.08em] " +
                        style.tag
                      }
                    >
                      {style.label}
                    </span>
                  </div>
                  {t.body.length > 0 && (
                    <div className="mt-1.5 flex flex-col gap-1.5">
                      {t.body.map((p, j) => (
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
              </div>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

type Tip = { headline: string; body: string[] }
type TipKind = "avoid" | "watch" | "do" | "info"

/**
 * Words that unambiguously start a tip headline when they appear at a
 * sentence boundary (text start OR right after ". " / "! " / "? ").
 */
const TIP_STARTERS: readonly string[] = [
  "Do Not",
  "Don't",
  "Never",
  "Avoid",
  "Beware",
  "Watch for",
  "Watch Out",
  "Watch",
  "Check for",
  "Check",
  "Verify",
  "Confirm",
  "Always",
  "Ensure",
  "Make Sure",
  "Use the",
  "Use Your",
  "Use",
  "Utilize",
  "Request",
  "Keep",
  "Maintain",
  "Remember",
  "Consider",
  "Understand",
  "Locate",
  "Get",
  "Order",
  "Prepare",
  "Notify",
  "Ask",
  "Submit",
  "Register",
  "Call",
  "Contact",
  "Double-check",
  "Double Check",
]

/**
 * Parse the scraped Tips & Pitfalls blob into a list of
 * { headline, body[] } tips.
 *
 * Input shape (observed across all 160 institutions):
 *   "Tips & Pitfalls Common Pitfalls and Tips HEADLINE body body. body.
 *    HEADLINE body body. HEADLINE body body body."
 *
 * Headlines are short Title-Case phrases (typically 2–7 words), commonly
 * starting with an imperative ("Do Not X", "Use the Y", "Watch for Z") but
 * sometimes as noun phrases ("Automatic Payments", "Federal Benefit
 * Payments Will Be Reclaimed"). They are run together with the body
 * without a separating period, so we cannot use simple sentence splits.
 *
 * Algorithm:
 *   1. Strip the duplicated "Tips & Pitfalls" / "Common Pitfalls and
 *      Tips" lead-in.
 *   2. Scan the text for every position where a KNOWN tip-starter phrase
 *      occurs at a sentence boundary. Each match is a tip start.
 *   3. For each tip, the headline is the Title-Case prefix that follows
 *      the tip start; it ends at the first lowercase non-stopword word.
 *      We also cap the headline at 8 words and stop early if we hit the
 *      institution name, since that usually signals the body has begun
 *      (e.g. "Do Not Rely on Online Forms Alone | Brighthouse requires…").
 *   4. Everything from the end of the headline to the start of the next
 *      tip (or end of text) is the body, split into paragraphs.
 */
function parseTips(raw: string, institutionName: string): Tip[] {
  if (!raw) return []
  let text = raw.replace(/\s+/g, " ").trim()
  text = text.replace(/^tips\s*(?:&|and)\s*pitfalls\s*[:\-]?\s*/i, "").trim()
  text = text.replace(/^common pitfalls\s*(?:&|and)\s*tips\s*[:\-]?\s*/i, "").trim()
  text = text.replace(/^common tips\s*(?:&|and)\s*pitfalls\s*[:\-]?\s*/i, "").trim()
  if (!text) return []

  const starts = findTipStarts(text)
  if (starts.length === 0) {
    // Fallback: treat each sentence as its own body-only tip so we still
    // render something legible rather than a wall of prose.
    const paras = formatProse(text)
    return paras.length > 0
      ? paras.map((p) => ({ headline: p, body: [] }))
      : []
  }

  const tips: Tip[] = []
  const instFirstWord = institutionName.split(/\s+/)[0] ?? ""

  for (let i = 0; i < starts.length; i++) {
    const start = starts[i]
    const end = i + 1 < starts.length ? starts[i + 1] : text.length
    const span = text.slice(start, end).trim()
    if (!span) continue

    const { headline, rest } = extractTipHeadline(span, instFirstWord)
    if (!headline) continue
    const body = formatProse(rest)
    tips.push({ headline, body })
  }

  return tips
}

/**
 * Locate every position in `text` where a tip starts. A tip start is a
 * KNOWN starter phrase (case-sensitive, Title-Case) that appears either
 * at the very beginning of the text or right after ". " / "! " / "? ".
 * Returns an ascending list of start positions.
 */
function findTipStarts(text: string): number[] {
  const positions = new Set<number>()

  for (const starter of TIP_STARTERS) {
    let idx = 0
    while ((idx = text.indexOf(starter, idx)) !== -1) {
      const atStart = idx === 0
      const prev2 = idx >= 2 ? text.slice(idx - 2, idx) : ""
      const atBoundary =
        atStart || prev2 === ". " || prev2 === "! " || prev2 === "? "
      // Require a letter/quote after the starter so we don't match "Use"
      // as a prefix of "Used".
      const afterCh = text[idx + starter.length] ?? ""
      const wordBoundary = afterCh === "" || /[\s"'(]/.test(afterCh)
      if (atBoundary && wordBoundary) positions.add(idx)
      idx += starter.length
    }
  }

  return Array.from(positions).sort((a, b) => a - b)
}

/**
 * Split a tip span into { headline, rest } by walking the Title-Case
 * prefix. Lowercase stopwords ("of", "the", "to", "in", ...) are allowed
 * inside the prefix. The prefix ends at the first lowercase non-stopword
 * word, at 8 words, or when we encounter the institution's first name
 * token (which heuristically signals the body has begun, e.g.
 * "Do Not Rely on Online Forms Alone | Brighthouse requires you to…").
 */
function extractTipHeadline(
  span: string,
  instFirstWord: string
): { headline: string; rest: string } {
  const STOPWORDS = new Set([
    "a", "an", "the", "and", "or", "nor", "but", "so", "yet",
    "of", "to", "in", "on", "at", "by", "for", "from", "with",
    "as", "into", "per", "vs", "via",
  ])
  // Capitalized words that in practice always START a new clause, so they
  // terminate the Title-Case headline even though they look title-cased.
  // Example tip: "Check for 'Spousal Continuation' If you are..." —
  // "If" should close the headline at "Check for 'Spousal Continuation'",
  // not extend it into the body.
  const BODY_STARTERS = new Set([
    "If", "When", "Once", "Before", "After", "While", "Where", "Why",
    "The", "A", "An", "These", "This", "That", "Those",
    "You", "Your", "Yours",
    "We", "Our", "Us",
    "It", "Its", "They", "Their", "Them",
    "He", "She", "His", "Her", "Hers",
    "Most", "Many", "Some", "Any", "Every", "Each",
    "Missed", "Regular", "Failure", "Direct",
    "Because", "However", "Although", "Though",
    "Unlike", "Despite", "Like",
  ])
  const MAX_WORDS = 9
  const MIN_WORDS = 2

  // Tokenize preserving punctuation so we can rejoin verbatim later.
  const tokens = span.split(/(\s+)/) // alternating words / whitespace
  const words: { text: string; start: number; end: number }[] = []
  let cursor = 0
  for (const tok of tokens) {
    if (tok.trim().length > 0) {
      words.push({ text: tok, start: cursor, end: cursor + tok.length })
    }
    cursor += tok.length
  }

  const isTitleWord = (w: string) => {
    const stripped = w.replace(/^["'(]+|[.,;:!?")]+$/g, "")
    if (stripped.length === 0) return true
    const first = stripped[0]
    return first === first.toUpperCase() && first !== first.toLowerCase()
  }

  // Headlines often contain quoted phrases ("Spousal Continuation",
  // "Case Number"). Track whether we are currently INSIDE a quoted
  // phrase via parity of quote characters seen so far, so the headline
  // doesn't close mid-quote on a body-starter word.
  const MAX_CONTENT_WORDS = 5 // non-stopword cap outside of quotes
  let insideQuote: boolean = false
  let headlineEndIdx: number = 0
  let contentWords: number = 0
  for (let i = 0; i < Math.min(words.length, MAX_WORDS + 2); i++) {
    const w = words[i].text
    const stripped = w.replace(/[^a-zA-Z']/g, "")
    const lower = stripped.toLowerCase()

    // Keep stopwords inside the headline without counting against caps.
    if (STOPWORDS.has(lower)) {
      headlineEndIdx = i + 1
      continue
    }

    // Toggle quote parity: each " character flips the in-quote state.
    const quoteCount = (w.match(/["“”]/g) || []).length
    const willBeInsideQuote: boolean =
      quoteCount % 2 === 1 ? !insideQuote : insideQuote
    const startsInsideQuote: boolean = insideQuote

    // Stop when we hit the institution's first name AND we already have
    // a decent prefix — it's almost always the subject of the body.
    // Also match possessive forms ("Fidelity's", "Chase's").
    if (
      instFirstWord &&
      (stripped === instFirstWord ||
        stripped === instFirstWord + "'s" ||
        stripped === instFirstWord + "s") &&
      headlineEndIdx >= 3 &&
      !startsInsideQuote
    ) {
      break
    }

    // Stop at a body-starter word, but only outside of quotes and only
    // once we already have a meaningful prefix.
    if (
      BODY_STARTERS.has(stripped) &&
      headlineEndIdx >= 3 &&
      !startsInsideQuote
    ) {
      break
    }

    // Stop at the first lowercase non-stopword word.
    if (!isTitleWord(w)) break

    insideQuote = willBeInsideQuote
    headlineEndIdx = i + 1
    // Cap meaningful (non-stopword) words at 5 unless we're mid-quote,
    // in which case we let the quoted phrase close naturally.
    contentWords++
    if (contentWords >= MAX_CONTENT_WORDS && !insideQuote) break
    if (headlineEndIdx >= MAX_WORDS) break
  }

  // Trim trailing stopwords and dangling quote openers from the headline.
  while (headlineEndIdx > 0) {
    const w = words[headlineEndIdx - 1].text
    const lower = w.replace(/[^a-zA-Z']/g, "").toLowerCase()
    if (STOPWORDS.has(lower)) headlineEndIdx--
    else break
  }

  if (headlineEndIdx < MIN_WORDS) {
    return { headline: "", rest: span }
  }

  const headlineEndChar = words[headlineEndIdx - 1].end
  const headline = span
    .slice(0, headlineEndChar)
    .trim()
    .replace(/[.,;:]+$/, "")
  const rest = span.slice(headlineEndChar).trim()

  return { headline, rest }
}

/**
 * Classify a tip's tone from its headline so we can pick an appropriate
 * icon and accent. "avoid" → strong red-leaning callout for pitfalls,
 * "watch" → amber-leaning caution, "do" → primary action tip,
 * "info" → neutral informational guidance.
 */
function classifyTip(headline: string): TipKind {
  const h = headline.toLowerCase()
  if (/^do not |^don['']t |^never |^avoid /.test(h)) return "avoid"
  if (/^watch|^beware|trap\b|critical\b/.test(h)) return "watch"
  if (
    /^use |^utilize |^request |^order |^keep |^maintain |^always |^get |^locate |^prepare |^call |^contact |^notify |^submit |^register |^double/.test(
      h
    )
  )
    return "do"
  return "info"
}

function tipKindStyle(kind: TipKind): {
  icon: typeof AlertTriangle
  label: string
  border: string
  iconWrap: string
  tag: string
} {
  switch (kind) {
    case "avoid":
      return {
        icon: Ban,
        label: "Avoid",
        border: "border-destructive/30",
        iconWrap: "bg-destructive/15 text-destructive",
        tag: "bg-destructive/15 text-destructive",
      }
    case "watch":
      return {
        icon: Eye,
        label: "Watch",
        border: "border-border/70",
        iconWrap: "bg-muted text-foreground/80",
        tag: "bg-muted text-foreground/80",
      }
    case "do":
      return {
        icon: Lightbulb,
        label: "Tip",
        border: "border-border/70",
        iconWrap: "bg-accent/30 text-foreground",
        tag: "bg-accent/40 text-foreground",
      }
    case "info":
      return {
        icon: Info,
        label: "Know",
        border: "border-border/70",
        iconWrap: "bg-muted text-foreground/80",
        tag: "bg-muted text-foreground/80",
      }
  }
}

/* -------------------------------------------------------------------------- */
/*  Required Documents                                                        */
/* -------------------------------------------------------------------------- */

function RequiredDocumentsCard({
  text,
  checklistTable,
  institutionName,
}: {
  text: string
  checklistTable: string
  institutionName: string
}) {
  const intro = parseDocsIntro(text, institutionName)
  const groups = parseDocsChecklist(checklistTable)
  const totalDocs = groups.reduce((acc, g) => acc + g.rows.length, 0)

  if (!intro && groups.length === 0) return null

  return (
    <section className="border border-border rounded-xl px-5 py-5 bg-card shadow-[0_1px_0_0_rgba(0,0,0,0.02)]">
      <header className="flex items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2 min-w-0">
          <span
            aria-hidden="true"
            className="inline-block h-3.5 w-[3px] rounded-full bg-muted-foreground/40"
          />
          <h3 className="text-[11px] font-semibold text-muted-foreground uppercase tracking-[0.14em] flex items-center gap-1.5">
            <FileText size={14} />
            Required Documents
          </h3>
        </div>
        {totalDocs > 0 && (
          <span className="shrink-0 text-[11px] text-muted-foreground tabular-nums">
            {totalDocs} {totalDocs === 1 ? "document" : "documents"}
          </span>
        )}
      </header>

      {intro && (
        <p className="text-[14px] leading-6 text-foreground/85 mb-4">
          {intro}
        </p>
      )}

      {groups.length > 0 && (
        <div className="flex flex-col gap-3">
          {groups.map((g, i) => {
            const always = isAlwaysScenario(g.scenario)
            return (
              <div
                key={i}
                className={
                  "rounded-lg border px-4 py-4 " +
                  (always
                    ? "border-accent/40 bg-accent/10"
                    : "border-border/70 bg-background/60")
                }
              >
                <div className="flex items-center gap-2 mb-3">
                  {always ? (
                    <CheckCircle2
                      size={14}
                      className="text-accent-foreground shrink-0"
                      aria-hidden="true"
                    />
                  ) : (
                    <span
                      aria-hidden="true"
                      className="inline-block h-1.5 w-1.5 rounded-full bg-muted-foreground/60 shrink-0"
                    />
                  )}
                  <h4 className="text-[11px] font-semibold uppercase tracking-[0.1em] text-foreground/80">
                    {normalizeScenario(g.scenario)}
                  </h4>
                  <span className="shrink-0 text-[11px] text-muted-foreground tabular-nums ml-auto">
                    {g.rows.length}
                  </span>
                </div>
                <ul className="flex flex-col divide-y divide-border/60">
                  {g.rows.map((r, j) => (
                    <li
                      key={j}
                      className="py-2.5 first:pt-0 last:pb-0 flex items-start gap-3"
                    >
                      <span
                        aria-hidden="true"
                        className="shrink-0 mt-1.5 inline-block h-1 w-1 rounded-full bg-foreground/50"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-[14px] font-semibold text-foreground leading-snug tracking-tight">
                          {r.document}
                        </p>
                        {r.howTo && (
                          <p className="mt-1 text-[13px] leading-6 text-foreground/75">
                            {r.howTo}
                          </p>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            )
          })}
        </div>
      )}
    </section>
  )
}

type DocRow = { document: string; howTo: string }
type DocGroup = { scenario: string; rows: DocRow[] }

/**
 * Parse a short intro paragraph out of the raw `required_documents`
 * prose. The scrape starts with a duplicated "Required Documents"
 * heading + a "Documents {Brand} Requires" sub-heading, followed by one
 * or two sentences of context, then dives straight into the
 * unstructured table content ("Always Required Document Details ...").
 * We:
 *   1. Strip the duplicated headings.
 *   2. Cut the text off at the first structural marker (Always
 *      Required, Document Details, If There Is a/No Will, scenario
 *      names, etc.).
 *   3. Clean trailing punctuation artifacts.
 */
function parseDocsIntro(raw: string, institutionName: string): string {
  if (!raw) return ""
  let t = raw.replace(/\s+/g, " ").trim()

  // 1. Strip duplicated headings.
  t = t.replace(/^required documents\s*[:\-]?\s*/i, "").trim()
  // "Documents {Brand} Requires" — brand varies, so non-greedy up to
  // " Requires".
  t = t.replace(/^documents\s+[^.:]*?\brequires\b\s*/i, "").trim()
  // Some scrapes also repeat the bare institution name at the front.
  if (institutionName) {
    const esc = institutionName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
    t = t.replace(new RegExp("^" + esc + "\\s+requires?\\s+", "i"), "").trim()
  }

  // 2. Cut at the first structural marker.
  const markers: RegExp[] = [
    /\balways required\b/i,
    /\bdocument\s+details\b/i,
    /\bdocument\s+when required\b/i,
    /\bif there is (?:a|no) will\b/i,
    /\bbeneficiary\s*\/\s*pod\b/i,
    /\bretirement accounts\b/i,
    /\btrust accounts\b/i,
  ]
  let cut = t.length
  for (const re of markers) {
    const m = t.search(re)
    if (m !== -1 && m < cut) cut = m
  }
  t = t.slice(0, cut).trim()

  // 3. Clean trailing artifacts.
  t = t.replace(/[\s,;:\-]+$/, "").trim()
  if (t && !/[.!?]$/.test(t)) t += "."
  return t
}

/**
 * Parse the pipe-delimited `document_checklist_table` into scenario
 * groups. The table uses the shape:
 *
 *   "Document | When Required | How to Obtain
 *    || Certified Death Certificate | Always | County vital records...
 *    || Letters Testamentary | Probate estates (with a will) | ..."
 *
 * Rows are grouped by the "When Required" value, preserving first-seen
 * order, except that "Always" (or variants) is always sorted to the top
 * so the universally-required documents are seen first.
 */
function parseDocsChecklist(raw: string): DocGroup[] {
  if (!raw || typeof raw !== "string") return []
  const segs = raw
    .split("||")
    .map((s) => s.trim())
    .filter(Boolean)
  if (segs.length < 2) return []

  const split = (s: string): string[] =>
    s.split("|").map((c) => c.trim().replace(/^["'\s]+|["'\s]+$/g, ""))

  const headers = split(segs[0]).map((h) => h.toLowerCase())
  const docIdx = headers.findIndex((h) => h.startsWith("document"))
  const whenIdx = headers.findIndex(
    (h) => h.includes("when") || h.includes("required") || h.includes("scenario")
  )
  const howIdx = headers.findIndex(
    (h) => h.includes("how") || h.includes("obtain") || h.includes("source")
  )

  // If the shape doesn't look like a 3-column checklist, bail.
  if (docIdx === -1 || whenIdx === -1) return []

  const groupMap = new Map<string, DocRow[]>()
  const order: string[] = []

  for (let i = 1; i < segs.length; i++) {
    const cells = split(segs[i])
    if (cells.every((c) => !c)) continue
    // Skip rows that are actually repeated header rows.
    if (cells[docIdx]?.toLowerCase() === "document") continue

    const document = cells[docIdx] ?? ""
    const when = cells[whenIdx] ?? ""
    const howTo = howIdx !== -1 ? cells[howIdx] ?? "" : ""
    if (!document || !when) continue

    if (!groupMap.has(when)) {
      groupMap.set(when, [])
      order.push(when)
    }
    groupMap.get(when)!.push({ document, howTo })
  }

  const groups: DocGroup[] = order.map((s) => ({
    scenario: s,
    rows: groupMap.get(s) ?? [],
  }))

  // Float "Always" (and variants) to the top — universal requirements
  // should be the first thing users see.
  groups.sort((a, b) => {
    const aAlways = isAlwaysScenario(a.scenario) ? 0 : 1
    const bAlways = isAlwaysScenario(b.scenario) ? 0 : 1
    return aAlways - bAlways
  })

  return groups
}

function isAlwaysScenario(scenario: string): boolean {
  const s = scenario.toLowerCase().trim()
  return (
    s === "always" ||
    s === "always required" ||
    s === "all cases" ||
    s === "every case" ||
    s === "required for all" ||
    s.startsWith("always ")
  )
}

/**
 * Tidy scenario labels for display. The raw values are human-readable
 * phrases but occasionally have stray whitespace or trailing
 * punctuation; we also title-case the bare "always" label for visual
 * weight in the eyebrow row.
 */
function normalizeScenario(scenario: string): string {
  const s = scenario.trim().replace(/\s+/g, " ").replace(/[.,;:]+$/, "")
  if (s.toLowerCase() === "always") return "Always Required"
  return s
}

function AccountTypesCard({ text }: { text: string }) {
  const parsed = parseAccountTypes(text)
  if (!parsed) return null
  const { intro, types } = parsed

  return (
    <section className="border border-border rounded-xl px-5 py-5 bg-card shadow-[0_1px_0_0_rgba(0,0,0,0.02)]">
      <header className="flex items-center gap-2 mb-2">
        <span
          aria-hidden="true"
          className="inline-block h-3.5 w-[3px] rounded-full bg-muted-foreground/40"
        />
        <h3 className="text-[11px] font-semibold text-muted-foreground uppercase tracking-[0.14em] flex items-center gap-1.5">
          <Package size={14} />
          Account Types
        </h3>
      </header>

      {/* Preamble */}
      <p className="text-[13px] text-muted-foreground leading-6 mb-4">
        How each account type is handled at this institution. Use these
        classifications to identify which pathway applies to your decedent&apos;s
        holdings and what the estate will need to provide.
      </p>

      {intro && (
        <div className="mb-4">
          <Prose paragraphs={formatProse(intro)} />
        </div>
      )}

      {types.length === 0 ? (
        <Prose paragraphs={formatProse(text)} />
      ) : (
        <ul className="flex flex-col gap-3">
          {types.map((t, i) => {
            const meta = ACCOUNT_TYPE_META[normalizeTypeKey(t.title)]
            return (
              <li
                key={i}
                className="rounded-lg border border-border/70 bg-background/60 px-4 py-4"
              >
                <div className="flex items-start justify-between gap-3 mb-2">
                  <div className="min-w-0">
                    <p className="text-[14px] font-semibold text-foreground leading-snug tracking-tight">
                      {t.title}
                    </p>
                    {meta?.blurb && (
                      <p className="text-[12px] text-muted-foreground leading-5 mt-0.5">
                        {meta.blurb}
                      </p>
                    )}
                  </div>
                  {meta?.tag && (
                    <span
                      className={
                        "shrink-0 inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.08em] " +
                        tagClass(meta.tag)
                      }
                    >
                      {meta.tag}
                    </span>
                  )}
                </div>
                {t.body && (
                  <div className="flex flex-col gap-2 mt-2">
                    {formatProse(t.body).map((p, j) => (
                      <p
                        key={j}
                        className="text-[14px] leading-6 text-foreground/85"
                      >
                        {p}
                      </p>
                    ))}
                  </div>
                )}
                {t.timeline && (
                  <div className="mt-3 inline-flex items-center gap-1.5 rounded-md bg-muted px-2.5 py-1 text-[12px] text-foreground">
                    <Clock size={12} className="text-muted-foreground" />
                    <span className="font-medium">Timeline:</span>
                    <span className="text-foreground/80">{t.timeline}</span>
                  </div>
                )}
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}

type AccountTypeMeta = {
  blurb?: string
  tag?: "No Probate" | "Probate" | "Survivor" | "Beneficiary" | "Contract"
}

const ACCOUNT_TYPE_META: Record<string, AccountTypeMeta> = {
  "joint accounts": {
    blurb:
      "Co-owned with right of survivorship; the surviving owner typically retains access.",
    tag: "Survivor",
  },
  "pod tod beneficiary accounts": {
    blurb:
      "Pay-on-Death / Transfer-on-Death. Named beneficiaries claim directly, bypassing probate.",
    tag: "Beneficiary",
  },
  "beneficiary accounts": {
    blurb:
      "Named beneficiaries claim funds directly without court involvement.",
    tag: "Beneficiary",
  },
  "trust accounts": {
    blurb:
      "Held in a revocable or irrevocable trust; successor trustee takes control.",
    tag: "No Probate",
  },
  "individual accounts": {
    blurb:
      "Sole-owner accounts with no beneficiary designation — typically require probate.",
    tag: "Probate",
  },
  "retirement accounts": {
    blurb:
      "IRA, 401(k), and similar plans pass to named beneficiaries under SECURE Act rules.",
    tag: "Beneficiary",
  },
  "credit cards": {
    blurb:
      "Outstanding balances become an obligation of the estate; accounts are closed on notice.",
    tag: "Probate",
  },
  "credit cards and loans": {
    blurb:
      "Outstanding balances become obligations of the estate; accounts are closed on notice.",
    tag: "Probate",
  },
  "safe deposit boxes": {
    blurb:
      "Access usually requires a court order or Letters Testamentary.",
    tag: "Probate",
  },
  "business accounts": {
    blurb:
      "Entity accounts follow the operating agreement and business structure rules.",
    tag: "Contract",
  },
  "brokerage accounts": {
    blurb:
      "Securities accounts; transfer-in-kind or liquidation depending on registration.",
    tag: "Beneficiary",
  },
  "leases": {
    blurb:
      "Vehicle leases: the estate may return the vehicle, assume, or transfer the lease.",
    tag: "Contract",
  },
  "auto loans": {
    blurb:
      "Retail installment contracts. A co-borrower becomes solely responsible; otherwise the estate decides.",
    tag: "Contract",
  },
  "installment loans": {
    blurb: "Fixed-term consumer loans handled through the estate.",
    tag: "Contract",
  },
  "life insurance policies": {
    blurb:
      "Beneficiaries file a claim directly with the insurer — proceeds bypass probate.",
    tag: "Beneficiary",
  },
  "annuity contracts": {
    blurb:
      "Payout follows the contract's beneficiary designation and annuitant terms.",
    tag: "Contract",
  },
  "annuities": {
    blurb:
      "Payout follows the contract's beneficiary designation and annuitant terms.",
    tag: "Contract",
  },
  "mortgages": {
    blurb:
      "Secured debt on real property; heirs may assume, refinance, or sell.",
    tag: "Contract",
  },
  "student loans": {
    blurb:
      "Federal loans are typically discharged on death; private loans follow the contract.",
    tag: "Contract",
  },
  "hsa accounts": {
    blurb: "Health Savings Accounts pass to a named beneficiary.",
    tag: "Beneficiary",
  },
  "fsa accounts": {
    blurb:
      "Flexible Spending Accounts typically terminate at death under plan rules.",
    tag: "Contract",
  },
  "checking and savings accounts": {
    blurb:
      "Standard deposit accounts — handling depends on ownership type and beneficiary designation.",
  },
  "checking accounts": {
    blurb: "Handling depends on ownership type and beneficiary designation.",
  },
  "savings accounts": {
    blurb: "Handling depends on ownership type and beneficiary designation.",
  },
  "money market accounts": {
    blurb: "Handling depends on ownership type and beneficiary designation.",
  },
  "cds": {
    blurb:
      "Certificates of Deposit — early-withdrawal penalties are often waived for estates.",
    tag: "Contract",
  },
  "certificates of deposit": {
    blurb:
      "Early-withdrawal penalties are often waived when redeemed by an estate.",
    tag: "Contract",
  },
  "life insurance": {
    blurb:
      "Beneficiaries file a claim directly with the insurer — proceeds bypass probate.",
    tag: "Beneficiary",
  },
  "mortgage loans": {
    blurb:
      "Secured debt on real property; heirs may assume, refinance, or sell.",
    tag: "Contract",
  },
  "escrow accounts": {
    blurb:
      "Held by the servicer for taxes and insurance; surplus typically refunds to the estate.",
    tag: "Contract",
  },
  "home equity loans": {
    blurb:
      "Second-lien debt on the home; handled similarly to the first mortgage.",
    tag: "Contract",
  },
  "custodial accounts": {
    blurb:
      "UTMA/UGMA accounts held for a minor — passes under state custodial rules.",
    tag: "Contract",
  },
  "utma accounts": {
    blurb:
      "Custodial accounts for minors — passes under state UTMA rules.",
    tag: "Contract",
  },
  "529 plans": {
    blurb:
      "Education savings plans — a successor account owner is named on the plan.",
    tag: "Beneficiary",
  },
  "federal student loans": {
    blurb:
      "Typically discharged on death upon submission of a death certificate.",
    tag: "No Probate",
  },
  "private student loans": {
    blurb:
      "Handled per the loan agreement; may survive the decedent as an estate obligation.",
    tag: "Contract",
  },
  "revocable trust accounts": {
    blurb:
      "Revocable living trust — successor trustee takes control without probate.",
    tag: "No Probate",
  },
}

function normalizeTypeKey(title: string): string {
  return title
    .toLowerCase()
    .replace(/\([^)]*\)/g, "") // drop parentheticals
    .replace(/[^a-z0-9\s]/g, " ") // drop punctuation (including slashes)
    .replace(/\s+/g, " ")
    .trim()
}

function tagClass(tag: NonNullable<AccountTypeMeta["tag"]>): string {
  switch (tag) {
    case "No Probate":
    case "Beneficiary":
    case "Survivor":
      return "bg-accent/30 text-foreground"
    case "Probate":
      return "bg-muted text-foreground/80"
    case "Contract":
      return "bg-muted text-foreground/80"
  }
}

/**
 * Parse the scraped "account_types" prose into an intro block and a list of
 * { title, body, timeline } entries. Headings are matched against a known
 * whitelist so we get predictable, deterministic splits.
 */
function parseAccountTypes(
  raw: string
): {
  intro: string
  types: { title: string; body: string; timeline: string }[]
} | null {
  if (!raw) return null
  let text = raw.replace(/\s+/g, " ").trim()

  // Strip the scraped title prefix and any "How X Handles ..." sub-heading
  // that follows. The sub-heading varies per institution (e.g.
  // "How TIAA Handles Different Account Types",
  // "How Freedom Mortgage Handles the Loan").
  text = text.replace(/^account types\s*[:\-]?\s*/i, "").trim()
  text = text
    .replace(/^how [A-Z][^.]{0,80}?(?=\s[A-Z][a-z])/i, "")
    .trim()
  if (!text) return null

  // Longer phrases first so they win ties.
  const KNOWN_TYPES = [
    "POD (Payable on Death) / TOD (Transfer on Death) Beneficiary Accounts",
    "POD / TOD Beneficiary Accounts",
    "POD/TOD Beneficiary Accounts",
    "Individual Accounts (Probate Required)",
    "Retirement Accounts (IRA, 401(k), 403(b))",
    "Retirement Accounts (403b, 401k, IRA)",
    "Retirement Accounts (IRA, 401(k))",
    "Annuities (TIAA Traditional / CREF)",
    "Joint Accounts (JTWROS)",
    "Joint Accounts (Joint Tenants with Right of Survivorship)",
    "Leases (Red Carpet Lease)",
    "Auto Loans (Retail Installment Contracts)",
    "Mortgage Loans (Successor in Interest)",
    "Custodial Accounts (UTMA/UGMA)",
    "Custodial Accounts (UGMA/UTMA)",
    "Student Loans (Federal)",
    "Student Loans (Private)",
    "Checking and Savings Accounts",
    "Credit Cards and Loans",
    "Federal Student Loans",
    "Private Student Loans",
    "Life Insurance Policies",
    "Revocable Trust Accounts",
    "Certificates of Deposit",
    "Money Market Accounts",
    "Safe Deposit Boxes",
    "Brokerage Accounts",
    "Business Accounts",
    "Annuity Contracts",
    "Retirement Accounts",
    "Individual Accounts",
    "Beneficiary Accounts",
    "Home Equity Loans",
    "Installment Loans",
    "Checking Accounts",
    "Savings Accounts",
    "Mortgage Loans",
    "Student Loans",
    "Escrow Accounts",
    "Trust Accounts",
    "HSA Accounts",
    "FSA Accounts",
    "UTMA Accounts",
    "529 Plans",
    "Credit Cards",
    "Life Insurance",
    "Mortgages",
    "Annuities",
    "Auto Loans",
    "Leases",
    "CDs",
  ] as const

  type Found = { start: number; end: number; title: string }
  const found: Found[] = []

  for (const t of KNOWN_TYPES) {
    // Skip a shorter title if a longer already-found title starts with it
    // at a word boundary. Prevents "Leases (Red Carpet Lease)" from also
    // emitting a bare "Leases" match when the word reappears in body copy
    // (e.g. "Leases are strictly handled.").
    const subsumedByLonger = found.some((f) => {
      if (f.title.length <= t.length) return false
      const next = f.title[t.length]
      return (
        f.title.startsWith(t) &&
        (next === " " || next === "(" || next === "/" || next === ",")
      )
    })
    if (subsumedByLonger) continue

    let idx = 0
    let onlyFirst = false
    while ((idx = text.indexOf(t, idx)) !== -1) {
      const before = idx === 0 ? " " : text[idx - 1]
      const after = text[idx + t.length] ?? " "
      const okBoundary =
        /[\s.!?()/]/.test(before) && /[\s.!?,()/]/.test(after)
      if (!okBoundary) {
        idx += 1
        continue
      }
      // Reject if this range overlaps an existing longer match
      const overlaps = found.some(
        (f) => idx < f.end && idx + t.length > f.start
      )
      if (!overlaps) {
        found.push({ start: idx, end: idx + t.length, title: t })
        // Short, single-word titles (e.g. "Leases", "Annuities", "CDs")
        // may reappear in body copy. Only keep the first occurrence.
        if (t.length <= 12 && !t.includes(" ")) onlyFirst = true
      }
      idx += t.length
      if (onlyFirst) break
    }
  }

  if (found.length === 0) {
    // Fallback: detect sections using "Timeline:" markers as anchors.
    const fallback = parseAccountTypesByTimeline(text)
    if (fallback.types.length > 0) return fallback
    return { intro: text, types: [] }
  }

  found.sort((a, b) => a.start - b.start)

  const intro = text.slice(0, found[0].start).trim()
  const types = found.map((f, i) => {
    const bodyEnd = i + 1 < found.length ? found[i + 1].start : text.length
    const raw = text.slice(f.end, bodyEnd).trim()
    const { timeline, rest } = extractTimeline(raw)
    return { title: f.title, body: rest, timeline }
  })

  return { intro, types }
}

/**
 * Generic fallback for institutions whose account-type headings aren't in
 * the whitelist (e.g. "Surviving Co-Borrower (Joint Tenant)",
 * "Health Savings Account (HSA) - Spousal Beneficiary",
 * "401(k) and 403(b) Plans"). We use "Timeline: ..." occurrences as the
 * anchor that ends each section, then walk backwards through the preceding
 * text to reconstruct the section's heading and body.
 */
function parseAccountTypesByTimeline(text: string): {
  intro: string
  types: { title: string; body: string; timeline: string }[]
} {
  // Each section is [heading][body]. The last sentence of the body often
  // carries the "Timeline: ..." fragment. Find those fragments to anchor
  // section boundaries.
  const tlRe = /\bTimeline\s*:\s*[^.]+\./g
  const markers: { start: number; end: number; timeline: string }[] = []
  let m: RegExpExecArray | null
  while ((m = tlRe.exec(text)) !== null) {
    markers.push({
      start: m.index,
      end: m.index + m[0].length,
      timeline: m[0].replace(/^Timeline\s*:\s*/i, "").replace(/\.$/, "").trim(),
    })
  }
  if (markers.length < 2) return { intro: text, types: [] }

  const sections: { start: number; end: number; timeline: string }[] = []
  let cursor = 0
  for (const mk of markers) {
    sections.push({ start: cursor, end: mk.end, timeline: mk.timeline })
    cursor = mk.end
  }
  // Trailing text after the last Timeline becomes part of the final section
  // only if it contains no new heading; we conservatively append it.
  if (cursor < text.length) {
    const last = sections[sections.length - 1]
    last.end = text.length
  }

  const types = sections
    .map((s) => splitHeadingAndBody(text.slice(s.start, s.end).trim(), s.timeline))
    .filter((t) => t.title.length > 0)

  return { intro: "", types }
}

/**
 * Split a raw section into { title, body, timeline } by pulling the heading
 * off the front. The heading is a short Title-Case (or numerical, e.g.
 * "401(k) ...") phrase that ends when a descriptive sentence begins.
 */
function splitHeadingAndBody(
  raw: string,
  timeline: string
): { title: string; body: string; timeline: string } {
  const cleaned = raw.replace(/\bTimeline\s*:\s*[^.]+\.?/g, "").trim()
  if (!cleaned) return { title: "", body: "", timeline }

  const words = cleaned.split(/\s+/)
  // Body-starter words mark the transition from heading → descriptive prose.
  const BODY_STARTERS = new Set([
    "The", "A", "An", "These", "This", "If", "When", "Once", "Most",
    "Spousal", "Named", "No", "For", "Process", "Distribution", "Timeline",
    "Under", "As", "You", "Your", "It", "They", "Similar", "Assets",
    "Tax", "Spouse", "Non-Spouse", "Children", "Liability", "Access",
    "Foreclosure", "Refunds", "Send", "Jointly", "Sole",
    "Proceeds", "Beneficiaries", "Contact",
  ])

  // Heading = words up until we hit a body-starter; cap at 10 words so we
  // don't accidentally swallow a whole paragraph when no starter appears.
  let cut = Math.min(10, words.length)
  for (let i = 1; i < Math.min(10, words.length); i++) {
    const w = words[i].replace(/[.,;:]+$/, "")
    if (BODY_STARTERS.has(w)) {
      cut = i
      break
    }
  }
  // Titles tend to be 2–8 words; if the first 2 words end with a close-paren
  // and are followed by a hyphen-delimited qualifier, grab through the
  // qualifier (e.g. "Health Savings Account (HSA) - Spousal Beneficiary").
  const joined = words.slice(0, cut).join(" ")
  const hyphenExtend = words
    .slice(cut, cut + 4)
    .join(" ")
    .match(/^-\s+[A-Z][a-zA-Z-]+(?:\s+[A-Z][a-zA-Z-]+)?/)
  const title = hyphenExtend ? `${joined} ${hyphenExtend[0]}`.trim() : joined

  const bodyStart = cleaned.indexOf(title) + title.length
  const body = cleaned.slice(bodyStart).replace(/^[\s.:\-]+/, "").trim()

  return { title: title.replace(/[.,;:]+$/, ""), body, timeline }
}

/**
 * Pull the "Timeline: ..." fragment out of an account-type body so we can
 * render it as a metadata pill. Handles both "Timeline: 1–5 business days"
 * and longer clauses like "Timeline: 3–6+ months (depending on court process)".
 */
function extractTimeline(body: string): { timeline: string; rest: string } {
  const re = /\bTimeline\s*:\s*([^.]+?)(?=(?:\s+[A-Z][a-z])|\.$|$)/
  const m = body.match(re)
  if (!m) return { timeline: "", rest: body }
  const timeline = m[1].trim().replace(/\.$/, "")
  const rest = (body.slice(0, m.index) + body.slice(m.index! + m[0].length))
    .replace(/\s+/g, " ")
    .trim()
  return { timeline, rest }
}

/* -------------------------------------------------------------------------- */
/*  Overview                                                                  */
/* -------------------------------------------------------------------------- */

/**
 * Parse the scraped `overview` blob into display-ready pieces.
 *
 * Observed shape across all 160 institutions:
 *   "Overview {Company} is ... managing over $8 trillion in client assets
 *    and serving over 34 million active brokerage accounts. When an
 *    account holder passes away, ... This guide covers ... This guide
 *    provides informational guidance only. It is not legal advice, and
 *    SwiftProbate is not a law firm. Laws and institutional procedures
 *    change — verify current requirements ..."
 *
 * We:
 *   1. Strip the duplicated "Overview " heading prefix.
 *   2. Abandon the 3-sentence legal disclaimer tail entirely — it's
 *      boilerplate identical across every row and adds noise.
 *   3. Lift any magnitude-bearing claims ("$8 trillion in client
 *      assets", "34 million active brokerage accounts", "5 million
 *      customers") from the remaining text into compact stat chips so
 *      the lead sentence doesn't read as a wall of numbers.
 */
function parseOverview(
  raw: string,
  institutionName: string
): { stats: { value: string; label: string }[]; paragraphs: string[] } {
  const empty = { stats: [] as { value: string; label: string }[], paragraphs: [] as string[] }
  if (!raw) return empty

  // 1. Strip the "Overview " heading prefix.
  let t = stripLeadingHeadings(raw, "Overview")

  // 2. Drop the legal disclaimer block. The scrape always uses this
  //    exact opening sentence; once we find it, everything that
  //    follows is boilerplate and should be abandoned.
  const discIdx = t.search(
    /\bThis guide provides informational guidance only\b/i
  )
  if (discIdx !== -1) {
    t = t.slice(0, discIdx).trim()
    // Clean a dangling punctuation artifact from the cut.
    t = t.replace(/[\s.,;:—–-]+$/, "").trim()
    if (t && !/[.!?]$/.test(t)) t += "."
  }

  // 3. Lift stat-worthy numeric claims from the text. We look for
  //    "<amount> <scale> <label>" fragments where:
  //      amount = "$8", "$1.2", "34", "5"
  //      scale  = "trillion", "billion", "million"
  //      label  = 2–6 lowercase words following the scale
  //    We cap at three chips and strip the extracted fragments from
  //    the narrative to avoid reading the same numbers twice.
  const stats: { value: string; label: string }[] = []
  const statRe =
    /(?:over\s+|more than\s+|approximately\s+|nearly\s+|about\s+)?(\$?\d+(?:\.\d+)?)\s+(trillion|billion|million)\s+((?:[a-z][a-z'-]*)(?:\s+[a-z][a-z'-]*){0,5})/gi
  const STOP_WORDS = new Set([
    "in", "and", "with", "to", "for", "of", "as", "the", "a", "an",
    "serving", "managing", "across", "nationwide",
  ])

  // Collect matches, then strip them from the working text.
  const toStrip: { start: number; end: number }[] = []
  let m: RegExpExecArray | null
  while ((m = statRe.exec(t)) !== null && stats.length < 3) {
    const amount = m[1]
    const scale = m[2].toLowerCase()
    // Trim the label to words until we hit a stop-word or punctuation.
    const labelWords = m[3].split(/\s+/)
    const keptWords: string[] = []
    for (const w of labelWords) {
      const bare = w.replace(/[^a-zA-Z'-]/g, "")
      if (!bare) break
      // Skip leading stop-words so labels don't start with "in",
      // "of", "for", etc. Once we have at least one real word, a
      // stop-word terminates the label.
      if (STOP_WORDS.has(bare.toLowerCase())) {
        if (keptWords.length === 0) continue
        break
      }
      keptWords.push(bare)
      if (keptWords.length >= 4) break
    }
    if (keptWords.length === 0) continue
    // Deduplicate on label (e.g. "million customers" appearing twice).
    const labelText = keptWords.join(" ").toLowerCase()
    if (stats.some((s) => s.label.toLowerCase() === labelText)) continue

    stats.push({
      value: `${amount} ${scale}`,
      label: keptWords.join(" "),
    })

    // Record the full match span so we can scrub it from the prose.
    toStrip.push({ start: m.index, end: m.index + m[0].length })
  }

  // Strip the lifted fragments + surrounding connector words. We walk
  // from the end backward so indices stay valid.
  toStrip.sort((a, b) => b.start - a.start)
  for (const span of toStrip) {
    // Expand the left edge to swallow a preceding connector like
    // ", managing", " and serving", " with", etc.
    let start = span.start
    const before = t.slice(0, start)
    const connectorMatch = before.match(
      /(?:,\s+(?:managing|serving|holding|overseeing)|(?:\s+and\s+(?:serving|managing|holding)))\s*$/i
    )
    if (connectorMatch) {
      start -= connectorMatch[0].length
    }
    t = t.slice(0, start) + t.slice(span.end)
  }

  // Clean up double spaces / dangling connectors introduced by the cuts.
  t = t
    .replace(/\s{2,}/g, " ")
    .replace(/\s+,/g, ",")
    .replace(/,\s*\./g, ".")
    .replace(/,\s*and\s+\./g, ".")
    .trim()

  const paragraphs = formatProse(t)
  return { stats, paragraphs }
}

function OverviewCard({
  text,
  institutionName,
}: {
  text: string
  institutionName: string
}) {
  const { stats, paragraphs } = parseOverview(text, institutionName)
  if (paragraphs.length === 0 && stats.length === 0) return null

  return (
    <section className="border border-border rounded-xl px-5 py-5 bg-card shadow-[0_1px_0_0_rgba(0,0,0,0.02)]">
      <header className="flex items-center gap-2 mb-4">
        <span
          aria-hidden="true"
          className="inline-block h-3.5 w-[3px] rounded-full bg-muted-foreground/40"
        />
        <h3 className="text-[11px] font-semibold text-muted-foreground uppercase tracking-[0.14em]">
          Overview
        </h3>
      </header>

      {stats.length > 0 && (
        <dl
          className={
            "mb-4 grid gap-3 " +
            (stats.length === 1
              ? "grid-cols-1"
              : stats.length === 2
                ? "grid-cols-2"
                : "grid-cols-2 sm:grid-cols-3")
          }
        >
          {stats.map((s, i) => (
            <div
              key={i}
              className="rounded-lg border border-border/70 bg-background/60 px-3.5 py-3"
            >
              <dt className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground leading-tight">
                {s.label}
              </dt>
              <dd className="mt-1 text-[17px] font-semibold text-foreground tabular-nums leading-tight tracking-tight">
                {s.value}
              </dd>
            </div>
          ))}
        </dl>
      )}

      {paragraphs.length > 0 && <Prose paragraphs={paragraphs} />}
    </section>
  )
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
