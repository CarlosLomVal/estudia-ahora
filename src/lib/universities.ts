// Lista fija en el código (no en la base). UTEL va primero y es la opción por defecto.
export const UNIVERSITIES = [
  'UTEL',
  'UNAM',
  'IPN',
  'UAM',
  'Tec de Monterrey',
  'UDLAP',
  'Ibero',
  'ITAM',
  'Universidad Panamericana',
  'Anáhuac',
  'La Salle',
  'UVM',
  'UNITEC',
  'BUAP',
  'Universidad de Guadalajara',
  'UANL',
  'UAEMéx',
] as const

export const DEFAULT_UNIVERSITY = UNIVERSITIES[0]

/** Valor del selector que abre el campo de texto libre. */
export const OTHER = 'Otra'

export function isListedUniversity(name: string) {
  return (UNIVERSITIES as readonly string[]).includes(name)
}

/** Compara sin importar mayúsculas, acentos ni espacios ("unam " = "UNAM"). */
export function normalizeText(text: string) {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/\s+/g, ' ')
}

export function sameUniversity(a: string | null | undefined, b: string | null | undefined) {
  return !!a && !!b && normalizeText(a) === normalizeText(b)
}
