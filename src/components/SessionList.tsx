import { useState } from 'react'
import { useNow } from '../hooks/useNow'
import type { StudySession } from '../hooks/useStudySessions'
import { sameUniversity } from '../lib/universities'
import { SessionCard } from './SessionCard'

type Props = {
  sessions: StudySession[]
  loading: boolean
  error: string | null
  userId: string
  university: string
  showAll: boolean
  onShowAllChange: (showAll: boolean) => void
  onJoin: (sessionId: string) => Promise<void>
  onLeave: (sessionId: string) => Promise<void>
  onEnd: (sessionId: string) => Promise<void>
}

export function SessionList({
  sessions,
  loading,
  error,
  userId,
  university,
  showAll,
  onShowAllChange,
  onJoin,
  onLeave,
  onEnd,
}: Props) {
  const now = useNow()
  const active = sessions.filter((s) => new Date(s.ends_at) > now)

  // El filtro es solo del lado del cliente: Realtime sigue recibiendo todo.
  const myUniversity = university.trim()
  const filtering = !showAll && myUniversity !== ''
  const visible = filtering ? active.filter((s) => sameUniversity(s.university, myUniversity)) : active
  const elsewhere = active.length - visible.length

  // Las sesiones que ya estaban al cargar no se animan; las que llegan después, sí.
  const [seenAtLoad, setSeenAtLoad] = useState<Set<string> | null>(null)
  if (!loading && seenAtLoad === null) {
    setSeenAtLoad(new Set(sessions.map((s) => s.id)))
  }

  return (
    <section aria-labelledby="estudiando-ahora" className="mt-12">
      <div className="flex items-baseline justify-between gap-3">
        <h2 id="estudiando-ahora" className="font-display text-3xl font-semibold text-paper">
          Estudiando ahora
        </h2>
        {!loading && visible.length > 0 && (
          <span className="flex items-center gap-2 text-sm text-dim">
            <span aria-hidden className="relative flex size-2">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-lamp opacity-60" />
              <span className="relative inline-flex size-2 rounded-full bg-lamp" />
            </span>
            En vivo
          </span>
        )}
      </div>

      {myUniversity && (
        <div role="group" aria-label="Qué sesiones mostrar" className="mt-4 flex gap-1 rounded-2xl bg-shelf p-1">
          {[
            { all: false, label: `Solo ${myUniversity}` },
            { all: true, label: 'Todas las universidades' },
          ].map((opt) => {
            const selected = showAll === opt.all
            return (
              <button
                key={String(opt.all)}
                aria-pressed={selected}
                onClick={() => onShowAllChange(opt.all)}
                className={`truncate rounded-xl px-3 py-2.5 font-semibold whitespace-nowrap transition ${
                  opt.all ? 'flex-1' : 'max-w-[45%] shrink-0 sm:flex-1'
                } ${
                  selected ? 'bg-shelf-2 text-lamp shadow-sm' : 'text-dim hover:text-paper'
                }`}
              >
                {opt.label}
              </button>
            )
          })}
        </div>
      )}

      {error && (
        <p role="alert" className="mt-4 rounded-xl bg-[#ff7a85]/10 px-4 py-3 text-[#ff9aa2]">
          {error}
        </p>
      )}

      {loading ? (
        <div className="mt-5 space-y-4" aria-label="Cargando sesiones">
          {[0, 1].map((i) => (
            <div key={i} className="h-44 animate-pulse rounded-2xl bg-shelf" />
          ))}
        </div>
      ) : visible.length === 0 ? (
        <div className="mt-5 rounded-2xl border border-dashed border-white/10 px-6 py-10 text-center">
          <p className="font-display text-xl text-paper">
            {filtering ? `Nadie está estudiando en ${myUniversity} en este momento.` : 'Nadie está estudiando en este momento.'}
          </p>
          <p className="mt-2 text-dim">Publica tu sesión y sé la primera luz encendida.</p>
          {filtering && elsewhere > 0 && (
            <button
              onClick={() => onShowAllChange(true)}
              className="mt-4 rounded-xl border border-white/15 px-4 py-2 font-semibold text-paper transition hover:border-lamp/50 hover:text-lamp"
            >
              {elsewhere === 1 ? 'Ver 1 sesión en otra universidad' : `Ver ${elsewhere} sesiones en otras universidades`}
            </button>
          )}
        </div>
      ) : (
        <ul className="mt-5 space-y-4">
          {visible.map((s) => (
            <li key={s.id}>
              <SessionCard
                session={s}
                userId={userId}
                now={now}
                fresh={seenAtLoad !== null && !seenAtLoad.has(s.id)}
                onJoin={() => onJoin(s.id)}
                onLeave={() => onLeave(s.id)}
                onEnd={() => onEnd(s.id)}
              />
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
