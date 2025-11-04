'use client'

const TAGS = [
  'clickbait',
  'misleading',
  'low-effort',
  'harassment',
  'spam',
  'other',
]

type Props = {
  value: string[]
  onChange: (tags: string[]) => void
}

export default function TagSelector({ value, onChange }: Props) {
  const toggle = (tag: string) => {
    if (value.includes(tag)) {
      onChange(value.filter((t) => t !== tag))
    } else {
      onChange([...value, tag])
    }
  }

  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-2">
        Tags (optional)
      </label>
      <div className="flex flex-wrap gap-2">
        {TAGS.map((tag) => (
          <button
            key={tag}
            type="button"
            onClick={() => toggle(tag)}
            className={`px-4 py-2 rounded-full text-sm font-medium transition ${
              value.includes(tag)
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            {tag}
          </button>
        ))}
      </div>
    </div>
  )
}
