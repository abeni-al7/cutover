// Records the demo video from a running site:
//   node scripts/record-demo.mjs [url] [out-dir]
// Writes a .webm; docs/media holds the mp4 and gif made from it with ffmpeg.

import { chromium } from 'playwright'

const url = (process.argv[2] ?? 'https://cutover-dns.vercel.app/').replace(/\/$/, '')
const out = process.argv[3] ?? 'demo-out'
const pause = (ms) => new Promise((r) => setTimeout(r, ms))
const scrollTo = (page, selector, offset = 24) =>
  page.evaluate(
    ([s, o]) => {
      const el = document.querySelector(s)
      if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - o, behavior: 'smooth' })
    },
    [selector, offset],
  )

const browser = await chromium.launch()
const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, recordVideo: { dir: out, size: { width: 1440, height: 900 } } })
const page = await context.newPage()
await page.goto(url + '/?e=api')
await page.evaluate(() => document.fonts.ready)
await page.locator('.verdict').waitFor()
await pause(3600)

// The changeover: old rail, cached answers, dead air.
await scrollTo(page, '#chart')
await pause(4200)

// The steps with their deadlines, then the findings.
await scrollTo(page, '#steps')
await pause(3600)
await scrollTo(page, '#findings')
await pause(3400)

// The same move, planned.
await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'smooth' }))
await pause(800)
await page.getByRole('button', { name: 'Examples' }).click()
await pause(1200)
await page.getByRole('button', { name: /The same move, planned/ }).click()
await page.locator('.verdict').waitFor()
await pause(2600)
await scrollTo(page, '#chart')
await pause(3600)

// A new name and a wildcard.
await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'smooth' }))
await pause(800)
await page.getByRole('button', { name: 'Examples' }).click()
await pause(1000)
await page.getByRole('button', { name: /A new name and a wildcard/ }).click()
await page.locator('.verdict').waitFor()
await pause(1600)
await scrollTo(page, '#chart')
await pause(3600)

await context.close()
await browser.close()
console.log(`video written to ${out}`)
