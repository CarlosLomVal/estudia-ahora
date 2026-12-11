import { useEffect, useState } from 'react'

/** Fecha actual que se refresca cada `intervalMs` para mover cuentas regresivas. */
export function useNow(intervalMs = 15_000) {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), intervalMs)
    return () => clearInterval(id)
  }, [intervalMs])
  return now
}
