import { useState, type FormEvent } from 'react'
import { MAX_NAME_LENGTH, cleanName } from '../hooks/useAuth'

type Props = {
  onSubmit: (name: string) => Promise<void>
}

export function NameScreen({ onSubmit }: Props) {
  const [name, setName] = useState('')
  const [sending, setSending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!cleanName(name)) return
    setSending(true)
    setError(null)
    try {
      await onSubmit(name)
    } catch {
      setError('No pudimos entrar. Intenta de nuevo.')
      setSending(false)
    }
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-slate-50 p-6">
      <form onSubmit={handleSubmit} className="w-full max-w-sm text-center">
        <h1 className="text-3xl font-bold text-slate-900">Estudia con alguien ahora</h1>
        <p className="mt-2 text-slate-600">Publica qué estás estudiando y dónde. Quien quiera, se une.</p>

        <label htmlFor="name" className="mt-10 block text-xl font-semibold text-slate-800">
          ¿Cómo te llamas?
        </label>
        <input
          id="name"
          autoFocus
          autoComplete="given-name"
          maxLength={MAX_NAME_LENGTH}
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Tu nombre"
          className="mt-3 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-lg text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
        />
        <button
          type="submit"
          disabled={!cleanName(name) || sending}
          className="mt-4 w-full rounded-xl bg-indigo-600 px-4 py-3 text-lg font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {sending ? 'Entrando…' : 'Entrar'}
        </button>
        {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
      </form>
    </main>
  )
}
