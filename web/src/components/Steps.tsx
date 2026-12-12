import type { Report, StepKind } from '@cutover/core'
import { local, utc } from '../lib/view.ts'

const NOTE: Record<StepKind, string> = {
  lower: 'Every record in the change, down to the low TTL.',
  switch: 'Point the records at the new server.',
  drain: 'The last answer cached before the switch expires.',
  off: 'After the drain plus the margin.',
  restore: 'Put the usual TTLs back.',
}

export function Steps({ report }: { report: Report }) {
  const drain = report.steps.find((s) => s.kind === 'drain')
  return (
    <section className="panel" id="steps" aria-labelledby="steps-h">
      <h2 id="steps-h" className="panel-title">
        Steps
      </h2>
      <ol className="steps">
        {report.steps.map((s, i) => {
          const late = s.deadline !== undefined && s.at > s.deadline
          const early = s.earliest !== undefined && s.at < s.earliest
          return (
            <li key={i} className={`step${late || early ? ' is-wrong' : ''}${early && drain && s.at < drain.at ? ' is-dead' : ''}`}>
              <span className="step-time mono">{utc(s.at)}</span>
              <span className="step-local mono">{local(s.at)}</span>
              <span className="step-what">
                <strong>{s.label}</strong>
                <span>{NOTE[s.kind]}</span>
                {late && (
                  <span className="step-flag">
                    Too late: needed by {utc(s.deadline!)} ({local(s.deadline!)})
                  </span>
                )}
                {early && (
                  <span className={`step-flag${drain && s.at < drain.at ? ' is-dead' : ''}`}>
                    Too early: not safe before {utc(s.earliest!)} ({local(s.earliest!)})
                  </span>
                )}
              </span>
            </li>
          )
        })}
      </ol>
    </section>
  )
}
