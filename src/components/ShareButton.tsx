import { QRCodeSVG } from 'qrcode.react'
import { useRef, useState } from 'react'
import { PUBLIC_URL, PUBLIC_URL_LABEL } from '../lib/publicUrl'

export function ShareButton() {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [copied, setCopied] = useState(false)
  const canNativeShare = typeof navigator !== 'undefined' && 'share' in navigator

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(PUBLIC_URL)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // Sin permiso de portapapeles: el enlace sigue visible para copiarlo a mano.
    }
  }

  async function nativeShare() {
    try {
      await navigator.share({
        title: 'Nadie debería estudiar solo.',
        text: 'Publica qué estudias y dónde. Alguien se une en segundos.',
        url: PUBLIC_URL,
      })
    } catch {
      // La persona canceló el menú de compartir.
    }
  }

  return (
    <>
      <button
        onClick={() => dialogRef.current?.showModal()}
        className="inline-flex items-center gap-2 rounded-2xl border border-white/15 px-4 py-2.5 font-semibold text-paper transition hover:border-lamp/60 hover:text-lamp"
      >
        <svg aria-hidden viewBox="0 0 20 20" className="size-5 fill-current">
          <path d="M3 3h6v6H3V3Zm1.5 1.5v3h3v-3h-3ZM11 3h6v6h-6V3Zm1.5 1.5v3h3v-3h-3ZM3 11h6v6H3v-6Zm1.5 1.5v3h3v-3h-3ZM11 11h2v2h-2v-2Zm2 2h2v2h-2v-2Zm2-2h2v2h-2v-2Zm0 4h2v2h-2v-2Zm-4 0h2v2h-2v-2Z" />
        </svg>
        Compartir
      </button>

      <dialog
        ref={dialogRef}
        aria-labelledby="share-title"
        onClick={(e) => e.target === dialogRef.current && dialogRef.current?.close()}
        className="m-auto w-[min(92vw,26rem)] rounded-3xl border border-white/10 bg-shelf p-0 text-paper backdrop:bg-ink/80 backdrop:backdrop-blur-sm"
      >
        <div className="p-6 text-center">
          <div className="flex items-start justify-between gap-4 text-left">
            <h2 id="share-title" className="font-display text-3xl leading-tight font-bold">
              Escanea y estudia con alguien
            </h2>
            <button
              onClick={() => dialogRef.current?.close()}
              aria-label="Cerrar"
              className="-mt-1 -mr-2 rounded-full px-3 py-1 text-3xl leading-none text-dim transition hover:text-paper"
            >
              ×
            </button>
          </div>

          <div className="mt-5 rounded-2xl bg-white p-4">
            <QRCodeSVG
              value={PUBLIC_URL}
              size={512}
              level="M"
              fgColor="#12162a"
              bgColor="#ffffff"
              title={`Código QR para abrir ${PUBLIC_URL_LABEL}`}
              className="h-auto w-full"
            />
          </div>

          <p className="mt-4 font-semibold break-all text-lamp">{PUBLIC_URL_LABEL}</p>

          <div className={`mt-5 grid gap-2 ${canNativeShare ? 'grid-cols-2' : 'grid-cols-1'}`}>
            <button
              onClick={copyLink}
              className="rounded-2xl bg-lamp px-4 py-3 font-bold text-ink transition hover:bg-lamp-deep"
            >
              {copied ? 'Enlace copiado' : 'Copiar enlace'}
            </button>
            {canNativeShare && (
              <button
                onClick={nativeShare}
                className="rounded-2xl border border-white/15 px-4 py-3 font-bold text-paper transition hover:border-lamp/60"
              >
                Enviar
              </button>
            )}
          </div>

          <a
            href="/sala"
            className="mt-4 inline-block text-sm font-semibold text-dim underline-offset-4 transition hover:text-lamp hover:underline"
          >
            Abrir el modo sala para pantalla grande
          </a>
        </div>
      </dialog>
    </>
  )
}
