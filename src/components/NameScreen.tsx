import { useState, type FormEvent } from 'react'
import { MAX_NAME_LENGTH, cleanName } from '../hooks/useAuth'
import { Lamp } from './Header'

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
      setError('No se pudo entrar. Revisa tu conexión e inténtalo otra vez.')
      setSending(false)
    }
  }

  return (
    <main className="flex min-h-dvh flex-col justify-center px-6 py-12">
      <form onSubmit={handleSubmit} className="mx-auto w-full max-w-sm">
        <span className="flex items-center gap-2.5 font-display text-lg font-bold text-paper">
          <Lamp />
          Estudia ahora
        </span>
        <h1 className="mt-10 font-display text-5xl leading-[1.05] font-bold tracking-tight text-paper">
          Nadie debería estudiar solo.
        </h1>
        <p className="mt-4 text-xl leading-snug text-dim">
          Publica qué estudias y dónde. Alguien se une en segundos.
        </p>

        <label htmlFor="name" className="mt-12 block font-display text-3xl font-semibold text-paper">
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
          className="mt-4 w-full rounded-2xl border border-white/10 bg-shelf-2 px-5 py-4 text-xl text-paper placeholder:text-dim/60 outline-none transition focus:border-lamp/70 focus:ring-2 focus:ring-lamp/25"
        />
        <button
          type="submit"
          disabled={!cleanName(name) || sending}
          className="mt-4 w-full rounded-2xl bg-lamp px-4 py-4 text-xl font-bold text-ink shadow-[0_8px_30px_-10px_rgb(255_193_69/0.6)] transition hover:bg-lamp-deep disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none"
        >
          {sending ? 'Entrando…' : 'Entrar'}
        </button>
        <p className="mt-4 text-sm text-dim">Sin correo ni contraseña. Solo tu nombre.</p>
        {error && (
          <p role="alert" className="mt-3 text-sm text-[#ff9aa2]">
            {error}
          </p>
        )}
      </form>
    </main>
  )
}
