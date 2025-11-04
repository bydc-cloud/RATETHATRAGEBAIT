export async function sendSlackNotification(data: {
  project: string
  stars: number
  tags: string[]
  note: string
  country?: string
}) {
  const webhookUrl = process.env.SLACK_WEBHOOK_URL
  if (!webhookUrl) return

  try {
    await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text: `New rating for *${data.project}*: ${data.stars}★\nTags: ${data.tags.join(', ') || 'none'}\nNote: ${data.note || '—'}\nCountry: ${data.country || 'unknown'}`,
      }),
    })
  } catch (err) {
    console.error('Slack webhook failed:', err)
  }
}

export async function sendSheetsWebhook(data: {
  timestamp: string
  slug: string
  stars: number
  tags: string
  note: string
  country: string
  campaign: string
}) {
  const webhookUrl = process.env.SHEETS_WEBHOOK_URL
  if (!webhookUrl) return

  try {
    await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    })
  } catch (err) {
    console.error('Sheets webhook failed:', err)
  }
}
