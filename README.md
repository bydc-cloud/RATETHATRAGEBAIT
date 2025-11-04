# Rate That RageBait

QR-based rating system with analytics, moderation, and anti-abuse features.

## Features

- ⭐ 1-5 star ratings with optional tags and notes
- 🔒 Privacy-first: hashed IPs, rate limiting, hCaptcha
- 📊 Public summary pages with OG images
- 🔍 Admin moderation dashboard
- 📱 QR code generation for campaigns
- 🌍 Geo-tracking (country-level)
- 🔔 Optional Slack/Sheets webhooks
- 🚀 Deploy on Vercel + Supabase OR Cloudflare Workers + D1

## Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Set up Environment

```bash
cp .env.example .env
```

Edit `.env` with your Supabase and hCaptcha credentials.

### 3. Run Locally

```bash
npm run dev
```

Visit http://localhost:3000

## Deployment

See full deployment guide in the README for:
- Supabase setup
- Vercel deployment
- Environment variables
- QR code generation

## License

MIT
