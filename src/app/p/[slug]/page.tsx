import { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getSupabaseClient } from '@/lib/supabase'
import Link from 'next/link'

type Props = {
  params: { slug: string }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const supabase = getSupabaseClient()
  const { data: project } = await supabase
    .from('projects')
    .select('title')
    .eq('slug', params.slug)
    .single()

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'
  const ogImage = `${siteUrl}/api/og/${params.slug}`

  return {
    title: project ? `${project.title} - Scorecard` : 'Rate That RageBait',
    description: 'See what people are saying',
    openGraph: {
      title: project?.title || 'Rate That RageBait',
      description: 'See what people are saying',
      images: [ogImage],
    },
    twitter: {
      card: 'summary_large_image',
      title: project?.title || 'Rate That RageBait',
      description: 'See what people are saying',
      images: [ogImage],
    },
  }
}

async function getSummary(slug: string) {
  const res = await fetch(
    `${process.env.NEXT_PUBLIC_SITE_URL}/api/summary/${slug}`,
    { cache: 'no-store' }
  )
  if (!res.ok) return null
  return res.json()
}

export default async function PublicSummaryPage({ params }: Props) {
  const supabase = getSupabaseClient()
  const { data: project } = await supabase
    .from('projects')
    .select('*')
    .eq('slug', params.slug)
    .single()

  if (!project) {
    notFound()
  }

  const summary = await getSummary(params.slug)

  if (!summary) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-600">No ratings yet</p>
      </div>
    )
  }

  const { avg, count, tagsHistogram, last5Notes } = summary

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 px-4 py-12">
      <div className="max-w-3xl mx-auto">
        <div className="bg-white rounded-2xl shadow-2xl p-8 mb-6">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            {project.title}
          </h1>
          {project.target_url && (
            <a
              href={project.target_url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-600 hover:underline text-sm mb-6 inline-block"
            >
              View source →
            </a>
          )}

          <div className="border-t pt-6 mt-6">
            <div className="flex items-center justify-between mb-8">
              <div>
                <div className="text-6xl font-bold text-gray-900">
                  {avg.toFixed(1)}
                </div>
                <div className="text-gray-600">
                  {count} rating{count !== 1 ? 's' : ''}
                </div>
              </div>
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <svg
                    key={star}
                    className={`w-10 h-10 ${
                      star <= Math.round(avg) ? 'fill-yellow-400' : 'fill-gray-300'
                    }`}
                    viewBox="0 0 24 24"
                  >
                    <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                  </svg>
                ))}
              </div>
            </div>

            {Object.keys(tagsHistogram).length > 0 && (
              <div className="mb-8">
                <h2 className="text-lg font-semibold mb-3 text-gray-800">Tags</h2>
                <div className="flex flex-wrap gap-2">
                  {Object.entries(tagsHistogram)
                    .sort((a, b) => (b[1] as number) - (a[1] as number))
                    .map(([tag, count]) => (
                      <span
                        key={tag}
                        className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm"
                      >
                        {tag} ({count})
                      </span>
                    ))}
                </div>
              </div>
            )}

            {last5Notes.length > 0 && (
              <div>
                <h2 className="text-lg font-semibold mb-3 text-gray-800">
                  Recent feedback
                </h2>
                <div className="space-y-3">
                  {last5Notes.map((note: any, idx: number) => (
                    <div key={idx} className="p-4 bg-gray-50 rounded-lg">
                      <div className="flex gap-1 mb-2">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <svg
                            key={s}
                            className={`w-4 h-4 ${
                              s <= note.stars ? 'fill-yellow-400' : 'fill-gray-300'
                            }`}
                            viewBox="0 0 24 24"
                          >
                            <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                          </svg>
                        ))}
                      </div>
                      <p className="text-gray-700 text-sm">{note.note}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="mt-8 pt-6 border-t">
            <button
              onClick={() => {
                if (navigator.share) {
                  navigator.share({
                    title: project.title,
                    text: `Check out the scorecard for ${project.title}`,
                    url: window.location.href,
                  })
                } else {
                  navigator.clipboard.writeText(window.location.href)
                  alert('Link copied!')
                }
              }}
              className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition"
            >
              Share the scorecard
            </button>
          </div>
        </div>

        <div className="text-center">
          <Link href="/" className="text-gray-600 hover:text-gray-900">
            ← Back to home
          </Link>
        </div>
      </div>
    </div>
  )
}
