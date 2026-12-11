import { useState } from 'react'
import { useNow } from '../hooks/useNow'
import type { StudySession } from '../hooks/useStudySessions'
import { SessionCard } from './SessionCard'

type Props = {
  sessions: StudySession[]
  loading: boolean
  error: string | null
  userId: string
  onJoin: (sessionId: string) => Promise<void>
  onLeave: (sessionId: string) => Promise<void>
  onEnd: (sessionId: string) => Promise<void>
}

export function SessionList({ sessions, loading, error, userId, onJoin, onLeave, onEnd }: Props) {
  const now = useNow()
  const active = sessions.filter((s) => new Date(s.ends_at) > now)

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
        {!loading && active.length > 0 && (
          <span className="flex items-center gap-2 text-sm text-dim">
            <span aria-hidden className="relative flex size-2">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-lamp opacity-60" />
              <span className="relative inline-flex size-2 rounded-full bg-lamp" />
            </span>
            En vivo
          </span>
        )}
      </div>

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
      ) : active.length === 0 ? (
        <div className="mt-5 rounded-2xl border border-dashed border-white/10 px-6 py-10 text-center">
          <p className="font-display text-xl text-paper">Nadie está estudiando en este momento.</p>
          <p className="mt-2 text-dim">Publica tu sesión y sé la primera luz encendida.</p>
        </div>
      ) : (
        <ul className="mt-5 space-y-4">
          {active.map((s) => (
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
