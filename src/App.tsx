import { useState, useEffect } from 'react'

type FlowerKey = 'thumba' | 'kanakambaram' | 'lotus' | 'rose' | 'chamanthi' | 'murikku'
type Phase = 'intro' | 'playing' | 'complete'

interface FlowerDef {
  key: FlowerKey
  name: string
  malayalam: string
  color: string
  center: string
  petals: number
}

interface RingDef {
  id: number
  radius: number
  count: number
  dotR: number
  color: string
  isMissing: boolean
  correct: FlowerKey | null
  clue: string
  hint: string
}

const FLOWERS: FlowerDef[] = [
  { key: 'thumba',      name: 'Thumba',       malayalam: 'തുമ്പ',       color: '#dde5ee', center: '#8fa8c4', petals: 4  },
  { key: 'kanakambaram',name: 'Kanakambaram', malayalam: 'കനകാംബരം',  color: '#f97316', center: '#7c2d12', petals: 4  },
  { key: 'lotus',       name: 'Thamara',      malayalam: 'താമര',       color: '#f472b6', center: '#fbbf24', petals: 8  },
  { key: 'rose',        name: 'Rosa',         malayalam: 'റോസ്',       color: '#fb7185', center: '#be123c', petals: 5  },
  { key: 'chamanthi',   name: 'Chamanthi',    malayalam: 'ചമന്തി',     color: '#fde047', center: '#854d0e', petals: 12 },
  { key: 'murikku',     name: 'Murikku',      malayalam: 'മുറിക്ക്',    color: '#c084fc', center: '#581c87', petals: 5  },
]

const RINGS: RingDef[] = [
  {
    id: 1, radius: 52, count: 16, dotR: 9,
    color: '#ef4444', isMissing: false, correct: null, clue: '', hint: '',
  },
  {
    id: 2, radius: 88, count: 28, dotR: 7.5,
    color: '#dde5ee', isMissing: true, correct: 'thumba',
    clue: "Ammachi whispers: 'These holy wildflowers grow by every Kerala roadside. So small, so white — Lord Shiva loves them above all others. They look like tiny stars fallen to earth.'",
    hint: '⭐  Tiny · White · Sacred to Shiva',
  },
  {
    id: 3, radius: 124, count: 40, dotR: 7,
    color: '#fbbf24', isMissing: false, correct: null, clue: '', hint: '',
  },
  {
    id: 4, radius: 158, count: 52, dotR: 6.5,
    color: '#f97316', isMissing: true, correct: 'kanakambaram',
    clue: "Ammachi whispers: 'Smell the Kerala summer air — this tubular, flame-coloured bloom gives the pookalam its fire. It came from the south and glows bright as embers.'",
    hint: '🔥  Tubular · Orange · Summer fire',
  },
  {
    id: 5, radius: 190, count: 64, dotR: 6,
    color: '#22c55e', isMissing: false, correct: null, clue: '', hint: '',
  },
  {
    id: 6, radius: 222, count: 78, dotR: 5.5,
    color: '#f9a8d4', isMissing: true, correct: 'lotus',
    clue: "Ammachi whispers: 'The outermost crown belongs to the queen. She rises from muddy water yet stays pure. Goddess Lakshmi herself is seated upon this flower.'",
    hint: "🌸  Pink · Sacred · Lakshmi's throne",
  },
]

const MISSING_RINGS = RINGS.filter(r => r.isMissing)
const W = 480, CX = 240, CY = 240

// ─── Helpers ────────────────────────────────────────────────────────────────

function ringDots(ring: RingDef) {
  return Array.from({ length: ring.count }, (_, i) => {
    const angle = (2 * Math.PI / ring.count) * i - Math.PI / 2
    return { x: CX + ring.radius * Math.cos(angle), y: CY + ring.radius * Math.sin(angle) }
  })
}

// ─── Flower icon ─────────────────────────────────────────────────────────────

function FlowerIcon({ color, center, petals = 5, size = 40 }: {
  color: string; center: string; petals?: number; size?: number
}) {
  return (
    <svg width={size} height={size} viewBox="-14 -14 28 28">
      {Array.from({ length: petals }, (_, i) => (
        <g key={i} transform={`rotate(${i * (360 / petals)})`}>
          <ellipse cx={0} cy={-6.2} rx={3.2} ry={5.8} fill={color} opacity={0.92} />
        </g>
      ))}
      <circle r={3.8} fill={center} />
    </svg>
  )
}

// ─── Pookalam SVG ────────────────────────────────────────────────────────────

function PookalaCanvas({
  filledRings, selectedId, wrongId, newlyFilledId, onRingClick, preview = false,
}: {
  filledRings: Set<number>; selectedId: number | null; wrongId: number | null
  newlyFilledId: number | null; onRingClick: (id: number) => void; preview?: boolean
}) {
  return (
    <svg
      viewBox={`0 0 ${W} ${W}`}
      style={{ width: '100%', height: '100%', filter: 'drop-shadow(0 6px 48px rgba(251,191,36,0.14))' }}
    >
      <defs>
        <radialGradient id="groundGrad" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#1e3d26" />
          <stop offset="100%" stopColor="#0d2015" />
        </radialGradient>
        <radialGradient id="centerGrad" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fef08a" />
          <stop offset="60%" stopColor="#fbbf24" />
          <stop offset="100%" stopColor="#d97706" />
        </radialGradient>
        <filter id="selGlow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="5" result="b" />
          <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>

      {/* Ground */}
      <circle cx={CX} cy={CY} r={238} fill="url(#groundGrad)" />
      <circle cx={CX} cy={CY} r={234} fill="none" stroke="rgba(251,191,36,0.22)" strokeWidth={1.5} />
      <circle cx={CX} cy={CY} r={228} fill="none" stroke="rgba(251,191,36,0.07)" strokeWidth={8} />
      {/* Subtle guide rings between layers */}
      {[70, 106, 141, 174, 206].map(r => (
        <circle key={r} cx={CX} cy={CY} r={r} fill="none"
          stroke="rgba(255,255,255,0.04)" strokeWidth={1} strokeDasharray="3 9" />
      ))}

      {/* Center flower */}
      <circle cx={CX} cy={CY} r={34} fill="url(#centerGrad)" />
      <circle cx={CX} cy={CY} r={22} fill="#f59e0b" opacity={0.9} />
      <circle cx={CX} cy={CY} r={12} fill="#fbbf24" />
      <circle cx={CX} cy={CY} r={5} fill="#fef9c3" />

      {/* Rings */}
      {RINGS.map(ring => {
        const dots = ringDots(ring)
        const isFilled = !ring.isMissing || filledRings.has(ring.id)
        const isSelected = selectedId === ring.id
        const isWrong = wrongId === ring.id
        const isNew = newlyFilledId === ring.id

        if (!ring.isMissing || isFilled) {
          return (
            <g key={ring.id}>
              {dots.map(({ x, y }, i) => (
                <circle key={i} cx={x} cy={y} r={ring.dotR}
                  fill={ring.color}
                  style={isNew ? {
                    animation: `bloomIn 0.55s cubic-bezier(0.34,1.56,0.64,1) ${i * 8}ms both`,
                    transformBox: 'fill-box',
                    transformOrigin: 'center',
                  } : undefined}
                />
              ))}
            </g>
          )
        }

        // Ghost / interactive ring
        const ghostFill = isWrong
          ? 'rgba(239,68,68,0.22)' : isSelected
          ? 'rgba(251,191,36,0.16)' : 'rgba(255,255,255,0.05)'
        const ghostStroke = isWrong
          ? '#ef4444' : isSelected
          ? '#fbbf24' : 'rgba(255,255,255,0.24)'
        const groupAnim = isWrong
          ? 'wrongFlash 0.35s ease-in-out 2' : !isSelected
          ? 'ringPulse 2.4s ease-in-out infinite' : undefined

        return (
          <g
            key={ring.id}
            onClick={() => !preview && onRingClick(ring.id)}
            style={{ cursor: preview ? 'default' : 'pointer', animation: groupAnim }}
          >
            {/* Wide transparent hit zone */}
            <circle cx={CX} cy={CY} r={ring.radius} fill="none"
              stroke="transparent" strokeWidth={ring.dotR * 5} />
            {/* Ghost dots */}
            {dots.map(({ x, y }, i) => (
              <circle key={i} cx={x} cy={y} r={ring.dotR}
                fill={ghostFill} stroke={ghostStroke} strokeWidth={1.2} />
            ))}
            {/* Selection glow */}
            {isSelected && (
              <circle cx={CX} cy={CY} r={ring.radius} fill="none"
                stroke="rgba(251,191,36,0.28)" strokeWidth={ring.dotR * 2.4}
                filter="url(#selGlow)"
                style={{ animation: 'glowPulse 1.5s ease-in-out infinite' }}
              />
            )}
          </g>
        )
      })}
    </svg>
  )
}

// ─── Intro screen ────────────────────────────────────────────────────────────

function IntroScreen({ onStart }: { onStart: () => void }) {
  return (
    <div
      className="min-h-screen flex flex-col items-center justify-between px-5 py-8"
      style={{ background: 'linear-gradient(155deg, #091a0d 0%, #122b18 55%, #0d2014 100%)' }}
    >
      {/* Dot-band ornament */}
      <div className="flex gap-2 items-center pt-2">
        {['#ef4444', '#fbbf24', '#f97316', '#22c55e', '#f472b6', '#c084fc'].map((c, i) => (
          <div key={i} className="rounded-full" style={{ width: 8, height: 8, background: c }} />
        ))}
      </div>

      {/* Preview pookalam */}
      <div style={{ width: 200, height: 200, opacity: 0.72 }}>
        <PookalaCanvas filledRings={new Set()} selectedId={null}
          wrongId={null} newlyFilledId={null} onRingClick={() => {}} preview />
      </div>

      {/* Story */}
      <div className="text-center" style={{ maxWidth: 340 }}>
        <h1 className="mb-4 leading-snug" style={{
          fontFamily: "'Rozha One', serif", color: '#fbbf24', fontSize: 32,
        }}>
          The Missing<br />Pookalam
        </h1>
        <p className="leading-relaxed mb-3" style={{ color: '#bbf7d0', fontSize: 14 }}>
          It is <span style={{ color: '#fde68a' }}>Thiruvonam</span> morning.
          Ammachi's pookalam glows in the courtyard — but young Kunjumol has
          scattered three rings of flowers while playing in the garden.
        </p>
        <p className="leading-relaxed" style={{ color: '#bbf7d0', fontSize: 14 }}>
          Listen to Ammachi's clues, choose the right flowers from the basket,
          and complete the pookalam before the Onam feast begins!
        </p>
        <div className="flex justify-center gap-4 mt-4">
          {MISSING_RINGS.map((_, i) => {
            const flower = FLOWERS.find(f => f.key === MISSING_RINGS[i].correct)!
            return (
              <div key={i} className="flex flex-col items-center gap-1">
                <div className="w-3 h-3 rounded-full border-2" style={{ borderColor: '#fbbf24' }} />
              </div>
            )
          })}
          <p style={{ color: 'rgba(251,191,36,0.6)', fontSize: 11 }}>
            3 rings to restore
          </p>
        </div>
      </div>

      {/* CTA */}
      <button
        onClick={onStart}
        className="rounded-full font-semibold transition-all"
        style={{
          fontFamily: "'Poppins', sans-serif",
          background: 'linear-gradient(135deg, #f59e0b, #d97706)',
          color: '#0a1f10',
          fontSize: 15,
          padding: '12px 40px',
          boxShadow: '0 0 36px rgba(245,158,11,0.35)',
        }}
        onMouseEnter={e => (e.currentTarget.style.transform = 'scale(1.05)')}
        onMouseLeave={e => (e.currentTarget.style.transform = 'scale(1)')}
      >
        Begin the Puzzle
      </button>
    </div>
  )
}

// ─── Flower button ───────────────────────────────────────────────────────────

function FlowerButton({ flower, active, onSelect }: {
  flower: FlowerDef; active: boolean; onSelect: () => void
}) {
  return (
    <button
      onClick={onSelect}
      className="flex flex-col items-center gap-1 rounded-xl border transition-all"
      style={{
        padding: '8px 4px',
        background: active ? 'rgba(251,191,36,0.09)' : 'rgba(255,255,255,0.04)',
        borderColor: active ? 'rgba(251,191,36,0.38)' : 'rgba(255,255,255,0.1)',
        fontFamily: "'Poppins', sans-serif",
      }}
      onMouseEnter={e => { if (active) e.currentTarget.style.transform = 'scale(1.07)' }}
      onMouseLeave={e => { e.currentTarget.style.transform = 'scale(1)' }}
    >
      <FlowerIcon color={flower.color} center={flower.center} petals={flower.petals} size={38} />
      <span style={{ color: '#fef3c7', fontSize: 11, fontWeight: 500, lineHeight: 1.2, textAlign: 'center' }}>
        {flower.name}
      </span>
      <span style={{ color: 'rgba(134,239,172,0.6)', fontSize: 9 }}>
        {flower.malayalam}
      </span>
    </button>
  )
}

// ─── Complete screen ─────────────────────────────────────────────────────────

function CompleteScreen({ onRestart }: { onRestart: () => void }) {
  const allFilled = new Set(MISSING_RINGS.map(r => r.id))
  const petalColors = ['#f472b6', '#fbbf24', '#f97316', '#dde5ee', '#22c55e', '#c084fc', '#fb7185', '#86efac']

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-between px-5 py-8 overflow-hidden relative"
      style={{ background: 'linear-gradient(155deg, #091a0d 0%, #122b18 55%, #0d2014 100%)' }}
    >
      {/* Floating petals */}
      {Array.from({ length: 14 }, (_, i) => (
        <div key={i} className="absolute rounded-full pointer-events-none" style={{
          width: 8 + (i % 4) * 4,
          height: 8 + (i % 4) * 4,
          background: petalColors[i % petalColors.length],
          left: `${4 + (i * 14) % 92}%`,
          bottom: -16,
          opacity: 0,
          animation: `floatPetal ${2.2 + (i * 0.38)}s ease-out ${i * 0.28}s infinite`,
        }} />
      ))}

      <div className="flex gap-2 items-center pt-2">
        {petalColors.slice(0, 6).map((c, i) => (
          <div key={i} className="rounded-full" style={{ width: 8, height: 8, background: c }} />
        ))}
      </div>

      <div style={{
        width: 260, height: 260,
        animation: 'celebrationScale 0.9s cubic-bezier(0.34,1.56,0.64,1) both',
      }}>
        <PookalaCanvas filledRings={allFilled} selectedId={null}
          wrongId={null} newlyFilledId={null} onRingClick={() => {}} preview />
      </div>

      <div className="text-center" style={{ maxWidth: 320 }}>
        <div className="mb-1" style={{ color: 'rgba(251,191,36,0.6)', fontSize: 11, letterSpacing: '0.12em' }}>
          THIRUVONAM · ONAM
        </div>
        <h2 className="mb-3" style={{
          fontFamily: "'Rozha One', serif", color: '#fbbf24', fontSize: 34, lineHeight: 1.2,
        }}>
          Onam Ashamsakal!
        </h2>
        <p className="leading-relaxed mb-2" style={{ color: '#bbf7d0', fontSize: 13 }}>
          The pookalam is complete. Ammachi smiles with pride as the fragrance of{' '}
          <span style={{ color: '#fde68a' }}>Thumba</span>,{' '}
          <span style={{ color: '#fb923c' }}>Kanakambaram</span>, and{' '}
          <span style={{ color: '#f9a8d4' }}>Thamara</span>{' '}
          fills the courtyard.
        </p>
        <p style={{ color: 'rgba(134,239,172,0.55)', fontSize: 11 }}>
          May Mahabali bless your Onam with joy and abundance.
        </p>
      </div>

      <button
        onClick={onRestart}
        className="rounded-full font-semibold border transition-all"
        style={{
          fontFamily: "'Poppins', sans-serif",
          borderColor: 'rgba(251,191,36,0.45)',
          color: '#fbbf24',
          background: 'rgba(251,191,36,0.1)',
          fontSize: 14,
          padding: '11px 36px',
        }}
        onMouseEnter={e => (e.currentTarget.style.transform = 'scale(1.05)')}
        onMouseLeave={e => (e.currentTarget.style.transform = 'scale(1)')}
      >
        Play Again
      </button>
    </div>
  )
}

// ─── Main App ────────────────────────────────────────────────────────────────

export default function App() {
  const [phase, setPhase] = useState<Phase>('intro')
  const [selectedId, setSelectedId] = useState<number | null>(null)
  const [filledRings, setFilledRings] = useState<Set<number>>(new Set())
  const [wrongId, setWrongId] = useState<number | null>(null)
  const [newlyFilledId, setNewlyFilledId] = useState<number | null>(null)
  const [feedback, setFeedback] = useState<{ ok: boolean; msg: string } | null>(null)

  useEffect(() => {
    if (filledRings.size === MISSING_RINGS.length && phase === 'playing') {
      const t = setTimeout(() => setPhase('complete'), 1400)
      return () => clearTimeout(t)
    }
  }, [filledRings.size, phase])

  useEffect(() => {
    if (!feedback) return
    const t = setTimeout(() => setFeedback(null), 3200)
    return () => clearTimeout(t)
  }, [feedback])

  const handleRingClick = (id: number) => {
    if (filledRings.has(id)) return
    setSelectedId(prev => (prev === id ? null : id))
  }

  const handleFlowerSelect = (key: FlowerKey) => {
    if (selectedId === null) {
      setFeedback({ ok: false, msg: 'Tap a glowing ring first, then choose your flower!' })
      return
    }
    const ring = RINGS.find(r => r.id === selectedId)!
    const flower = FLOWERS.find(f => f.key === key)!

    if (key === ring.correct) {
      const next = new Set(filledRings)
      next.add(selectedId)
      setFilledRings(next)
      setNewlyFilledId(selectedId)
      setSelectedId(null)
      setFeedback({ ok: true, msg: `✓  ${flower.name} (${flower.malayalam}) — beautifully placed!` })
      setTimeout(() => setNewlyFilledId(null), 1200)
    } else {
      setWrongId(selectedId)
      setFeedback({ ok: false, msg: `Ammachi shakes her head — ${flower.name} doesn't belong here. Read the clue again!` })
      setTimeout(() => setWrongId(null), 750)
    }
  }

  const restart = () => {
    setPhase('intro')
    setFilledRings(new Set())
    setSelectedId(null)
    setWrongId(null)
    setFeedback(null)
  }

  if (phase === 'intro') return <IntroScreen onStart={() => setPhase('playing')} />
  if (phase === 'complete') return <CompleteScreen onRestart={restart} />

  const selectedRing = RINGS.find(r => r.id === selectedId) ?? null
  const remaining = MISSING_RINGS.filter(r => !filledRings.has(r.id)).length

  return (
    <div
      className="min-h-screen flex flex-col"
      style={{
        background: 'linear-gradient(155deg, #091a0d 0%, #122b18 55%, #0d2014 100%)',
        fontFamily: "'Poppins', sans-serif",
      }}
    >
      {/* Header */}
      <header className="px-4 pt-4 pb-2 flex items-center justify-between flex-shrink-0">
        <div>
          <h1 style={{ fontFamily: "'Rozha One', serif", color: '#fbbf24', fontSize: 19, lineHeight: 1.2 }}>
            The Missing Pookalam
          </h1>
          <p style={{ color: '#86efac', fontSize: 11 }}>
            {remaining > 0
              ? `${remaining} ring${remaining > 1 ? 's' : ''} missing · Tap to reveal Ammachi's clue`
              : 'Last ring placed — completing…'}
          </p>
        </div>
        {/* Progress dots */}
        <div className="flex gap-2 items-center">
          {MISSING_RINGS.map(r => (
            <div key={r.id} className="rounded-full border-2 transition-all" style={{
              width: 13, height: 13,
              background: filledRings.has(r.id) ? '#fbbf24' : 'transparent',
              borderColor: '#fbbf24',
              boxShadow: filledRings.has(r.id) ? '0 0 8px rgba(251,191,36,0.7)' : 'none',
              transition: 'all 0.4s ease',
            }} />
          ))}
        </div>
      </header>

      {/* Pookalam */}
      <div className="flex items-center justify-center px-4 flex-shrink-0" style={{ padding: '8px 16px' }}>
        <div style={{ width: '100%', maxWidth: 340, aspectRatio: '1' }}>
          <PookalaCanvas
            filledRings={filledRings}
            selectedId={selectedId}
            wrongId={wrongId}
            newlyFilledId={newlyFilledId}
            onRingClick={handleRingClick}
          />
        </div>
      </div>

      {/* Clue */}
      <div className="px-4 flex-shrink-0" style={{ minHeight: 76 }}>
        {selectedRing ? (
          <div
            className="rounded-xl border"
            style={{
              padding: '10px 14px',
              background: 'rgba(251,191,36,0.07)',
              borderColor: 'rgba(251,191,36,0.28)',
              animation: 'fadeSlideUp 0.28s ease-out both',
            }}
          >
            <p style={{ color: '#fef3c7', fontSize: 12, lineHeight: 1.55 }}>{selectedRing.clue}</p>
            <p style={{ color: '#fbbf24', fontSize: 11, fontWeight: 600, marginTop: 6 }}>{selectedRing.hint}</p>
          </div>
        ) : (
          <p className="text-center" style={{ color: 'rgba(134,239,172,0.42)', fontSize: 12, paddingTop: 12 }}>
            Tap a glowing ring to hear Ammachi&apos;s clue
          </p>
        )}
      </div>

      {/* Flower basket */}
      <div className="px-4 pb-4 flex-shrink-0">
        <p className="text-center" style={{ color: 'rgba(134,239,172,0.55)', fontSize: 11, marginBottom: 6 }}>
          {selectedId
            ? '→  Now choose the right flower from the basket'
            : "Ammachi's flower basket"}
        </p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
          {FLOWERS.map(f => (
            <FlowerButton key={f.key} flower={f} active={!!selectedId} onSelect={() => handleFlowerSelect(f.key)} />
          ))}
        </div>
      </div>

      {/* Feedback toast */}
      {feedback && (
        <div
          className="fixed left-4 right-4 rounded-xl text-center font-medium z-50"
          style={{
            top: 12,
            padding: '12px 16px',
            background: feedback.ok ? 'rgba(21,128,61,0.95)' : 'rgba(153,27,27,0.95)',
            color: '#fff',
            fontSize: 13,
            backdropFilter: 'blur(10px)',
            animation: 'fadeSlideUp 0.25s ease-out both',
            boxShadow: feedback.ok
              ? '0 4px 24px rgba(21,128,61,0.4)'
              : '0 4px 24px rgba(153,27,27,0.4)',
          }}
        >
          {feedback.msg}
        </div>
      )}
    </div>
  )
}
