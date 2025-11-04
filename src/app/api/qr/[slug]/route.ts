import { NextRequest, NextResponse } from 'next/server'
import { generateQRSVG, generateQRPNG } from '@/lib/qr'

export async function GET(
  req: NextRequest,
  { params }: { params: { slug: string } }
) {
  const { searchParams } = new URL(req.url)
  const campaign = searchParams.get('campaign')
  const format = searchParams.get('format') || 'svg'

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'
  let url = `${siteUrl}/r/${params.slug}`
  if (campaign) {
    url += `?campaign=${encodeURIComponent(campaign)}`
  }

  try {
    if (format === 'png') {
      const png = await generateQRPNG(url)
      return new NextResponse(png, {
        headers: {
          'Content-Type': 'image/png',
          'Cache-Control': 'public, max-age=31536000, immutable',
        },
      })
    } else {
      const svg = await generateQRSVG(url)
      return new NextResponse(svg, {
        headers: {
          'Content-Type': 'image/svg+xml',
          'Cache-Control': 'public, max-age=31536000, immutable',
        },
      })
    }
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}
