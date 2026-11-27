'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { Beat, Cue, FilmVersion } from '@/lib/data/film'

const ACT_TONES = ['#8a6d3b', '#4a5d7a', '#6b4a4a', '#3f5f4f', '#5a4a6b']

const tc = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`

function actOf(cue: Cue, beats: Beat[]) {
  return beats.find((b) => b.id === cue.beat)?.act ?? ''
}

function AudioBadge({ cue }: { cue: Cue }) {
  if (cue.kind !== 'voice') return null
  const real = cue.audio?.kind === 'real'
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-mono text-[0.62rem] uppercase tracking-[0.12em] ${
        real ? 'bg-bronze/15 text-bronze' : 'bg-panel text-grey'
      }`}
      title={cue.audio?.note}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${real ? 'bg-bronze' : 'bg-faint'}`} />
      {real ? 'Real recording' : 'ElevenLabs reading'}
    </span>
  )
}

/** Plays a version as a timed animatic: the line on screen, its audio if we have it. */
function Animatic({ version, beats, onClose }: { version: FilmVersion; beats: Beat[]; onClose: () => void }) {
  const [now, setNow] = useState(0)
  const [paused, setPaused] = useState(false)
  const audio = useRef<HTMLAudioElement | null>(null)
  const started = useRef(-1)
  const cueIdx = version.cues.findLastIndex((c) => c.t <= now)
  const cue = version.cues[Math.max(0, cueIdx)]

  useEffect(() => {
    if (paused) return
    const t0 = performance.now() - now * 1000
    let raf = 0
    const tick = () => {
      const s = (performance.now() - t0) / 1000
      if (s >= version.runtime) return onClose()
      setNow(s)
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paused])

  useEffect(() => {
    if (cueIdx === started.current) return
    started.current = cueIdx
    audio.current?.pause()
    const src = cue?.audio?.src
    if (src && !paused) {
      audio.current = new Audio(`/film/${src}`)
      audio.current.play().catch(() => {})
    }
  }, [cueIdx, cue, paused])

  useEffect(() => () => audio.current?.pause(), [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      if (e.key === ' ') {
        e.preventDefault()
        setPaused((p) => !p)
      }
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [onClose])

  useEffect(() => {
    if (paused) audio.current?.pause()
    else audio.current?.play().catch(() => {})
  }, [paused])

  const thumb = cue?.footage?.[0]?.replace(/\.(mp4|mov|webm)$/i, '.jpg')
  return (
    <div className="fixed inset-0 z-[100] flex flex-col bg-black text-[#f7f5f0]">
      <div className="relative flex-1 overflow-hidden">
        {thumb && (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={thumb} src={`/film/thumbs/${thumb}`} alt="" className="absolute inset-0 h-full w-full object-cover opacity-45" onError={(e) => (e.currentTarget.style.display = 'none')} />
        )}
        <p className="absolute left-6 top-5 font-mono text-[0.66rem] uppercase tracking-[0.14em] text-[#f7f5f0]/55">
          {tc(now)} · {actOf(cue, beats)} · {cue?.picture}
        </p>
        <div className="absolute inset-x-0 top-1/2 mx-auto w-[min(980px,calc(100%-40px))] -translate-y-1/2 text-center">
          {cue?.kind === 'voice' && (
            <>
              <p className="font-serif text-[clamp(1.4rem,3.2vw,2.6rem)] leading-[1.25] [text-shadow:0_2px_24px_rgba(0,0,0,.6)]">“{cue.line}”</p>
              <p className="fixed bottom-24 left-8 font-mono text-[0.75rem] uppercase tracking-[0.14em] text-[#d9bc86]">
                {cue.speaker} · {cue.year}
              </p>
            </>
          )}
          {cue?.kind !== 'voice' && cue?.card && (
            <p className="font-serif text-[clamp(2.2rem,6vw,5rem)] font-semibold leading-none">{cue.card}</p>
          )}
        </div>
      </div>
      <div className="flex items-center gap-4 border-t border-white/10 px-6 py-4">
        <button type="button" onClick={() => setPaused((p) => !p)} className="rounded-full border border-white/25 px-4 py-2 text-[0.8rem]">
          {paused ? 'Play' : 'Pause'}
        </button>
        <div className="relative h-1 flex-1 rounded-full bg-white/15">
          <div className="absolute inset-y-0 left-0 rounded-full bg-[#d9bc86]" style={{ width: `${(now / version.runtime) * 100}%` }} />
        </div>
        <span className="font-mono text-[0.75rem] tabular-nums text-white/60">
          {tc(now)} / {tc(version.runtime)}
        </span>
        <button type="button" onClick={onClose} className="rounded-full border border-white/25 px-4 py-2 text-[0.8rem]">
          Close
        </button>
      </div>
    </div>
  )
}

export function Screenplay({ versions, beats: sharedBeats }: { versions: FilmVersion[]; beats: Beat[] }) {
  const [vid, setVid] = useState(versions[0]?.id)
  const [playing, setPlaying] = useState(false)
  const [open, setOpen] = useState<number | null>(null)
  const v = versions.find((x) => x.id === vid) ?? versions[0]
  const beats = v?.beats ?? sharedBeats
  const acts = useMemo(() => [...new Set(beats.map((b) => b.act))], [beats])
  const close = useCallback(() => setPlaying(false), [])
  const clip = useRef<HTMLAudioElement | null>(null)

  if (!v) return <p className="text-grey">No versions yet.</p>

  const voices = v.cues.filter((c) => c.kind === 'voice')
  const real = voices.filter((c) => c.audio?.kind === 'real').length
  const speakers = new Set(voices.map((c) => c.speaker)).size
  const words = voices.reduce((n, c) => n + (c.line?.split(/\s+/).length ?? 0), 0)

  const playClip = (c: Cue) => {
    clip.current?.pause()
    if (!c.audio?.src) return
    clip.current = new Audio(`/film/${c.audio.src}`)
    clip.current.play().catch(() => {})
  }

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        {versions.map((x) => (
          <button
            key={x.id}
            type="button"
            onClick={() => setVid(x.id)}
            className={`rounded-full px-5 py-2.5 text-[0.9rem] transition-colors ${x.id === v.id ? 'bg-ink text-on-ink' : 'bg-panel text-ink hover:bg-line'}`}
          >
            {x.title} <span className="ml-1 font-mono text-[0.72rem] opacity-60">{tc(x.runtime)}</span>
          </button>
        ))}
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <div>
          <p className="max-w-[60ch] text-[1.1rem] leading-[1.6]">{v.logline}</p>
          <dl className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              ['Runtime', tc(v.runtime)],
              ['Speakers', String(speakers)],
              ['Real recordings', `${real} of ${voices.length}`],
              ['Spoken words', String(words)],
            ].map(([k, val]) => (
              <div key={k} className="rounded-[18px] bg-panel p-4">
                <dt className="font-mono text-[0.62rem] uppercase tracking-[0.14em] text-faint">{k}</dt>
                <dd className="mt-1 text-[1.5rem] leading-none">{val}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="flex flex-col justify-end gap-3">
          <button type="button" onClick={() => setPlaying(true)} className="rounded-full bg-ink px-6 py-3.5 text-[0.95rem] font-medium text-on-ink">
            ▶ Play the animatic
          </button>
          {v.roughCut && (
            <a href={`/film/${v.roughCut}`} className="rounded-full border border-line px-6 py-3.5 text-center text-[0.95rem]">
              Open the rough cut
            </a>
          )}
        </div>
      </div>

      {v.roughCut && (
        <video controls preload="metadata" src={`/film/${v.roughCut}`} className="mt-8 w-full rounded-[22px] bg-black" />
      )}

      {/* Timeline: each cue sized by its length, toned by act. */}
      <div className="mt-10 flex h-14 w-full overflow-hidden rounded-[14px]">
        {v.cues.map((c, i) => {
          const a = acts.indexOf(actOf(c, beats))
          return (
            <button
              key={i}
              type="button"
              title={`${tc(c.t)} ${c.speaker ?? c.card ?? ''}`}
              onClick={() => {
                setOpen(i)
                document.getElementById(`cue-${i}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' })
              }}
              style={{ flexGrow: c.dur, background: ACT_TONES[a % ACT_TONES.length], opacity: c.kind === 'voice' ? (c.audio?.kind === 'real' ? 1 : 0.7) : 0.35 }}
              className="basis-0 border-r border-paper/40 transition-opacity hover:opacity-100"
            />
          )
        })}
      </div>
      <div className="mt-3 flex flex-wrap gap-4">
        {acts.map((a, i) => (
          <span key={a} className="flex items-center gap-2 font-mono text-[0.66rem] uppercase tracking-[0.12em] text-grey">
            <span className="h-2.5 w-2.5 rounded-sm" style={{ background: ACT_TONES[i % ACT_TONES.length] }} />
            {a}
          </span>
        ))}
      </div>

      <ol className="mt-10 flex flex-col">
        {v.cues.map((c, i) => {
          const act = actOf(c, beats)
          const firstOfAct = i === 0 || actOf(v.cues[i - 1], beats) !== act
          const beat = beats.find((b) => b.id === c.beat)
          const firstOfBeat = i === 0 || v.cues[i - 1].beat !== c.beat
          return (
            <li key={i} id={`cue-${i}`}>
              {firstOfAct && <h2 className="mb-4 mt-12 text-[2rem] leading-none first:mt-0">{act}</h2>}
              {firstOfBeat && beat && (beat.narration ? (
                <div className="mb-3 mt-8 rounded-[18px] border border-bronze/30 bg-bronze/[0.06] px-5 py-4">
                  <p className="font-mono text-[0.62rem] uppercase tracking-[0.14em] text-bronze">Narration · {beat.id}</p>
                  <p className="mt-1.5 max-w-[68ch] font-serif text-[1.15rem] italic leading-[1.5] text-ink/85">{beat.narration}</p>
                  {beat.alternates?.length ? (
                    <details className="mt-3 text-[0.85rem] text-grey">
                      <summary className="cursor-pointer select-none font-mono text-[0.62rem] uppercase tracking-[0.12em]">
                        On the bench · {beat.alternates.length} verified alternate{beat.alternates.length > 1 ? 's' : ''}
                      </summary>
                      <ul className="mt-2 flex flex-col gap-2">
                        {beat.alternates.map((a) => (
                          <li key={a.line}>“{a.line}” <span className="text-faint">— {a.speaker}, {a.year} · {a.source}</span></li>
                        ))}
                      </ul>
                    </details>
                  ) : null}
                </div>
              ) : (
                <p className="mb-2 mt-6 max-w-[70ch] font-mono text-[0.68rem] uppercase leading-[1.6] tracking-[0.12em] text-bronze">
                  Beat {beat.id} · {beat.job}
                </p>
              ))}
              <div
                className={`grid cursor-pointer grid-cols-[56px_1fr] gap-4 border-t border-line py-5 sm:grid-cols-[72px_1fr_220px] ${open === i ? 'bg-panel/60' : ''}`}
                onClick={() => setOpen(open === i ? null : i)}
              >
                <span className="pl-2 font-mono text-[0.8rem] tabular-nums text-faint">{tc(c.t)}</span>
                <div>
                  {c.kind === 'voice' ? (
                    <>
                      <p className="font-serif text-[1.25rem] leading-[1.45]">“{c.line}”</p>
                      <p className="mt-2 text-[0.9rem] text-grey">
                        <span className="text-ink">{c.speaker}</span>
                        {c.role ? `, ${c.role}` : ''} · {c.year}
                      </p>
                    </>
                  ) : (
                    <p className="font-serif text-[1.25rem] italic text-grey">{c.card ? `Title card: ${c.card}` : 'Score only'}</p>
                  )}
                  {open === i && (
                    <div className="mt-4 grid gap-2 text-[0.88rem] leading-[1.55] text-ink/80">
                      {c.source && <p><span className="text-faint">Source · </span>{c.source}</p>}
                      {c.audio?.note && <p><span className="text-faint">Audio · </span>{c.audio.note}</p>}
                      {c.footage?.length ? <p><span className="text-faint">Footage · </span>{c.footage.join(', ')}</p> : null}
                      {c.rights && <p><span className="text-faint">Rights · </span>{c.rights}</p>}
                      {c.audio?.src && (
                        <button type="button" onClick={(e) => { e.stopPropagation(); playClip(c) }} className="mt-1 w-fit rounded-full border border-line px-4 py-1.5 text-[0.82rem]">
                          ▶ Hear this line
                        </button>
                      )}
                    </div>
                  )}
                </div>
                <div className="col-start-2 flex flex-col gap-2 sm:col-start-3">
                  <AudioBadge cue={c} />
                  <p className="text-[0.82rem] leading-[1.45] text-grey">{c.picture}</p>
                  <p className="font-mono text-[0.66rem] text-faint">{c.dur.toFixed(1)}s</p>
                </div>
              </div>
            </li>
          )
        })}
      </ol>

      {playing && <Animatic version={v} beats={beats} onClose={close} />}
    </div>
  )
}
