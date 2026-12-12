// The Explain prompt: the timeline and the findings, numbered so the answer can cite them. The zone itself is not sent.

import { VERDICT_TEXT, at, fmt, type Report } from '@cutover/core'

export function buildPrompt(r: Report): string {
  const lines = ['You are helping an engineer plan a DNS change.', `Verdict: ${VERDICT_TEXT[r.verdict].title}.`, 'Timeline:']
  for (const s of r.steps) lines.push(`- ${at(s.at)}: ${s.label}${s.deadline ? ` (needed by ${at(s.deadline)})` : ''}${s.earliest ? ` (safe from ${at(s.earliest)})` : ''}`)
  for (const x of r.results) lines.push(`Change ${x.change.name} ${x.change.type}: old answers cached up to ${fmt(x.cachedTtl)} after the switch (${x.source}).`)
  lines.push('Findings (F number, level, what):')
  r.findings.forEach((f, i) => lines.push(`F${i + 1} (${f.level}) ${f.title}. ${f.detail}`))
  lines.push('', 'In plain English, under 160 words:', '1. Whether people will reach a server that is gone, and when, citing findings as [F1], [F2].', '2. The smallest change to the plan that fixes it.', 'Cite only findings that exist. No headings, no bold.')
  return lines.join('\n')
}

export function citations(text: string, count: number): { known: number[]; unknown: number[] } {
  const seen = new Set<number>()
  for (const m of text.matchAll(/\bF(\d{1,3})\b/g)) seen.add(Number(m[1]))
  const all = [...seen].sort((a, b) => a - b)
  return { known: all.filter((n) => n >= 1 && n <= count), unknown: all.filter((n) => n < 1 || n > count) }
}
