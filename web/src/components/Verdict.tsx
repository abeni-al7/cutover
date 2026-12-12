import { VERDICT_TEXT, type Report } from '@cutover/core'
import { local, utc } from '../lib/view.ts'

export function VerdictBand({ report }: { report: Report }) {
  const v = VERDICT_TEXT[report.verdict]
  const off = report.steps.find((s) => s.kind === 'off')!
  const lower = report.steps.find((s) => s.kind === 'lower')
  const drain = report.steps.find((s) => s.kind === 'drain')
  // Dead air means the old server is off while cached answers still point at it, before the drain ends.
  const dead = drain !== undefined && off.at < drain.at
  const sign = report.verdict === 'stale' ? (dead ? 'Dead air' : 'Too late') : report.verdict === 'risky' ? 'Lingers' : 'Clear'
  const facts: [string, number][] = []
  if (lower) facts.push(['Lower TTLs by', lower.deadline!])
  facts.push(['Old server can go from', off.earliest!])
  return (
    <section className={`panel verdict is-${report.verdict}${dead ? ' has-dead' : ''}`} aria-labelledby="verdict-h">
      <div className="verdict-text">
        <p className="sign-word" aria-hidden="true">
          {sign}
        </p>
        <h2 id="verdict-h">{v.title}</h2>
        <p>{v.line}</p>
      </div>
      <dl className="verdict-facts">
        {facts.map(([k, t]) => (
          <div key={k}>
            <dt>{k}</dt>
            <dd className="mono">{utc(t)}</dd>
            <dd className="local mono">{local(t)}</dd>
          </div>
        ))}
        <div>
          <dt>Findings</dt>
          <dd className="mono">{report.findings.length}</dd>
        </div>
      </dl>
    </section>
  )
}
