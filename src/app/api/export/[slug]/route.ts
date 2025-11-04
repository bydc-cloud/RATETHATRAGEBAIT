import { NextRequest, NextResponse } from 'next/server'
import { getSupabaseAdmin } from '@/lib/supabase'

export async function GET(
  req: NextRequest,
  { params }: { params: { slug: string } }
) {
  const auth = req.headers.get('authorization')
  if (!auth || auth !== `Bearer ${process.env.ADMIN_PASS}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const supabase = getSupabaseAdmin()

  const { data: project } = await supabase
    .from('projects')
    .select('id, title')
    .eq('slug', params.slug)
    .single()

  if (!project) {
    return NextResponse.json({ error: 'Project not found' }, { status: 404 })
  }

  const { data: ratings } = await supabase
    .from('ratings')
    .select('*')
    .eq('project_id', project.id)
    .order('created_at', { ascending: false })

  if (!ratings) {
    return NextResponse.json({ error: 'No ratings found' }, { status: 404 })
  }

  // Generate CSV
  const headers = ['id', 'stars', 'tags', 'note', 'campaign', 'country', 'visible', 'created_at']
  const csv = [
    headers.join(','),
    ...ratings.map((r) =>
      [
        r.id,
        r.stars,
        `"${r.tags.join('; ')}"`,
        `"${r.note.replace(/"/g, '""')}"`,
        r.campaign || '',
        r.country || '',
        r.visible,
        r.created_at,
      ].join(',')
    ),
  ].join('\n')

  return new NextResponse(csv, {
    headers: {
      'Content-Type': 'text/csv',
      'Content-Disposition': `attachment; filename="${params.slug}-ratings.csv"`,
    },
  })
}
