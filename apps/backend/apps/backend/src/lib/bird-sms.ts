import { referralShareText } from "./credit-codes"

export type BirdSmsConfig = { apiKey: string; workspaceId: string; channelId: string }

export function birdSmsConfig(env: NodeJS.ProcessEnv = process.env): BirdSmsConfig | null {
  const apiKey = String(env.BIRD_API_KEY || "").trim()
  const workspaceId = String(env.BIRD_WORKSPACE_ID || "").trim()
  const channelId = String(env.BIRD_SMS_CHANNEL_ID || "").trim()
  if (!apiKey || !workspaceId || !channelId) return null
  return { apiKey, workspaceId, channelId }
}

export function referralInviteSms(link: string): string {
  return referralShareText(link)
}

/** Bird Channels API. AccessKey stays in the header and is never logged. */
export async function sendBirdSms(config: BirdSmsConfig, to: string, text: string): Promise<void> {
  const url = `https://api.bird.com/workspaces/${encodeURIComponent(config.workspaceId)}/channels/${encodeURIComponent(config.channelId)}/messages`
  const response = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `AccessKey ${config.apiKey}`,
      "content-type": "application/json",
    },
    body: JSON.stringify({
      receiver: { contacts: [{ identifierValue: to }] },
      body: { type: "text", text: { text } },
    }),
  })
  if (!response.ok) {
    const detail = await response.text().catch(() => "")
    throw new Error(`Bird SMS ${response.status} ${detail.slice(0, 160)}`.trim())
  }
}
