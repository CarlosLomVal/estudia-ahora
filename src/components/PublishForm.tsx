import { useState, type FormEvent } from 'react'
import type { NewSession } from '../hooks/useStudySessions'
import { matchPlaces } from '../hooks/usePlaceSuggestions'
import { OTHER, UNIVERSITIES, isListedUniversity } from '../lib/universities'

const DURATIONS = [
  { minutes: 30, label: '30 min' },
  { minutes: 60, label: '1 h' },
  { minutes: 120, label: '2 h' },
]

type Props = {
  university: string
  onUniversityChange: (university: string) => void
  placeSuggestions: string[]
  onPublish: (input: NewSession) => Promise<void>
}

const fieldClass =
  'mt-1.5 w-full rounded-xl border border-white/10 bg-shelf-2 px-4 py-3 text-lg text-paper placeholder:text-dim/60 outline-none transition focus:border-lamp/70 focus:ring-2 focus:ring-lamp/25'

export function PublishForm({ university, onUniversityChange, placeSuggestions, onPublish }: Props) {
  const [subject, setSubject] = useState('')
  const [place, setPlace] = useState('')
  const [minutes, setMinutes] = useState(60)
  const [note, setNote] = useState('')
  const [sending, setSending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // "Otra": al volver, si la universidad recordada no está en la lista, se abre el texto libre.
  const [isOther, setIsOther] = useState(() => !isListedUniversity(university))

  const matches = matchPlaces(placeSuggestions, place)

  const canSubmit = subject.trim() !== '' && university.trim() !== '' && place.trim() !== '' && !sending

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!canSubmit) return
    setSending(true)
    setError(null)
    try {
      await onPublish({ subject, university, place, minutes, note })
      setSubject('')
      setPlace('')
      setNote('')
      setMinutes(60)
    } catch {
      setError('No se pudo publicar. Revisa tu conexión e inténtalo otra vez.')
    } finally {
      setSending(false)
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-3xl border border-white/[0.06] bg-shelf p-5 shadow-[0_20px_60px_-30px_rgb(0_0_0/0.8)] sm:p-6"
    >
      <h2 className="font-display text-2xl font-semibold text-paper">¿Qué estás estudiando?</h2>

      <div className="mt-4 space-y-4">
        <label className="block">
          <span className="text-sm font-semibold text-dim">Materia</span>
          <input
            id="subject"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            maxLength={60}
            placeholder="Cálculo II"
            autoComplete="off"
            className={fieldClass}
          />
        </label>

        <div>
          <label htmlFor="university" className="text-sm font-semibold text-dim">
            Universidad
          </label>
          <div className="relative">
            <select
              id="university"
              value={isOther ? OTHER : university}
              onChange={(e) => {
                const other = e.target.value === OTHER
                setIsOther(other)
                onUniversityChange(other ? '' : e.target.value)
              }}
              className={`${fieldClass} appearance-none pr-10`}
            >
              {UNIVERSITIES.map((u) => (
                <option key={u} value={u}>
                  {u}
                </option>
              ))}
              <option value={OTHER}>Otra</option>
            </select>
            <svg
              aria-hidden
              viewBox="0 0 20 20"
              className="pointer-events-none absolute top-1/2 right-4 mt-0.75 size-4 -translate-y-1/2 fill-dim"
            >
              <path d="M5.3 7.3a1 1 0 0 1 1.4 0L10 10.6l3.3-3.3a1 1 0 1 1 1.4 1.4l-4 4a1 1 0 0 1-1.4 0l-4-4a1 1 0 0 1 0-1.4Z" />
            </svg>
          </div>
          {isOther && (
            <input
              autoFocus
              aria-label="Nombre de tu universidad"
              value={university}
              onChange={(e) => onUniversityChange(e.target.value)}
              maxLength={80}
              placeholder="Escribe el nombre de tu universidad"
              autoComplete="off"
              className={fieldClass}
            />
          )}
        </div>

        <div>
          <label htmlFor="place" className="text-sm font-semibold text-dim">
            Edificio o lugar
          </label>
          <input
            id="place"
            value={place}
            onChange={(e) => setPlace(e.target.value)}
            maxLength={80}
            placeholder="Biblioteca, segundo piso"
            autoComplete="off"
            className={fieldClass}
          />
          {matches.length > 0 && (
            <div className="mt-2">
              <p id="place-hint" className="text-sm text-dim">
                {place.trim() ? 'Coincide con lugares ya usados' : `Lugares ya usados en ${university.trim()}`}
              </p>
              <ul aria-describedby="place-hint" className="mt-1.5 flex flex-wrap gap-2">
                {matches.map((p) => (
                  <li key={p}>
                    <button
                      type="button"
                      onClick={() => setPlace(p)}
                      className="rounded-full border border-white/10 bg-shelf-2 px-3 py-1.5 text-sm text-paper transition hover:border-lamp/50 hover:text-lamp"
                    >
                      {p}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <fieldset>
          <legend className="text-sm font-semibold text-dim">Me quedo</legend>
          <div className="mt-1.5 grid grid-cols-3 gap-2">
            {DURATIONS.map((d) => {
              const active = d.minutes === minutes
              return (
                <button
                  key={d.minutes}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setMinutes(d.minutes)}
                  className={`rounded-xl border px-3 py-3 text-lg font-semibold transition ${
                    active
                      ? 'border-lamp bg-lamp/15 text-lamp'
                      : 'border-white/10 bg-shelf-2 text-dim hover:text-paper'
                  }`}
                >
                  {d.label}
                </button>
              )
            })}
          </div>
        </fieldset>

        <label className="block">
          <span className="text-sm font-semibold text-dim">
            Nota <span className="font-normal text-dim/70">(opcional)</span>
          </span>
          <input
            value={note}
            onChange={(e) => setNote(e.target.value)}
            maxLength={140}
            placeholder="Repaso para el parcial del jueves"
            autoComplete="off"
            className={fieldClass}
          />
        </label>
      </div>

      <button
        type="submit"
        disabled={!canSubmit}
        className="mt-5 w-full rounded-2xl bg-lamp px-4 py-3.5 text-lg font-bold text-ink shadow-[0_8px_30px_-10px_rgb(255_193_69/0.6)] transition hover:bg-lamp-deep active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none"
      >
        {sending ? 'Publicando…' : 'Publicar'}
      </button>
      {error && (
        <p role="alert" className="mt-3 text-sm text-[#ff9aa2]">
          {error}
        </p>
      )}
    </form>
  )
}
