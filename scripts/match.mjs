// Compares built screens with their Figma exports, pixel by pixel.
//
//   npm run match                       every screen that has an export
//   npm run match -- login-03 login-04  only these screens
//   npm run match -- --scale 2          exports were saved at 2x
//   npm run match -- --limit 1          fail above 1% differing pixels (default 2)
//
// Put each export at design/reference/<screen id>.png. For every screen the script writes the
// app's version to design/actual and a picture of the differences to design/diff.

import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises'
import { parseArgs } from 'node:util'
import pixelmatch from 'pixelmatch'
import { chromium } from 'playwright'
import { PNG } from 'pngjs'
import { createServer } from 'vite'

const { values, positionals: wanted } = parseArgs({
  allowPositionals: true,
  options: {
    scale: { type: 'string', default: '1' },
    limit: { type: 'string', default: '2' },
  },
})
const scale = Number(values.scale)
const limit = Number(values.limit)
const windowHeight = 1024
if (!(scale > 0) || !(limit >= 0)) {
  console.error('--scale must be above 0 and --limit must be 0 or more.')
  process.exit(1)
}

const exported = (await readdir('design/reference'))
  .filter((name) => name.endsWith('.png'))
  .map((name) => name.slice(0, -'.png'.length))
  .sort()
const ids = wanted.length > 0 ? wanted : exported
const missing = ids.filter((id) => !exported.includes(id))
if (missing.length > 0) {
  console.error(`No Figma export in design/reference for: ${missing.join(', ')}`)
  process.exit(1)
}
if (ids.length === 0) {
  console.log('Nothing to compare yet. Add Figma exports to design/reference.')
  process.exit(0)
}

await mkdir('design/actual', { recursive: true })
await mkdir('design/diff', { recursive: true })

const server = await createServer({ logLevel: 'error' })
await server.listen()
const base = server.resolvedUrls.local[0]
const browser = await chromium.launch()
const results = []

try {
  for (const id of ids) {
    const reference = PNG.sync.read(await readFile(`design/reference/${id}.png`))
    const { width, height } = reference
    const page = await browser.newPage({
      // Long pages are drawn at their full length but scrolled in a window of this height.
      viewport: {
        width: Math.round(width / scale),
        height: Math.min(Math.round(height / scale), windowHeight),
      },
      deviceScaleFactor: scale,
      reducedMotion: 'reduce',
    })
    await page.goto(`${base}screens/${id}`, { waitUntil: 'networkidle' })
    await page.evaluate(() => document.fonts.ready)

    if ((await page.locator('[data-screen]').count()) === 0) {
      results.push({ id, result: 'no such screen' })
      await page.close()
      continue
    }

    // The design pads its pages below the content, so the page is stretched to the same length.
    await page.addStyleTag({ content: `html { min-height: ${Math.round(height / scale)}px }` })
    const clip = { x: 0, y: 0, width: Math.round(width / scale), height: Math.round(height / scale) }
    const shot = await page.screenshot({ animations: 'disabled', caret: 'hide', fullPage: true, clip })
    await page.close()
    await writeFile(`design/actual/${id}.png`, shot)
    const actual = PNG.sync.read(shot)
    if (actual.width !== width || actual.height !== height) {
      results.push({ id, result: `size ${actual.width}x${actual.height}, expected ${width}x${height}` })
      continue
    }

    const diff = new PNG({ width, height })
    const differing = pixelmatch(reference.data, actual.data, diff.data, width, height, { threshold: 0.1 })
    await writeFile(`design/diff/${id}.png`, PNG.sync.write(diff))
    const percent = (differing / (width * height)) * 100
    results.push({ id, percent, result: percent <= limit ? 'match' : 'differs' })
  }
} finally {
  await browser.close()
  await server.close()
}

results.sort((a, b) => (b.percent ?? Infinity) - (a.percent ?? Infinity))
for (const { id, percent, result } of results) {
  console.log(
    `${id.padEnd(12)} ${(percent === undefined ? '' : `${percent.toFixed(2)}%`).padStart(7)}  ${result}`,
  )
}
const matched = results.filter(({ result }) => result === 'match').length
console.log(`\n${matched} of ${results.length} screens within ${limit}%`)
process.exit(matched === results.length ? 0 : 1)
