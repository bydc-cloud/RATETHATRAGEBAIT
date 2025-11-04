import { NextRequest, NextResponse } from 'next/server'
import { query } from '@/lib/db'

export async function GET(
  req: NextRequest,
  { params }: { params: { slug: string } }
) {
  try {
    // Get project
    const projectResult = await query(
      'SELECT id FROM projects WHERE slug = $1',
      [params.slug]
    )

    if (projectResult.rows.length === 0) {
      return NextResponse.json({ error: 'Project not found' }, { status: 404 })
    }

    const project = projectResult.rows[0]

    // Get visible ratings
    const ratingsResult = await query(
      'SELECT stars, tags, note FROM ratings WHERE project_id = $1 AND visible = true ORDER BY created_at DESC',
      [project.id]
    )

    const ratings = ratingsResult.rows

    if (ratings.length === 0) {
      return NextResponse.json({
        avg: 0,
        count: 0,
        tagsHistogram: {},
        last5Notes: [],
      })
    }

    const avg = ratings.reduce((sum, r) => sum + r.stars, 0) / ratings.length
    const count = ratings.length

    // Tags histogram
    const tagsHistogram: Record<string, number> = {}
    ratings.forEach((r) => {
      r.tags.forEach((tag: string) => {
        tagsHistogram[tag] = (tagsHistogram[tag] || 0) + 1
      })
    })

    // Last 5 notes (with content)
    const last5Notes = ratings
      .filter((r) => r.note && r.note.trim().length > 0)
      .slice(0, 5)
      .map((r) => ({ stars: r.stars, note: r.note }))

    return NextResponse.json({
      avg,
      count,
      tagsHistogram,
      last5Notes,
    })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
