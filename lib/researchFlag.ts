export interface FlagPayload {
  entityId: string
  entityName: string
  recordType: "institution" | "jurisdiction"
  category?: string
  fieldName: string
  currentValue?: string
  flagType: string
  comment: string
  flaggedBy: string
  appUrl?: string
  messageTs?: string
}

interface ParsedFindings {
  finding: string
  correctValue: string
  source: string
  confidence: string
  summary: string
}

const DEFAULT_FIELD_VALUE = "Not found"

function buildResearchPrompt(payload: FlagPayload): string {
  const {
    entityName,
    entityId,
    category,
    fieldName,
    currentValue,
    comment,
    recordType,
  } = payload

  const safeCurrentValue = currentValue ?? "(none)"
  const safeCategory = category ?? "(none)"

  if (recordType === "institution") {
    return `You are a legal data researcher for an estate settlement platform.

A user flagged this record in our knowledge base:

Entity: ${entityName} (${entityId})
Category: ${safeCategory}
Field flagged: ${fieldName}
Current value in our system: ${safeCurrentValue}
User's comment: ${comment}

Please research the correct current information for ${entityName}'s ${fieldName}
as it relates to estate settlement or death claims processing.

Respond in this exact format and nothing else:
FINDING: [what you found]
CORRECT_VALUE: [the correct current value, or "Confirmed correct" if current value is right]
SOURCE: [URL of your source]
CONFIDENCE: [High / Medium / Low]
SUMMARY: [1-2 sentence explanation]`
  }

  return `You are a legal data researcher for an estate settlement platform.

A user flagged this probate rule in our legal knowledge base:

Jurisdiction: ${entityName}
Field flagged: ${fieldName}
Current value in our system: ${safeCurrentValue}
User's comment: ${comment}

Please research the correct current value for this probate rule.
Use official state statutes or court websites where possible.

Respond in this exact format and nothing else:
FINDING: [what you found]
CORRECT_VALUE: [the correct current value, or "Confirmed correct" if current value is right]
SOURCE: [URL of your source — prefer .gov or official court sites]
CONFIDENCE: [High / Medium / Low]
SUMMARY: [1-2 sentence explanation]`
}

function parseFindings(text: string): ParsedFindings {
  const result: ParsedFindings = {
    finding: DEFAULT_FIELD_VALUE,
    correctValue: DEFAULT_FIELD_VALUE,
    source: DEFAULT_FIELD_VALUE,
    confidence: DEFAULT_FIELD_VALUE,
    summary: DEFAULT_FIELD_VALUE,
  }

  const lines = text.split(/\r?\n/)
  for (const rawLine of lines) {
    const line = rawLine.trim()
    if (!line) continue

    const colonIdx = line.indexOf(":")
    if (colonIdx === -1) continue

    const key = line.slice(0, colonIdx).trim().toUpperCase()
    const value = line.slice(colonIdx + 1).trim()
    if (!value) continue

    switch (key) {
      case "FINDING":
        result.finding = value
        break
      case "CORRECT_VALUE":
        result.correctValue = value
        break
      case "SOURCE":
        result.source = value
        break
      case "CONFIDENCE":
        result.confidence = value
        break
      case "SUMMARY":
        result.summary = value
        break
      default:
        break
    }
  }

  return result
}

async function postSlackThreadReply(
  messageTs: string,
  blocks: unknown[],
): Promise<void> {
  try {
    const res = await fetch("https://slack.com/api/chat.postMessage", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.SLACK_BOT_TOKEN}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        channel: process.env.SLACK_CHANNEL_ID,
        thread_ts: messageTs,
        blocks,
      }),
    })

    if (!res.ok) {
      const errText = await res.text().catch(() => "")
      console.error(
        "[researchFlag] Slack thread reply HTTP error",
        res.status,
        errText,
      )
      return
    }

    const data = (await res.json().catch(() => null)) as
      | { ok?: boolean; error?: string }
      | null
    if (!data?.ok) {
      console.error(
        "[researchFlag] Slack thread reply returned not-ok",
        data?.error,
      )
    }
  } catch (err) {
    console.error("[researchFlag] Slack thread reply threw", err)
  }
}

async function postErrorReply(messageTs: string): Promise<void> {
  await postSlackThreadReply(messageTs, [
    {
      type: "section",
      text: {
        type: "mrkdwn",
        text: "⚠️ Research agent encountered an error. Manual review required.",
      },
    },
  ])
}

export async function researchFlag(payload: FlagPayload): Promise<void> {
  const { messageTs } = payload

  if (!messageTs) {
    console.warn(
      "[researchFlag] Missing messageTs — skipping thread reply",
      payload.entityId,
    )
    return
  }

  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey) {
    console.error("[researchFlag] GEMINI_API_KEY is not set")
    await postErrorReply(messageTs)
    return
  }

  const researchPrompt = buildResearchPrompt(payload)

  let parsed: ParsedFindings
  try {
    const geminiRes = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: researchPrompt }] }],
          tools: [{ google_search: {} }],
        }),
      },
    )

    if (!geminiRes.ok) {
      const errText = await geminiRes.text().catch(() => "")
      console.error(
        "[researchFlag] Gemini HTTP error",
        geminiRes.status,
        errText,
      )
      await postErrorReply(messageTs)
      return
    }

    const geminiData = (await geminiRes.json().catch(() => null)) as
      | {
          candidates?: Array<{
            content?: { parts?: Array<{ text?: string }> }
          }>
        }
      | null

    const text = geminiData?.candidates?.[0]?.content?.parts?.[0]?.text
    if (!text || typeof text !== "string") {
      console.error(
        "[researchFlag] Gemini response missing text",
        JSON.stringify(geminiData)?.slice(0, 500),
      )
      await postErrorReply(messageTs)
      return
    }

    parsed = parseFindings(text)
  } catch (err) {
    console.error("[researchFlag] Gemini call threw", err)
    await postErrorReply(messageTs)
    return
  }

  const currentValueDisplay = payload.currentValue ?? "(none)"

  const blocks = [
    {
      type: "section",
      text: { type: "mrkdwn", text: "🤖 *Research Agent findings*" },
    },
    {
      type: "section",
      fields: [
        { type: "mrkdwn", text: `*Current value:*\n${currentValueDisplay}` },
        { type: "mrkdwn", text: `*Confidence:*\n${parsed.confidence}` },
        { type: "mrkdwn", text: `*Finding:*\n${parsed.finding}` },
        { type: "mrkdwn", text: `*Correct value:*\n${parsed.correctValue}` },
      ],
    },
    {
      type: "section",
      text: {
        type: "mrkdwn",
        text: `*Source:* <${parsed.source}|${parsed.source}>`,
      },
    },
    {
      type: "section",
      text: { type: "mrkdwn", text: `*Summary:* ${parsed.summary}` },
    },
    {
      type: "context",
      elements: [
        {
          type: "mrkdwn",
          text: `_Researched by Gemini 2.0 Flash · ${new Date().toISOString()}_`,
        },
      ],
    },
  ]

  await postSlackThreadReply(messageTs, blocks)
}
