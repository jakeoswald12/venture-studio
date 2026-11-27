'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { BoardQuote, Rec } from '@/lib/data/quote-board'
import { getLenis } from '@/components/site/SmoothScroll'

type Span = [number, number]
interface BoardState { order: string[]; sel: Record<string, Span>; archived?: string[] }

const LS_KEY = 'west-film-board'
const MIN_WORDS = 4
const WPS = 2.4 // speaking rate for the runtime estimate

const tokens = (t: string) => t.split(/\s+/).filter(Boolean)
const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`

const REC: Record<Rec, { label: string; cls: string }> = {
  real: { label: 'Real recording', cls: 'bg-bronze/15 text-bronze' },
  likely: { label: 'Recording likely', cls: 'bg-bronze/10 text-bronze/80' },
  translated: { label: 'Recorded, not in English', cls: 'bg-panel text-grey' },
  none: { label: 'No recording · AI voice', cls: 'bg-panel text-faint' },
}

export function QuoteBoard({ quotes }: { quotes: BoardQuote[] }) {
  const byId = useMemo(() => Object.fromEntries(quotes.map((q) => [q.id, q])), [quotes])
  const [state, setState] = useState<BoardState>({ order: quotes.map((q) => q.id), sel: {} })
  const [loaded, setLoaded] = useState(false)
  const [saved, setSaved] = useState<'idle' | 'saving' | 'saved' | 'local'>('idle')
  const [filter, setFilter] = useState('')
  const [onlySelected, setOnlySelected] = useState(false)
  const [showArchived, setShowArchived] = useState(false)
  const [dragId, setDragId] = useState<string | null>(null)
  const [dropAt, setDropAt] = useState<{ id: string; after: boolean } | null>(null)
  const [painting, setPainting] = useState<{ id: string; a: number; b: number } | null>(null)
  const [flash, setFlash] = useState<string | null>(null)

  // Load: the saved file wins, then this browser's copy, then library order. New quotes join at the end.
  useEffect(() => {
    const merge = (s: BoardState | null) => {
      if (!s?.order) return null
      const known = s.order.filter((id) => byId[id])
      const fresh = quotes.map((q) => q.id).filter((id) => !known.includes(id))
      return { order: [...known, ...fresh], sel: Object.fromEntries(Object.entries(s.sel ?? {}).filter(([id]) => byId[id])), archived: (s.archived ?? []).filter((id) => byId[id]) }
    }
    fetch('/api/film-board')
      .then((r) => r.json())
      .catch(() => null)
      .then((remote) => {
        let local: BoardState | null = null
        try { local = JSON.parse(localStorage.getItem(LS_KEY) ?? 'null') } catch {}
        const s = merge(remote) ?? merge(local)
        if (s) setState(s)
        setLoaded(true)
      })
  }, [byId, quotes])

  // Save on every change (debounced): to the project file, and to this browser as a fallback.
  useEffect(() => {
    if (!loaded) return
    try { localStorage.setItem(LS_KEY, JSON.stringify(state)) } catch {}
    setSaved('saving')
    const t = setTimeout(() => {
      fetch('/api/film-board', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(state) })
        .then((r) => setSaved(r.ok ? 'saved' : 'local'))
        .catch(() => setSaved('local'))
    }, 600)
    return () => clearTimeout(t)
  }, [state, loaded])

  // Finish a highlight drag anywhere on the page.
  useEffect(() => {
    if (!painting) return
    const up = () => {
      const { id, a, b } = painting
      const span: Span = [Math.min(a, b), Math.max(a, b)]
      setState((s) => {
        const cur = s.sel[id]
        const sel = { ...s.sel }
        if (a === b && cur && a >= cur[0] && a <= cur[1]) delete sel[id] // a plain click inside the highlight clears it
        else if (a === b && !cur) return s // a plain click on unhighlighted text does nothing
        else if (a === b && cur) return s
        else sel[id] = span
        return { ...s, sel }
      })
      setPainting(null)
    }
    window.addEventListener('pointerup', up)
    return () => window.removeEventListener('pointerup', up)
  }, [painting])

  // While a quote is being dragged, scroll the list when the pointer nears the top or bottom.
  // Speed grows with how deep into the edge zone (or past the edge) the pointer is.
  useEffect(() => {
    if (!dragId) return
    let y: number | null = null
    let raf = 0
    const onOver = (e: DragEvent) => { y = e.clientY }
    const ZONE = 200, MAX = 60, TOP = 132 // header + filter bar
    const tick = () => {
      if (y !== null) {
        const h = window.innerHeight
        let v = 0
        if (y < TOP + ZONE) v = -Math.min(1, (TOP + ZONE - y) / ZONE)
        else if (y > h - ZONE) v = Math.min(1, (y - (h - ZONE)) / ZONE)
        if (v) {
          const dy = Math.sign(v) * (4 + (MAX - 4) * Math.abs(v) ** 2)
          const lenis = getLenis()
          if (lenis) lenis.scrollTo(window.scrollY + dy, { immediate: true, force: true })
          else window.scrollBy(0, dy)
        }
      }
      raf = requestAnimationFrame(tick)
    }
    document.addEventListener('dragover', onOver)
    raf = requestAnimationFrame(tick)
    return () => { document.removeEventListener('dragover', onOver); cancelAnimationFrame(raf) }
  }, [dragId])

  const move = useCallback((id: string, target: string, after: boolean) => {
    if (id === target) return
    setState((s) => {
      const order = s.order.filter((x) => x !== id)
      const i = order.indexOf(target) + (after ? 1 : 0)
      order.splice(i, 0, id)
      return { ...s, order }
    })
  }, [])
  const toTop = (id: string) => setState((s) => ({ ...s, order: [id, ...s.order.filter((x) => x !== id)] }))
  const selectAll = (id: string) => setState((s) => ({ ...s, sel: { ...s.sel, [id]: [0, tokens(byId[id].text).length - 1] } }))
  const archived = useMemo(() => new Set(state.archived ?? []), [state.archived])
  const toggleArchive = (id: string) => setState((s) => {
    const a = new Set(s.archived ?? [])
    if (a.has(id)) a.delete(id); else a.add(id)
    return { ...s, archived: [...a] }
  })
  const clearSel = (id: string) => setState((s) => { const sel = { ...s.sel }; delete sel[id]; return { ...s, sel } })

  const script = state.order.filter((id) => state.sel[id] && !archived.has(id)).map((id) => {
    const [a, b] = state.sel[id]
    return { id, q: byId[id], words: tokens(byId[id].text).slice(a, b + 1) }
  })
  const nWords = script.reduce((n, s) => n + s.words.length, 0)
  const short = script.filter((s) => s.words.length < MIN_WORDS).length

  const f = filter.trim().toLowerCase()
  const visible = state.order.filter((id) => {
    const q = byId[id]
    if (showArchived !== archived.has(id)) return false
    if (onlySelected && !state.sel[id]) return false
    return !f || `${q.speaker} ${q.year} ${q.text} ${q.source}`.toLowerCase().includes(f)
  })

  const jump = (id: string) => {
    setFlash(id)
    document.getElementById(`q-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    setTimeout(() => setFlash(null), 1400)
  }
  const copyScript = () => navigator.clipboard?.writeText(script.map((s) => s.words.join(' ')).join(' | '))
  const exportJson = () => {
    const blob = new Blob([JSON.stringify(script.map((s) => ({ speaker: s.q.speaker, year: s.q.year, text: s.words.join(' '), source: s.q.source, recording: s.q.rec })), null, 1)], { type: 'application/json' })
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'west-film-script.json'; a.click()
  }

  return (
    <div className="mx-auto grid max-w-[1600px] gap-8 px-4 pb-32 sm:px-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
      {/* Left third: the compiled script, sticky */}
      <aside className="lg:sticky lg:top-[84px] lg:h-[calc(100svh-100px)]">
        <div data-lenis-prevent className="flex h-full flex-col overflow-hidden rounded-[22px] bg-panel">
          <div className="border-b border-line px-5 pb-4 pt-5">
            <p className="font-mono text-[0.66rem] uppercase tracking-[0.16em] text-faint">The script</p>
            <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[0.85rem] text-grey">
              <span><b className="text-ink">{script.length}</b> quotes</span>
              <span><b className="text-ink">{nWords}</b> words</span>
              <span>≈ <b className="text-ink">{fmt(nWords / WPS)}</b> spoken</span>
              <span className="text-faint">{saved === 'saving' ? 'Saving…' : saved === 'saved' ? 'Saved to project' : saved === 'local' ? 'Saved in this browser' : ''}</span>
            </div>
            {short > 0 && <p className="mt-2 text-[0.8rem] text-[#b4541c]">{short} selection{short > 1 ? 's are' : ' is'} under {MIN_WORDS} words.</p>}
          </div>
          <div className="flex-1 overflow-y-auto px-5 py-5">
            {script.length === 0 ? (
              <p className="text-[0.95rem] leading-[1.6] text-grey">
                Click and drag across the words of any quote on the right to use that portion. Your selections compile here, in list order.
                Drag quotes by their handle to reorder them.
              </p>
            ) : (
              <p className="font-serif text-[1.12rem] leading-[1.75]">
                {script.map((s, i) => (
                  <span key={s.id}>
                    {i > 0 && <span className="mx-1.5 select-none font-sans font-bold text-[#d22]">|</span>}
                    <span
                      onClick={() => jump(s.id)}
                      title={`${s.q.speaker} · ${s.q.year}`}
                      className={`cursor-pointer rounded-sm hover:bg-bronze/15 ${s.words.length < MIN_WORDS ? 'underline decoration-[#b4541c] decoration-wavy' : ''}`}
                    >
                      {s.words.join(' ')}
                    </span>
                  </span>
                ))}
              </p>
            )}
          </div>
          <div className="flex gap-2 border-t border-line px-5 py-3">
            <button type="button" onClick={copyScript} className="rounded-full border border-line px-3.5 py-1.5 text-[0.8rem] hover:bg-line">Copy text</button>
            <button type="button" onClick={exportJson} className="rounded-full border border-line px-3.5 py-1.5 text-[0.8rem] hover:bg-line">Export</button>
            <button type="button" onClick={() => setOnlySelected((v) => !v)} className={`ml-auto rounded-full px-3.5 py-1.5 text-[0.8rem] ${onlySelected ? 'bg-ink text-on-ink' : 'border border-line hover:bg-line'}`}>
              {onlySelected ? 'Showing selected' : 'Show selected only'}
            </button>
          </div>
        </div>
      </aside>

      {/* Right two-thirds: the library */}
      <section>
        <div className="sticky top-[68px] z-10 -mx-1 flex items-center gap-3 bg-paper/95 px-1 py-3 backdrop-blur">
          <input
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder="Filter by words, speaker or year…"
            className="w-full rounded-full border border-line bg-paper px-4 py-2.5 text-[0.95rem] outline-none focus:border-bronze"
          />
          <button
            type="button"
            onClick={() => setShowArchived((v) => !v)}
            className={`flex-none rounded-full px-3.5 py-2 text-[0.8rem] ${showArchived ? 'bg-ink text-on-ink' : 'border border-line hover:bg-line'}`}
          >
            {showArchived ? '← Back to list' : `Archived (${archived.size})`}
          </button>
          <span className="flex-none font-mono text-[0.7rem] text-faint">{visible.length} / {quotes.length - (showArchived ? quotes.length - archived.size : archived.size)}</span>
        </div>
        <ol className="mt-2 flex flex-col gap-2">
          {visible.map((id) => {
            const q = byId[id]
            const words = tokens(q.text)
            const sel = painting?.id === id ? ([Math.min(painting.a, painting.b), Math.max(painting.a, painting.b)] as Span) : state.sel[id]
            const pos = state.order.indexOf(id) + 1
            const marker = dropAt?.id === id && dragId && dragId !== id
            return (
              <li
                key={id}
                id={`q-${id}`}
                onDragOver={(e) => {
                  if (!dragId) return
                  e.preventDefault()
                  const r = e.currentTarget.getBoundingClientRect()
                  setDropAt({ id, after: e.clientY > r.top + r.height / 2 })
                }}
                onDrop={(e) => {
                  e.preventDefault()
                  if (dragId && dropAt) move(dragId, dropAt.id, dropAt.after)
                  setDragId(null); setDropAt(null)
                }}
                className={`relative grid grid-cols-[36px_1fr] gap-3 rounded-[18px] border bg-card px-3 py-4 transition-colors sm:px-4 ${
                  state.sel[id] ? 'border-bronze/50' : 'border-line'
                } ${dragId === id ? 'opacity-40' : ''} ${flash === id ? 'ring-2 ring-bronze' : ''}`}
              >
                {marker && <span className={`absolute inset-x-3 h-[3px] rounded-full bg-[#d22] ${dropAt.after ? '-bottom-[6px]' : '-top-[6px]'}`} />}
                <div
                  draggable
                  onDragStart={(e) => { setDragId(id); e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', id) }}
                  onDragEnd={() => { setDragId(null); setDropAt(null) }}
                  title="Drag to reorder"
                  className="flex cursor-grab flex-col items-center gap-1 pt-0.5 text-faint active:cursor-grabbing"
                >
                  <span className="font-mono text-[0.68rem] tabular-nums">{pos}</span>
                  <span className="select-none text-[1.1rem] leading-none tracking-[-0.15em]">⋮⋮</span>
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                    <span className="text-[1rem] font-medium">{q.speaker}</span>
                    <span className="font-mono text-[0.78rem] text-bronze">{q.year}</span>
                    <span className={`rounded-full px-2 py-0.5 font-mono text-[0.58rem] uppercase tracking-[0.1em] ${REC[q.rec].cls}`}>{REC[q.rec].label}</span>
                    <span className="ml-auto flex gap-1.5 text-[0.75rem]">
                      <button type="button" onClick={() => toTop(id)} className="rounded-full px-2 py-0.5 text-faint hover:bg-panel hover:text-ink">↑ Top</button>
                      <button type="button" onClick={() => selectAll(id)} className="rounded-full px-2 py-0.5 text-faint hover:bg-panel hover:text-ink">Use all</button>
                      {state.sel[id] && <button type="button" onClick={() => clearSel(id)} className="rounded-full px-2 py-0.5 text-faint hover:bg-panel hover:text-ink">Clear</button>}
                      <button type="button" onClick={() => toggleArchive(id)} className="rounded-full px-2 py-0.5 text-faint hover:bg-panel hover:text-ink" title={archived.has(id) ? 'Return this quote to the list' : 'Hide this quote; restore it any time from Archived'}>
                        {archived.has(id) ? '↩ Restore' : 'Archive'}
                      </button>
                    </span>
                  </div>
                  <p className="mt-2 select-none font-serif text-[1.12rem] leading-[1.6]">
                    {words.map((w, i) => {
                      const on = sel && i >= sel[0] && i <= sel[1]
                      return (
                        <span
                          key={i}
                          onPointerDown={(e) => { e.preventDefault(); setPainting({ id, a: i, b: i }) }}
                          onPointerEnter={() => painting?.id === id && setPainting({ ...painting, b: i })}
                          className={`cursor-text ${on ? 'bg-bronze/25 text-ink' : ''} ${on && i === sel![0] ? 'rounded-l-[4px]' : ''} ${on && i === sel![1] ? 'rounded-r-[4px]' : ''}`}
                        >
                          {w}
                          {i < words.length - 1 ? ' ' : ''}
                        </span>
                      )
                    })}
                  </p>
                  <p className="mt-2 text-[0.8rem] text-faint">{q.source}</p>
                </div>
              </li>
            )
          })}
        </ol>
      </section>
    </div>
  )
}
