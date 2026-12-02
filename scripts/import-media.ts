/**
 * Imports an approved image into the Payload Media Library with provenance metadata.
 *
 *   npx payload run scripts/import-media.ts -- <file> <asset-id> "<alt text>"
 *
 * Reads the matching row from docs/IMAGE_MANIFEST.md (by Asset ID) to fill
 * generationPrompt and usage. Marks the media as AI-generated, approval pending.
 */
import config from '@payload-config'
import fs from 'node:fs'
import path from 'node:path'
import { getPayload } from 'payload'

const args = process.argv.slice(2).filter((a) => a !== '--')
const [file, assetId, alt] = args
if (!file || !assetId || !alt) {
  console.error('Usage: npx payload run scripts/import-media.ts -- <file> <asset-id> "<alt text>"')
  process.exit(1)
}
if (!fs.existsSync(file)) {
  console.error(`File not found: ${file}`)
  process.exit(1)
}

const manifest = fs.readFileSync(path.resolve('docs/IMAGE_MANIFEST.md'), 'utf8')
const row = manifest.split('\n').find((l) => l.startsWith(`| ${assetId} |`))
const cells = row?.split('|').map((c) => c.trim()) ?? []
// Columns: | id | page | section | description | prompt | ratio | size | alt | path | gen | approval | source |
const usage = cells[2] && cells[3] ? `${cells[2]} / ${cells[3]}` : undefined
const prompt = cells[5] && cells[5] !== '—' ? cells[5].replace(/^`|`$/g, '') : undefined

const payload = await getPayload({ config })
const existing = await payload.find({
  collection: 'media',
  where: { manifestAssetId: { equals: assetId } },
  limit: 1,
})
if (existing.docs[0]) {
  console.error(
    `Media for ${assetId} already exists (id ${existing.docs[0].id}). Delete or update it in the admin.`,
  )
  process.exit(1)
}
const doc = await payload.create({
  collection: 'media',
  data: {
    alt,
    source: 'ai-generated',
    aiGenerated: true,
    manifestAssetId: assetId,
    generationPrompt: prompt,
    usage,
    approvalStatus: 'pending',
  },
  filePath: path.resolve(file),
})
console.log(`Imported ${assetId} → media id ${doc.id} (${doc.url})`)
process.exit(0)
