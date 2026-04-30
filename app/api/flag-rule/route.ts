import { NextResponse, after } from "next/server"
import { researchFlag, type FlagPayload } from "@/lib/researchFlag"

export const runtime = "nodejs"
export const maxDuration = 30

function asString(value: unknown, max = 10_000): string {
  if (typeof value !== "string") return ""
  return value.slice(0, max).trim()
}

function asOptionalString(value: unknown, max = 10_000): string | undefined {
  if (typeof value !== "string") return undefined
  const trimmed = value.slice(0, max).trim()
  return trimmed.length > 0 ? trimmed : undefined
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

  const recordType = raw.recordType
  if (recordType !== "institution" && recordType !== "jurisdiction") {
    return NextResponse.json(
      { error: "recordType must be 'institution' or 'jurisdiction'" },
      { status: 400 },
    )
  }

  const entityId = asString(raw.entityId, 500)
  const entityName = asString(raw.entityName, 500)
  const fieldName = asString(raw.fieldName, 500)
  const flagType = asString(raw.flagType, 200)
  const comment = asString(raw.comment, 5_000)
  const flaggedBy = asString(raw.flaggedBy, 200) || "anonymous"

  if (!entityId || !entityName || !fieldName || !flagType) {
    return NextResponse.json(
      {
        error:
          "entityId, entityName, fieldName, and flagType are required strings",
      },
      { status: 400 },
    )
  }

  const suggestedValue = asOptionalString(raw.suggestedValue, 10_000)
  const sourceUrl = asOptionalString(raw.sourceUrl, 2_000)

  // If sourceUrl was provided as a non-empty string, it MUST be a
  // well-formed http/https URL. Reject malformed URLs at the boundary so
  // we never hand a garbage value to the research agent.
  if (sourceUrl !== undefined) {
    try {
      const parsed = new URL(sourceUrl)
      if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
        return NextResponse.json(
          { error: "sourceUrl must be an http or https URL" },
          { status: 400 },
        )
      }
    } catch {
      return NextResponse.json(
        { error: "sourceUrl is not a valid URL" },
        { status: 400 },
      )
    }
  }

  const payload: FlagPayload = {
    entityId,
    entityName,
    recordType,
    category: asOptionalString(raw.category, 500),
    fieldName,
    currentValue: asOptionalString(raw.currentValue, 10_000),
    flagType,
    comment,
    flaggedBy,
    appUrl: asOptionalString(raw.appUrl, 2_000),
    suggestedValue,
    sourceUrl,
  }

  const botToken = process.env.SLACK_BOT_TOKEN
  const channelId = process.env.SLACK_CHANNEL_ID

  if (!botToken || !channelId) {
    console.error(
      "[flag-rule] Missing SLACK_BOT_TOKEN or SLACK_CHANNEL_ID env var",
    )
    return NextResponse.json(
      { error: "Slack is not configured on the server" },
      { status: 500 },
    )
  }

  const appUrlText = payload.appUrl
    ? `<${payload.appUrl}|view in app>`
    : "no app url"

  const blocks: unknown[] = [
    {
      type: "header",
      text: {
        type: "plain_text",
        text: `🚩 New flag from ${payload.flaggedBy}`,
      },
    },
    {
      type: "section",
      fields: [
        {
          type: "mrkdwn",
          text: `*Entity:*\n${payload.entityName} (\`${payload.entityId}\`)`,
        },
        { type: "mrkdwn", text: `*Record Type:*\n${payload.recordType}` },
        { type: "mrkdwn", text: `*Field:*\n${payload.fieldName}` },
        { type: "mrkdwn", text: `*Type:*\n${payload.flagType}` },
      ],
    },
  ]

  if (payload.currentValue) {
    blocks.push({
      type: "section",
      text: {
        type: "mrkdwn",
        text: `*Current Value:*\n\`${payload.currentValue}\``,
      },
    })
  }

  // Surface the user's suggested value and evidence URL as their own
  // fields so reviewers see them at a glance, instead of being buried in
  // the free-text comment.
  if (payload.suggestedValue || payload.sourceUrl) {
    const fields: Array<{ type: "mrkdwn"; text: string }> = []
    if (payload.suggestedValue) {
      fields.push({
        type: "mrkdwn",
        text: `*Suggested Value:*\n\`${payload.suggestedValue}\``,
      })
    }
    if (payload.sourceUrl) {
      let domain = payload.sourceUrl
      try {
        domain = new URL(payload.sourceUrl).hostname
      } catch {
        // Already validated above, but stay defensive on render.
      }
      fields.push({
        type: "mrkdwn",
        text: `*Source / Evidence URL:*\n<${payload.sourceUrl}|${domain}>`,
      })
    }
    blocks.push({ type: "section", fields })
  }

  blocks.push(
    {
      type: "section",
      text: {
        type: "mrkdwn",
        text: `*Comment:*\n${payload.comment || "_(none)_"}`,
      },
    },
    {
      type: "context",
      elements: [
        {
          type: "mrkdwn",
          text: `Submitted ${new Date().toISOString()} · ${payload.recordType} · ${appUrlText}`,
        },
      ],
    },
  )

  let slackData: { ok?: boolean; ts?: string; error?: string } | null = null
  try {
    const slackRes = await fetch("https://slack.com/api/chat.postMessage", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${botToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        channel: channelId,
        blocks,
      }),
    })

    if (!slackRes.ok) {
      const errText = await slackRes.text().catch(() => "")
      console.error(
        "[flag-rule] Slack chat.postMessage HTTP error",
        slackRes.status,
        errText,
      )
      return NextResponse.json(
        { error: "Slack rejected the message" },
        { status: 500 },
      )
    }

    slackData = (await slackRes.json().catch(() => null)) as
      | { ok?: boolean; ts?: string; error?: string }
      | null

    if (!slackData?.ok) {
      console.error(
        "[flag-rule] Slack chat.postMessage returned not-ok",
        slackData?.error,
      )
      return NextResponse.json(
        { error: `Slack error: ${slackData?.error ?? "unknown"}` },
        { status: 500 },
      )
    }
  } catch (err) {
    console.error("[flag-rule] Slack chat.postMessage threw", err)
    return NextResponse.json(
      { error: "Could not reach Slack" },
      { status: 500 },
    )
  }

  const messageTs = slackData?.ts
  if (!messageTs) {
    console.warn(
      "[flag-rule] Slack response missing ts — research thread reply will be skipped",
    )
  }

  // Run the research job after the response is sent. `after` keeps the
  // function alive on Vercel until the work completes, without blocking
  // the 200 we return to the client.
  after(
    researchFlag({ ...payload, messageTs }).catch((err) => {
      console.error("[flag-rule] researchFlag threw", err)
    }),
  )

  return NextResponse.json({ ok: true, ts: messageTs })
}
