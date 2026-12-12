import { describe, expect, it } from 'vitest'
import { EXAMPLES, analyze, fqdn, fromFragment, readZone, seconds, toFragment, wildcardCovers } from '../src/index.ts'

const ex = (id: string) => EXAMPLES.find((e) => e.id === id)!.text
const H = 3600_000

describe('zone reader', () => {
  it('reads origins, default TTLs, blank owners, relative names and a parenthesised SOA', () => {
    const z = readZone(`$ORIGIN example.org.
$TTL 1h
@ IN SOA ns. host. (
  1 7200 900 1209600
  300 ) ; negative TTL
www 60 IN A 192.0.2.1
    IN AAAA 2001:db8::1
mail IN MX 10 mx
txt IN TXT "a;b"
`)
    expect(z.problems).toEqual([])
    expect(z.soa).toEqual({ ttl: 3600, minimum: 300 })
    expect(z.records.map((r) => [r.name, r.ttl, r.type, r.line])).toEqual([
      ['example.org.', 3600, 'SOA', 3],
      ['www.example.org.', 60, 'A', 6],
      ['www.example.org.', 3600, 'AAAA', 7],
      ['mail.example.org.', 3600, 'MX', 8],
      ['txt.example.org.', 3600, 'TXT', 9],
    ])
    expect(z.records[3]!.data).toBe('10 mx.example.org.')
    expect(z.records[4]!.data).toBe('"a;b"')
  })

  it('reads dig output, which has fully qualified names and the TTL before the class', () => {
    const z = readZone('api.example.com.\t\t300\tIN\tA\t192.0.2.9\n;; Query time: 3 msec\n')
    expect(z.records).toHaveLength(1)
    expect(z.records[0]).toMatchObject({ name: 'api.example.com.', ttl: 300, type: 'A' })
  })

  it('reports a record without a TTL when there is no $TTL', () => {
    expect(readZone('$ORIGIN a.test.\nwww IN A 192.0.2.1').problems[0]!.message).toMatch(/no TTL/)
  })

  it('parses durations and wildcards', () => {
    expect(seconds('1h30m')).toBe(5400)
    expect(seconds('2d')).toBe(172800)
    expect(seconds('1x')).toBeNaN()
    expect(fqdn('@', 'a.test.')).toBe('a.test.')
    expect(wildcardCovers('*.preview.a.test.', 'pr-1.preview.a.test.')).toBe(true)
    expect(wildcardCovers('*.preview.a.test.', 'preview.a.test.')).toBe(false)
  })
})

describe('the timeline', () => {
  it('finds a TTL lowered too late and an old server stopped too soon', () => {
    const r = analyze(ex('api'))
    expect(r.verdict).toBe('stale')
    const api = r.results[0]!
    // Lowered at 21:00 the day before: an answer cached at 20:59 with the one-day TTL lasts until 21:00 on switch day.
    expect(api.drainEnd).toBe(Date.parse('2026-12-15T21:00:00Z'))
    expect(api.cachedTtl).toBe(12 * 3600)
    expect(r.findings.filter((f) => f.level === 'stale').map((f) => f.line)).toEqual([16, 19])
    expect(r.steps.find((s) => s.kind === 'lower')!.deadline).toBe(Date.parse('2026-12-14T09:00:00Z'))
  })

  it('drains in the low TTL when it was lowered in time', () => {
    const r = analyze(ex('planned'))
    expect(r.verdict).toBe('clean')
    expect(r.results[0]!.drainEnd).toBe(Date.parse('2026-12-15T09:05:00Z'))
    expect(r.steps.find((s) => s.kind === 'off')!.earliest).toBe(Date.parse('2026-12-15T09:05:00Z') + H)
  })

  it('treats a stop inside the margin as a risk, not dead air', () => {
    const r = analyze(ex('planned').replace('old_off_at: 2026-12-15T10:30:00Z', 'old_off_at: 2026-12-15T09:30:00Z'))
    expect(r.verdict).toBe('risky')
    expect(r.findings.map((f) => f.id)).toContain('short-margin')
    expect(r.findings.map((f) => f.id)).not.toContain('off-early')
  })

  it('names records that point at the changed name', () => {
    const notes = analyze(ex('planned')).findings.map((f) => f.title)
    expect(notes).toEqual(['www CNAME points at api and moves with it', 'status CNAME points at api and moves with it'])
  })

  it('uses the negative TTL for a new name and the wildcard TTL for a covered one', () => {
    const r = analyze(ex('launch'))
    expect(r.verdict).toBe('risky')
    expect(r.results.map((x) => [x.source, x.cachedTtl])).toEqual([
      ['negative', 3600],
      ['wildcard', 600],
    ])
  })

  it('reports plan problems with their line', () => {
    const r = analyze('zone: |\n  a.test. 60 IN A 192.0.2.1\nswitch_at: tomorrow\nchanges: []\n')
    expect(r.verdict).toBe('empty')
    expect(r.problems.map((p) => p.line)).toEqual([3, 4])
  })
})

describe('share links', () => {
  it('round-trips a plan and refuses other data', async () => {
    const text = ex('api')
    expect(await fromFragment('#' + (await toFragment({ text })))).toEqual({ text })
    expect(await fromFragment('#t=not-a-plan')).toBeNull()
  })
})
