import { useState, useEffect, useRef } from 'react'
import TeacherPanel from '../admin/TeacherPanel.jsx'

// ─── Animated rune background ─────────────────────────────────────────────────
const RUNES = ['ᚠ','ᚢ','ᚦ','ᚨ','ᚱ','ᚲ','ᚷ','ᚹ','ᚺ','ᚾ','ᛁ','ᛃ','ᛇ','ᛈ','ᛉ','ᛊ','ᛏ','ᛒ','ᛖ','ᛗ','ᛚ','ᛜ','ᛞ','ᛟ']
const BG_RUNES = Array.from({ length: 18 }, (_, i) => ({
  char:  RUNES[i % RUNES.length],
  left:  `${5 + Math.random() * 90}%`,
  dur:   (12 + Math.random() * 14).toFixed(1),
  del:   (Math.random() * 10).toFixed(1),
  size:  14 + Math.random() * 18,
  opacity: 0.06 + Math.random() * 0.1,
}))

// ─── Fireflies ────────────────────────────────────────────────────────────────
const FLIES = Array.from({ length: 22 }, () => ({
  l:   5 + Math.random() * 90,
  t:   10 + Math.random() * 75,
  dur: (3 + Math.random() * 5).toFixed(1),
  del: (Math.random() * 6).toFixed(1),
  dx:  ((Math.random() - 0.5) * 120).toFixed(0),
  dy:  ((Math.random() - 0.5) * 80).toFixed(0),
  dx2: ((Math.random() - 0.5) * 70).toFixed(0),
  dy2: ((Math.random() - 0.5) * 50).toFixed(0),
  clr: ['#4dff91','#7ad4ff','#ffd700','#c084fc','#ff9a3c'][Math.floor(Math.random()*5)],
  sz:  3 + Math.random() * 4,
}))

// ─── Menu Button ──────────────────────────────────────────────────────────────
function MenuBtn({ onClick, children, accent = '#4dff91', glow = 'rgba(77,255,145,0.4)', delay = 0, disabled = false, icon, danger = false }) {
  const [hovered, setHovered] = useState(false)
  const clr = danger ? '#ff6060' : accent
  const glw = danger ? 'rgba(255,80,80,0.4)' : glow

  return (
    <button
      onClick={disabled ? undefined : onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      disabled={disabled}
      style={{
        width: '100%',
        padding: '0.9rem 1.6rem',
        background: hovered && !disabled
          ? `linear-gradient(135deg, ${clr}18, ${clr}08)`
          : 'rgba(255,255,255,0.02)',
        border: `1px solid ${hovered && !disabled ? clr : disabled ? 'rgba(255,255,255,0.08)' : `${clr}35`}`,
        borderRadius: 10,
        cursor: disabled ? 'not-allowed' : 'pointer',
        display: 'flex', alignItems: 'center', gap: '0.85rem',
        transition: 'all 0.22s cubic-bezier(0.25,0.46,0.45,0.94)',
        transform: hovered && !disabled ? 'translateX(6px)' : 'translateX(0)',
        boxShadow: hovered && !disabled ? `0 0 22px ${glw}` : 'none',
        animation: `slideUp 0.5s ${delay}s both ease`,
        opacity: disabled ? 0.35 : 1,
      }}
    >
      {icon && (
        <span style={{
          fontSize: '1.3rem', width: 32, textAlign: 'center',
          filter: hovered && !disabled ? `drop-shadow(0 0 6px ${clr})` : 'none',
          transition: 'filter 0.2s',
        }}>{icon}</span>
      )}
      <div style={{ textAlign: 'left' }}>
        <div style={{
          fontFamily: "'Cinzel', serif",
          fontSize: '0.88rem', letterSpacing: '0.18em',
          color: disabled ? '#445544' : hovered ? clr : `${clr}cc`,
          transition: 'color 0.2s',
        }}>{children}</div>
      </div>
      {!disabled && (
        <span style={{
          marginLeft: 'auto', color: clr, opacity: hovered ? 0.9 : 0,
          transition: 'opacity 0.2s', fontSize: '0.9rem',
        }}>›</span>
      )}
    </button>
  )
}

// ─── Confirm Dialog ───────────────────────────────────────────────────────────
function ConfirmDialog({ message, onConfirm, onCancel, accent = '#ff6060' }) {
  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 300,
      background: 'rgba(0,0,0,0.75)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      animation: 'fadeIn 0.2s ease',
    }}>
      <div style={{
        background: 'rgba(4,12,6,0.99)',
        border: `2px solid ${accent}50`,
        borderRadius: 16, padding: '2rem 2.5rem',
        textAlign: 'center', maxWidth: 380,
        boxShadow: `0 0 60px ${accent}20`,
        animation: 'popIn 0.35s cubic-bezier(0.34,1.56,0.64,1)',
      }}>
        <div style={{ fontSize: '2rem', marginBottom: '0.7rem' }}>⚠️</div>
        <div style={{
          fontFamily: "'Crimson Text', serif", fontSize: '1.05rem',
          color: '#c8d8c8', fontStyle: 'italic', lineHeight: 1.7,
          marginBottom: '1.4rem',
        }}>{message}</div>
        <div style={{ display: 'flex', gap: '0.8rem', justifyContent: 'center' }}>
          <button onClick={onConfirm} style={{
            fontFamily: "'Cinzel', serif", fontSize: '0.72rem', letterSpacing: '0.15em',
            color: '#040f06', background: `linear-gradient(135deg,${accent},${accent}bb)`,
            padding: '0.6rem 1.5rem', borderRadius: 6, border: 'none', cursor: 'pointer',
          }}>Confirm</button>
          <button onClick={onCancel} style={{
            fontFamily: "'Cinzel', serif", fontSize: '0.72rem', letterSpacing: '0.15em',
            color: '#789878', background: 'rgba(255,255,255,0.06)',
            border: '1px solid rgba(255,255,255,0.12)',
            padding: '0.6rem 1.5rem', borderRadius: 6, cursor: 'pointer',
          }}>Cancel</button>
        </div>
      </div>
    </div>
  )
}

// ─── Main Menu ────────────────────────────────────────────────────────────────
export default function MainMenu({ hasCheckpoint, onNewGame, onContinue, onQuit }) {
  const [showTeacher,  setShowTeacher]  = useState(false)
  const [confirmNew,   setConfirmNew]   = useState(false)
  const [confirmQuit,  setConfirmQuit]  = useState(false)
  const [titleVisible, setTitleVisible] = useState(false)
  const canvasRef = useRef(null)

  // Title fade-in
  useEffect(() => {
    const t = setTimeout(() => setTitleVisible(true), 200)
    return () => clearTimeout(t)
  }, [])

  // Subtle canvas particle rain in background
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    canvas.width  = window.innerWidth
    canvas.height = window.innerHeight

    const drops = Array.from({ length: 60 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      speed: 0.3 + Math.random() * 0.6,
      size: Math.random() * 1.5 + 0.3,
      opacity: Math.random() * 0.12 + 0.03,
      color: ['#4dff91','#7ad4ff','#ffd700'][Math.floor(Math.random()*3)],
    }))

    let raf
    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      drops.forEach(d => {
        ctx.beginPath()
        ctx.arc(d.x, d.y, d.size, 0, Math.PI * 2)
        ctx.fillStyle = d.color
        ctx.globalAlpha = d.opacity
        ctx.fill()
        d.y += d.speed
        if (d.y > canvas.height) { d.y = -4; d.x = Math.random() * canvas.width }
      })
      ctx.globalAlpha = 1
      raf = requestAnimationFrame(draw)
    }
    draw()
    return () => cancelAnimationFrame(raf)
  }, [])

  const handleNewGame = () => {
    if (hasCheckpoint) setConfirmNew(true)
    else onNewGame()
  }

  const handleQuit = () => setConfirmQuit(true)

  return (
    <>
      {/* ── Background ── */}
      <div style={{
        position: 'fixed', inset: 0,
        background: 'radial-gradient(ellipse at 50% 30%, #0e2d14 0%, #050f08 55%, #020804 100%)',
        overflow: 'hidden',
      }}>
        {/* Canvas particle layer */}
        <canvas ref={canvasRef} style={{ position: 'absolute', inset: 0, zIndex: 0, pointerEvents: 'none' }} />

        {/* Rune rain */}
        <div style={{ position: 'absolute', inset: 0, zIndex: 1, pointerEvents: 'none', overflow: 'hidden' }}>
          {BG_RUNES.map((r, i) => (
            <div key={i} style={{
              position: 'absolute', left: r.left,
              fontFamily: 'serif', fontSize: r.size,
              color: '#4dff91', opacity: r.opacity,
              animation: `runeFloat ${r.dur}s ${r.del}s linear infinite`,
            }}>{r.char}</div>
          ))}
        </div>

        {/* Fireflies */}
        <div style={{ position: 'absolute', inset: 0, zIndex: 2, pointerEvents: 'none' }}>
          {FLIES.map((f, i) => (
            <div key={i} style={{
              position: 'absolute', left: `${f.l}%`, top: `${f.t}%`,
              width: f.sz, height: f.sz, borderRadius: '50%',
              background: f.clr, boxShadow: `0 0 8px 4px ${f.clr}90`,
              animation: `fireflyPulse ${f.dur}s ${f.del}s infinite ease-in-out`,
              '--dx': `${f.dx}px`, '--dy': `${f.dy}px`,
              '--dx2': `${f.dx2}px`, '--dy2': `${f.dy2}px`,
            }} />
          ))}
        </div>

        {/* Bottom mist */}
        <div style={{
          position: 'absolute', bottom: 0, left: '-10%', width: '120%', height: '35%',
          background: 'linear-gradient(to top, rgba(20,60,30,0.18) 0%, transparent 100%)',
          animation: 'mistDrift 14s ease-in-out infinite alternate',
          zIndex: 2, pointerEvents: 'none',
        }} />

        {/* Tree silhouettes left */}
        <svg style={{ position: 'absolute', bottom: 0, left: 0, width: '28%', height: '55%', zIndex: 3, pointerEvents: 'none', opacity: 0.7 }}
          viewBox="0 0 300 400" preserveAspectRatio="xMinYMax slice">
          <path d="M0,400 L0,180 Q30,90 60,180 L60,400Z" fill="#071a0b" />
          <path d="M25,400 L25,140 Q60,60 95,140 L95,400Z" fill="#071a0b" opacity=".9" />
          <path d="M80,400 L80,200 Q105,145 130,200 L130,400Z" fill="#071a0b" opacity=".7" />
          <path d="M120,400 L120,170 Q150,100 180,170 L180,400Z" fill="#071a0b" opacity=".55" />
          <rect x="0" y="370" width="300" height="35" fill="#071a0b" />
        </svg>

        {/* Tree silhouettes right */}
        <svg style={{ position: 'absolute', bottom: 0, right: 0, width: '28%', height: '55%', zIndex: 3, pointerEvents: 'none', opacity: 0.7 }}
          viewBox="0 0 300 400" preserveAspectRatio="xMaxYMax slice">
          <path d="M300,400 L300,180 Q270,90 240,180 L240,400Z" fill="#071a0b" />
          <path d="M275,400 L275,140 Q240,60 205,140 L205,400Z" fill="#071a0b" opacity=".9" />
          <path d="M220,400 L220,200 Q195,145 170,200 L170,400Z" fill="#071a0b" opacity=".7" />
          <path d="M180,400 L180,170 Q150,100 120,170 L120,400Z" fill="#071a0b" opacity=".55" />
          <rect x="0" y="370" width="300" height="35" fill="#071a0b" />
        </svg>

        {/* ── Main layout ── */}
        <div style={{
          position: 'relative', zIndex: 10,
          width: '100%', height: '100%',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <div style={{
            display: 'flex', flexDirection: 'column', alignItems: 'center',
            width: 'min(420px, 88vw)',
          }}>

            {/* ── Logo / Title ── */}
            <div style={{
              textAlign: 'center', marginBottom: '2.8rem',
              opacity: titleVisible ? 1 : 0,
              transform: titleVisible ? 'translateY(0)' : 'translateY(-20px)',
              transition: 'opacity 0.9s ease, transform 0.9s ease',
            }}>
              {/* Emblem */}
              <div style={{
                fontSize: '3.8rem', marginBottom: '0.6rem',
                animation: 'ancientPulse 3s ease-in-out infinite',
                filter: 'drop-shadow(0 0 20px rgba(77,255,145,0.5))',
              }}>🌳</div>

              <div style={{
                fontFamily: "'Cinzel', serif",
                fontSize: 'clamp(1.6rem, 5vw, 2.4rem)',
                fontWeight: 700,
                color: '#4dff91',
                letterSpacing: '0.22em',
                textShadow: '0 0 30px rgba(77,255,145,0.6), 0 0 60px rgba(77,255,145,0.2)',
                animation: 'titlePulse 4s ease-in-out infinite',
                marginBottom: '0.3rem',
              }}>WORD FOREST</div>

              <div style={{
                fontFamily: "'Crimson Text', serif",
                fontSize: '0.88rem', color: '#789878',
                fontStyle: 'italic', letterSpacing: '0.12em',
              }}>Restore the words. Heal the forest.</div>

              {/* Decorative line */}
              <div style={{
                width: 180, height: 1, margin: '1rem auto 0',
                background: 'linear-gradient(to right, transparent, #4dff9155, transparent)',
              }} />
            </div>

            {/* ── Menu Buttons ── */}
            <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>

              {/* Continue — only if checkpoint exists */}
              <MenuBtn
                onClick={onContinue}
                accent="#4dff91"
                glow="rgba(77,255,145,0.4)"
                icon="📖"
                delay={0.1}
                disabled={!hasCheckpoint}
              >
                {hasCheckpoint ? 'Continue Journey' : 'Continue Journey'}
              </MenuBtn>

              {/* New Game */}
              <MenuBtn
                onClick={handleNewGame}
                accent="#7ad4ff"
                glow="rgba(122,212,255,0.4)"
                icon="⚔️"
                delay={0.18}
              >
                New Game
              </MenuBtn>

              {/* Divider */}
              <div style={{
                width: '100%', height: 1, margin: '0.3rem 0',
                background: 'linear-gradient(to right, transparent, rgba(255,255,255,0.08), transparent)',
              }} />

              {/* Teacher Panel — prominently placed */}
              <MenuBtn
                onClick={() => setShowTeacher(true)}
                accent="#ffd700"
                glow="rgba(255,215,0,0.4)"
                icon="🎓"
                delay={0.26}
              >
                Teacher Panel
              </MenuBtn>

              {/* Divider */}
              <div style={{
                width: '100%', height: 1, margin: '0.3rem 0',
                background: 'linear-gradient(to right, transparent, rgba(255,255,255,0.08), transparent)',
              }} />

              {/* Quit */}
              <MenuBtn
                onClick={handleQuit}
                accent="#ff8060"
                glow="rgba(255,80,60,0.35)"
                icon="🚪"
                danger
                delay={0.34}
              >
                Quit Game
              </MenuBtn>
            </div>

            {/* ── Version tag ── */}
            <div style={{
              marginTop: '2rem',
              fontFamily: "'Crimson Text', serif",
              fontSize: '0.72rem', color: '#2a4a2a',
              letterSpacing: '0.1em',
              animation: 'slideUp 0.5s 0.5s both ease',
            }}>
              v1.0 · Word Forest
            </div>
          </div>
        </div>
      </div>

      {/* ── Teacher Panel overlay ── */}
      {showTeacher && (
        <TeacherPanel onClose={() => setShowTeacher(false)} />
      )}

      {/* ── Confirm New Game ── */}
      {confirmNew && (
        <ConfirmDialog
          message="Starting a new game will erase your current progress. Are you sure?"
          accent="#7ad4ff"
          onConfirm={() => { setConfirmNew(false); onNewGame() }}
          onCancel={() => setConfirmNew(false)}
        />
      )}

      {/* ── Confirm Quit ── */}
      {confirmQuit && (
        <ConfirmDialog
          message="Are you sure you want to quit? Your progress has been saved."
          accent="#ff6060"
          onConfirm={() => { setConfirmQuit(false); onQuit?.() }}
          onCancel={() => setConfirmQuit(false)}
        />
      )}
    </>
  )
}