// The plan file and the timeline it implies.
//
// zone: |                         # the zone as exported, or `dig` output
//   $ORIGIN example.com.
//   ...
// switch_at: 2026-12-15T09:00:00Z # when the records change
// lower_at: 2026-12-14T08:00:00Z  # when TTLs are lowered beforehand (optional)
// low_ttl: 300                    # the TTL used around the switch
// margin: 1h                      # extra time the old server stays up after the drain
// old_off_at: 2026-12-15T10:00:00Z # when the old server is planned to go (optional)
// changes:
//   - name: api                   # relative to the zone's origin, or fully qualified
//     type: A
//     to: 203.0.113.10

import { LineCounter, parseDocument, type Node } from 'yaml'
import { fqdn, pointsAt, readZone, seconds, wildcardCovers, type Rec, type Zone } from './zone.ts'

export const INPUT_LIMIT = 300_000

export interface Change {
  name: string
  type: string
  to: string
  line: number
}

export interface Plan {
  zone: Zone
  switchAt: number
  lowerAt: number | null
  lowTtl: number
  margin: number
  oldOffAt: number | null
  changes: Change[]
  line: (path: (string | number)[]) => number
  /** Line in the plan file where the zone text starts, so zone lines can be mapped back. */
  zoneLine: number
}

export interface Problem {
  line: number
  message: string
}

const time = (v: unknown): number | null => {
  if (v instanceof Date) return v.getTime()
  if (typeof v !== 'string' || !v.trim()) return null
  const t = Date.parse(v)
  return Number.isFinite(t) ? t : NaN
}

export function readPlan(text: string): { plan: Plan | null; problems: Problem[] } {
  if (!text.trim()) return { plan: null, problems: [] }
  if (text.length > INPUT_LIMIT) return { plan: null, problems: [{ line: 1, message: `The plan is over ${INPUT_LIMIT / 1000} KB.` }] }
  const counter = new LineCounter()
  const doc = parseDocument(text, { lineCounter: counter, uniqueKeys: false })
  const problems: Problem[] = doc.errors.map((e) => ({ line: counter.linePos(e.pos[0]).line, message: e.message.split('\n')[0]! }))
  const line = (path: (string | number)[]) => {
    const n = doc.getIn(path, true) as Node | undefined
    const parent = doc.getIn(path.slice(0, -1), true) as Node | undefined
    const at = n?.range?.[0] ?? parent?.range?.[0]
    return at === undefined ? 0 : counter.linePos(at).line
  }
  if (problems.length) return { plan: null, problems }
  const root = doc.toJS() as Record<string, unknown> | null
  if (!root || typeof root !== 'object') return { plan: null, problems: [{ line: 1, message: 'Expected zone:, switch_at: and changes:.' }] }

  const zoneText = typeof root.zone === 'string' ? root.zone : ''
  // A block scalar's text starts on the line after "zone: |".
  const zoneLine = line(['zone']) + (/^zone:\s*[|>]/m.test(text) ? 1 : 0)
  const zone = readZone(zoneText, typeof root.origin === 'string' ? root.origin : '.')
  for (const p of zone.problems) problems.push({ line: zoneLine + p.line - 1, message: p.message })
  if (!zone.records.length) problems.push({ line: line(['zone']) || 1, message: 'The zone has no records.' })

  const switchAt = time(root.switch_at)
  if (switchAt === null || Number.isNaN(switchAt)) problems.push({ line: line(['switch_at']) || 1, message: 'switch_at needs a date and time, like 2026-12-15T09:00:00Z.' })
  const lowerAt = time(root.lower_at)
  if (Number.isNaN(lowerAt)) problems.push({ line: line(['lower_at']), message: 'lower_at is not a date and time.' })
  const oldOffAt = time(root.old_off_at)
  if (Number.isNaN(oldOffAt)) problems.push({ line: line(['old_off_at']), message: 'old_off_at is not a date and time.' })
  const lowTtl = root.low_ttl === undefined ? 300 : seconds(String(root.low_ttl))
  const margin = root.margin === undefined ? 3600 : seconds(String(root.margin))
  if (!Number.isFinite(lowTtl) || !Number.isFinite(margin)) problems.push({ line: line(['low_ttl']) || line(['margin']), message: 'low_ttl and margin take seconds or units like 5m, 1h.' })

  const changes: Change[] = []
  const cs = root.changes
  if (!Array.isArray(cs) || !cs.length) problems.push({ line: line(['changes']) || 1, message: 'There are no changes.' })
  else
    cs.slice(0, 50).forEach((c: Record<string, unknown>, i) => {
      const at = line(['changes', i])
      if (!c || typeof c.name !== 'string' || typeof c.type !== 'string') return problems.push({ line: at, message: `Change ${i + 1} needs a name and a type.` })
      changes.push({ name: fqdn(c.name, zone.origin), type: c.type.toUpperCase(), to: typeof c.to === 'string' ? c.to : String(c.to ?? ''), line: at })
    })
  if (problems.length) return { plan: null, problems }
  return { plan: { zone, switchAt: switchAt!, lowerAt, lowTtl, margin, oldOffAt, changes, line, zoneLine }, problems }
}

export interface ChangeResult {
  change: Change
  /** The records it replaces, empty for a new name. */
  old: Rec[]
  /** TTL a resolver may have cached the old answer with, at the moment of the switch. */
  cachedTtl: number
  /** When the last cached old answer expires. */
  drainEnd: number
  /** Why the old answer could be cached: the record itself, a wildcard, or a cached "no such name". */
  source: 'record' | 'wildcard' | 'negative'
  /** Records elsewhere in the zone that point at this name and follow it. */
  followers: Rec[]
}

export function negativeTtl(zone: Zone): number {
  return zone.soa ? Math.min(zone.soa.ttl, zone.soa.minimum) : 3600
}

export function resolve(plan: Plan): ChangeResult[] {
  return plan.changes.map((change) => {
    const old = plan.zone.records.filter((r) => r.name === change.name && (r.type === change.type || r.type === 'CNAME' || change.type === 'CNAME'))
    const wildcard = old.length ? undefined : plan.zone.records.find((r) => wildcardCovers(r.name, change.name) && (r.type === change.type || r.type === 'CNAME'))
    const source: ChangeResult['source'] = old.length ? 'record' : wildcard ? 'wildcard' : 'negative'
    const oldTtl = old.length ? Math.max(...old.map((r) => r.ttl)) : wildcard ? wildcard.ttl : negativeTtl(plan.zone)
    // TTLs can be lowered beforehand for existing records only; a cached "no such name" or a wildcard answer keeps its own TTL.
    let cachedTtl = oldTtl
    let drainEnd = plan.switchAt + oldTtl * 1000
    if (source === 'record' && plan.lowerAt !== null && plan.lowerAt < plan.switchAt) {
      const lowered = Math.min(oldTtl, plan.lowTtl)
      drainEnd = Math.max(plan.lowerAt + oldTtl * 1000, plan.switchAt + lowered * 1000)
      cachedTtl = Math.round((drainEnd - plan.switchAt) / 1000)
    }
    const followers = plan.zone.records.filter((r) => r.name !== change.name && pointsAt(r) === change.name)
    return { change, old: wildcard ? [wildcard] : old, cachedTtl, drainEnd, source, followers }
  })
}
