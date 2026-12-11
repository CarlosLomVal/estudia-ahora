import { useState } from 'react'

type Props = {
  count: number
  /** Texto después de "estudiando ahora", por ejemplo " en UTEL". */
  where?: string
  size?: 'md' | 'xl'
}

export function LiveCount({ count, where = '', size = 'md' }: Props) {
  // Lo que ya había al cargar no late; solo los cambios que llegan en vivo.
  const [initialCount] = useState(count)
  const big = size === 'xl'

  return (
    <p
      aria-live="polite"
      className={`flex items-center ${big ? 'gap-5 text-4xl whitespace-nowrap' : 'gap-3 text-lg'} text-dim`}
    >
      <span aria-hidden className={`relative flex shrink-0 ${big ? 'size-5' : 'size-2.5'}`}>
        <span className="absolute inline-flex size-full animate-ping rounded-full bg-lamp opacity-60" />
        <span className="relative inline-flex size-full rounded-full bg-lamp" />
      </span>
      <span>
        <span
          key={count}
          className={`inline-block font-display font-bold text-paper tabular-nums ${big ? 'text-7xl' : 'text-3xl'} ${
            count !== initialCount ? 'animate-pop' : ''
          }`}
        >
          {count}
        </span>{' '}
        {count === 1 ? 'persona estudiando ahora' : 'personas estudiando ahora'}
        {where}
      </span>
    </p>
  )
}
