import { OpenRouter } from "@openrouter/sdk"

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

export interface ResearchFinding {
  finding: string
  correctValue: string
  source: string
  confidence: "High" | "Medium" | "Low"
  summary: string
  isCorrect: boolean
}

const researchSchema = {
  type: "object",
  properties: {
    finding: {
      type: "string",
      description: "What the research found about this specific field",
    },
    correctValue: {
      type: "string",
      description:
        "The correct current value. If the existing value is already correct, repeat it here.",
    },
    source: {
      type: "string",
      description:
        "Full URL of the primary source used to verify this information",
    },
    confidence: {
      type: "string",
      enum: ["High", "Medium", "Low"],
      description: "Confidence level in the finding based on source quality",
    },
    summary: {
      type: "string",
      description:
        "1-2 sentences explaining what was found and whether the current value needs updating",
    },
    isCorrect: {
      type: "boolean",
      description:
        "True if the current value in the system is already correct. False if it needs updating.",
    },
  },
  required: [
    "finding",
    "correctValue",
    "source",
    "confidence",
    "summary",
    "isCorrect",
  ],
  additionalProperties: false,
} as const

const systemPrompt = `You are a legal data researcher for an estate settlement platform called Alix.
Your job is to verify and correct data in a knowledge base called SAUL-Manac
which contains information about financial institutions and probate jurisdictions.

When given a flagged record, use web search to find the correct current information.
Always prefer official sources: company websites for institutions, .gov or official
court sites for jurisdictions.

You must respond with valid JSON only. Do not include any text outside the JSON object.`

function buildResearchPrompt(payload: FlagPayload): string {
  if (payload.recordType === "institution") {
    return `A user flagged this record in our estate settlement knowledge base:

Entity: ${payload.entityName} (${payload.entityId})
Category: ${payload.category ?? "Unknown"}
Field flagged: ${payload.fieldName}
Current value in our system: ${payload.currentValue ?? "Not recorded"}
User comment: ${payload.comment}

Search the web for the correct current value of ${payload.entityName}'s
${payload.fieldName} as it relates to estate settlement or death claims processing.

Return a JSON object matching the required schema.
Set isCorrect to true only if the current value is confirmed accurate.
Set isCorrect to false if the value needs updating or could not be confirmed.`
  }

  return `A user flagged this probate rule in our legal knowledge base:

Jurisdiction: ${payload.entityName}
Field flagged: ${payload.fieldName}
Current value in our system: ${payload.currentValue ?? "Not recorded"}
User comment: ${payload.comment}

Search the web for the correct current value of this probate rule.
Prefer official state statutes, legislature websites, or official court sites.

Return a JSON object matching the required schema.
Set isCorrect to true only if the current value is confirmed accurate.
Set isCorrect to false if the value needs updating or could not be confirmed.`
}

// Coerces the SDK's `string | Array<ContentItem> | any | null` content shape
// into plain text we can JSON.parse. Concatenates text parts when given an
// array of content items.
function extractText(
  content: string | Array<unknown> | null | undefined | unknown,
): string {
  if (typeof content === "string") return content
  if (Array.isArray(content)) {
    return content
      .map((part) => {
        if (typeof part === "string") return part
        if (
          part &&
          typeof part === "object" &&
          "text" in (part as Record<string, unknown>) &&
          typeof (part as { text: unknown }).text === "string"
        ) {
          return (part as { text: string }).text
        }
        return ""
      })
      .join("")
  }
  return ""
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

function buildConfirmedBlocks(
  payload: FlagPayload,
  finding: ResearchFinding,
  modelUsed: string,
): unknown[] {
  return [
    {
      type: "section",
      text: { type: "mrkdwn", text: "🤖 *Research Agent findings*" },
    },
    {
      type: "section",
      text: {
        type: "mrkdwn",
        text: `✅ *Current value confirmed correct*\n\`${payload.currentValue ?? "(none)"}\``,
      },
    },
    {
      type: "section",
      text: {
        type: "mrkdwn",
        text: `*Source:* <${finding.source}|${finding.source}>`,
      },
    },
    {
      type: "section",
      text: { type: "mrkdwn", text: `*Summary:* ${finding.summary}` },
    },
    {
      type: "context",
      elements: [
        {
          type: "mrkdwn",
          text: `_Confidence: ${finding.confidence} · ${modelUsed} · ${new Date().toISOString()}_`,
        },
      ],
    },
  ]
}

function buildUpdateBlocks(
  payload: FlagPayload,
  finding: ResearchFinding,
  modelUsed: string,
): unknown[] {
  return [
    {
      type: "section",
      text: { type: "mrkdwn", text: "🤖 *Research Agent findings*" },
    },
    {
      type: "section",
      fields: [
        {
          type: "mrkdwn",
          text: `*Current value:*\n\`${payload.currentValue ?? "_Not recorded_"}\``,
        },
        { type: "mrkdwn", text: `*Confidence:*\n${finding.confidence}` },
        { type: "mrkdwn", text: `*Finding:*\n${finding.finding}` },
        {
          type: "mrkdwn",
          text: `*Suggested value:*\n\`${finding.correctValue}\``,
        },
      ],
    },
    {
      type: "section",
      text: {
        type: "mrkdwn",
        text: `*Source:* <${finding.source}|${finding.source}>`,
      },
    },
    {
      type: "section",
      text: { type: "mrkdwn", text: `*Summary:* ${finding.summary}` },
    },
    {
      type: "context",
      elements: [
        {
          type: "mrkdwn",
          text: `_Confidence: ${finding.confidence} · ${modelUsed} · ${new Date().toISOString()}_`,
        },
      ],
    },
  ]
}

export async function researchFlag(payload: FlagPayload): Promise<void> {
  // This function must never throw — wrap everything.
  try {
    const { messageTs } = payload

    if (!messageTs) {
      console.warn(
        "[researchFlag] Missing messageTs — skipping research and thread reply",
        payload.entityId,
      )
      return
    }

    const apiKey = process.env.OPENROUTER_API_KEY
    if (!apiKey) {
      console.error("[researchFlag] OPENROUTER_API_KEY is not set")
      await postErrorReply(messageTs)
      return
    }

    const openrouter = new OpenRouter({
      apiKey,
      // SDK turns these into HTTP-Referer / X-Title headers, which is what
      // OpenRouter's marketplace ranks apps by.
      httpReferer: "https://saulmanac.vercel.app",
      appTitle: "SaulManac Research Agent",
    })

    let completion
    try {
      completion = await openrouter.chat.send({
        chatRequest: {
          // Passing a `models` array makes OpenRouter automatically fall back
          // through the list if the first one is unavailable or rate-limited.
          models: ["anthropic/claude-3.5-sonnet", "openai/gpt-4o"],
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: buildResearchPrompt(payload) },
          ],
          // Web search is exposed through the SDK as a plugin, not as a tool.
          // The legacy spec's `tools: [{ type: 'openrouter:web_search' }]`
          // is converted server-side to this same plugin entry.
          plugins: [{ id: "web", maxResults: 5 }],
          responseFormat: {
            type: "json_schema",
            jsonSchema: {
              name: "ResearchFinding",
              strict: true,
              schema: researchSchema,
            },
          },
          maxTokens: 1000,
          stream: false,
        },
      })
    } catch (err) {
      console.error("[researchFlag] OpenRouter SDK threw", err)
      await postErrorReply(messageTs)
      return
    }

    // Streaming wasn't requested, so this is always a ChatResult — but the
    // SDK's union return type makes TS pessimistic, so guard defensively.
    if (
      !completion ||
      typeof completion !== "object" ||
      !("choices" in completion)
    ) {
      console.error(
        "[researchFlag] OpenRouter returned unexpected response shape",
        completion,
      )
      await postErrorReply(messageTs)
      return
    }

    const modelUsed =
      (completion as { model?: string }).model ?? "unknown model"
    const choices = (completion as { choices?: Array<{ message?: { content?: unknown } }> })
      .choices
    const raw = extractText(choices?.[0]?.message?.content)

    if (!raw) {
      console.error(
        "[researchFlag] Empty response content from OpenRouter",
        JSON.stringify(completion).slice(0, 1000),
      )
      await postErrorReply(messageTs)
      return
    }

    let finding: ResearchFinding
    try {
      finding = JSON.parse(raw) as ResearchFinding
    } catch (err) {
      console.error(
        "[researchFlag] Failed to JSON.parse model response",
        err,
        raw.slice(0, 1000),
      )
      await postErrorReply(messageTs)
      return
    }

    const blocks = finding.isCorrect
      ? buildConfirmedBlocks(payload, finding, modelUsed)
      : buildUpdateBlocks(payload, finding, modelUsed)

    await postSlackThreadReply(messageTs, blocks)
  } catch (err) {
    // Last-resort net so the function never throws into `after()`.
    console.error("[researchFlag] Unhandled error", err)
    if (payload.messageTs) {
      try {
        await postErrorReply(payload.messageTs)
      } catch (postErr) {
        console.error(
          "[researchFlag] Error reply also failed",
          postErr,
        )
      }
    }
  }
}
