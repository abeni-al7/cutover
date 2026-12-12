import { describe, expect, it } from 'vitest'
import { EXAMPLES, analyze } from '@cutover/core'
import { buildPrompt, citations } from '../src/lib/explain.ts'
import { chart, dial, offsetLabel, place } from '../src/lib/view.ts'

const api = analyze(EXAMPLES[0]!.text)

describe('the changeover chart', () => {
  it('compresses time like a dial, symmetric around the switch', () => {
    expect(dial(0)).toBe(0)
    expect(dial(-3600)).toBe(-dial(3600))
    expect(dial(86400) - dial(3600)).toBeLessThan(dial(3600) - dial(0))
  })

  it('draws dead air where the old server is off but answers still point at it', () => {
    const c = chart(api)
    const segs = c.rails[0]!.segments
    expect(segs.map((s) => s.kind)).toEqual(['old', 'simulcast', 'dead', 'new'])
    expect(segs[2]!.from).toBe(Date.parse('2026-12-15T10:00:00Z'))
    expect(segs[2]!.to).toBe(Date.parse('2026-12-15T21:00:00Z'))
    expect(c.marks.find((m) => m.kind === 'off')!.late).toBe(true)
  })

  it('keeps the margin and no dead air when the plan is right', () => {
    const kinds = chart(analyze(EXAMPLES[1]!.text)).rails[0]!.segments.map((s) => s.kind)
    expect(kinds).toEqual(['old', 'simulcast', 'margin', 'new'])
  })

  it('places the switch between the ends and labels offsets', () => {
    const c = chart(api)
    const p = place(c, c.switchAt)
    expect(p).toBeGreaterThan(0)
    expect(p).toBeLessThan(1)
    expect(offsetLabel(-43200)).toBe('−12 h')
    expect(offsetLabel(300)).toBe('+5 min')
  })
})

describe('explain', () => {
  it('sends the timeline and findings, not the zone', () => {
    const p = buildPrompt(api)
    expect(p).toContain('F1 (stale)')
    expect(p).not.toContain('192.0.2.')
  })

  it('separates real citations from invented ones', () => {
    expect(citations('[F2] and F9', api.findings.length)).toEqual({ known: [2], unknown: [9] })
  })
})
