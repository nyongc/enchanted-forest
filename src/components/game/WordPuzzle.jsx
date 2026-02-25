import { useState, useEffect, useRef } from 'react'
import { partialReveal } from '../../data/locations_enhanced.js'

export default function WordPuzzle({
  loc, word, attempts, onSubmit, showHint,
  // New props
  revealedLetter,   // string | null — first letter revealed via power-up
  skipCharges,      // number
  onSkip,           // () => void
  revealCharges,    // number
  onReveal,         // () => void
  timedMode,        // bool
  timeLeft,         // number | null
}) {
  const [val, setVal] = useState('')
  const inputRef = useRef(null)

  useEffect(() => {
    setVal('')
    inputRef.current?.focus()
  }, [word])

  const letters  = word.scrambled.split('')
  const maxTileW = 52
  const tileW    = Math.min(maxTileW, Math.floor(Math.min(window.innerWidth * 0.78, 640) / letters.length) - 4)

  const handleKey = (e) => {
    if (e.key === 'Enter' && val.trim()) { onSubmit(val); setVal('') }
  }
  const handleClick = () => {
    if (val.trim()) { onSubmit(val); setVal('') }
  }

  const urgent = timedMode && timeLeft !== null && timeLeft <= 10

  return (
    <div
      style={{
        position: 'absolute',
        bottom: '7%', left: '50%',
        transform: 'translateX(-50%)',
        width: 'min(680px, 90vw)',
        background: 'rgba(4,12,6,0.96)',
        border: `1px solid ${urgent ? '#ff505070' : `${loc.accent}70`}`,
        borderRadius: 14,
        padding: '1.5rem 1.6rem',
        zIndex: 20,
        backdropFilter: 'blur(10px)',
        boxShadow: `0 0 45px ${urgent ? 'rgba(255,50,50,0.25)' : `${loc.glow}30`}, inset 0 0 30px rgba(0,0,0,0.5)`,
        animation: 'fadeScaleIn 0.35s ease',
        transition: 'border-color 0.4s, box-shadow 0.4s',
      }}
    >
      {/* ── Header row ── */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.4rem' }}>
        <div style={{
          fontFamily: "'Cinzel', serif", fontSize: '0.72rem',
          letterSpacing: '0.16em', color: urgent ? '#ff8060' : loc.accent, opacity: 0.85,
        }}>
          ✦ {loc.npc.name} — unscramble this word
        </div>

        {/* Timer badge */}
        {timedMode && timeLeft !== null && (
          <div style={{
            fontFamily: "'Cinzel', serif", fontSize: '0.95rem',
            color: urgent ? '#ff5050' : '#ffd700',
            textShadow: urgent ? '0 0 12px #ff505080' : '0 0 8px #ffd70060',
            animation: urgent ? 'timerUrgentPulse 0.5s ease-in-out infinite' : 'none',
            fontWeight: 700,
          }}>
            ⏱ {timeLeft}s
          </div>
        )}
      </div>

      {/* ── Scrambled letter tiles ── */}
      <div style={{ display: 'flex', gap: '0.35rem', justifyContent: 'center', flexWrap: 'wrap', margin: '1rem 0 0.8rem' }}>
        {letters.map((ch, i) => {
          // Dim/highlight if revealed letter matches index 0
          const isRevealed = revealedLetter && i === 0
          return (
            <div
              key={i}
              style={{
                width: tileW, height: tileW,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                background: isRevealed ? `${loc.accent}35` : `${loc.accent}14`,
                border: `2px solid ${isRevealed ? loc.accent : `${loc.accent}65`}`,
                borderRadius: 8,
                fontFamily: "'Cinzel', serif", fontWeight: 700,
                fontSize: tileW > 38 ? '1.35rem' : '1rem',
                color: loc.accent,
                boxShadow: isRevealed
                  ? `0 0 16px ${loc.glow}80`
                  : `0 0 10px ${loc.glow}40`,
                animation: urgent
                  ? `tileShake ${0.4 + i * 0.05}s ease-in-out infinite`
                  : `tileFloat ${1.4 + i * 0.14}s ${i * 0.05}s ease-in-out infinite alternate`,
                transition: 'background 0.3s, border-color 0.3s, box-shadow 0.3s',
              }}
            >
              {ch}
            </div>
          )
        })}
      </div>

      {/* ── Revealed letter hint ── */}
      {revealedLetter && (
        <div style={{
          textAlign: 'center',
          fontFamily: "'Cinzel', serif", fontSize: '0.72rem',
          color: loc.accent, letterSpacing: '0.2em',
          marginBottom: '0.5rem', opacity: 0.85,
          animation: 'fadeIn 0.4s ease',
        }}>
          🔮 Starts with: <strong>{revealedLetter}</strong>
        </div>
      )}

      {/* ── Hint panel ── */}
      {showHint && (
        <div style={{
          background: `${loc.accent}12`,
          border: `1px solid ${loc.accent}35`,
          borderRadius: 7, padding: '0.55rem 0.9rem', marginBottom: '0.8rem',
          fontFamily: "'Crimson Text', serif", fontSize: '0.95rem',
          color: '#c0d8c0', fontStyle: 'italic',
        }}>
          💡 {word.hint}
          {attempts >= 5 && (
            <div style={{
              marginTop: '0.3rem',
              fontFamily: "'Cinzel', serif", fontSize: '0.8rem',
              color: loc.accent, letterSpacing: '0.25em',
            }}>
              Starts with: {partialReveal(word.answer)}
            </div>
          )}
        </div>
      )}

      {/* ── Attempt counter ── */}
      {attempts > 0 && (
        <div style={{
          textAlign: 'center', fontSize: '0.8rem',
          color: attempts >= 3 ? '#ff9060' : '#88a888',
          marginBottom: '0.5rem',
          fontFamily: "'Crimson Text', serif",
        }}>
          {attempts >= 3
            ? `${attempts} attempts — you're so close, don't give up!`
            : `Attempt ${attempts}`}
        </div>
      )}

      {/* ── Input row ── */}
      <div style={{ display: 'flex', gap: '0.7rem' }}>
        <input
          ref={inputRef}
          value={val}
          onChange={e => setVal(e.target.value.toUpperCase())}
          onKeyDown={handleKey}
          placeholder="Type the word here…"
          style={{
            flex: 1, padding: '0.72rem 1rem',
            background: 'rgba(255,255,255,0.05)',
            border: `1px solid ${urgent ? '#ff505045' : `${loc.accent}45`}`,
            borderRadius: 7, color: '#e8f4ea',
            fontFamily: "'Cinzel', serif", fontSize: '0.95rem',
            letterSpacing: '0.2em',
            transition: 'border-color 0.4s',
          }}
        />
        <button
          onClick={handleClick}
          style={{
            fontFamily: "'Cinzel', serif", fontSize: '0.72rem',
            letterSpacing: '0.1em', color: '#040f06',
            background: `linear-gradient(135deg, ${loc.accent}, ${loc.accent}cc)`,
            padding: '0.72rem 1.4rem', borderRadius: 7,
            boxShadow: `0 0 12px ${loc.glow}`,
            whiteSpace: 'nowrap',
          }}
        >
          Submit
        </button>
      </div>

      {/* ── Power-up buttons row ── */}
      {((skipCharges > 0) || (revealCharges > 0)) && (
        <div style={{ display: 'flex', gap: '0.6rem', marginTop: '0.7rem', justifyContent: 'flex-end' }}>
          {/* Reveal letter */}
          {revealCharges > 0 && (
            <button
              onClick={onReveal}
              onMouseEnter={e => e.currentTarget.style.opacity = '1'}
              onMouseLeave={e => e.currentTarget.style.opacity = '0.75'}
              style={{
                fontFamily: "'Cinzel', serif", fontSize: '0.62rem', letterSpacing: '0.1em',
                color: '#9060d0',
                background: '#9060d015',
                border: '1px solid #9060d040',
                padding: '0.3rem 0.75rem', borderRadius: 5,
                opacity: 0.75, transition: 'opacity 0.2s',
                display: 'flex', alignItems: 'center', gap: '0.3rem',
              }}
            >
              🔮 Reveal Letter ({revealCharges})
            </button>
          )}

          {/* Skip word */}
          {skipCharges > 0 && (
            <button
              onClick={onSkip}
              onMouseEnter={e => e.currentTarget.style.opacity = '1'}
              onMouseLeave={e => e.currentTarget.style.opacity = '0.75'}
              style={{
                fontFamily: "'Cinzel', serif", fontSize: '0.62rem', letterSpacing: '0.1em',
                color: '#c8a020',
                background: '#c8a02015',
                border: '1px solid #c8a02040',
                padding: '0.3rem 0.75rem', borderRadius: 5,
                opacity: 0.75, transition: 'opacity 0.2s',
                display: 'flex', alignItems: 'center', gap: '0.3rem',
              }}
            >
              ⚡ Skip Word ({skipCharges})
            </button>
          )}
        </div>
      )}
    </div>
  )
}