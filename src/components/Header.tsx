import { useState, type FormEvent } from 'react'
import { MAX_NAME_LENGTH, cleanName } from '../hooks/useAuth'

type Props = {
  displayName: string
  onRename: (name: string) => Promise<void>
}

export function Lamp({ className = '' }: { className?: string }) {
  return (
    <span aria-hidden className={`relative inline-flex size-3 ${className}`}>
      <span className="absolute -inset-2 rounded-full bg-lamp/30 blur-md" />
      <span className="relative size-3 rounded-full bg-lamp" />
    </span>
  )
}

export function Header({ displayName, onRename }: Props) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(displayName)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  function startEditing() {
    setDraft(displayName)
    setError(null)
    setEditing(true)
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!cleanName(draft)) return
    setSaving(true)
    setError(null)
    try {
      await onRename(draft)
      setEditing(false)
    } catch {
      setError('No se pudo guardar el nombre.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <header className="sticky top-0 z-10 border-b border-white/[0.06] bg-ink/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-xl items-center justify-between gap-3 px-4 py-3">
        <span className="flex shrink-0 items-center gap-2.5 font-display text-lg font-bold whitespace-nowrap text-paper">
          <Lamp />
          Estudia ahora
        </span>

        {editing ? (
          <form onSubmit={handleSubmit} className="flex min-w-0 items-center gap-2">
            <input
              autoFocus
              aria-label="Tu nombre"
              maxLength={MAX_NAME_LENGTH}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => e.key === 'Escape' && setEditing(false)}
              className="w-32 min-w-0 rounded-lg border border-white/10 bg-shelf-2 px-2.5 py-1.5 text-paper outline-none focus:border-lamp/70 sm:w-40"
            />
            <button
              type="submit"
              disabled={!cleanName(draft) || saving}
              className="rounded-lg bg-lamp px-3 py-1.5 text-sm font-bold text-ink disabled:opacity-50"
            >
              Guardar
            </button>
            <button
              type="button"
              onClick={() => setEditing(false)}
              aria-label="Cancelar"
              className="px-1 text-xl leading-none text-dim hover:text-paper"
            >
              ×
            </button>
          </form>
        ) : (
          <button
            onClick={startEditing}
            title="Cambiar nombre"
            className="group flex min-w-0 items-center gap-2 rounded-full bg-shelf py-1.5 pr-3 pl-1.5 text-paper transition hover:bg-shelf-2"
          >
            <span className="grid size-7 shrink-0 place-items-center rounded-full bg-lamp/15 font-bold text-lamp">
              {displayName.charAt(0).toUpperCase()}
            </span>
            <span className="truncate font-semibold">{displayName}</span>
            <svg aria-hidden viewBox="0 0 20 20" className="size-4 shrink-0 fill-dim group-hover:fill-lamp">
              <path d="M13.6 2.6a2 2 0 0 1 2.8 0l1 1a2 2 0 0 1 0 2.8l-9.3 9.3-4 1.1a.6.6 0 0 1-.8-.7l1.1-4.1 9.2-9.4Z" />
            </svg>
            <span className="sr-only">Cambiar nombre</span>
          </button>
        )}
      </div>
      {error && <p className="mx-auto max-w-xl px-4 pb-2 text-sm text-[#ff9aa2]">{error}</p>}
    </header>
  )
}
