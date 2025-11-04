import { NextRequest, NextResponse } from 'next/server'
import { getSupabaseClient } from '@/lib/supabase'

export async function GET(
  req: NextRequest,
  { params }: { params: { slug: string } }
) {
  const supabase = getSupabaseClient()

  // Get project
  const { data: project } = await supabase
    .from('projects')
    .select('id')
    .eq('slug', params.slug)
    .single()

  if (!project) {
    return NextResponse.json({ error: 'Project not found' }, { status: 404 })
  }

  // Get visible ratings
  const { data: ratings } = await supabase
    .from('ratings')
    .select('stars, tags, note')
    .eq('project_id', project.id)
    .eq('visible', true)
    .order('created_at', { ascending: false })

  if (!ratings || ratings.length === 0) {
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
}
