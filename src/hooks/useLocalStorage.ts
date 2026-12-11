import { useState } from 'react'

/** useState que se guarda en localStorage y se recuerda entre visitas. */
export function useLocalStorage<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(() => {
    try {
      const stored = localStorage.getItem(key)
      return stored === null ? initial : (JSON.parse(stored) as T)
    } catch {
      return initial
    }
  })

  function update(next: T) {
    setValue(next)
    try {
      localStorage.setItem(key, JSON.stringify(next))
    } catch {
      // Modo privado o almacenamiento lleno: solo se pierde el recuerdo, la app sigue.
    }
  }

  return [value, update] as const
}
