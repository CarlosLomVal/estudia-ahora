import type { StudySession } from '../hooks/useStudySessions'
import { normalizeText } from './universities'

// Color propio por materia: la misma materia siempre tiene el mismo color,
// la publique quien la publique ("Cálculo" y "calculo " cuentan igual).
const SUBJECT_COLORS = [
  '#ff7a85', // coral
  '#5ed3b8', // verde agua
  '#7fa2ff', // cobalto
  '#c59bff', // violeta
  '#a6d96a', // musgo
  '#ff9ecf', // rosa
  '#6fd0f5', // cielo
]

export function subjectColor(subject: string) {
  let hash = 0
  for (const char of normalizeText(subject)) {
    hash = (hash * 31 + char.charCodeAt(0)) >>> 0
  }
  return SUBJECT_COLORS[hash % SUBJECT_COLORS.length]
}

export function formatRemaining(endsAt: Date, now: Date) {
  const minutes = Math.max(1, Math.round((endsAt.getTime() - now.getTime()) / 60_000))
  if (minutes < 60) return `Quedan ${minutes} min`
  const hours = Math.floor(minutes / 60)
  const rest = minutes % 60
  return rest === 0 ? `Quedan ${hours} h` : `Quedan ${hours} h ${rest} min`
}

export function formatClock(date: Date) {
  return date.toLocaleTimeString('es-MX', { hour: 'numeric', minute: '2-digit' })
}

/** Personas distintas estudiando: quienes publicaron más quienes se unieron (sin contar dos veces). */
export function countPeople(sessions: StudySession[]) {
  const people = new Set<string>()
  for (const s of sessions) {
    people.add(s.user_id)
    for (const p of s.participants) people.add(p.user_id)
  }
  return people.size
}
