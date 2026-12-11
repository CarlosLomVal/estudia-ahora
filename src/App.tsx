import { Header } from './components/Header'
import { NameScreen } from './components/NameScreen'
import { useAuth } from './hooks/useAuth'

function App() {
  const { session, loading, displayName, signIn, updateName } = useAuth()

  if (loading) {
    return <div className="min-h-screen bg-slate-50" />
  }

  if (!session) {
    return <NameScreen onSubmit={signIn} />
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Header displayName={displayName} onRename={updateName} />
      <main className="mx-auto max-w-3xl px-4 py-10 text-center text-slate-600">
        Aquí aparecerán las sesiones de estudio en vivo.
      </main>
    </div>
  )
}

export default App
