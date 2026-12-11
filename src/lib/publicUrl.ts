// URL pública que se comparte en el QR. En producción define VITE_PUBLIC_URL
// (por ejemplo https://estudia-ahora.vercel.app); si no, se usa la dirección actual.
export const PUBLIC_URL = (import.meta.env.VITE_PUBLIC_URL || window.location.origin).replace(/\/+$/, '')

/** La URL sin "https://", para mostrarla en pantalla. */
export const PUBLIC_URL_LABEL = PUBLIC_URL.replace(/^https?:\/\//, '')
