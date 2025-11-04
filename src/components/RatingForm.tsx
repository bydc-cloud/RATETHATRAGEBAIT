'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import StarRating from './StarRating'
import TagSelector from './TagSelector'
import HCaptchaWrapper from './HCaptchaWrapper'

type Props = {
  slug: string
  campaign?: string
}

export default function RatingForm({ slug, campaign }: Props) {
  const router = useRouter()
  const [stars, setStars] = useState(0)
  const [tags, setTags] = useState<string[]>([])
  const [note, setNote] = useState('')
  const [captchaToken, setCaptchaToken] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (stars === 0) {
      setError('Please select a rating')
      return
    }

    if (!captchaToken) {
      setError('Please complete the captcha')
      return
    }

    setIsSubmitting(true)
    setError('')

    try {
      const res = await fetch(`/api/rate/${slug}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          stars,
          tags,
          note: note.trim(),
          campaign: campaign || null,
          captchaToken,
        }),
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.error || 'Failed to submit rating')
      }

      // Success - redirect to summary page
      router.push(`/p/${slug}?submitted=1`)
    } catch (err: any) {
      setError(err.message)
      setIsSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <div className="text-center mb-2 text-sm text-gray-600">
          1=Trash · 5=Legend
        </div>
        <StarRating value={stars} onChange={setStars} />
      </div>

      <TagSelector value={tags} onChange={setTags} />

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Your thoughts (optional)
        </label>
        <textarea
          value={note}
          onChange={(e) => setNote(e.target.value.slice(0, 200))}
          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
          rows={3}
          maxLength={200}
          placeholder="Share your feedback..."
        />
        <div className="text-xs text-gray-500 text-right mt-1">
          {note.length}/200
        </div>
      </div>

      <HCaptchaWrapper onVerify={setCaptchaToken} />

      {error && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
          {error}
        </div>
      )}

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full bg-blue-600 text-white py-4 rounded-lg font-semibold text-lg hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {isSubmitting ? 'Submitting...' : 'Submit rating'}
      </button>
    </form>
  )
}
