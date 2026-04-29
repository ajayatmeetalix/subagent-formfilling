// Deprecated — replaced by /api/flag-rule. Safe to delete.
import { NextResponse } from "next/server"
import type { FeedbackPayload, FeedbackIssueType } from "@/lib/feedback/types"
import { ISSUE_TYPE_LABELS, ISSUE_TYPE_ORDER } from "@/lib/feedback/types"

export const runtime = "nodejs"

function isIssueType(value: unknown): value is FeedbackIssueType {
  return (
    typeof value === "string" &&
    (ISSUE_TYPE_ORDER as readonly string[]).includes(value)
  )
}

function asString(value: unknown, max = 10_000): string {
  if (typeof value !== "string") return ""
  return value.slice(0, max).trim()
}

function asNullableString(value: unknown, max = 10_000): string | null {
  if (value == null) return null
  if (typeof value !== "string") return null
  const trimmed = value.slice(0, max).trim()
  return trimmed.length > 0 ? trimmed : null
}

function truncate(value: string, max: number): string {
  if (value.length <= max) return value
  return value.slice(0, max - 1) + "…"
}

function buildSlackMessage(payload: FeedbackPayload) {
  const issueLabel = ISSUE_TYPE_LABELS[payload.issue_type]
  const reporter = payload.submitted_by || "anonymous"

  const fieldDisplay = payload.field_label
    ? `\`${payload.field_path ?? ""}\` (${payload.field_label})`
    : payload.field_path
      ? `\`${payload.field_path}\``
      : "_whole record_"

  const entityDisplay = payload.entity_context
    ? `${payload.entity_label} — ${payload.entity_context} (\`${payload.entity_slug}\`)`
    : `${payload.entity_label} (\`${payload.entity_slug}\`)`

  const lines: string[] = [
    `*Entity:* ${entityDisplay}`,
    `*Field:* ${fieldDisplay}`,
    `*Type:* ${issueLabel}`,
  ]

  if (payload.current_value) {
    lines.push(`*Current:*\n\`\`\`${truncate(payload.current_value, 500)}\`\`\``)
  }
  if (payload.suggested_value) {
    lines.push(
      `*Suggested:*\n\`\`\`${truncate(payload.suggested_value, 500)}\`\`\``,
    )
  }
  if (payload.source_url) {
    lines.push(`*Source:* <${payload.source_url}>`)
  }
  if (payload.comment) {
    lines.push(`*Comment:* ${truncate(payload.comment, 800)}`)
  }
  if (payload.page_url) {
    lines.push(`*Flagged from:* <${payload.page_url}|view in app>`)
  }

  return {
    text: `🚩 New flag from ${reporter} — ${payload.entity_label}`,
    blocks: [
      {
        type: "header",
        text: { type: "plain_text", text: `🚩 New flag from ${reporter}` },
      },
      {
        type: "section",
        text: { type: "mrkdwn", text: lines.join("\n") },
      },
      {
        type: "context",
        elements: [
          {
            type: "mrkdwn",
            text: `Submitted ${new Date().toISOString()} · ${payload.entity_type}`,
          },
        ],
      },
    ],
  }
}

export async function POST(request: Request) {
  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 })
  }

  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 })
  }

  const raw = body as Record<string, unknown>

  const entity_type = raw.entity_type
  if (entity_type !== "jurisdiction" && entity_type !== "institution") {
    return NextResponse.json(
      { error: "entity_type must be 'jurisdiction' or 'institution'" },
      { status: 400 },
    )
  }

  const entity_slug = asString(raw.entity_slug, 200)
  if (!entity_slug) {
    return NextResponse.json(
      { error: "entity_slug is required" },
      { status: 400 },
    )
  }

  const issue_type = raw.issue_type
  if (!isIssueType(issue_type)) {
    return NextResponse.json({ error: "Invalid issue_type" }, { status: 400 })
  }

  const comment = asString(raw.comment, 5_000)
  const suggested_value = asNullableString(raw.suggested_value, 10_000)

  if (!comment && !suggested_value) {
    return NextResponse.json(
      { error: "Provide a comment or a suggested value" },
      { status: 400 },
    )
  }

  // Validate the optional evidence URL (source_url).
  const source_url_raw = asNullableString(raw.source_url, 2_000)
  let source_url: string | null = null
  if (source_url_raw) {
    try {
      const parsed = new URL(source_url_raw)
      if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
        return NextResponse.json(
          { error: "source_url must be an http or https URL" },
          { status: 400 },
        )
      }
      source_url = parsed.toString()
    } catch {
      return NextResponse.json(
        { error: "source_url is not a valid URL" },
        { status: 400 },
      )
    }
  }

  const payload: FeedbackPayload = {
    entity_type,
    entity_slug,
    entity_label: asString(raw.entity_label, 500) || entity_slug,
    entity_context: asNullableString(raw.entity_context, 200),
    field_path: asNullableString(raw.field_path, 500),
    field_label: asNullableString(raw.field_label, 500),
    issue_type,
    current_value: asNullableString(raw.current_value, 10_000),
    suggested_value,
    comment,
    submitted_by: asString(raw.submitted_by, 200) || "anonymous",
    page_url: asString(raw.page_url, 2_000),
    source_url,
  }

  const webhookUrl = process.env.SAULMANAC_FEEDBACK_WEBHOOK_URL
  if (!webhookUrl) {
    console.warn(
      "[feedback] SAULMANAC_FEEDBACK_WEBHOOK_URL is not set. Logging payload instead.",
      payload,
    )
    return NextResponse.json(
      {
        ok: false,
        error:
          "Feedback endpoint is not configured. Ask an admin to set SAULMANAC_FEEDBACK_WEBHOOK_URL.",
      },
      { status: 503 },
    )
  }

  try {
    const res = await fetch(webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(buildSlackMessage(payload)),
      signal: AbortSignal.timeout(10_000),
    })

    if (!res.ok) {
      const text = await res.text().catch(() => "")
      console.error("[feedback] Slack webhook failed", res.status, text)
      return NextResponse.json(
        { ok: false, error: "Slack webhook rejected the report" },
        { status: 502 },
      )
    }

    return NextResponse.json({ ok: true })
  } catch (error) {
    console.error("[feedback] Slack webhook threw", error)
    return NextResponse.json(
      { ok: false, error: "Could not reach Slack" },
      { status: 502 },
    )
  }
}
