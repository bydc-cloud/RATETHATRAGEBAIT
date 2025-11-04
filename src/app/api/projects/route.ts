import { NextRequest, NextResponse } from 'next/server'
import { query } from '@/lib/db'
import { CreateProjectSchema } from '@/lib/validators'

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/--+/g, '-')
    .trim()
}

export async function GET() {
  try {
    const result = await query(
      'SELECT * FROM projects ORDER BY created_at DESC'
    )
    return NextResponse.json(result.rows)
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  // Simple auth check
  const auth = req.headers.get('authorization')
  if (!auth || auth !== `Bearer ${process.env.ADMIN_PASS}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const body = await req.json()
    const validated = CreateProjectSchema.parse(body)

    const slug = slugify(validated.title)

    const result = await query(
      'INSERT INTO projects (slug, title, target_url) VALUES ($1, $2, $3) RETURNING *',
      [slug, validated.title, validated.target_url]
    )

    return NextResponse.json(result.rows[0], { status: 201 })
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 400 })
  }
}
