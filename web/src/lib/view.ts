// The simulcast chart's dial scale and rails, from a report.
// Time is compressed like a tuning dial: minutes near the switch get room, days far from it are squeezed.

import type { Finding, Report } from '@cutover/core'

/** The grade word names the cause: only the old server going early is dead air. */
export function grade(f: Finding): { word: string; cls: string } {
  if (f.id === 'off-early') return { word: 'Dead air', cls: 'dead' }
  return { stale: { word: 'Too late', cls: 'stale' }, risk: { word: 'Lingers', cls: 'risk' }, note: { word: 'Check', cls: 'note' } }[f.level]
}

const MIN = 60

/** Signed, compressed offset from the switch. */
export const dial = (dtSeconds: number): number => Math.sign(dtSeconds) * Math.log10(1 + Math.abs(dtSeconds) / MIN)

const TICKS = [-7 * 86400, -2 * 86400, -86400, -12 * 3600, -3 * 3600, -3600, -15 * MIN, -5 * MIN, 0, 5 * MIN, 15 * MIN, 3600, 3 * 3600, 12 * 3600, 86400, 2 * 86400, 7 * 86400]

export function offsetLabel(s: number): string {
  if (s === 0) return 'switch'
  const a = Math.abs(s)
  const v = a >= 86400 ? `${a / 86400} d` : a >= 3600 ? `${a / 3600} h` : `${a / MIN} min`
  return `${s < 0 ? '−' : '+'}${v}`
}

export interface Segment {
  from: number
  to: number
  kind: 'old' | 'simulcast' | 'missing' | 'dead' | 'margin' | 'new'
}

export interface Rail {
  name: string
  type: string
  segments: Segment[]
  cachedTtl: number
  source: 'record' | 'wildcard' | 'negative'
}

export interface Chart {
  start: number
  end: number
  switchAt: number
  ticks: number[]
  rails: Rail[]
  marks: { kind: 'deadline' | 'lower' | 'switch' | 'drain' | 'off'; at: number; late?: boolean; short?: boolean; label: string }[]
}

export function chart(r: Report): Chart {
  const plan = r.plan!
  const s = plan.switchAt
  const drainEnd = Math.max(s, ...r.results.map((x) => x.drainEnd))
  const safeOff = drainEnd + plan.margin * 1000
  const off = plan.oldOffAt ?? safeOff
  const lower = r.steps.find((x) => x.kind === 'lower')
  const first = Math.min(s - 3600_000, lower ? Math.min(lower.at, lower.deadline!) : s)
  const last = Math.max(s + 3600_000, safeOff, off)
  // Pad each end by a fifth of its distance on the dial so markers never sit on the edge.
  const padL = (s - first) * 0.35
  const padR = (last - s) * 0.35
  const start = first - padL
  const end = last + padR
  const ticks = TICKS.filter((t) => s + t * 1000 >= start && s + t * 1000 <= end)

  const rails: Rail[] = r.results.map((x) => {
    const segs: Segment[] = []
    if (x.source === 'negative') {
      segs.push({ from: s, to: x.drainEnd, kind: 'missing' })
    } else {
      segs.push({ from: start, to: s, kind: 'old' })
      const until = Math.min(x.drainEnd, off)
      if (until > s) segs.push({ from: s, to: until, kind: 'simulcast' })
      if (off < x.drainEnd) segs.push({ from: Math.max(off, s), to: x.drainEnd, kind: 'dead' })
      if (off > x.drainEnd) segs.push({ from: x.drainEnd, to: off, kind: 'margin' })
    }
    segs.push({ from: s, to: end, kind: 'new' })
    return { name: shortName(x.change.name, plan.zone.origin), type: x.change.type, segments: segs, cachedTtl: x.cachedTtl, source: x.source }
  })

  const marks: Chart['marks'] = []
  if (lower) {
    const late = lower.at > lower.deadline!
    if (lower.at !== lower.deadline) marks.push({ kind: 'deadline', at: lower.deadline!, label: 'Lower TTLs by' })
    marks.push({ kind: 'lower', at: lower.at, late, label: late ? `TTLs lowered ${span(lower.at - lower.deadline!)} late` : 'TTLs lowered' })
  }
  marks.push({ kind: 'switch', at: s, label: 'Switch' })
  if (drainEnd > s) marks.push({ kind: 'drain', at: drainEnd, label: 'Last old answer' })
  // Red only when the old server goes before the last cached answer; inside the margin is a milder, ink warning.
  marks.push({ kind: 'off', at: off, late: off < drainEnd, short: off >= drainEnd && off < safeOff, label: 'Old server off' })
  return { start, end, switchAt: s, ticks, rails, marks }
}

/** Position 0..1 of a moment on the dial. */
export function place(c: Chart, t: number): number {
  const a = dial((c.start - c.switchAt) / 1000)
  const b = dial((c.end - c.switchAt) / 1000)
  return (dial((t - c.switchAt) / 1000) - a) / (b - a)
}

export function shortName(name: string, origin: string): string {
  if (name === origin) return origin.replace(/\.$/, '')
  return name.endsWith('.' + origin) ? name.slice(0, -origin.length - 1) : name.replace(/\.$/, '')
}

const pad = (n: number) => String(n).padStart(2, '0')

/** "Tue 15 Dec 09:00 UTC" */
export function utc(t: number): string {
  const d = new Date(t)
  return `${d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' })} ${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())} UTC`
}

/** The reader's own clock in the same shape as utc(): "Tue 15 Dec 12:00 GMT+3". */
export function local(t: number): string {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZoneName: 'short' })
      .formatToParts(new Date(t))
      .map((p) => [p.type, p.value]),
  )
  return `${parts.weekday} ${parts.day} ${parts.month} ${parts.hour}:${parts.minute} ${parts.timeZoneName}`
}

function span(ms: number): string {
  const s = Math.round(ms / 1000)
  if (s < 3600) return `${Math.round(s / 60)} min`
  if (s < 86400) return `${+(s / 3600).toFixed(1)} h`
  return `${+(s / 86400).toFixed(1)} d`
}
