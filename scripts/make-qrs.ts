#!/usr/bin/env node
import fs from 'fs'
import path from 'path'
import { parse } from 'csv-parse/sync'
import QRCode from 'qrcode'

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'
const OUTPUT_DIR = path.join(process.cwd(), 'public', 'qrs')
const INPUT_CSV = process.argv[2] || 'campaigns.csv'

type CampaignRow = {
  slug: string
  title: string
  campaign: string
}

async function generateQR(url: string, filename: string, format: 'svg' | 'png') {
  const filepath = path.join(OUTPUT_DIR, `${filename}.${format}`)

  if (format === 'svg') {
    const svg = await QRCode.toString(url, {
      type: 'svg',
      width: 512,
      margin: 2,
    })
    fs.writeFileSync(filepath, svg)
  } else {
    await QRCode.toFile(filepath, url, {
      width: 512,
      margin: 2,
    })
  }

  console.log(`✓ Generated ${filename}.${format}`)
}

async function main() {
  if (!fs.existsSync(INPUT_CSV)) {
    console.error(`Error: ${INPUT_CSV} not found`)
    console.log('\nCreate a CSV with columns: slug,title,campaign')
    console.log('Example:')
    console.log('slug,title,campaign')
    console.log('my-project,My Project,email')
    console.log('my-project,My Project,social')
    process.exit(1)
  }

  // Ensure output directory exists
  if (!fs.existsSync(OUTPUT_DIR)) {
    fs.mkdirSync(OUTPUT_DIR, { recursive: true })
  }

  // Read CSV
  const csvContent = fs.readFileSync(INPUT_CSV, 'utf-8')
  const rows: CampaignRow[] = parse(csvContent, {
    columns: true,
    skip_empty_lines: true,
  })

  const manifest: Array<{ slug: string; campaign: string; url: string; files: string[] }> = []

  for (const row of rows) {
    const url = `${SITE_URL}/r/${row.slug}${row.campaign ? `?campaign=${row.campaign}` : ''}`
    const filename = row.campaign ? `${row.slug}-${row.campaign}` : row.slug

    await generateQR(url, filename, 'svg')
    await generateQR(url, filename, 'png')

    manifest.push({
      slug: row.slug,
      campaign: row.campaign,
      url,
      files: [`${filename}.svg`, `${filename}.png`],
    })
  }

  // Write manifest
  const manifestPath = path.join(OUTPUT_DIR, 'manifest.json')
  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2))
  console.log(`\n✓ Generated ${rows.length} QR codes`)
  console.log(`✓ Manifest saved to ${manifestPath}`)
}

main().catch(console.error)
