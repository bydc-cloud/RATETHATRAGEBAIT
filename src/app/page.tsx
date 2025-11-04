import Link from 'next/link'

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 px-4">
      <div className="max-w-2xl text-center">
        <h1 className="text-5xl font-bold text-gray-900 mb-4">
          Rate That RageBait
        </h1>
        <p className="text-xl text-gray-700 mb-8">
          Tap your honest rating. Your feedback is appreciated.
        </p>
        <div className="space-y-4">
          <div className="text-gray-600">
            Scan a QR code to rate a project, or view public scorecards.
          </div>
          <div className="pt-4">
            <Link
              href="/admin"
              className="text-sm text-gray-500 hover:text-gray-700 underline"
            >
              Admin
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
