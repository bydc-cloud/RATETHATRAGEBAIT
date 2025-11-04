import { query } from './db'

const RATE_LIMITS = {
  PER_PROJECT_PER_IP: { window: 12 * 60 * 60 * 1000, max: 1 }, // 1 per 12h
  BRUTE_FORCE: { window: 60 * 1000, max: 5 }, // 5 per minute
}

export async function checkRateLimit(
  ipHash: string,
  projectId: string
): Promise<{ allowed: boolean; reason?: string }> {
  const now = new Date()

  // Check per-project-per-IP limit
  const projectWindow = new Date(now.getTime() - RATE_LIMITS.PER_PROJECT_PER_IP.window)
  const projectResult = await query(
    'SELECT COUNT(*) as count FROM ratings WHERE project_id = $1 AND ip_hash = $2 AND created_at >= $3',
    [projectId, ipHash, projectWindow.toISOString()]
  )

  if (parseInt(projectResult.rows[0].count) >= RATE_LIMITS.PER_PROJECT_PER_IP.max) {
    return { allowed: false, reason: 'You can only rate once per 12 hours' }
  }

  // Check brute force limit
  const bruteWindow = new Date(now.getTime() - RATE_LIMITS.BRUTE_FORCE.window)
  const bruteResult = await query(
    'SELECT COUNT(*) as count FROM ratings WHERE ip_hash = $1 AND created_at >= $2',
    [ipHash, bruteWindow.toISOString()]
  )

  if (parseInt(bruteResult.rows[0].count) >= RATE_LIMITS.BRUTE_FORCE.max) {
    return { allowed: false, reason: 'Too many requests. Please slow down.' }
  }

  return { allowed: true }
}
