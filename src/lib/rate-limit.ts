import { getSupabaseAdmin } from './supabase'

const RATE_LIMITS = {
  PER_PROJECT_PER_IP: { window: 12 * 60 * 60 * 1000, max: 1 }, // 1 per 12h
  BRUTE_FORCE: { window: 60 * 1000, max: 5 }, // 5 per minute
}

export async function checkRateLimit(
  ipHash: string,
  projectId: string
): Promise<{ allowed: boolean; reason?: string }> {
  const supabase = getSupabaseAdmin()
  const now = new Date()

  // Check per-project-per-IP limit
  const projectWindow = new Date(now.getTime() - RATE_LIMITS.PER_PROJECT_PER_IP.window)
  const { data: recentProjectRatings } = await supabase
    .from('ratings')
    .select('id')
    .eq('project_id', projectId)
    .eq('ip_hash', ipHash)
    .gte('created_at', projectWindow.toISOString())

  if (recentProjectRatings && recentProjectRatings.length >= RATE_LIMITS.PER_PROJECT_PER_IP.max) {
    return { allowed: false, reason: 'You can only rate once per 12 hours' }
  }

  // Check brute force limit
  const bruteWindow = new Date(now.getTime() - RATE_LIMITS.BRUTE_FORCE.window)
  const { data: recentBruteRatings } = await supabase
    .from('ratings')
    .select('id')
    .eq('ip_hash', ipHash)
    .gte('created_at', bruteWindow.toISOString())

  if (recentBruteRatings && recentBruteRatings.length >= RATE_LIMITS.BRUTE_FORCE.max) {
    return { allowed: false, reason: 'Too many requests. Please slow down.' }
  }

  return { allowed: true }
}
