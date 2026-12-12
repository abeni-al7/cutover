import { useEffect, useRef, useState } from 'react'
import type { Report } from '@cutover/core'
import { chart, local, offsetLabel, place, utc, type Chart, type Segment } from '../lib/view.ts'

const RAIL = 10
const TOP = 94
const MARK_ROW = 18

function useWidth(): [React.RefObject<HTMLDivElement | null>, number] {
  const ref = useRef<HTMLDivElement>(null)
  const [w, setW] = useState(720)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const fit = () => {
      const cs = getComputedStyle(el)
      setW(Math.max(560, Math.floor(el.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight))))
    }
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
  // On a phone the name sits on its own line above the rails, so the rails get the width.
  const narrow = width < 600
  const LABEL = narrow ? 40 : 164
  const ROW = narrow ? 80 : 64
  const NAME = narrow ? 18 : 0
  const span = width - LABEL - 24
  const x = (t: number) => LABEL + place(c, t) * span
  const height = TOP + c.rails.length * ROW + 8
  const kinds = new Set(c.rails.flatMap((r) => r.segments.map((s) => s.kind)))
  const dead = kinds.has('dead')
  const [scrolls, setScrolls] = useState(false)
  useEffect(() => {
    const el = box.current
    if (!el) return
    const over = el.scrollWidth > el.clientWidth + 1
    // When the chart is wider than its box, open it at the switch, where the changeover happens.
    if (over && el.scrollLeft === 0) el.scrollLeft = Math.max(0, x(c.switchAt) - el.clientWidth * 0.3)
    setScrolls(over)
  })
  const ticks = thin(c.ticks, (t) => x(c.switchAt + t * 1000))
  const anchorOf = (mx: number) => (mx > LABEL + span - 90 ? 'end' : mx < LABEL + 60 ? 'start' : 'middle')
  const rows = markRows(c.marks.map((m) => ({ x: x(m.at), w: m.label.length * 7.5 + 10, anchor: anchorOf(x(m.at)) })))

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
          {ticks.map((t) => {
            const tx = x(c.switchAt + t * 1000)
            return (
              <g key={t}>
                <line className={t === 0 ? 'tick is-zero' : 'tick'} x1={tx} x2={tx} y1={TOP - 28} y2={TOP - 16} />
                {t !== 0 && (
                  <text className="tick-label" x={tx} y={TOP - 4} textAnchor="middle">
                    {offsetLabel(t)}
                  </text>
                )}
              </g>
            )
          })}

          {c.marks.map((m, i) => {
            const mx = x(m.at)
            const row = rows[i]!
            const anchor = anchorOf(mx)
            return (
              <g key={i} className={`mark is-${m.kind}${m.late ? ' is-late' : ''}`}>
                {/* The line stops above the tick labels and starts again below them. */}
                <line x1={mx} x2={mx} y1={14 + row * MARK_ROW} y2={TOP - 30} />
                <line x1={mx} x2={mx} y1={TOP - 14} y2={height - 4} />
                <text x={mx} y={10 + row * MARK_ROW} textAnchor={anchor}>
                  {m.label}
                </text>
              </g>
            )
          })}

          {c.rails.map((r, i) => {
            const top = TOP + 8 + i * ROW
            const y = top + NAME
            return (
              <g key={i}>
                {narrow ? (
                  <text className="rail-name" x={0} y={top + 12}>
                    {r.name} <tspan className="rail-type">{r.type}, old {fmtShort(r.cachedTtl)}</tspan>
                  </text>
                ) : (
                  <>
                    <text className="rail-name" x={0} y={y + 14}>
                      {r.name.length > 16 ? r.name.slice(0, 15) + '…' : r.name}
                    </text>
                    <text className="rail-type" x={0} y={y + 32}>
                      {r.type}, old {fmtShort(r.cachedTtl)}
                    </text>
                  </>
                )}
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
        {LEGEND.filter(([k]) => kinds.has(k)).map(([k, words]) => (
          <li key={k} className={k === 'dead' ? 'is-dead' : ''}>
            <span className={`key is-${k}`} aria-hidden="true" /> {words}
          </li>
        ))}
      </ul>
      <p className="chart-note mono">
        Switch {utc(c.switchAt)}, your time {local(c.switchAt)}
      </p>
      {scrolls && <p className="chart-note">Scroll the chart sideways for the whole changeover.</p>}
    </section>
  )
}

const LEGEND: [Segment['kind'], string][] = [
  ['old', 'Old server answers'],
  ['simulcast', 'Cached old answers still arrive'],
  ['margin', 'Margin kept running'],
  ['dead', 'Dead air: old server off, answers still point at it'],
  ['missing', '“No such name” still cached'],
  ['new', 'New server answers'],
]

/** Keep tick labels from touching, measured by their text, always keeping the switch. */
function thin(ticks: number[], at: (t: number) => number): number[] {
  const kept: number[] = []
  const half = (t: number) => (offsetLabel(t).length * 7 + 12) / 2
  const order = [0, ...ticks.filter((t) => t !== 0).sort((a, b) => Math.abs(a) - Math.abs(b))]
  for (const t of order) if (ticks.includes(t) && kept.every((k) => Math.abs(at(k) - at(t)) >= half(k) + half(t))) kept.push(t)
  return kept.sort((a, b) => a - b)
}

/** Put each marker label on the first of three rows where it does not overlap another. */
function markRows(labels: { x: number; w: number; anchor: string }[]): number[] {
  const taken: { from: number; to: number }[][] = [[], [], []]
  return labels.map(({ x, w, anchor }) => {
    const from = anchor === 'end' ? x - w : anchor === 'start' ? x : x - w / 2
    const to = from + w
    const row = taken.findIndex((r) => r.every((o) => to < o.from || from > o.to))
    const r = row < 0 ? 2 : row
    taken[r]!.push({ from, to })
    return r
  })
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
