import { useEffect, useMemo, useState } from 'react'
import { supabase } from '../lib/supabase'
import { normalizeText, sameUniversity } from '../lib/universities'
import type { StudySession } from './useStudySessions'

/** Escapa los comodines de ILIKE para comparar el texto tal cual, sin importar mayúsculas. */
function escapeLike(text: string) {
  return text.replace(/[\\%_]/g, (c) => `\\${c}`)
}

/**
 * Lugares que otras sesiones de la misma universidad ya usaron (incluidas las que ya terminaron),
 * más los de las sesiones activas que llegan en vivo. Sin repetidos, los más recientes primero.
 */
export function usePlaceSuggestions(university: string, liveSessions: StudySession[]) {
  const [stored, setStored] = useState<{ university: string; places: string[] }>({ university: '', places: [] })
  const target = university.trim()

  useEffect(() => {
    if (!target) return
    let cancelled = false
    // Pequeña espera para no consultar con cada tecla cuando se escribe "Otra".
    const id = setTimeout(async () => {
      const { data } = await supabase
        .from('study_sessions')
        .select('place')
        .ilike('university', escapeLike(target))
        .order('created_at', { ascending: false })
        .limit(300)
      if (!cancelled && data) setStored({ university: target, places: data.map((r) => r.place) })
    }, 250)
    return () => {
      cancelled = true
      clearTimeout(id)
    }
  }, [target])

  return useMemo(() => {
    if (!target) return []
    const live = liveSessions.filter((s) => sameUniversity(s.university, target)).map((s) => s.place)
    const fromDb = sameUniversity(stored.university, target) ? stored.places : []
    const seen = new Set<string>()
    const result: string[] = []
    for (const place of [...live, ...fromDb]) {
      const key = normalizeText(place)
      if (key && !seen.has(key)) {
        seen.add(key)
        result.push(place.trim())
      }
    }
    return result
  }, [target, liveSessions, stored])
}

/** Filtra sugerencias por lo que se va escribiendo (sin importar acentos ni mayúsculas). */
export function matchPlaces(suggestions: string[], typed: string, max = 6) {
  const q = normalizeText(typed)
  if (!q) return suggestions.slice(0, max)
  return suggestions
    .filter((p) => {
      const n = normalizeText(p)
      return n.includes(q) && n !== q
    })
    .slice(0, max)
}
