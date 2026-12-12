import type { Report } from '@cutover/core'
import { LEVEL_WORD } from '../lib/view.ts'
import { Coded } from './Coded.tsx'

export function Findings({ report, lit, onLine }: { report: Report; lit: number | null; onLine: (line: number) => void }) {
  if (!report.findings.length)
    return (
      <section className="panel" id="findings" aria-labelledby="findings-h">
        <h2 id="findings-h" className="panel-title">
          Findings
        </h2>
        <p className="panel-intro">Nothing in the plan lets people reach a server that is gone.</p>
      </section>
    )
  return (
    <section className="panel" id="findings" aria-labelledby="findings-h">
      <h2 id="findings-h" className="panel-title">
        Findings <span className="count">{report.findings.length}</span>
      </h2>
      <ol className="findings">
        {report.findings.map((f, i) => (
          <li key={i} id={`finding-${i + 1}`} className={`finding is-${f.level}${lit === i + 1 ? ' is-lit' : ''}`}>
            <p className="finding-head">
              <span className="finding-n mono">F{i + 1}</span>
              <span className={`grade grade-${f.level}`}>{LEVEL_WORD[f.level]}</span>
              {f.line > 0 && (
                <button type="button" className="line-btn mono" onClick={() => onLine(f.line)}>
                  line {f.line}
                </button>
              )}
            </p>
            <p className="finding-title">
              <Coded text={f.title} />
            </p>
            <p className="finding-why">{f.detail}</p>
            <p className="finding-fix">
              <strong>Fix.</strong> <Coded text={f.fix} />
            </p>
          </li>
        ))}
      </ol>
    </section>
  )
}
