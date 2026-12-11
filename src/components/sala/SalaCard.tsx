import { useEffect, useState, type CSSProperties } from 'react'
import type { StudySession } from '../../hooks/useStudySessions'
import { formatClock, formatRemaining, subjectColor } from '../../lib/format'

type Props = {
  session: StudySession
  now: Date
  fresh: boolean
}

const FLASH_MS = 5000

export function SalaCard({ session, now, fresh }: Props) {
  const color = subjectColor(session.subject)
  const count = session.participants.length

  // Destello: al llegar la sesión y cada vez que alguien nuevo se une.
  const [initialParticipants] = useState(() => new Set(session.participants.map((p) => p.user_id)))
  const [flashing, setFlashing] = useState(fresh)
  const [prevCount, setPrevCount] = useState(count)
  if (count !== prevCount) {
    setPrevCount(count)
    if (count > prevCount) setFlashing(true)
  }
  useEffect(() => {
    if (!flashing) return
    const id = setTimeout(() => setFlashing(false), FLASH_MS)
    return () => clearTimeout(id)
  }, [flashing, count])
  const someoneJoined = session.participants.some((p) => !initialParticipants.has(p.user_id))

  const endsAt = new Date(session.ends_at)
  const total = endsAt.getTime() - new Date(session.created_at).getTime()
  const left = Math.max(0, endsAt.getTime() - now.getTime())
  const progress = total > 0 ? Math.min(1, left / total) : 0

  return (
    <article
      style={{ '--subject': color } as CSSProperties}
      className={`relative flex flex-col overflow-hidden rounded-3xl border border-white/[0.06] bg-shelf pl-3 outline-3 outline-offset-3 transition-[outline-color] duration-1000 ${
        flashing ? 'outline-lamp/80' : 'outline-transparent'
      } ${fresh ? 'animate-lamp-on' : ''}`}
    >
      <div aria-hidden className="absolute inset-y-0 left-0 w-3 bg-(--subject)" />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-y-0 left-0 w-40 bg-linear-to-r from-(--subject)/12 to-transparent"
      />

      <div className="relative flex flex-1 flex-col p-6">
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-display text-4xl leading-tight font-semibold text-(--subject) break-words">
            {session.subject}
          </h3>
          {flashing && (
            <span className="mt-1 shrink-0 animate-pulse rounded-full bg-lamp px-3 py-1 font-bold text-ink">
              {someoneJoined ? 'Se unió alguien' : 'Nueva'}
            </span>
          )}
        </div>

        <p className="mt-2 text-2xl text-paper">
          {session.place}
          {session.university && (
            <span className="ml-3 inline-block rounded-lg bg-white/[0.07] px-2 py-0.5 align-[0.15em] text-lg font-semibold text-dim">
              {session.university}
            </span>
          )}
        </p>

        {session.note && <p className="mt-2 font-display text-xl text-dim italic">{session.note}</p>}

        <ul className="mt-4 flex flex-wrap gap-2" aria-label="Quiénes están estudiando">
          <li className="rounded-full bg-(--subject)/15 px-3.5 py-1.5 text-lg font-semibold text-(--subject)">
            {session.display_name}
          </li>
          {session.participants.map((p) => (
            <li
              key={p.user_id}
              className={`rounded-full bg-shelf-2 px-3.5 py-1.5 text-lg font-semibold text-paper ${
                initialParticipants.has(p.user_id) ? '' : 'animate-lamp-on'
              }`}
            >
              {p.display_name}
            </li>
          ))}
        </ul>

        <div className="mt-auto pt-5">
          <div className="flex items-baseline justify-between gap-2 text-lg">
            <span className="font-semibold text-paper">{formatRemaining(endsAt, now)}</span>
            <span className="text-dim">hasta las {formatClock(endsAt)}</span>
          </div>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
            <div
              className="h-full rounded-full bg-(--subject) transition-[width] duration-1000 ease-linear"
              style={{ width: `${progress * 100}%` }}
            />
          </div>
        </div>
      </div>
    </article>
  )
}
