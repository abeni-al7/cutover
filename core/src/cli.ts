#!/usr/bin/env node
// cutover check plan.yaml [--fail-on stale|risky|never]
// Prints the timeline and findings; exits 1 when the plan is stale (or risky, with --fail-on risky).

import { readFileSync } from 'node:fs'
import { at, fmt } from './findings.ts'
import { analyze, VERDICT_TEXT } from './report.ts'

const args = process.argv.slice(2)
const file = args[0] === 'check' ? args[1] : undefined
const failOn = args.includes('--fail-on') ? args[args.indexOf('--fail-on') + 1] : 'stale'
if (!file || !['stale', 'risky', 'never'].includes(failOn ?? '')) {
  console.error('usage: cutover check plan.yaml [--fail-on stale|risky|never]')
  process.exit(2)
}

const r = analyze(readFileSync(file, 'utf8'))
if (r.problems.length) {
  for (const p of r.problems) console.error(`${file}:${p.line}: ${p.message}`)
  process.exit(2)
}
console.log(VERDICT_TEXT[r.verdict].title)
console.log('')
for (const s of r.steps) {
  const late = s.deadline !== undefined && s.at > s.deadline ? ` (needed by ${at(s.deadline)})` : ''
  const early = s.earliest !== undefined && s.at < s.earliest ? ` (not safe before ${at(s.earliest)})` : ''
  console.log(`  ${at(s.at)}  ${s.label}${late}${early}`)
}
for (const c of r.results) console.log(`  ${c.change.name} ${c.change.type}: old answers cached up to ${fmt(c.cachedTtl)} after the switch`)
if (r.findings.length) console.log('')
for (const f of r.findings) console.log(`${file}:${f.line}: [${f.level}] ${f.title}\n    ${f.fix}`)
process.exit(failOn === 'never' ? 0 : r.verdict === 'stale' || (failOn === 'risky' && r.verdict === 'risky') ? 1 : 0)
