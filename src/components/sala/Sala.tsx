import { QRCodeSVG } from 'qrcode.react'
import { useEffect, useRef, useState } from 'react'
import { useActivityFeed } from '../../hooks/useActivityFeed'
import { useAuth } from '../../hooks/useAuth'
import { useNow } from '../../hooks/useNow'
import { useStudySessions } from '../../hooks/useStudySessions'
import { countPeople, subjectColor } from '../../lib/format'
import { PUBLIC_URL, PUBLIC_URL_LABEL } from '../../lib/publicUrl'
import { Lamp } from '../Header'
import { LiveCount } from '../LiveCount'
import { SalaCard } from './SalaCard'

/** Modo sala: tablero en vivo para proyectar en pantalla grande. */
export function Sala() {
  const { session, loading, signIn } = useAuth()
  const [error, setError] = useState<string | null>(null)
  const signingIn = useRef(false)

  // Todo escala con el ancho de la pantalla para leerse desde lejos.
  useEffect(() => {
    const root = document.documentElement
    const previous = root.style.fontSize
    root.style.fontSize = 'clamp(14px, 1.15vw, 34px)'
    document.title = 'Sala en vivo: Nadie debería estudiar solo.'
    return () => {
      root.style.fontSize = previous
    }
  }, [])

  // La pantalla entra sola como usuario anónimo: nadie tiene que escribir nada en el proyector.
  useEffect(() => {
    if (loading || session || signingIn.current) return
    signingIn.current = true
    signIn('Pantalla de sala').catch(() => setError('No se pudo conectar. Revisa la conexión a internet y recarga.'))
  }, [loading, session, signIn])

  if (error) {
    return <p className="grid min-h-dvh place-items-center p-10 text-center text-3xl text-[#ff9aa2]">{error}</p>
  }
  if (!session) return <div className="min-h-dvh" />
  return <Board userId={session.user.id} />
}

function Board({ userId }: { userId: string }) {
  const { sessions, loading } = useStudySessions(userId)
  const now = useNow(10_000)
  const active = sessions.filter((s) => new Date(s.ends_at) > now)
  const activity = useActivityFeed(sessions, loading)

  const [seenAtLoad, setSeenAtLoad] = useState<Set<string> | null>(null)
  if (!loading && seenAtLoad === null) setSeenAtLoad(new Set(sessions.map((s) => s.id)))

  return (
    <div className="flex h-dvh overflow-hidden">
      <main className="flex min-w-0 flex-1 flex-col px-[3vw] pt-[3vh]">
        <header>
          <span className="flex items-center gap-3 font-display text-2xl font-bold text-paper">
            <Lamp />
            Estudia ahora
          </span>
          <h1 className="mt-4 font-display text-6xl leading-none font-bold tracking-tight text-paper">
            Nadie debería estudiar solo.
          </h1>
          <div className="mt-5 min-h-20">{!loading && <LiveCount count={countPeople(active)} size="xl" />}</div>
        </header>

        <section aria-label="Sesiones activas" className="mt-[3vh] min-h-0 flex-1 overflow-hidden pb-[3vh]">
          {loading ? null : active.length === 0 ? (
            <div className="grid h-full place-items-center rounded-[2rem] border-2 border-dashed border-lamp/25 text-center">
              <div>
                <p className="font-display text-5xl font-semibold text-paper">Todavía nadie está estudiando.</p>
                <p className="mt-4 text-3xl text-dim">Escanea el código y publica la primera sesión.</p>
              </div>
            </div>
          ) : (
            <ul className="grid grid-cols-[repeat(auto-fill,minmax(22rem,1fr))] gap-6">
              {active.map((s) => (
                <li key={s.id} className="flex">
                  <SalaCard
                    session={s}
                    now={now}
                    fresh={seenAtLoad !== null && !seenAtLoad.has(s.id)}
                  />
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>

      <aside className="relative flex w-[24rem] shrink-0 flex-col justify-end gap-5 border-l border-white/[0.06] bg-shelf/40 p-8">
        {/* Avisos en vivo: alguien se unió o publicó */}
        <ol aria-live="polite" className="flex flex-1 flex-col justify-start gap-3 overflow-hidden">
          {activity.map((a) => (
            <li
              key={a.id}
              style={{ borderColor: subjectColor(a.subject) }}
              className="animate-toast-in rounded-2xl border-l-4 bg-shelf-2 px-5 py-4 shadow-[0_10px_40px_-15px_rgb(255_193_69/0.5)]"
            >
              <p className="text-xl leading-snug text-paper">
                <strong className="font-bold">{a.name}</strong>{' '}
                {a.kind === 'joined' ? 'se unió a ' : 'empezó a estudiar '}
                <strong className="font-display font-semibold" style={{ color: subjectColor(a.subject) }}>
                  {a.subject}
                </strong>
              </p>
              <p className="mt-1 truncate text-base text-dim">{a.place}</p>
            </li>
          ))}
        </ol>

        <div>
          <p className="font-display text-4xl leading-tight font-bold text-paper">Escanea y únete</p>
          <div className="mt-4 rounded-3xl bg-white p-4">
            <QRCodeSVG
              value={PUBLIC_URL}
              size={640}
              level="M"
              fgColor="#12162a"
              bgColor="#ffffff"
              title={`Código QR para abrir ${PUBLIC_URL_LABEL}`}
              className="h-auto w-full"
            />
          </div>
          <p className="mt-3 text-center text-2xl font-semibold break-all text-lamp">{PUBLIC_URL_LABEL}</p>
        </div>
      </aside>
    </div>
  )
}
