import { NextResponse } from "next/server"
import type { FeedbackPayload, FeedbackIssueType } from "@/lib/feedback/types"
import { ISSUE_TYPE_ORDER } from "@/lib/feedback/types"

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
    return NextResponse.json({ error: "entity_slug is required" }, { status: 400 })
  }

  const issue_type = raw.issue_type
  if (!isIssueType(issue_type)) {
    return NextResponse.json({ error: "Invalid issue_type" }, { status: 400 })
  }

  const comment = asString(raw.comment, 5_000)
  const submitted_by = asString(raw.submitted_by, 200)
  const suggested_value = asNullableString(raw.suggested_value, 10_000)
  const evidence_url_raw = asNullableString(raw.evidence_url, 2_000)

  let evidence_url: string | null = null
  if (evidence_url_raw) {
    try {
      const parsed = new URL(evidence_url_raw)
      if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
        return NextResponse.json(
          { error: "evidence_url must be an http or https URL" },
          { status: 400 },
        )
      }
      evidence_url = parsed.toString()
    } catch {
      return NextResponse.json(
        { error: "evidence_url is not a valid URL" },
        { status: 400 },
      )
    }
  }

  // Require at least a comment or a suggested value so we don't get empty reports.
  if (!comment && !suggested_value) {
    return NextResponse.json(
      { error: "Provide a comment or a suggested value" },
      { status: 400 },
    )
  }

  const payload: FeedbackPayload = {
    entity_type,
    entity_slug,
    entity_label: asString(raw.entity_label, 500) || entity_slug,
    field_path: asNullableString(raw.field_path, 500),
    field_label: asNullableString(raw.field_label, 500),
    issue_type,
    current_value: asNullableString(raw.current_value, 10_000),
    suggested_value,
    evidence_url,
    comment,
    submitted_by: submitted_by || "anonymous",
    source_url: asString(raw.source_url, 2_000),
  }

  const webhookUrl = process.env.GOOGLE_SHEETS_WEBHOOK_URL

  if (!webhookUrl) {
    console.warn(
      "[feedback] GOOGLE_SHEETS_WEBHOOK_URL is not set. Logging payload instead.",
      payload,
    )
    return NextResponse.json(
      {
        ok: false,
        error:
          "Feedback endpoint is not configured. Ask an admin to set GOOGLE_SHEETS_WEBHOOK_URL.",
      },
      { status: 503 },
    )
  }

  try {
    const res = await fetch(webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...payload,
        submitted_at: new Date().toISOString(),
      }),
      // Apps Script webhooks can be slow; give them room.
      signal: AbortSignal.timeout(15_000),
    })

    if (!res.ok) {
      const text = await res.text().catch(() => "")
      console.error("[feedback] Sheet webhook failed", res.status, text)
      return NextResponse.json(
        { ok: false, error: "Sheet webhook rejected the report" },
        { status: 502 },
      )
    }

    return NextResponse.json({ ok: true })
  } catch (error) {
    console.error("[feedback] Sheet webhook threw", error)
    return NextResponse.json(
      { ok: false, error: "Could not reach the sheet webhook" },
      { status: 502 },
    )
  }
}
