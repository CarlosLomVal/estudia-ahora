import { useEffect, useState, type CSSProperties } from 'react'
import { formatClock, formatRemaining, subjectColor } from '../lib/format'
import type { StudySession } from '../hooks/useStudySessions'

type Props = {
  session: StudySession
  userId: string
  now: Date
  fresh: boolean
  onJoin: () => Promise<void>
  onLeave: () => Promise<void>
  onEnd: () => Promise<void>
}

const HIGHLIGHT_MS = 6000

export function SessionCard({ session, userId, now, fresh, onJoin, onLeave, onEnd }: Props) {
  const [busy, setBusy] = useState(false)

  // Una sesión que llega en vivo se resalta unos segundos para que se note.
  const [highlighted, setHighlighted] = useState(fresh)
  useEffect(() => {
    if (!fresh) return
    const id = setTimeout(() => setHighlighted(false), HIGHLIGHT_MS)
    return () => clearTimeout(id)
  }, [fresh])
  const [error, setError] = useState<string | null>(null)

  const color = subjectColor(session.subject)
  const isOwner = session.user_id === userId
  const joined = session.participants.some((p) => p.user_id === userId)
  const count = session.participants.length

  // Lo que ya estaba al cargar no se anima; solo lo que llega después.
  const [initialCount] = useState(count)
  const [initialParticipants] = useState(() => new Set(session.participants.map((p) => p.user_id)))

  const endsAt = new Date(session.ends_at)
  const total = endsAt.getTime() - new Date(session.created_at).getTime()
  const left = Math.max(0, endsAt.getTime() - now.getTime())
  const progress = total > 0 ? Math.min(1, left / total) : 0

  async function run(action: () => Promise<void>, failMessage: string) {
    setBusy(true)
    setError(null)
    try {
      await action()
    } catch {
      setError(failMessage)
    } finally {
      setBusy(false)
    }
  }

  return (
    <article
      style={{ '--subject': color } as CSSProperties}
      className={`relative overflow-hidden rounded-2xl border bg-shelf pl-5 outline-2 outline-offset-2 transition-[outline-color] duration-1000 ${
        highlighted ? 'outline-lamp/80' : 'outline-transparent'
      } ${
        joined ? 'border-lamp/40' : 'border-white/[0.06]'
      } ${fresh ? 'animate-lamp-on' : ''}`}
    >
      {/* Lomo del libro: el color de la materia */}
      <div aria-hidden className="absolute inset-y-0 left-0 w-2 bg-(--subject)" />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-y-0 left-0 w-24 bg-linear-to-r from-(--subject)/12 to-transparent"
      />

      <div className="relative p-4 pl-2 sm:p-5 sm:pl-3">
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-display text-[1.75rem] leading-tight font-semibold text-(--subject) break-words">
            {session.subject}
          </h3>
          {highlighted && !joined && (
            <span className="mt-1.5 shrink-0 animate-pulse rounded-full bg-lamp px-2.5 py-1 text-xs font-bold text-ink">
              Nueva
            </span>
          )}
          {joined && (
            <span className="mt-1.5 shrink-0 rounded-full bg-lamp/15 px-2.5 py-1 text-xs font-bold text-lamp">
              Estás dentro
            </span>
          )}
        </div>

        <p className="mt-1 flex items-start gap-1.5 text-lg text-paper">
          <svg aria-hidden viewBox="0 0 20 20" className="mt-1 size-4 shrink-0 fill-dim">
            <path d="M10 1.5a6 6 0 0 0-6 6c0 4.3 5.1 10.2 5.4 10.5a.8.8 0 0 0 1.2 0c.3-.3 5.4-6.2 5.4-10.5a6 6 0 0 0-6-6Zm0 8.3a2.3 2.3 0 1 1 0-4.6 2.3 2.3 0 0 1 0 4.6Z" />
          </svg>
          <span className="break-words">
            {session.place}
            {session.university && (
              <span className="ml-2 inline-block rounded-md bg-white/[0.07] px-1.5 py-0.5 align-[0.1em] text-sm font-semibold text-dim">
                {session.university}
              </span>
            )}
          </span>
        </p>

        <p className="mt-1 text-dim">
          {isOwner ? 'Publicada por ti' : `Publicada por ${session.display_name}`}
        </p>

        {session.note && (
          <p className="mt-3 border-l-2 border-white/10 pl-3 font-display text-dim italic">{session.note}</p>
        )}

        {/* La vela: se consume conforme se acerca la hora de terminar */}
        <div className="mt-4">
          <div className="flex items-baseline justify-between gap-2 text-sm">
            <span className="font-semibold text-paper">{formatRemaining(endsAt, now)}</span>
            <span className="text-dim">hasta las {formatClock(endsAt)}</span>
          </div>
          <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-white/[0.06]">
            <div
              className="h-full rounded-full bg-(--subject) transition-[width] duration-1000 ease-linear"
              style={{ width: `${progress * 100}%` }}
            />
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between gap-3">
          {count === 0 ? (
            <p className="text-dim">Nadie se ha unido aún</p>
          ) : (
            <p className="text-dim">
              <span key={count} className={`inline-block font-bold text-paper ${count !== initialCount ? 'animate-pop' : ''}`}>
                {count}
              </span>{' '}
              {count === 1 ? 'persona se unió' : 'personas se unieron'}
            </p>
          )}

          {isOwner ? (
            <button
              disabled={busy}
              onClick={() => run(onEnd, 'No se pudo terminar la sesión.')}
              className="rounded-xl px-3 py-2 text-sm font-semibold text-dim transition hover:bg-white/5 hover:text-paper disabled:opacity-50"
            >
              Terminar
            </button>
          ) : joined ? (
            <button
              disabled={busy}
              onClick={() => run(onLeave, 'No se pudo salir. Inténtalo otra vez.')}
              className="rounded-xl border border-white/15 px-5 py-2.5 font-bold text-paper transition hover:border-white/30 disabled:opacity-50"
            >
              Salir
            </button>
          ) : (
            <button
              disabled={busy}
              onClick={() => run(onJoin, 'No se pudo unir. Inténtalo otra vez.')}
              className="rounded-xl bg-lamp px-5 py-2.5 font-bold text-ink transition hover:bg-lamp-deep active:scale-[0.98] disabled:opacity-50"
            >
              Unirme
            </button>
          )}
        </div>

        {isOwner && count > 0 && (
          <ul className="mt-3 flex flex-wrap gap-2" aria-label="Quiénes se unieron">
            {session.participants.map((p) => (
              <li
                key={p.user_id}
                className={`rounded-full bg-shelf-2 px-3 py-1 text-sm font-semibold text-paper ${initialParticipants.has(p.user_id) ? '' : 'animate-lamp-on'}`}
              >
                {p.display_name}
              </li>
            ))}
          </ul>
        )}

        {error && (
          <p role="alert" className="mt-2 text-sm text-[#ff9aa2]">
            {error}
          </p>
        )}
      </div>
    </article>
  )
}
