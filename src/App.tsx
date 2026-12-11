import type { Session } from '@supabase/supabase-js'
import { Header } from './components/Header'
import { NameScreen } from './components/NameScreen'
import { PublishForm } from './components/PublishForm'
import { SessionList } from './components/SessionList'
import { ShareButton } from './components/ShareButton'
import { useAuth } from './hooks/useAuth'
import { useLocalStorage } from './hooks/useLocalStorage'
import { usePlaceSuggestions } from './hooks/usePlaceSuggestions'
import { useStudySessions } from './hooks/useStudySessions'
import { DEFAULT_UNIVERSITY } from './lib/universities'

function App() {
  const { session, loading, displayName, signIn, updateName } = useAuth()

  if (loading) {
    return <div className="min-h-dvh" />
  }

  if (!session) {
    return <NameScreen onSubmit={signIn} />
  }

  return <Home session={session} displayName={displayName} onRename={updateName} />
}

type HomeProps = {
  session: Session
  displayName: string
  onRename: (name: string) => Promise<void>
}

function Home({ session, displayName, onRename }: HomeProps) {
  const userId = session.user.id
  const { sessions, loading, error, publish, join, leave, end } = useStudySessions(userId)
  // La universidad elegida se recuerda entre visitas.
  const [university, setUniversity] = useLocalStorage('estudia-ahora:universidad', DEFAULT_UNIVERSITY as string)
  const placeSuggestions = usePlaceSuggestions(university, sessions)
  const [showAll, setShowAll] = useLocalStorage('estudia-ahora:todas-las-universidades', false)

  return (
    <div className="min-h-dvh">
      <Header displayName={displayName} onRename={onRename} />

      <main className="mx-auto max-w-xl px-4 pt-8 pb-20 sm:pt-12">
        <section className="mb-8">
          <h1 className="font-display text-5xl leading-[1.05] font-bold tracking-tight text-paper sm:text-6xl">
            Nadie debería estudiar solo.
          </h1>
          <p className="mt-3 max-w-md text-xl leading-snug text-dim">
            Publica qué estudias y dónde. Alguien se une en segundos.
          </p>
          <div className="mt-5">
            <ShareButton />
          </div>
        </section>

        <PublishForm
          university={university}
          onUniversityChange={setUniversity}
          placeSuggestions={placeSuggestions}
          onPublish={(input) => publish(input, displayName)}
        />

        <SessionList
          sessions={sessions}
          loading={loading}
          error={error}
          userId={userId}
          university={university}
          showAll={showAll}
          onShowAllChange={setShowAll}
          onJoin={(id) => join(id, displayName)}
          onLeave={leave}
          onEnd={end}
        />
      </main>
    </div>
  )
}

export default App
