// The timeline, the findings and a verdict for one plan.

import { findings, type Finding } from './findings.ts'
import { negativeTtl, readPlan, resolve, type ChangeResult, type Plan, type Problem } from './plan.ts'

export type Verdict = 'empty' | 'stale' | 'risky' | 'clean'

export type StepKind = 'lower' | 'switch' | 'drain' | 'off' | 'restore'

export interface Step {
  kind: StepKind
  at: number
  /** Lowering TTLs: the latest moment it still works. */
  deadline?: number
  /** Stopping the old server: the earliest moment it is safe. */
  earliest?: number
  label: string
}

export interface Report {
  plan: Plan | null
  results: ChangeResult[]
  steps: Step[]
  findings: Finding[]
  problems: Problem[]
  verdict: Verdict
}

export const VERDICT_TEXT: Record<Verdict, { title: string; line: string }> = {
  empty: { title: 'Paste the zone and the change', line: 'Give the records as exported, the switch time and what changes, or open an example.' },
  stale: { title: 'Users will reach the old server after it is gone', line: 'A TTL is lowered too late or the old server stops before every cached answer has expired.' },
  risky: { title: 'The plan works, with gaps', line: 'Some answers stay cached longer than the TTLs you lowered suggest.' },
  clean: { title: 'Every cached answer expires before the old server goes', line: 'TTLs come down in time and the old server outlives the drain.' },
}

export function analyze(text: string): Report {
  const { plan, problems } = readPlan(text)
  if (!plan) return { plan: null, results: [], steps: [], findings: [], problems, verdict: 'empty' }
  const results = resolve(plan)
  const fs = findings(plan, results)
  const oldTtls = results.filter((r) => r.source === 'record').map((r) => Math.max(...r.old.map((o) => o.ttl)))
  const longest = Math.max(0, ...oldTtls)
  const drainEnd = Math.max(plan.switchAt, ...results.map((r) => r.drainEnd))
  const steps: Step[] = []
  if (longest > plan.lowTtl)
    steps.push({ kind: 'lower', at: plan.lowerAt ?? plan.switchAt - longest * 1000, deadline: plan.switchAt - longest * 1000, label: `Lower TTLs to ${plan.lowTtl} s` })
  steps.push({ kind: 'switch', at: plan.switchAt, label: 'Change the records' })
  steps.push({ kind: 'drain', at: drainEnd, label: 'Last cached old answer expires' })
  steps.push({ kind: 'off', at: plan.oldOffAt ?? drainEnd + plan.margin * 1000, earliest: drainEnd + plan.margin * 1000, label: plan.oldOffAt === null ? 'Old server can go' : 'Old server stops' })
  if (longest > plan.lowTtl) steps.push({ kind: 'restore', at: drainEnd + plan.margin * 1000, label: 'Raise TTLs again' })
  steps.sort((a, b) => a.at - b.at)
  const verdict: Verdict = fs.some((f) => f.level === 'stale') ? 'stale' : fs.some((f) => f.level === 'risk') ? 'risky' : 'clean'
  return { plan, results, steps, findings: fs, problems, verdict }
}

export { negativeTtl }
