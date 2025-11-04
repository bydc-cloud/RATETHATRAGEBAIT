import crypto from 'crypto'

const SECRET = process.env.HASH_SECRET || 'default-secret-change-me'

export function hashValue(value: string): string {
  return crypto
    .createHmac('sha256', SECRET)
    .update(value)
    .digest('hex')
}

export function hashIP(ip: string): string {
  return hashValue(ip)
}

export function hashUA(ua: string): string {
  return hashValue(ua)
}
