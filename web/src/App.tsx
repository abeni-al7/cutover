import { ChevronDown, FileText, Link2, MessageSquareText } from 'lucide-react'
import { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from 'react'
import { EXAMPLES, analyze, fromFragment } from '@cutover/core'
import { SimulcastChart } from './components/Chart.tsx'
import { Steps } from './components/Steps.tsx'
import { Findings } from './components/Findings.tsx'
import { ExplainPanel, SharePanel } from './components/Panels.tsx'
import { PlanPanel } from './components/Setup.tsx'
import { VerdictBand } from './components/Verdict.tsx'

const FIRST = EXAMPLES[0]!

function exampleFromUrl(): string | null {
  const id = new URLSearchParams(location.search).get('e')
  return EXAMPLES.some((e) => e.id === id) ? id : null
}

export function App() {
  const shared = location.hash.startsWith('#t=')
  const startId = exampleFromUrl() ?? (shared ? null : FIRST.id)
  const [text, setText] = useState(EXAMPLES.find((e) => e.id === startId)?.text ?? '')
  const [exampleId, setExampleId] = useState<string | null>(startId)
  const [lit, setLit] = useState<number | null>(null)
  const [tab, setTab] = useState<'share' | 'explain'>('share')
  const [menu, setMenu] = useState(false)
  const [loadError, setLoadError] = useState('')
  const tabsRef = useRef<HTMLElement>(null)
  const editor = useRef<HTMLTextAreaElement>(null)

  const deferred = useDeferredValue(text)
  const report = useMemo(() => analyze(deferred), [deferred])

  useEffect(() => {
    if (!shared) return
    void fromFragment(location.hash).then((v) => (v === null ? setLoadError('This link could not be read. It may have been cut short when it was copied.') : setText(v.text)))
  }, [shared])

  useEffect(() => {
    if (!menu) return
    const close = (e: MouseEvent) => !(e.target as Element).closest('.menu-wrap') && setMenu(false)
    document.addEventListener('click', close)
    return () => document.removeEventListener('click', close)
  }, [menu])

  const edit = (v: string) => {
    setText(v)
    setExampleId(null)
    setLit(null)
  }

  const openExample = (id: string) => {
    const e = EXAMPLES.find((x) => x.id === id)!
    setText(e.text)
    setExampleId(id)
    setLit(null)
    setMenu(false)
    history.replaceState(null, '', `/?e=${id}`)
  }

  const cite = useCallback((n: number) => {
    setLit(n)
    requestAnimationFrame(() => document.getElementById(`finding-${n}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' }))
  }, [])

  const goToLine = (line: number) => {
    const el = editor.current
    if (!el) return
    const lines = el.value.split('\n')
    const start = lines.slice(0, line - 1).reduce((n, l) => n + l.length + 1, 0)
    el.focus({ preventScroll: true })
    el.setSelectionRange(start, start + (lines[line - 1]?.length ?? 0))
    el.scrollTop = Math.max(0, (line - 4) * parseFloat(getComputedStyle(el).lineHeight))
    el.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }

  const openTab = (t: 'share' | 'explain') => {
    setTab(t)
    tabsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const example = EXAMPLES.find((e) => e.id === exampleId)
  const has = report.verdict !== 'empty'

  return (
    <div className="app">
      <header className="topbar">
        <a className="wordmark" href="/" aria-label="Cutover home">
          <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M2 8.5 H13" stroke="currentColor" strokeWidth="2.4" />
            <path d="M10 15.5 H22" stroke="currentColor" strokeWidth="2.4" strokeDasharray="0" />
            <path d="M11.5 3 V21" stroke="currentColor" strokeWidth="1.6" />
          </svg>
          Cutover
        </a>
        <p className="tagline">Plan a DNS change around what resolvers cache</p>
        <nav className="topbar-actions" aria-label="Page actions">
          <div className="menu-wrap">
            <button type="button" className="btn btn-bar" aria-expanded={menu} aria-haspopup="true" onClick={() => setMenu((m) => !m)}>
              Examples <ChevronDown size={16} aria-hidden="true" />
            </button>
            {menu && (
              <ul className="menu" onKeyDown={(e) => e.key === 'Escape' && setMenu(false)}>
                {EXAMPLES.map((e) => (
                  <li key={e.id}>
                    <button type="button" onClick={() => openExample(e.id)} autoFocus={e.id === FIRST.id}>
                      <strong>{e.title}</strong>
                      <span>{e.story}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <button type="button" className="btn btn-bar" onClick={() => openTab('share')} disabled={!has}>
            <Link2 size={16} aria-hidden="true" /> Share
          </button>
          <button type="button" className="btn btn-bar" onClick={() => openTab('explain')} disabled={!has}>
            <MessageSquareText size={16} aria-hidden="true" /> Explain
          </button>
        </nav>
      </header>

      <main className="work">
        {loadError && (
          <p className="form-error page-error" role="alert">
            {loadError}
          </p>
        )}
        <div className="col-left">
          <PlanPanel ref={editor} value={text} problems={report.problems} onChange={edit} onLine={goToLine} />
          {example && (
            <p className="example-story">
              <FileText size={14} aria-hidden="true" /> Example with documentation addresses: {example.story}
            </p>
          )}
          {has && (
            <section className="panel tabs" ref={tabsRef} aria-label="Share and explain">
              <div className="tablist" role="tablist">
                <button type="button" role="tab" aria-selected={tab === 'share'} className={tab === 'share' ? 'is-on' : ''} onClick={() => setTab('share')}>
                  Share
                </button>
                <button type="button" role="tab" aria-selected={tab === 'explain'} className={tab === 'explain' ? 'is-on' : ''} onClick={() => setTab('explain')}>
                  Explain
                </button>
              </div>
              {tab === 'share' ? <SharePanel inputs={{ text: deferred }} /> : <ExplainPanel report={report} onFinding={cite} />}
            </section>
          )}
        </div>
        <div className="col-right">
          {!has ? (
            report.problems.length ? (
              <section className="panel empty-state" aria-labelledby="problems-h">
                <h2 id="problems-h">
                  The plan has {report.problems.length} {report.problems.length === 1 ? 'problem' : 'problems'}
                </h2>
                <ul className="problems">
                  {report.problems.slice(0, 8).map((p, i) => (
                    <li key={i}>
                      <button type="button" className="line-btn mono" onClick={() => goToLine(p.line)}>
                        line {p.line}
                      </button>
                      <span>{p.message}</span>
                    </li>
                  ))}
                </ul>
              </section>
            ) : (
              <section className="panel empty-state">
                <h2>Paste the zone and the change</h2>
                <p>Give the records as exported or from dig, the switch time and what changes.</p>
                <p>
                  <button type="button" className="btn btn-ink" onClick={() => openExample(FIRST.id)}>
                    Open the API move example
                  </button>
                </p>
              </section>
            )
          ) : (
            <>
              <VerdictBand report={report} />
              <SimulcastChart report={report} />
              <Steps report={report} />
              <Findings report={report} lit={lit} onLine={goToLine} />
            </>
          )}
        </div>
      </main>
      <footer className="footer">
        <p>Cutover plans from the records you give it and assumes resolvers honour TTLs, with a margin for those that serve stale answers or clamp short TTLs. It does not query DNS. Your plan stays in this tab unless you share or explain.</p>
      </footer>
    </div>
  )
}
