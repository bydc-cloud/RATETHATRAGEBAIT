import { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getSupabaseClient } from '@/lib/supabase'
import RatingForm from '@/components/RatingForm'

type Props = {
  params: { slug: string }
  searchParams: { campaign?: string }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const supabase = getSupabaseClient()
  const { data: project } = await supabase
    .from('projects')
    .select('title')
    .eq('slug', params.slug)
    .single()

  return {
    title: project ? `Rate: ${project.title}` : 'Rate That RageBait',
    description: 'Tap your honest rating. Your feedback is appreciated.',
  }
}

export default async function RatePage({ params, searchParams }: Props) {
  const supabase = getSupabaseClient()
  const { data: project } = await supabase
    .from('projects')
    .select('*')
    .eq('slug', params.slug)
    .single()

  if (!project) {
    notFound()
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-purple-50 to-pink-100 px-4 py-8">
      <div className="max-w-lg w-full bg-white rounded-2xl shadow-2xl p-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2 text-center">
          {project.title}
        </h1>
        <p className="text-gray-600 text-center mb-8">
          Tap your honest rating. Your feedback is appreciated.
        </p>

        <RatingForm slug={params.slug} campaign={searchParams.campaign} />
      </div>
    </div>
  )
}
