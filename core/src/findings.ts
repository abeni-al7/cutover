// What the timeline means: each finding names the moment that goes wrong, the line it comes from, and a fix.

import { negativeTtl, type ChangeResult, type Plan } from './plan.ts'

export type Level = 'stale' | 'risk' | 'note'

export interface Finding {
  id: 'no-lower' | 'late-lower' | 'negative' | 'wildcard' | 'cname-type' | 'follower' | 'floor' | 'off-early' | 'short-margin'
  level: Level
  title: string
  detail: string
  fix: string
  line: number
}

/** Many resolvers will not cache for less than this, whatever the record says. */
export const RESOLVER_FLOOR = 30

export const fmt = (s: number): string => {
  if (s < 60) return `${s} s`
  if (s < 3600) return `${Math.round(s / 60)} min`
  if (s < 86400) return `${+(s / 3600).toFixed(1)} h`
  const d = +(s / 86400).toFixed(1)
  return `${d} ${d === 1 ? 'day' : 'days'}`
}

export const at = (t: number): string => new Date(t).toISOString().replace('T', ' ').slice(0, 16) + ' UTC'

export function findings(plan: Plan, results: ChangeResult[]): Finding[] {
  const out: Finding[] = []
  const zoneLine = (n: number) => plan.zoneLine + n - 1

  for (const r of results) {
    const { change } = r
    const old = r.old[0]
    const oldTtl = old ? Math.max(...r.old.map((o) => o.ttl)) : negativeTtl(plan.zone)

    if (r.source === 'record' && oldTtl > plan.lowTtl) {
      const deadline = plan.switchAt - oldTtl * 1000
      if (plan.lowerAt === null)
        out.push({
          id: 'no-lower',
          level: 'stale',
          title: `${short(change.name, plan)} keeps its ${fmt(oldTtl)} TTL through the switch`,
          detail: `Resolvers that looked it up just before ${at(plan.switchAt)} keep the old answer until ${at(r.drainEnd)}.`,
          fix: `Lower its TTL to ${plan.lowTtl} by ${at(deadline)} (set lower_at).`,
          line: zoneLine(old!.line),
        })
      else if (plan.lowerAt > deadline)
        out.push({
          id: 'late-lower',
          level: 'stale',
          title: `TTL lowered too late for ${short(change.name, plan)}`,
          detail: `Its TTL was ${fmt(oldTtl)}, so an answer cached just before ${at(plan.lowerAt)} still carries the old TTL at the switch and lasts until ${at(r.drainEnd)}.`,
          fix: `Lower it by ${at(deadline)}, or move the switch to ${at(plan.lowerAt + oldTtl * 1000)}.`,
          line: plan.line(['lower_at']),
        })
    }

    if (r.source === 'negative')
      out.push({
        id: 'negative',
        level: 'risk',
        title: `${short(change.name, plan)} is a new name: "does not exist" may be cached`,
        detail: `Anyone who asked for it before the switch got "no such name", which resolvers keep for the zone's negative TTL, ${fmt(negativeTtl(plan.zone))} (the smaller of the SOA minimum and the SOA's own TTL).`,
        fix: 'Create the record well before it is first used, or lower the SOA minimum beforehand.',
        line: change.line,
      })

    if (r.source === 'wildcard')
      out.push({
        id: 'wildcard',
        level: 'risk',
        title: `${short(change.name, plan)} is answered by a wildcard today`,
        detail: `${short(old!.name, plan)} answers for it with a ${fmt(old!.ttl)} TTL. Lowering TTLs on other records does not shorten this, and the new record only takes over once that answer expires.`,
        fix: `Lower the wildcard's TTL by ${at(plan.switchAt - old!.ttl * 1000)}.`,
        line: zoneLine(old!.line),
      })

    if (old && old.type === 'CNAME' && change.type !== 'CNAME')
      out.push({
        id: 'cname-type',
        level: 'risk',
        title: `${short(change.name, plan)} is a CNAME today and becomes a ${change.type}`,
        detail: 'A name with a CNAME cannot hold other records. The CNAME has to be removed in the same change, and resolvers follow the old target until the CNAME expires.',
        fix: 'Replace the CNAME and the new record in one update, and keep the old target serving until the drain ends.',
        line: zoneLine(old.line),
      })

    for (const f of r.followers)
      out.push({
        id: 'follower',
        level: 'note',
        title: `${short(f.name, plan)} ${f.type} points at ${short(change.name, plan)} and moves with it`,
        detail: `Resolvers cache the ${f.type} and ${short(change.name, plan)} separately, so ${short(f.name, plan)} switches when ${short(change.name, plan)} does. Its own TTL does not hold the old address.`,
        fix: f.type === 'MX' ? 'Check that the new server accepts mail for this domain before the switch.' : 'Check that the new server answers for this name too (certificate, virtual host).',
        line: zoneLine(f.line),
      })
  }

  if (plan.lowTtl < RESOLVER_FLOOR)
    out.push({
      id: 'floor',
      level: 'note',
      title: `A ${plan.lowTtl} s TTL is shorter than many resolvers honour`,
      detail: `Some resolvers and operating systems cache for at least ${RESOLVER_FLOOR} s whatever the record says, so the switch is not faster below that.`,
      fix: 'Use 60 to 300 seconds.',
      line: plan.line(['low_ttl']),
    })

  const drainEnd = Math.max(plan.switchAt, ...results.map((r) => r.drainEnd))
  const safeOff = drainEnd + plan.margin * 1000
  if (plan.oldOffAt !== null && plan.oldOffAt >= drainEnd && plan.oldOffAt < safeOff)
    out.push({
      id: 'short-margin',
      level: 'risk',
      title: 'The old server goes inside the margin',
      detail: `It is planned to stop at ${at(plan.oldOffAt)}, after the last cached old answer expires at ${at(drainEnd)} but before the margin of ${fmt(plan.margin)} is over. Resolvers that serve stale answers when they cannot refresh may still send people to it.`,
      fix: `Keep it running until ${at(safeOff)}.`,
      line: plan.line(['old_off_at']),
    })
  if (plan.oldOffAt !== null && plan.oldOffAt < drainEnd)
    out.push({
      id: 'off-early',
      level: 'stale',
      title: 'The old server goes before every cached answer has expired',
      detail: `It is planned to stop at ${at(plan.oldOffAt)}. The last cached old answer lasts until ${at(drainEnd)}, and the margin of ${fmt(plan.margin)} covers resolvers that serve stale answers when they cannot refresh.`,
      fix: `Keep it running until ${at(safeOff)}.`,
      line: plan.line(['old_off_at']),
    })

  return out
}

export function short(name: string, plan: Plan): string {
  const o = plan.zone.origin
  if (name === o) return o.replace(/\.$/, '')
  return name.endsWith('.' + o) ? name.slice(0, -o.length - 1) : name.replace(/\.$/, '')
}
