import { NextRequest, NextResponse } from 'next/server'
import { getSupabaseAdmin } from '@/lib/supabase'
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

    const supabase = getSupabaseAdmin()

    // Get project
    const { data: project } = await supabase
      .from('projects')
      .select('id, title')
      .eq('slug', params.slug)
      .single()

    if (!project) {
      return NextResponse.json({ error: 'Project not found' }, { status: 404 })
    }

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

    // Geo (from Vercel headers)
    const country = req.headers.get('x-vercel-ip-country') || null

    // Sanitize note
    const cleanNote = sanitizeNote(validated.note)
    const hasProfanity = containsProfanity(cleanNote)

    // Insert rating
    const { data: rating, error } = await supabase
      .from('ratings')
      .insert({
        project_id: project.id,
        stars: validated.stars,
        tags: validated.tags,
        note: cleanNote,
        campaign: validated.campaign,
        ip_hash: ipHash,
        ua_hash: uaHash,
        country,
        visible: !hasProfanity, // Hide if profanity detected
      })
      .select()
      .single()

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    // Webhooks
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
