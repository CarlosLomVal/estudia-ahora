import { useEffect, useState } from 'react'
import type { StudySession } from './useStudySessions'

export type Activity = {
  id: string
  kind: 'joined' | 'published'
  name: string
  subject: string
  place: string
  at: number
}

const VISIBLE_MS = 7000
const MAX_ITEMS = 4

function keysOf(sessions: StudySession[]) {
  const keys = new Set<string>()
  for (const s of sessions) {
    keys.add(`s:${s.id}`)
    for (const p of s.participants) keys.add(`p:${s.id}:${p.user_id}`)
  }
  return keys
}

/**
 * Compara cada versión de la lista con la anterior y genera avisos de lo nuevo:
 * alguien publicó una sesión o alguien se unió a una. Lo que ya había al cargar no genera avisos.
 */
export function useActivityFeed(sessions: StudySession[], loading: boolean) {
  const [items, setItems] = useState<Activity[]>([])
  const [known, setKnown] = useState<Set<string> | null>(null)
  const [prevSessions, setPrevSessions] = useState<StudySession[] | null>(null)

  // Se calcula durante el render (sin efecto) cuando cambia la lista.
  if (!loading && sessions !== prevSessions) {
    setPrevSessions(sessions)
    const keys = keysOf(sessions)
    if (known) {
      // Hora de llegada del aviso: solo se calcula cuando la lista cambió, no en cada render.
      // oxlint-disable-next-line react/purity
      const at = Date.now()
      const fresh: Activity[] = []
      for (const s of sessions) {
        if (!known.has(`s:${s.id}`)) {
          fresh.push({ id: `s:${s.id}:${at}`, kind: 'published', name: s.display_name, subject: s.subject, place: s.place, at })
        }
        for (const p of s.participants) {
          if (!known.has(`p:${s.id}:${p.user_id}`)) {
            fresh.push({ id: `p:${s.id}:${p.user_id}:${at}`, kind: 'joined', name: p.display_name, subject: s.subject, place: s.place, at })
          }
        }
      }
      if (fresh.length > 0) setItems((list) => [...fresh, ...list].slice(0, MAX_ITEMS))
    }
    setKnown(keys)
  }

  // Cada aviso desaparece solo después de unos segundos.
  useEffect(() => {
    if (items.length === 0) return
    const oldest = Math.min(...items.map((a) => a.at))
    const id = setTimeout(
      () => setItems((list) => list.filter((a) => Date.now() - a.at < VISIBLE_MS)),
      Math.max(0, oldest + VISIBLE_MS - Date.now()),
    )
    return () => clearTimeout(id)
  }, [items])

  return items
}
