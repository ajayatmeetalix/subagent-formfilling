"use client"

import * as Popover from "@radix-ui/react-popover"
import { Flag, Loader2, Check, X } from "lucide-react"
import { useEffect, useMemo, useState } from "react"
import { toast } from "sonner"
import { cn } from "@/lib/utils"
import {
  ISSUE_TYPE_LABELS,
  ISSUE_TYPE_ORDER,
  type FeedbackEntityType,
  type FeedbackIssueType,
} from "@/lib/feedback/types"
import type { FlagPayload } from "@/lib/researchFlag"
import { useFeedback } from "./FeedbackProvider"

type Variant = "field" | "card" | "entity"

type Props = {
  entityType: FeedbackEntityType
  entitySlug: string
  entityLabel: string
  /**
   * Optional context to disambiguate the entity in reports — e.g. an
   * institution's category ("Life insurance company") or a county's state.
   */
  entityContext?: string | null
  fieldPath?: string | null
  fieldLabel?: string | null
  currentValue?: string | null
  variant?: Variant
  className?: string
  /** Optional custom trigger, replaces the default flag/button. */
  children?: React.ReactNode
}

export function FeedbackButton({
  entityType,
  entitySlug,
  entityLabel,
  entityContext = null,
  fieldPath = null,
  fieldLabel = null,
  currentValue = null,
  variant = "field",
  className,
  children,
}: Props) {
  const { operatorName, ensureOperatorName, openNameDialog } = useFeedback()

  const [open, setOpen] = useState(false)
  const [issueType, setIssueType] = useState<FeedbackIssueType>(
    fieldPath ? "wrong" : "wrong",
  )
  const [suggestedValue, setSuggestedValue] = useState("")
  const [evidenceUrl, setEvidenceUrl] = useState("")
  const [evidenceUrlError, setEvidenceUrlError] = useState<string | null>(null)
  const [comment, setComment] = useState("")
  const [submitting, setSubmitting] = useState(false)

  // Reset form whenever the popover closes.
  useEffect(() => {
    if (!open) {
      setIssueType("wrong")
      setSuggestedValue("")
      setEvidenceUrl("")
      setEvidenceUrlError(null)
      setComment("")
      setSubmitting(false)
    }
  }, [open])

  const scopeLabel = useMemo(() => {
    if (fieldLabel) return fieldLabel
    if (fieldPath) return fieldPath
    if (variant === "card") return "Section"
    return "Whole record"
  }, [fieldLabel, fieldPath, variant])

  const canSubmit = !submitting && (comment.trim() || suggestedValue.trim())

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!canSubmit) return

    const trimmedEvidence = evidenceUrl.trim()
    if (trimmedEvidence) {
      try {
        const parsed = new URL(trimmedEvidence)
        if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
          setEvidenceUrlError("Use an http or https URL.")
          return
        }
      } catch {
        setEvidenceUrlError("Enter a valid URL (including https://).")
        return
      }
    }
    setEvidenceUrlError(null)

    const name = operatorName ?? (await ensureOperatorName())
    if (!name) {
      toast.error("Please enter your name to submit feedback.")
      return
    }

    setSubmitting(true)

    const pageUrl =
      typeof window !== "undefined" ? window.location.href : ""

    // Combine the user's free-text comment with the suggested value and
    // evidence URL collected by this modal — FlagPayload has no dedicated
    // fields for those, and the spec says not to add new UI fields.
    const trimmedSuggested = suggestedValue.trim()
    const trimmedComment = comment.trim()
    const commentParts: string[] = []
    if (trimmedComment) commentParts.push(trimmedComment)
    if (trimmedSuggested) commentParts.push(`Suggested value: ${trimmedSuggested}`)
    if (trimmedEvidence) commentParts.push(`Evidence: ${trimmedEvidence}`)

    const payload: FlagPayload = {
      entityId: entitySlug,
      entityName: entityLabel,
      recordType: entityType,
      category: entityContext?.trim() || undefined,
      fieldName: fieldLabel || fieldPath || "whole record",
      currentValue: currentValue ?? undefined,
      flagType: ISSUE_TYPE_LABELS[issueType],
      comment: commentParts.join("\n\n"),
      flaggedBy: name,
      appUrl: pageUrl || undefined,
    }

    try {
      const res = await fetch("/api/flag-rule", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })

      const body = (await res.json().catch(() => ({}))) as {
        ok?: boolean
        error?: string
      }

      if (!res.ok || !body.ok) {
        const message =
          body.error ?? "Something went wrong sending your report."
        toast.error(message)
        setSubmitting(false)
        return
      }

      toast.success("Report submitted. Thanks!")
      setOpen(false)
    } catch (error) {
      console.error("[feedback] submit failed", error)
      toast.error("Could not reach the feedback service.")
      setSubmitting(false)
    }
  }

  const triggerClassName = (() => {
    switch (variant) {
      case "entity":
        return cn(
          "inline-flex items-center gap-1.5 h-7 px-2.5 rounded-md border border-border bg-card text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors",
          className,
        )
      case "card":
        return cn(
          "inline-flex items-center justify-center h-6 w-6 rounded-md text-muted-foreground/60 hover:text-foreground hover:bg-secondary transition-colors",
          className,
        )
      default:
        return cn(
          "inline-flex items-center justify-center h-5 w-5 rounded text-muted-foreground/50 hover:text-destructive hover:bg-destructive/10 transition-colors",
          className,
        )
    }
  })()

  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger asChild>
        {children ? (
          // When children are provided, assume they are a valid interactive
          // element rendered by the caller.
          <button
            type="button"
            className={cn("inline-flex", className)}
            aria-label="Report issue"
          >
            {children}
          </button>
        ) : (
          <button
            type="button"
            className={triggerClassName}
            aria-label="Report issue"
          >
            <Flag size={variant === "field" ? 12 : 14} />
            {variant === "entity" && <span>Report issue</span>}
          </button>
        )}
      </Popover.Trigger>

      <Popover.Portal>
        <Popover.Content
          side="bottom"
          align="end"
          sideOffset={6}
          collisionPadding={12}
          className="z-50 w-[min(22rem,calc(100vw-1.5rem))] rounded-lg border border-border bg-popover p-4 shadow-lg outline-none animate-fadeIn"
          onOpenAutoFocus={(e) => e.preventDefault()}
        >
          <form className="flex flex-col gap-3" onSubmit={handleSubmit}>
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="text-sm font-semibold text-foreground">
                  Report issue
                </p>
                <p className="text-xs text-muted-foreground truncate">
                  <span className="truncate">{entityLabel}</span>
                  {entityContext && (
                    <>
                      <span className="text-muted-foreground/50"> · </span>
                      <span className="truncate">{entityContext}</span>
                    </>
                  )}
                  <span className="text-muted-foreground/50"> · </span>
                  <span>{scopeLabel}</span>
                </p>
              </div>
              <Popover.Close
                className="text-muted-foreground hover:text-foreground"
                aria-label="Close"
              >
                <X size={14} />
              </Popover.Close>
            </div>

            <label className="flex flex-col gap-1">
              <span className="text-xs font-medium text-muted-foreground">
                Issue type
              </span>
              <select
                value={issueType}
                onChange={(e) =>
                  setIssueType(e.target.value as FeedbackIssueType)
                }
                className="h-9 rounded-md border border-input bg-background px-2 text-sm text-foreground outline-none focus:ring-2 focus:ring-ring"
              >
                {ISSUE_TYPE_ORDER.map((key) => (
                  <option key={key} value={key}>
                    {ISSUE_TYPE_LABELS[key]}
                  </option>
                ))}
              </select>
            </label>

            {currentValue && (
              <div className="flex flex-col gap-1">
                <span className="text-xs font-medium text-muted-foreground">
                  Current value
                </span>
                <div className="max-h-24 overflow-auto rounded-md border border-border bg-secondary/60 px-2 py-1.5 text-xs text-foreground whitespace-pre-wrap break-words">
                  {currentValue}
                </div>
              </div>
            )}

            <label className="flex flex-col gap-1">
              <span className="text-xs font-medium text-muted-foreground">
                Suggested value{" "}
                <span className="text-muted-foreground/70">(optional)</span>
              </span>
              <textarea
                value={suggestedValue}
                onChange={(e) => setSuggestedValue(e.target.value)}
                rows={2}
                placeholder={
                  currentValue
                    ? "What should this be instead?"
                    : "Propose the correct value"
                }
                className="rounded-md border border-input bg-background px-2 py-1.5 text-sm text-foreground outline-none focus:ring-2 focus:ring-ring resize-y"
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="text-xs font-medium text-muted-foreground">
                Source / evidence URL{" "}
                <span className="text-muted-foreground/70">
                  (optional, recommended)
                </span>
              </span>
              <input
                type="url"
                inputMode="url"
                value={evidenceUrl}
                onChange={(e) => {
                  setEvidenceUrl(e.target.value)
                  if (evidenceUrlError) setEvidenceUrlError(null)
                }}
                placeholder="https://lacourt.org/..."
                className={cn(
                  "h-9 rounded-md border bg-background px-2 text-sm text-foreground outline-none focus:ring-2 focus:ring-ring",
                  evidenceUrlError
                    ? "border-destructive focus:ring-destructive/40"
                    : "border-input",
                )}
                aria-invalid={evidenceUrlError ? "true" : undefined}
                aria-describedby="feedback-evidence-help"
              />
              <span
                id="feedback-evidence-help"
                className={cn(
                  "text-[11px] leading-snug",
                  evidenceUrlError
                    ? "text-destructive"
                    : "text-muted-foreground/80",
                )}
              >
                {evidenceUrlError ??
                  "A court website, .gov page, or institution doc helps us verify faster."}
              </span>
            </label>

            <label className="flex flex-col gap-1">
              <span className="text-xs font-medium text-muted-foreground">
                Comment
              </span>
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                rows={3}
                placeholder="What's wrong, and how did you verify?"
                className="rounded-md border border-input bg-background px-2 py-1.5 text-sm text-foreground outline-none focus:ring-2 focus:ring-ring resize-y"
              />
            </label>

            <div className="flex items-center justify-between gap-2 pt-1">
              <button
                type="button"
                onClick={() => openNameDialog()}
                className="text-xs text-muted-foreground hover:text-foreground truncate"
                title="Change submitter name"
              >
                as{" "}
                <span className="font-medium text-foreground">
                  {operatorName ?? "anonymous"}
                </span>
              </button>
              <button
                type="submit"
                disabled={!canSubmit}
                className="inline-flex items-center gap-1.5 h-8 rounded-md bg-primary px-3 text-xs font-medium text-primary-foreground hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {submitting ? (
                  <Loader2 size={12} className="animate-spin" />
                ) : (
                  <Check size={12} />
                )}
                {submitting ? "Sending…" : "Submit report"}
              </button>
            </div>
          </form>
          <Popover.Arrow className="fill-popover" />
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  )
}
