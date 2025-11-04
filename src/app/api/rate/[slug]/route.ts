import { NextRequest, NextResponse } from 'next/server'
import { query } from '@/lib/db'
import { RateSchema } from '@/lib/validators'
import { hashIP, hashUA } from '@/lib/hash'
import { checkRateLimit } from '@/lib/rate-limit'
import { containsProfanity, sanitizeNote } from '@/lib/profanity'
import { sendSlackNotification, sendSheetsWebhook } from '@/lib/webhooks'

async function verifyHCaptcha(token: string): Promise<boolean> {
  const secret = process.env.HCAPTCHA_SECRET
  if (!secret) return true // Skip if not configured

  const res = await fetch('https://hcaptcha.com/siteverify', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: `secret=${secret}&response=${token}`,
  })

  const data = await res.json()
  return data.success === true
}

export async function POST(
  req: NextRequest,
  { params }: { params: { slug: string } }
) {
  try {
    const body = await req.json()
    const validated = RateSchema.parse(body)

    // Verify hCaptcha
    const captchaValid = await verifyHCaptcha(validated.captchaToken)
    if (!captchaValid) {
      return NextResponse.json({ error: 'Captcha validation failed' }, { status: 400 })
    }

    // Get project
    const projectResult = await query(
      'SELECT id, title FROM projects WHERE slug = $1',
      [params.slug]
    )

    if (projectResult.rows.length === 0) {
      return NextResponse.json({ error: 'Project not found' }, { status: 404 })
    }

    const project = projectResult.rows[0]

    // Extract IP and UA
    const ip = req.headers.get('x-forwarded-for')?.split(',')[0] || req.headers.get('x-real-ip') || 'unknown'
    const ua = req.headers.get('user-agent') || ''
    const ipHash = hashIP(ip)
    const uaHash = hashUA(ua)

    // Rate limiting
    const rateLimitResult = await checkRateLimit(ipHash, project.id)
    if (!rateLimitResult.allowed) {
      return NextResponse.json({ error: rateLimitResult.reason }, { status: 429 })
    }

    // Geo (from Railway headers - Railway provides CF-IPCountry for Cloudflare, or x-railway-ip-country)
    const country = req.headers.get('cf-ipcountry') || req.headers.get('x-railway-ip-country') || null

    // Sanitize note
    const cleanNote = sanitizeNote(validated.note)
    const hasProfanity = containsProfanity(cleanNote)

    // Insert rating
    const ratingResult = await query(
      `INSERT INTO ratings (project_id, stars, tags, note, campaign, ip_hash, ua_hash, country, visible)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       RETURNING *`,
      [
        project.id,
        validated.stars,
        validated.tags,
        cleanNote,
        validated.campaign || null,
        ipHash,
        uaHash,
        country,
        !hasProfanity, // Hide if profanity detected
      ]
    )

    const rating = ratingResult.rows[0]

    // Webhooks (fire and forget)
    sendSlackNotification({
      project: project.title,
      stars: validated.stars,
      tags: validated.tags,
      note: cleanNote,
      country: country || undefined,
    })

    sendSheetsWebhook({
      timestamp: new Date().toISOString(),
      slug: params.slug,
      stars: validated.stars,
      tags: validated.tags.join(', '),
      note: cleanNote,
      country: country || '',
      campaign: validated.campaign || '',
    })

    return NextResponse.json({ success: true, rating }, { status: 201 })
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 400 })
  }
}
