import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

export type Participant = {
  session_id: string
  user_id: string
  display_name: string
  joined_at: string
}

export type StudySession = {
  id: string
  user_id: string
  display_name: string
  subject: string
  university: string | null
  place: string
  ends_at: string
  note: string | null
  created_at: string
  participants: Participant[]
}

type SessionRow = Omit<StudySession, 'participants'>

export type NewSession = {
  subject: string
  university: string
  place: string
  minutes: number
  note: string
}

// ----- Actualizaciones de estado idempotentes (llegan por Realtime y por la propia acción) -----

function upsertSession(list: StudySession[], row: SessionRow): StudySession[] {
  const existing = list.find((s) => s.id === row.id)
  const merged: StudySession = { ...row, participants: existing?.participants ?? [] }
  const rest = list.filter((s) => s.id !== row.id)
  return [merged, ...rest].sort((a, b) => b.created_at.localeCompare(a.created_at))
}

function addParticipant(list: StudySession[], p: Participant): StudySession[] {
  return list.map((s) =>
    s.id !== p.session_id || s.participants.some((x) => x.user_id === p.user_id)
      ? s
      : { ...s, participants: [...s.participants, p] },
  )
}

function removeParticipant(list: StudySession[], sessionId: string, userId: string): StudySession[] {
  return list.map((s) =>
    s.id !== sessionId ? s : { ...s, participants: s.participants.filter((x) => x.user_id !== userId) },
  )
}

export function useStudySessions(userId: string) {
  const [sessions, setSessions] = useState<StudySession[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchAll = useCallback(async () => {
    const { data, error } = await supabase
      .from('study_sessions')
      .select('*, participants:session_participants(*)')
      .gt('ends_at', new Date().toISOString())
      .order('created_at', { ascending: false })

    if (error) {
      setError('No se pudo cargar la lista. Revisa tu conexión.')
    } else {
      setSessions(data as StudySession[])
      setError(null)
    }
    setLoading(false)
  }, [])

  useEffect(() => {
    // Nombre único por montaje: evita choques con StrictMode y reconexiones.
    const channel = supabase
      .channel(`estudiando-ahora-${crypto.randomUUID()}`)
      .on<SessionRow>('postgres_changes', { event: 'INSERT', schema: 'public', table: 'study_sessions' }, (payload) =>
        setSessions((list) => upsertSession(list, payload.new)),
      )
      .on<SessionRow>('postgres_changes', { event: 'DELETE', schema: 'public', table: 'study_sessions' }, (payload) =>
        setSessions((list) => list.filter((s) => s.id !== payload.old.id)),
      )
      .on<Participant>(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'session_participants' },
        (payload) => setSessions((list) => addParticipant(list, payload.new)),
      )
      .on<Participant>(
        'postgres_changes',
        { event: 'DELETE', schema: 'public', table: 'session_participants' },
        (payload) => {
          const { session_id, user_id } = payload.old
          if (session_id && user_id) setSessions((list) => removeParticipant(list, session_id, user_id))
        },
      )
      .subscribe((status) => {
        // Al (re)conectar traemos todo, por si se perdió algo mientras no había conexión.
        if (status === 'SUBSCRIBED') fetchAll()
      })

    // En el celular la pestaña se duerme: al volver, ponemos la lista al día.
    const onVisible = () => {
      if (document.visibilityState === 'visible') fetchAll()
    }
    document.addEventListener('visibilitychange', onVisible)

    return () => {
      document.removeEventListener('visibilitychange', onVisible)
      supabase.removeChannel(channel)
    }
  }, [fetchAll])

  async function publish(input: NewSession, displayName: string) {
    const endsAt = new Date(Date.now() + input.minutes * 60_000)
    const { data, error } = await supabase
      .from('study_sessions')
      .insert({
        display_name: displayName,
        subject: input.subject.trim(),
        university: input.university.trim().replace(/\s+/g, ' '),
        place: input.place.trim(),
        ends_at: endsAt.toISOString(),
        note: input.note.trim() || null,
      })
      .select()
      .single()
    if (error) throw error
    setSessions((list) => upsertSession(list, data as SessionRow))
  }

  async function join(sessionId: string, displayName: string) {
    const { data, error } = await supabase
      .from('session_participants')
      .insert({ session_id: sessionId, display_name: displayName })
      .select()
      .single()
    if (error) throw error
    setSessions((list) => addParticipant(list, data as Participant))
  }

  async function leave(sessionId: string) {
    const { error } = await supabase
      .from('session_participants')
      .delete()
      .eq('session_id', sessionId)
      .eq('user_id', userId)
    if (error) throw error
    setSessions((list) => removeParticipant(list, sessionId, userId))
  }

  async function end(sessionId: string) {
    const { error } = await supabase.from('study_sessions').delete().eq('id', sessionId)
    if (error) throw error
    setSessions((list) => list.filter((s) => s.id !== sessionId))
  }

  return { sessions, loading, error, publish, join, leave, end }
}
