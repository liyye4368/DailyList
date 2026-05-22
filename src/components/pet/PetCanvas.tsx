import { useState, useCallback } from 'react'
import type { PetConfig } from '../../types'

export type PetState = 'idle' | 'alert' | 'happy' | 'angry' | 'anxious'

interface Props {
  config: PetConfig
  state: PetState
  size: number
}

function lighten(hex: string, amount: number): string {
  const num = parseInt(hex.slice(1), 16)
  const r = Math.min(255, (num >> 16) + amount)
  const g = Math.min(255, ((num >> 8) & 0xff) + amount)
  const b = Math.min(255, (num & 0xff) + amount)
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, '0')}`
}

function darken(hex: string, amount: number): string {
  const num = parseInt(hex.slice(1), 16)
  const r = Math.max(0, (num >> 16) - amount)
  const g = Math.max(0, ((num >> 8) & 0xff) - amount)
  const b = Math.max(0, (num & 0xff) - amount)
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, '0')}`
}

// ─── Animation helpers ───────────────────────

function Bounce({ children, delay, fast }: { children: React.ReactNode; delay?: number; fast?: boolean }) {
  const dur = fast ? '0.6s' : '2.5s'
  const amp = fast ? '-2px' : '-4px'
  return (
    <g style={{ animation: `pet-bounce ${dur} ease-in-out ${delay || 0}s infinite` }}>
      {children}
      <style>{`
        @keyframes pet-bounce {
          0%, 100% { transform: translateY(0); }
          30% { transform: translateY(${amp}); }
          70% { transform: translateY(${amp}); }
        }
      `}</style>
    </g>
  )
}

// ─── Eye components ──────────────────────────

function IdleEyes({ color }: { color: string }) {
  return (
    <>
      <ellipse cx="-6" cy="0" rx="4" ry="5" fill={darken(color, 90)} />
      <ellipse cx="6" cy="0" rx="4" ry="5" fill={darken(color, 90)} />
      <circle cx="-4.5" cy="-2" r="2" fill="#fff" opacity="0.9" />
      <circle cx="7.5" cy="-2" r="2" fill="#fff" opacity="0.9" />
      <circle cx="-6.5" cy="1.5" r="0.8" fill="#fff" opacity="0.5" />
      <circle cx="4.5" cy="1.5" r="0.8" fill="#fff" opacity="0.5" />
    </>
  )
}

function AlertEyes({ color }: { color: string }) {
  return (
    <>
      <ellipse cx="-6" cy="0" rx="5" ry="6" fill={darken(color, 90)} />
      <ellipse cx="6" cy="0" rx="5" ry="6" fill={darken(color, 90)} />
      <circle cx="-4.5" cy="-2.5" r="2.2" fill="#fff" opacity="0.9" />
      <circle cx="7.5" cy="-2.5" r="2.2" fill="#fff" opacity="0.9" />
      <circle cx="-6.5" cy="1" r="1" fill="#fff" opacity="0.4" />
      <circle cx="4.5" cy="1" r="1" fill="#fff" opacity="0.4" />
    </>
  )
}

function AnxiousEyes({ color }: { color: string }) {
  return (
    <>
      <g style={{ animation: 'pet-shake 0.18s ease-in-out infinite' }}>
        <ellipse cx="-6" cy="0" rx="5.5" ry="7" fill={darken(color, 90)} />
        <ellipse cx="6" cy="0" rx="5.5" ry="7" fill={darken(color, 90)} />
        <circle cx="-4" cy="-3.5" r="2.4" fill="#fff" opacity="0.9" />
        <circle cx="8" cy="-3.5" r="2.4" fill="#fff" opacity="0.9" />
        <ellipse cx="15" cy="-5" rx="2.5" ry="3.5" fill="#7dd3fc" opacity="0.7" />
        <ellipse cx="-17" cy="-4" rx="1.8" ry="2.5" fill="#7dd3fc" opacity="0.5" />
      </g>
      <style>{`
        @keyframes pet-shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(1.3px); }
          75% { transform: translateX(-1.3px); }
        }
      `}</style>
    </>
  )
}

function AngryEyes({ color }: { color: string }) {
  return (
    <>
      <line x1="-13" y1="-7" x2="-3" y2="-2" stroke={darken(color, 100)} strokeWidth="2.8" strokeLinecap="round" />
      <line x1="3" y1="-2" x2="13" y2="-7" stroke={darken(color, 100)} strokeWidth="2.8" strokeLinecap="round" />
      <ellipse cx="-6" cy="1" rx="4.5" ry="5.5" fill={darken(color, 95)} />
      <ellipse cx="6" cy="1" rx="4.5" ry="5.5" fill={darken(color, 95)} />
      <circle cx="-4" cy="-0.5" r="1.8" fill="#fff" opacity="0.7" />
      <circle cx="8" cy="-0.5" r="1.8" fill="#fff" opacity="0.7" />
      <path d="M-15,-10 L-11,-8 M-9,-12 L-7,-8" stroke={darken(color, 100)} strokeWidth="1.2" strokeLinecap="round" opacity="0.5" />
    </>
  )
}

function HappyEyes({ color }: { color: string }) {
  return (
    <>
      <path d="M-9,-1 Q-6,-6 -3,-1" stroke={darken(color, 90)} strokeWidth="2.2" fill="none" strokeLinecap="round" />
      <path d="M3,-1 Q6,-6 9,-1" stroke={darken(color, 90)} strokeWidth="2.2" fill="none" strokeLinecap="round" />
    </>
  )
}

function Blush({ color }: { color: string }) {
  return (
    <>
      <ellipse cx="-14" cy="8" rx="6" ry="3.5" fill="#f9a" opacity="0.45" />
      <ellipse cx="14" cy="8" rx="6" ry="3.5" fill="#f9a" opacity="0.45" />
    </>
  )
}

function Hat({ color }: { color: string }) {
  const c = darken(color, 30)
  return (
    <g transform="translate(0, -34)">
      <rect x="-16" y="-10" width="32" height="12" rx="4" fill={c} />
      <rect x="-11" y="-26" width="22" height="18" rx="5" fill={c} />
      <rect x="-11" y="-14" width="22" height="5" fill={lighten(c, 15)} />
    </g>
  )
}

function Bow({ color }: { color: string }) {
  const c = darken(color, 25)
  return (
    <g transform="translate(18, -15)">
      <path d="M0,0 Q-10,-10 -5,0 Q-10,10 0,0" fill={c} />
      <path d="M0,0 Q10,-10 5,0 Q10,10 0,0" fill={c} />
      <circle cx="0" cy="0" r="3" fill={darken(c, 15)} />
    </g>
  )
}

// ─── Interaction wrapper ─────────────────────
// Pet area is no longer a drag region, so mouse events work naturally.

function InteractiveWrapper({ children }: { children: React.ReactNode }) {
  const [poked, setPoked] = useState(false)
  const [hovered, setHovered] = useState(false)

  const handleClick = useCallback((e: React.MouseEvent) => {
    e.stopPropagation()
    if (poked) return
    setPoked(true)
    setTimeout(() => setPoked(false), 500)
  }, [poked])

  return (
    <div
      style={{
        cursor: 'pointer',
        display: 'inline-block',
        transform: poked
          ? 'scale(0.88, 1.12)'
          : hovered
            ? 'scale(1.12)'
            : 'scale(1)',
        filter: hovered
          ? 'brightness(1.2) drop-shadow(0 0 12px rgba(255,255,255,0.5))'
          : 'none',
        transition: poked
          ? 'transform 0.08s ease-out, filter 0.08s ease-out'
          : 'transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1), filter 0.3s ease-out',
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={handleClick}
      title="戳一戳！"
    >
      {children}
    </div>
  )
}

// ─── Pet components ──────────────────────────

function Mouth({ color, state }: { color: string; state: PetState }) {
  switch (state) {
    case 'happy':
      return <path d="M-7,12 Q0,20 7,12" stroke={darken(color, 60)} strokeWidth="2" fill="none" strokeLinecap="round" />
    case 'alert':
      return <ellipse cx="0" cy="15" rx="4.5" ry="7" fill={darken(color, 60)} />
    case 'anxious':
      return <path d="M-5,13 Q-2,17 0,12 Q2,17 5,13" stroke={darken(color, 60)} strokeWidth="1.6" fill="none" strokeLinecap="round" />
    case 'angry':
      return <path d="M-9,12 Q-4,7 0,10 Q4,7 9,12" stroke={darken(color, 60)} strokeWidth="2.2" fill="none" strokeLinecap="round" />
    default:
      return <path d="M-5,12 Q0,16 5,12" stroke={darken(color, 60)} strokeWidth="1.8" fill="none" strokeLinecap="round" />
  }
}

function Eyes({ color, state }: { color: string; state: PetState }) {
  switch (state) {
    case 'happy': return <HappyEyes color={color} />
    case 'alert': return <AlertEyes color={color} />
    case 'anxious': return <AnxiousEyes color={color} />
    case 'angry': return <AngryEyes color={color} />
    default: return <IdleEyes color={color} />
  }
}

function BlobPet({ config, state, size }: Props) {
  const c = config.color
  const lc = lighten(c, 40)
  const dc = darken(c, 25)
  const shadowC = darken(c, 50)
  return (
    <svg width={size} height={size} viewBox="-38 -50 76 90" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="blob-body" cx="35%" cy="30%">
          <stop offset="0%" stopColor={lc} />
          <stop offset="60%" stopColor={c} />
          <stop offset="100%" stopColor={dc} />
        </radialGradient>
        <radialGradient id="blob-shadow" cx="50%" cy="80%">
          <stop offset="0%" stopColor={shadowC} stopOpacity="0.2" />
          <stop offset="100%" stopColor={shadowC} stopOpacity="0" />
        </radialGradient>
        <filter id="blob-glow">
          <feGaussianBlur stdDeviation="1.5" result="blur" />
          <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>
      <ellipse cx="0" cy="30" rx="30" ry="8" fill="url(#blob-shadow)" />
      {config.accessory === 'hat' && <Hat color={c} />}
      <Bounce>
        <g filter="url(#blob-glow)">
          <path d="M-28,15 Q-30,0 -26,-15 Q-18,-30 0,-32 Q18,-30 26,-15 Q30,0 28,15 L28,18 Q28,22 20,22 L-20,22 Q-28,22 -28,18 Z" fill="url(#blob-body)" />
          <ellipse cx="-8" cy="-10" rx="8" ry="5" fill="#fff" opacity="0.3" />
        </g>
      </Bounce>
      {config.accessory === 'bow' && <Bow color={c} />}
      {config.blush && <Blush color={c} />}
      <Mouth color={c} state={state} />
      <Bounce delay={0.08}><Eyes color={c} state={state} /></Bounce>
      <Bounce delay={0.4}>
        <ellipse cx="-12" cy="24" rx="8" ry="4.5" fill={dc} />
        <ellipse cx="12" cy="24" rx="8" ry="4.5" fill={dc} />
      </Bounce>
    </svg>
  )
}

function CatPet({ config, state, size }: Props) {
  const c = config.color
  const lc = lighten(c, 40)
  const dc = darken(c, 25)
  const earInner = '#fce'
  return (
    <svg width={size} height={size} viewBox="-38 -50 76 90" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="cat-body" cx="35%" cy="30%">
          <stop offset="0%" stopColor={lc} />
          <stop offset="60%" stopColor={c} />
          <stop offset="100%" stopColor={dc} />
        </radialGradient>
        <filter id="cat-glow">
          <feGaussianBlur stdDeviation="1.5" result="blur" />
          <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>
      <ellipse cx="0" cy="30" rx="28" ry="7" fill={darken(c, 50)} opacity="0.2" />
      {config.accessory === 'hat' && <Hat color={c} />}
      <Bounce>
        <g filter="url(#cat-glow)">
          <path d="M-24,-12 L-18,-30 L-8,-5 Z" fill={dc} />
          <path d="M8,-5 L18,-30 L24,-12 Z" fill={dc} />
          <path d="M-22,-12 L-17,-25 L-10,-6 Z" fill={earInner} opacity="0.6" />
          <path d="M10,-6 L17,-25 L22,-12 Z" fill={earInner} opacity="0.6" />
          <path d="M-26,12 Q-28,-8 -22,-20 Q-14,-32 0,-33 Q14,-32 22,-20 Q28,-8 26,12 L26,16 Q26,21 18,21 L-18,21 Q-26,21 -26,16 Z" fill="url(#cat-body)" />
          <ellipse cx="-8" cy="-8" rx="7" ry="5" fill="#fff" opacity="0.25" />
        </g>
      </Bounce>
      {state === 'angry' || state === 'anxious' ? (
        <>
          <line x1="-12" y1="6" x2="-32" y2="4" stroke={darken(c, 35)} strokeWidth="0.9" strokeLinecap="round" />
          <line x1="-12" y1="9" x2="-32" y2="13" stroke={darken(c, 35)} strokeWidth="0.9" strokeLinecap="round" />
          <line x1="12" y1="6" x2="32" y2="4" stroke={darken(c, 35)} strokeWidth="0.9" strokeLinecap="round" />
          <line x1="12" y1="9" x2="32" y2="13" stroke={darken(c, 35)} strokeWidth="0.9" strokeLinecap="round" />
        </>
      ) : (
        <>
          <line x1="-12" y1="5" x2="-32" y2="0" stroke={darken(c, 35)} strokeWidth="0.9" strokeLinecap="round" />
          <line x1="-12" y1="8" x2="-32" y2="9" stroke={darken(c, 35)} strokeWidth="0.9" strokeLinecap="round" />
          <line x1="12" y1="5" x2="32" y2="0" stroke={darken(c, 35)} strokeWidth="0.9" strokeLinecap="round" />
          <line x1="12" y1="8" x2="32" y2="9" stroke={darken(c, 35)} strokeWidth="0.9" strokeLinecap="round" />
        </>
      )}
      {config.accessory === 'bow' && <Bow color={c} />}
      {config.blush && <Blush color={c} />}
      <path d="M-2.5,4 L0,6.5 L2.5,4 Z" fill="#f9a" />
      {state !== 'idle' && <Mouth color={c} state={state} />}
      <Bounce delay={0.08}><Eyes color={c} state={state} /></Bounce>
      <Bounce delay={0.4}>
        <ellipse cx="-10" cy="24" rx="8" ry="4.5" fill={dc} />
        <ellipse cx="10" cy="24" rx="8" ry="4.5" fill={dc} />
        <circle cx="-12.5" cy="25" r="2" fill={lighten(c, 15)} />
        <circle cx="-7.5" cy="25" r="2" fill={lighten(c, 15)} />
        <circle cx="7.5" cy="25" r="2" fill={lighten(c, 15)} />
        <circle cx="12.5" cy="25" r="2" fill={lighten(c, 15)} />
      </Bounce>
    </svg>
  )
}

function ChickPet({ config, state, size }: Props) {
  const c = config.color
  const lc = lighten(c, 40)
  const dc = darken(c, 25)
  const beak = '#f90'
  return (
    <svg width={size} height={size} viewBox="-38 -50 76 90" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="chick-body" cx="35%" cy="30%">
          <stop offset="0%" stopColor={lc} />
          <stop offset="60%" stopColor={c} />
          <stop offset="100%" stopColor={dc} />
        </radialGradient>
        <filter id="chick-glow">
          <feGaussianBlur stdDeviation="1.5" result="blur" />
          <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>
      <ellipse cx="0" cy="30" rx="28" ry="7" fill={darken(c, 50)} opacity="0.2" />
      {config.accessory === 'hat' && <Hat color={c} />}
      <Bounce>
        <g filter="url(#chick-glow)">
          <path d="M-26,10 Q-28,-10 -24,-22 Q-16,-34 0,-35 Q16,-34 24,-22 Q28,-10 26,10 L26,15 Q26,20 17,20 L-17,20 Q-26,20 -26,15 Z" fill="url(#chick-body)" />
          <path d="M-6,-32 Q-3,-40 0,-32 Q3,-41 6,-32" fill={dc} stroke={dc} strokeWidth="1" strokeLinecap="round" />
          <ellipse cx="-7" cy="-8" rx="6" ry="4.5" fill="#fff" opacity="0.3" />
        </g>
      </Bounce>
      <g style={{ animation: (state === 'alert' || state === 'anxious' || state === 'angry') ? 'pet-flap 0.35s ease-in-out infinite' : 'pet-flap-slow 2s ease-in-out infinite' }}>
        <ellipse cx="-24" cy="3" rx="7" ry="12" fill={dc} transform="rotate(12,-24,3)" />
        <ellipse cx="24" cy="3" rx="7" ry="12" fill={dc} transform="rotate(-12,24,3)" />
        <style>{`
          @keyframes pet-flap { 0%,100% { transform: rotate(0deg); } 50% { transform: rotate(10deg); } }
          @keyframes pet-flap-slow { 0%,100% { transform: rotate(0deg); } 50% { transform: rotate(3deg); } }
        `}</style>
      </g>
      {config.accessory === 'bow' && <Bow color={c} />}
      {config.blush && <Blush color={c} />}
      <path d="M-5,4 L0,10 L5,4 Z" fill={beak} />
      {state === 'happy' && <Mouth color={c} state={state} />}
      {state === 'alert' && <ellipse cx="0" cy="15" rx="3.5" ry="5.5" fill={darken(c, 60)} />}
      {state === 'anxious' && <Mouth color={c} state="anxious" />}
      {state === 'angry' && <Mouth color={c} state="angry" />}
      <Bounce delay={0.08}><Eyes color={c} state={state} /></Bounce>
      <Bounce delay={0.4}>
        <path d="M-13,23 L-8,23 L-10,28 L-6,28" stroke={beak} strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M6,28 L10,28 L8,23 L13,23" stroke={beak} strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </Bounce>
    </svg>
  )
}

export default function PetCanvas({ config, state, size }: Props) {
  const Component = config.preset === 'cat' ? CatPet : config.preset === 'chick' ? ChickPet : BlobPet
  return (
    <div style={{ WebkitAppRegion: 'no-drag' } as React.CSSProperties}>
      <InteractiveWrapper>
        <Component config={config} state={state} size={size} />
      </InteractiveWrapper>
    </div>
  )
}
