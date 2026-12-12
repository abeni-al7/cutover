import { useEffect, useRef, useState } from 'react'
import type { Report } from '@cutover/core'
import { chart, local, offsetLabel, place, utc, type Chart } from '../lib/view.ts'

const LABEL = 164
const RAIL = 10
const ROW = 64
const TOP = 76

const MARK_WORD = { lower: 'TTLs lowered', switch: 'Switch', drain: 'Last old answer', off: 'Old server off' } as const

function useWidth(): [React.RefObject<HTMLDivElement | null>, number] {
  const ref = useRef<HTMLDivElement>(null)
  const [w, setW] = useState(720)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const fit = () => setW(Math.max(560, el.clientWidth))
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  return [ref, w]
}

export function SimulcastChart({ report }: { report: Report }) {
  const [box, width] = useWidth()
  const c: Chart = chart(report)
  const span = width - LABEL - 24
  const x = (t: number) => LABEL + place(c, t) * span
  const height = TOP + c.rails.length * ROW + 8
  const dead = c.rails.some((r) => r.segments.some((s) => s.kind === 'dead'))

  return (
    <section className="panel" id="chart" aria-labelledby="chart-h">
      <header className="panel-head">
        <h2 id="chart-h" className="panel-title">
          The changeover
        </h2>
      </header>
      <p className="panel-intro">
        Each name has an old rail and a new one. After the switch, resolvers that cached the old answer keep sending people to the old server (hatched) until it expires.{' '}
        {dead ? <strong className="is-dead">Where the old server is already off, they get nothing: dead air.</strong> : 'The old server outlives every cached answer.'} The scale is compressed like a tuning dial: minutes near the switch get more room than days.
      </p>
      <div className="chart-scroll" ref={box}>
        <svg className="chart" width={width} height={height} role="img" aria-label={describe(report)}>
          <defs>
            <pattern id="hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <rect width="6" height="6" className="hatch-ground" />
              <line x1="0" y1="0" x2="0" y2="6" className="hatch-line" />
            </pattern>
            <pattern id="hatch-missing" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <rect width="6" height="6" className="hatch-missing-ground" />
              <line x1="0" y1="0" x2="0" y2="6" className="hatch-missing-line" />
            </pattern>
          </defs>

          <line className="scale" x1={LABEL} x2={LABEL + span} y1={TOP - 22} y2={TOP - 22} />
          {thin(c.ticks, (t) => x(c.switchAt + t * 1000)).map((t) => {
            const tx = x(c.switchAt + t * 1000)
            return (
              <g key={t}>
                <line className={t === 0 ? 'tick is-zero' : 'tick'} x1={tx} x2={tx} y1={TOP - 28} y2={TOP - 16} />
                <text className="tick-label" x={tx} y={TOP - 4} textAnchor="middle">
                  {offsetLabel(t)}
                </text>
              </g>
            )
          })}

          {c.marks.map((m, i) => {
            const mx = x(m.at)
            const row = m.kind === 'switch' || m.kind === 'off' ? 1 : 0
            const anchor = mx > LABEL + span - 90 ? 'end' : mx < LABEL + 60 ? 'start' : 'middle'
            return (
              <g key={i} className={`mark is-${m.kind}${m.late ? ' is-late' : ''}`}>
                <line x1={mx} x2={mx} y1={12 + row * 18} y2={height - 4} />
                <text x={mx} y={10 + row * 18} textAnchor={anchor}>
                  {MARK_WORD[m.kind]}
                </text>
              </g>
            )
          })}

          {c.rails.map((r, i) => {
            const y = TOP + 8 + i * ROW
            return (
              <g key={i}>
                <text className="rail-name" x={0} y={y + 14}>
                  {r.name.length > 16 ? r.name.slice(0, 15) + '…' : r.name}
                </text>
                <text className="rail-type" x={0} y={y + 32}>
                  {r.type}, old {fmtShort(r.cachedTtl)}
                </text>
                <text className="rail-key" x={LABEL - 8} y={y + 14} textAnchor="end">
                  {r.source === 'negative' ? 'none' : 'old'}
                </text>
                <text className="rail-key" x={LABEL - 8} y={y + 32} textAnchor="end">
                  new
                </text>
                {r.segments.map((s, k) => {
                  const x1 = x(Math.max(s.from, c.start))
                  const x2 = x(Math.min(s.to, c.end))
                  if (x2 - x1 < 0.5) return null
                  const ry = s.kind === 'new' ? y + 24 : y + 6
                  return <rect key={k} className={`seg is-${s.kind}`} x={x1} y={ry} width={Math.max(2, x2 - x1)} height={RAIL} />
                })}
              </g>
            )
          })}
        </svg>
      </div>
      <ul className="legend">
        <li>
          <span className="key is-old" aria-hidden="true" /> Old server answers
        </li>
        <li>
          <span className="key is-simulcast" aria-hidden="true" /> Cached old answers still arrive
        </li>
        <li>
          <span className="key is-margin" aria-hidden="true" /> Margin kept running
        </li>
        <li>
          <span className="key is-new" aria-hidden="true" /> New server answers
        </li>
        {dead && (
          <li className="is-dead">
            <span className="key is-dead" aria-hidden="true" /> Dead air: old server off, answers still point at it
          </li>
        )}
        {c.rails.some((r) => r.source === 'negative') && (
          <li>
            <span className="key is-missing" aria-hidden="true" /> “No such name” still cached
          </li>
        )}
      </ul>
      <p className="chart-note mono">
        Switch {utc(c.switchAt)} · your time {local(c.switchAt)}
      </p>
    </section>
  )
}

/** Keep ticks at least 52px apart, always keeping the switch. */
function thin(ticks: number[], at: (t: number) => number): number[] {
  const kept: number[] = []
  const order = [0, ...ticks.filter((t) => t !== 0).sort((a, b) => Math.abs(a) - Math.abs(b))]
  for (const t of order) if (ticks.includes(t) && kept.every((k) => Math.abs(at(k) - at(t)) >= 52)) kept.push(t)
  return kept.sort((a, b) => a - b)
}

function fmtShort(s: number): string {
  if (s < 3600) return `${Math.round(s / 60)} min`
  if (s < 86400) return `${+(s / 3600).toFixed(1)} h`
  return `${+(s / 86400).toFixed(1)} d`
}

function describe(r: Report): string {
  const parts = r.results.map((x) => `${x.change.name} old answers last ${fmtShort(x.cachedTtl)} after the switch`)
  return `Changeover timeline. ${parts.join('. ')}.`
}
