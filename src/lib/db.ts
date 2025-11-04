import { Pool } from 'pg'

let pool: Pool | null = null

export function getDB() {
  if (!pool) {
    pool = new Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : undefined,
    })
  }
  return pool
}

export async function query(text: string, params?: any[]) {
  const db = getDB()
  return db.query(text, params)
}
