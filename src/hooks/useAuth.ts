import type { Session } from '@supabase/supabase-js'
import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

export const MAX_NAME_LENGTH = 40

export function cleanName(name: string) {
  return name.trim().replace(/\s+/g, ' ').slice(0, MAX_NAME_LENGTH)
}

export function useAuth() {
  const [session, setSession] = useState<Session | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session)
      setLoading(false)
    })

    const { data } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession)
    })
    return () => data.subscription.unsubscribe()
  }, [])

  const displayName: string = session?.user.user_metadata?.display_name ?? ''

  async function signIn(name: string) {
    const { error } = await supabase.auth.signInAnonymously({
      options: { data: { display_name: cleanName(name) } },
    })
    if (error) throw error
  }

  async function updateName(name: string) {
    const { error } = await supabase.auth.updateUser({
      data: { display_name: cleanName(name) },
    })
    if (error) throw error
  }

  return { session, loading, displayName, signIn, updateName }
}
