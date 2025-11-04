import { query } from './db'

export async function getProjectBySlug(slug: string) {
  const result = await query('SELECT * FROM projects WHERE slug = $1', [slug])
  return result.rows[0] || null
}

export async function getAllProjects() {
  const result = await query('SELECT * FROM projects ORDER BY created_at DESC')
  return result.rows
}
