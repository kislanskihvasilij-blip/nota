import type { Fragrance } from '@/content/types'

/** Нарисованная обложка аромата: цвет из CMS, силуэт флакона и имя. Не зависит от внешних фото. */
export function FragranceCover({ f, size = 'card' }: { f: Fragrance; size?: 'card' | 'hero' }) {
  const id = `fc-${f.slug}`
  return (
    <div className="absolute inset-0" style={{ background: `radial-gradient(120% 90% at 70% 20%, color-mix(in oklab, ${f.accent} 55%, #fff) 0%, ${f.accent} 55%, color-mix(in oklab, ${f.accent} 70%, #000) 100%)` }}>
      <svg viewBox="0 0 400 300" className="absolute inset-0 h-full w-full" aria-hidden preserveAspectRatio={size === 'hero' ? 'xMidYMid meet' : 'xMidYMid slice'}>
        <defs>
          <linearGradient id={`${id}-glass`} x1="0" x2="1">
            <stop offset="0" stopColor="#fff" stopOpacity=".55" />
            <stop offset=".5" stopColor="#fff" stopOpacity=".12" />
            <stop offset="1" stopColor="#fff" stopOpacity=".38" />
          </linearGradient>
          <linearGradient id={`${id}-cap`} x1="0" x2="1">
            <stop offset="0" stopColor="#8c6a2c" /><stop offset=".5" stopColor="#e3bf72" /><stop offset="1" stopColor="#8a6526" />
          </linearGradient>
        </defs>
        <circle cx="300" cy="70" r="120" fill="#fff" opacity=".08" />
        <g transform="translate(232 70)">
          <rect x="34" y="0" width="52" height="34" rx="4" fill={`url(#${id}-cap)`} />
          <rect x="46" y="34" width="28" height="14" fill="#fff" opacity=".45" />
          <rect x="0" y="48" width="120" height="170" rx="18" fill={`url(#${id}-glass)`} stroke="#fff" strokeOpacity=".6" />
          <rect x="10" y="120" width="100" height="88" rx="10" fill="#fff" opacity=".12" />
          <rect x="22" y="110" width="76" height="42" rx="3" fill="#fbf8f3" opacity=".92" />
          <text x="60" y="136" textAnchor="middle" fontFamily="Cormorant Garamond, serif" fontStyle="italic" fontSize="17" fill="#15120f">Nota</text>
        </g>
      </svg>
      <div className={`absolute left-6 ${size === 'hero' ? 'bottom-8' : 'bottom-6'} max-w-[55%] text-white drop-shadow-[0_2px_8px_rgba(0,0,0,.25)]`}>
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] opacity-85">{f.brand}</p>
        <p className={`${size === 'hero' ? 'text-4xl md:text-5xl' : 'text-2xl'} mt-1 font-serif italic leading-none`}>{f.name}</p>
      </div>
    </div>
  )
}
