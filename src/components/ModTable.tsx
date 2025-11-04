'use client'

import { useState, useEffect } from 'react'

type Rating = {
  id: string
  project_slug: string
  stars: number
  tags: string[]
  note: string
  visible: boolean
  created_at: string
  country: string | null
}

export default function ModTable() {
  const [ratings, setRatings] = useState<Rating[]>([])
  const [search, setSearch] = useState('')

  useEffect(() => {
    fetchRatings()
  }, [])

  const fetchRatings = async () => {
    // This would need a proper admin API endpoint
    // For now, placeholder
    setRatings([])
  }

  const toggleVisible = async (id: string, visible: boolean) => {
    // API call to toggle visibility
    console.log('Toggle', id, visible)
  }

  const filtered = ratings.filter(
    (r) =>
      r.project_slug.includes(search.toLowerCase()) ||
      r.note.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Moderation</h2>
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search..."
          className="px-4 py-2 border border-gray-300 rounded-lg"
        />
      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                Project
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                Stars
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                Note
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                Visible
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                Date
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {filtered.map((rating) => (
              <tr key={rating.id}>
                <td className="px-6 py-4 text-sm text-gray-900">
                  {rating.project_slug}
                </td>
                <td className="px-6 py-4 text-sm">{rating.stars}★</td>
                <td className="px-6 py-4 text-sm text-gray-600 max-w-xs truncate">
                  {rating.note || '—'}
                </td>
                <td className="px-6 py-4 text-sm">
                  <button
                    onClick={() => toggleVisible(rating.id, !rating.visible)}
                    className={`px-3 py-1 rounded-full text-xs font-medium ${
                      rating.visible
                        ? 'bg-green-100 text-green-800'
                        : 'bg-red-100 text-red-800'
                    }`}
                  >
                    {rating.visible ? 'Visible' : 'Hidden'}
                  </button>
                </td>
                <td className="px-6 py-4 text-sm text-gray-600">
                  {new Date(rating.created_at).toLocaleDateString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
