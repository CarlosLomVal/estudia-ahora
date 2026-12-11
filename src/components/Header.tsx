import { useState, type FormEvent } from 'react'
import { MAX_NAME_LENGTH, cleanName } from '../hooks/useAuth'

type Props = {
  displayName: string
  onRename: (name: string) => Promise<void>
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
      setError('No se pudo guardar')
    } finally {
      setSaving(false)
    }
  }

  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-3xl items-center justify-between gap-4 px-4 py-3">
        <span className="font-bold text-slate-900">Estudia ahora</span>

        {editing ? (
          <form onSubmit={handleSubmit} className="flex items-center gap-2">
            <input
              autoFocus
              aria-label="Tu nombre"
              maxLength={MAX_NAME_LENGTH}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => e.key === 'Escape' && setEditing(false)}
              className="w-40 rounded-lg border border-slate-300 px-2 py-1 text-sm outline-none focus:border-indigo-500"
            />
            <button
              type="submit"
              disabled={!cleanName(draft) || saving}
              className="rounded-lg bg-indigo-600 px-3 py-1 text-sm font-medium text-white disabled:opacity-50"
            >
              Guardar
            </button>
            <button
              type="button"
              onClick={() => setEditing(false)}
              className="text-sm text-slate-500 hover:text-slate-700"
            >
              Cancelar
            </button>
            {error && <span className="text-sm text-red-600">{error}</span>}
          </form>
        ) : (
          <div className="flex items-center gap-2 text-sm">
            <span className="text-slate-600">
              Hola, <strong className="text-slate-900">{displayName}</strong>
            </span>
            <button onClick={startEditing} className="text-indigo-600 hover:underline">
              Cambiar nombre
            </button>
          </div>
        )}
      </div>
    </header>
  )
}
