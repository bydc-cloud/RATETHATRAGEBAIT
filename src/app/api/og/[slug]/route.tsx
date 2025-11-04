import { ImageResponse } from '@vercel/og'
import { NextRequest } from 'next/server'
import { getSupabaseClient } from '@/lib/supabase'

export const runtime = 'edge'

export async function GET(
  req: NextRequest,
  { params }: { params: { slug: string } }
) {
  const supabase = getSupabaseClient()

  const { data: project } = await supabase
    .from('projects')
    .select('id, title')
    .eq('slug', params.slug)
    .single()

  if (!project) {
    return new Response('Not found', { status: 404 })
  }

  // Get rating summary
  const { data: ratings } = await supabase
    .from('ratings')
    .select('stars')
    .eq('project_id', project.id)
    .eq('visible', true)

  const count = ratings?.length || 0
  const avg = count > 0
    ? (ratings!.reduce((sum, r) => sum + r.stars, 0) / count).toFixed(1)
    : '—'

  return new ImageResponse(
    (
      <div
        style={{
          height: '100%',
          width: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: '#f3f4f6',
          fontSize: 32,
          fontWeight: 600,
        }}
      >
        <div style={{ marginBottom: 20, fontSize: 48, fontWeight: 'bold' }}>
          {project.title}
        </div>
        <div style={{ fontSize: 80, fontWeight: 'bold', color: '#1f2937' }}>
          {avg} ★
        </div>
        <div style={{ fontSize: 24, color: '#6b7280', marginTop: 10 }}>
          {count} rating{count !== 1 ? 's' : ''}
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
    }
  )
}
