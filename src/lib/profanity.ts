const BANNED_WORDS = [
  'fuck',
  'shit',
  'asshole',
  'bitch',
  'damn',
  'cunt',
  'nigger',
  'faggot',
  // Add more as needed
]

export function containsProfanity(text: string): boolean {
  const lower = text.toLowerCase()
  return BANNED_WORDS.some((word) => lower.includes(word))
}

export function sanitizeNote(note: string): string {
  return note
    .replace(/<[^>]*>/g, '') // Strip HTML
    .replace(/[^\w\s.,!?-]/g, '') // Keep only safe chars
    .trim()
}
