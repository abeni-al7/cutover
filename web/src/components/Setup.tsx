import { forwardRef, useRef } from 'react'
import { INPUT_LIMIT, type Problem } from '@cutover/core'

export const PlanPanel = forwardRef<HTMLTextAreaElement, { value: string; problems: Problem[]; onChange: (v: string) => void; onLine: (line: number) => void }>(function PlanPanel({ value, problems, onChange, onLine }, ref) {
  const file = useRef<HTMLInputElement>(null)
  const read = async (f: File | undefined) => {
    if (!f || f.size > INPUT_LIMIT) return
    onChange(await f.text())
  }
  return (
    <section
      className="panel p-plan"
      aria-labelledby="plan-h"
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault()
        void read(e.dataTransfer.files[0])
      }}
    >
      <h2 id="plan-h" className="panel-title">
        Plan
      </h2>
      <div className="panel-body">
        <label className="visually-hidden" htmlFor="plan-input">
          Plan
        </label>
        <textarea ref={ref} id="plan-input" className="code-input" spellCheck={false} autoCapitalize="off" autoCorrect="off" wrap="off" value={value} onChange={(e) => onChange(e.target.value)} aria-describedby="plan-hint" />
        <p id="plan-hint" className="hint">
          YAML: the <span className="mono">zone:</span> as exported or from <span className="mono">dig</span>, then <span className="mono">switch_at:</span>, <span className="mono">lower_at:</span>, <span className="mono">old_off_at:</span> and the <span className="mono">changes:</span>. Drop a file here or{' '}
          <button type="button" className="link-btn" onClick={() => file.current?.click()}>
            choose one
          </button>
          .
        </p>
        <input ref={file} type="file" accept=".yml,.yaml" hidden onChange={(e) => void read(e.target.files?.[0])} />
        {problems.length > 0 && (
          <ul className="problems" role="status" aria-label="Problems reading the plan">
            {[...problems].sort((a, b) => a.line - b.line).slice(0, 6).map((p, i) => (
              <li key={i}>
                <button type="button" className="line-btn mono" onClick={() => onLine(p.line)}>
                  line {p.line}
                </button>
                <span>{p.message}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  )
})
