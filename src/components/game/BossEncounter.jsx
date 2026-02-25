import { useState, useEffect, useRef } from 'react'
import BossSprite from '../boss/BossSprite.jsx'
import { checkWord, partialReveal } from '../../data/locations_enhanced.js'

// ─── HP Orbs ─────────────────────────────────────────────────────────────────
function HpOrbs({ total, remaining, clr }) {
  return (
    <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
      {Array.from({ length: total }).map((_, i) => {
        const alive = i < remaining
        return (
          <div key={i} style={{
            width: 18, height: 18, borderRadius: '50%',
            background: alive ? clr : 'rgba(255,255,255,0.08)',
            border: `2px solid ${alive ? clr : 'rgba(255,255,255,0.15)'}`,
            boxShadow: alive ? `0 0 10px 3px ${clr}` : 'none',
            transition: 'all 0.4s ease',
            animation: alive ? `mapNodeGlow 2s ease-in-out infinite` : 'hpOrbDie 0.5s ease forwards',
            '--node-clr': clr,
          }} />
        )
      })}
    </div>
  )
}

// ─── Lightning BG effect ─────────────────────────────────────────────────────
function LightningBG({ clr, intensity = 0.3 }) {
  return (
    <div style={{
      position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 0, overflow: 'hidden',
    }}>
      {/* Atmospheric overlays */}
      <div style={{
        position: 'absolute', inset: 0,
        background: `radial-gradient(ellipse at 65% 35%, ${clr}18 0%, transparent 65%)`,
        animation: 'thunderFlash 8s ease-in-out infinite',
      }} />
      <div style={{
        position: 'absolute', inset: 0,
        background: `radial-gradient(ellipse at 65% 40%, ${clr}0e 0%, transparent 55%)`,
        animation: 'thunderFlash 5s 2.5s ease-in-out infinite',
      }} />
      {/* Scan lines for drama */}
      {Array.from({ length: 8 }).map((_, i) => (
        <div key={i} style={{
          position: 'absolute', left: 0, right: 0,
          top: `${8 + i * 12}%`, height: 1,
          background: `linear-gradient(to right, transparent, ${clr}10, transparent)`,
          opacity: 0.4,
        }} />
      ))}
    </div>
  )
}

// ─── Scramble Tiles ───────────────────────────────────────────────────────────
function ScrambleTiles({ word, accent, glow }) {
  const letters = word.scrambled.split('')
  const tileW   = Math.min(52, Math.floor(Math.min(window.innerWidth * 0.65, 520) / letters.length) - 5)
  return (
    <div style={{ display: 'flex', gap: '0.3rem', justifyContent: 'center', flexWrap: 'wrap', margin: '0.6rem 0' }}>
      {letters.map((ch, i) => (
        <div key={i} style={{
          width: tileW, height: tileW,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          background: `${accent}12`, border: `2px solid ${accent}70`, borderRadius: 7,
          fontFamily: "'Cinzel', serif", fontWeight: 700,
          fontSize: tileW > 36 ? '1.3rem' : '0.95rem',
          color: accent,
          boxShadow: `0 0 8px ${glow}60`,
          animation: `tileFloat ${1.4 + i * 0.14}s ${i * 0.05}s ease-in-out infinite alternate`,
        }}>{ch}</div>
      ))}
    </div>
  )
}

// ─── BossEncounter Main Component ────────────────────────────────────────────
export default function BossEncounter({ loc, boss, onDefeat }) {
  const [phase,      setPhase]      = useState('entrance')   // entrance|intro|fight|defeated
  const [introLine,  setIntroLine]  = useState(0)
  const [wordIdx,    setWordIdx]    = useState(0)
  const [hpLeft,     setHpLeft]     = useState(boss.hp)
  const [attempts,   setAttempts]   = useState(0)
  const [showHint,   setShowHint]   = useState(false)
  const [inputVal,   setInputVal]   = useState('')
  const [isAttacking,setIsAttacking]= useState(false)
  const [isHit,      setIsHit]      = useState(false)
  const [isDefeated, setIsDefeated] = useState(false)
  const [shaking,    setShaking]    = useState(false)
  const [fbMsg,      setFbMsg]      = useState('')
  const [fbType,     setFbType]     = useState(null)  // 'ok'|'fail'|null
  const [defeatLine, setDefeatLine] = useState(0)

  const inputRef  = useRef(null)
  const shakeRef  = useRef(null)
  const word      = boss.words[wordIdx]

  // ── Entrance animation → intro phase ──
  useEffect(() => {
    const t = setTimeout(() => {
      setPhase('intro')
      setIntroLine(0)
    }, 1200)
    return () => clearTimeout(t)
  }, [])

  useEffect(() => {
    if (phase === 'fight') {
      setInputVal('')
      setTimeout(() => inputRef.current?.focus(), 100)
    }
  }, [phase, wordIdx])

  // ── Advance intro dialogue ──
  const advanceIntro = () => {
    if (introLine < boss.introLines.length - 1) {
      setIntroLine(l => l + 1)
    } else {
      setPhase('fight')
    }
  }

  // ── Trigger screen shake ──
  const triggerShake = () => {
    setShaking(true)
    clearTimeout(shakeRef.current)
    shakeRef.current = setTimeout(() => setShaking(false), 600)
  }

  // ── Submit answer ──
  const handleSubmit = () => {
    if (!inputVal.trim() || phase !== 'fight') return
    const val = inputVal
    setInputVal('')

    if (checkWord(val, word.answer)) {
      // Correct — boss takes a hit
      setIsHit(true)
      setFbMsg(`✦ "${word.answer}" — Correct! The ${boss.name} recoils!`)
      setFbType('ok')
      setTimeout(() => setIsHit(false), 700)
      const newHp = hpLeft - 1
      setHpLeft(newHp)
      setTimeout(() => setFbMsg(''), 2000)

      if (newHp <= 0) {
        // Boss defeated
        setTimeout(() => {
          setPhase('defeated')
          setIsDefeated(true)
          setDefeatLine(0)
        }, 900)
      } else {
        setWordIdx(w => w + 1)
        setAttempts(0)
        setShowHint(false)
      }
    } else {
      // Wrong — boss attacks
      const na = attempts + 1
      setAttempts(na)
      if (na >= 3) setShowHint(true)
      setIsAttacking(true)
      triggerShake()
      const aLine = boss.attackLines[Math.floor(Math.random() * boss.attackLines.length)]
      setFbMsg(aLine)
      setFbType('fail')
      setTimeout(() => setIsAttacking(false), 600)
      setTimeout(() => { setFbMsg(''); setFbType(null) }, 2500)
    }
  }

  const handleKey = (e) => { if (e.key === 'Enter') handleSubmit() }

  // ── Advance defeat dialogue → call onDefeat ──
  const advanceDefeat = () => {
    if (defeatLine < boss.defeatLines.length - 1) {
      setDefeatLine(l => l + 1)
    } else {
      onDefeat()
    }
  }

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 45,
      background: `radial-gradient(ellipse at 65% 40%, ${boss.glowClr}14 0%, #040208 70%)`,
      animation: 'bossArenaIn 0.6s ease',
      overflow: 'hidden',
    }}>
      <LightningBG clr={boss.clr} />

      {/* Shaking wrapper */}
      <div style={{
        position: 'absolute', inset: 0,
        animation: shaking ? 'screenShake 0.5s ease' : 'none',
      }}>
        {/* ── TOP BAR ─────────────────────────────────── */}
        <div style={{
          position: 'absolute', top: 0, left: 0, right: 0,
          padding: '0.9rem 1.5rem',
          background: 'rgba(0,0,0,0.55)',
          backdropFilter: 'blur(8px)',
          borderBottom: `1px solid ${boss.clr}30`,
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          zIndex: 10,
        }}>
          <div>
            <div style={{ fontFamily: "'Cinzel', serif", fontSize: '1rem', color: boss.clr, letterSpacing: '0.15em', textShadow: `0 0 15px ${boss.glowClr}` }}>
              ⚔ {boss.name}
            </div>
            <div style={{ fontFamily: "'Crimson Text', serif", fontSize: '0.8rem', color: '#888', fontStyle: 'italic' }}>
              {boss.title}
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.9rem' }}>
            <div style={{ fontFamily: "'Cinzel', serif", fontSize: '0.65rem', color: boss.clr, letterSpacing: '0.1em', opacity: 0.7 }}>HP</div>
            <HpOrbs total={boss.hp} remaining={hpLeft} clr={boss.clr} />
          </div>
        </div>

        {/* ── BOSS SPRITE (right side) ─────────────────── */}
        <div style={{
          position: 'absolute',
          right: '5%',
          top: '50%',
          transform: 'translateY(-58%)',
          zIndex: 5,
          animation: phase === 'entrance' ? 'bossEntrance 1.1s cubic-bezier(0.25,0.46,0.45,0.94)' : 'none',
        }}>
          <div style={{
            position: 'absolute', inset: '-40px',
            background: `radial-gradient(ellipse, ${boss.glowClr}18 0%, transparent 70%)`,
            borderRadius: '50%',
            animation: 'ringPulse 2.5s ease-in-out infinite',
          }} />
          <div style={{
            animation: isHit
              ? 'bossHit 0.45s ease'
              : isDefeated
              ? 'bossDefeat 1.2s ease forwards'
              : `bossFloat 3.5s ease-in-out infinite, bossIdleGlow 3s ease-in-out infinite`,
            '--boss-clr': boss.glowClr,
            filter: isDefeated ? undefined : `drop-shadow(0 0 18px ${boss.glowClr})`,
          }}>
            <BossSprite
              type={boss.type}
              isAttacking={isAttacking}
              isDefeated={isDefeated}
              clr={boss.clr}
              glowClr={boss.glowClr}
            />
          </div>

          {/* Defeat explosion glow */}
          {isDefeated && (
            <div style={{
              position: 'absolute', inset: '-60px',
              background: `radial-gradient(ellipse, ${boss.glowClr} 0%, transparent 70%)`,
              animation: 'bossDefeatedGlow 1.5s ease forwards',
              borderRadius: '50%',
              zIndex: -1,
            }} />
          )}
        </div>

        {/* ── FEEDBACK FLASH ───────────────────────────── */}
        {fbMsg && (
          <div style={{
            position: 'absolute', top: '16%', left: '50%', transform: 'translateX(-50%)',
            zIndex: 20, maxWidth: 480, width: '90vw',
            background: fbType === 'ok' ? 'rgba(4,20,8,0.95)' : 'rgba(20,4,4,0.95)',
            border: `1px solid ${fbType === 'ok' ? boss.clr : '#e05050'}`,
            borderRadius: 10, padding: '0.7rem 1.2rem',
            fontFamily: "'Cinzel', serif", fontSize: '0.85rem',
            color: fbType === 'ok' ? boss.clr : '#ff8080',
            textAlign: 'center', letterSpacing: '0.08em',
            boxShadow: `0 0 20px ${fbType === 'ok' ? boss.glowClr : 'rgba(200,50,50,0.5)'}`,
            animation: fbType === 'ok' ? 'popIn 0.35s ease' : 'shakeX 0.35s ease',
          }}>
            {fbMsg}
          </div>
        )}

        {/* ── INTRO PHASE ──────────────────────────────── */}
        {phase === 'intro' && (
          <div style={{
            position: 'absolute', bottom: '8%', left: '4%',
            width: 'min(500px, 50vw)', zIndex: 10,
            background: 'rgba(4,4,10,0.94)',
            border: `1px solid ${boss.clr}55`,
            borderRadius: 14, padding: '1.3rem 1.6rem',
            backdropFilter: 'blur(10px)',
            boxShadow: `0 0 35px ${boss.glowClr}20`,
            animation: 'fadeScaleIn 0.4s ease',
          }}>
            <div style={{ fontFamily: "'Cinzel', serif", fontSize: '0.72rem', color: boss.clr, letterSpacing: '0.15em', marginBottom: '0.5rem', opacity: 0.85 }}>
              ⚔ {boss.name}
            </div>
            <div style={{ fontFamily: "'Crimson Text', serif", fontSize: '1.1rem', lineHeight: 1.75, color: '#e0e0e8', fontStyle: 'italic', minHeight: '3rem', animation: 'bossTextFlicker 8s 2s infinite' }}>
              {boss.introLines[introLine]}
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '0.9rem' }}>
              <button onClick={advanceIntro}
                onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-2px)'}
                onMouseLeave={e => e.currentTarget.style.transform = ''}
                style={{
                  fontFamily: "'Cinzel', serif", fontSize: '0.72rem', letterSpacing: '0.15em',
                  color: '#050f08', background: `linear-gradient(135deg, ${boss.clr}, ${boss.clr}bb)`,
                  padding: '0.55rem 1.3rem', borderRadius: 5,
                  boxShadow: `0 0 12px ${boss.glowClr}`,
                  transition: 'transform 0.2s',
                }}>
                {introLine < boss.introLines.length - 1 ? 'Continue ▶' : '⚔ Fight!'}
              </button>
            </div>
          </div>
        )}

        {/* ── FIGHT PHASE ──────────────────────────────── */}
        {phase === 'fight' && (
          <div style={{
            position: 'absolute', bottom: '6%', left: '4%',
            width: 'min(520px, 55vw)', zIndex: 10,
            background: 'rgba(4,4,10,0.96)',
            border: `1px solid ${boss.clr}70`,
            borderRadius: 14, padding: '1.4rem 1.6rem',
            backdropFilter: 'blur(10px)',
            boxShadow: `0 0 45px ${boss.glowClr}25`,
            animation: 'fadeScaleIn 0.35s ease',
          }}>
            <div style={{ fontFamily: "'Cinzel', serif", fontSize: '0.7rem', color: boss.clr, letterSpacing: '0.15em', marginBottom: '0.4rem', opacity: 0.8 }}>
              ⚔ {boss.name} — unscramble to strike
            </div>

            <ScrambleTiles word={word} accent={boss.clr} glow={boss.glowClr} />

            {/* Hint */}
            {showHint && (
              <div style={{
                background: `${boss.clr}10`, border: `1px solid ${boss.clr}30`,
                borderRadius: 7, padding: '0.5rem 0.85rem', marginBottom: '0.7rem',
                fontFamily: "'Crimson Text', serif", fontSize: '0.9rem', color: '#c0c8c0', fontStyle: 'italic',
              }}>
                💡 {word.hint}
                {attempts >= 5 && (
                  <div style={{ marginTop: '0.3rem', fontFamily: "'Cinzel', serif", fontSize: '0.78rem', color: boss.clr, letterSpacing: '0.2em' }}>
                    Starts with: {partialReveal(word.answer)}
                  </div>
                )}
              </div>
            )}

            {attempts > 0 && (
              <div style={{ textAlign: 'center', fontSize: '0.78rem', color: attempts >= 3 ? '#ff9060' : '#888', marginBottom: '0.45rem', fontFamily: "'Crimson Text', serif" }}>
                {attempts >= 3 ? `${attempts} attempts — you can do this!` : `Attempt ${attempts}`}
              </div>
            )}

            <div style={{ display: 'flex', gap: '0.6rem' }}>
              <input ref={inputRef} value={inputVal}
                onChange={e => setInputVal(e.target.value.toUpperCase())}
                onKeyDown={handleKey}
                placeholder="Your answer…"
                style={{
                  flex: 1, padding: '0.65rem 0.9rem',
                  background: 'rgba(255,255,255,0.05)', border: `1px solid ${boss.clr}45`, borderRadius: 7,
                  color: '#e8e8f4', fontFamily: "'Cinzel', serif", fontSize: '0.9rem', letterSpacing: '0.18em',
                }}
              />
              <button onClick={handleSubmit} style={{
                fontFamily: "'Cinzel', serif", fontSize: '0.7rem', letterSpacing: '0.1em',
                color: '#04040a', background: `linear-gradient(135deg, ${boss.clr}, ${boss.clr}cc)`,
                padding: '0.65rem 1.2rem', borderRadius: 7,
                boxShadow: `0 0 10px ${boss.glowClr}`,
              }}>Strike</button>
            </div>
          </div>
        )}

        {/* ── ENTRANCE loading ─────────────────────────── */}
        {phase === 'entrance' && (
          <div style={{
            position: 'absolute', bottom: '8%', left: '4%',
            fontFamily: "'Cinzel', serif", fontSize: '1.1rem', color: boss.clr,
            letterSpacing: '0.25em', opacity: 0.7,
            animation: 'titlePulse 1.5s ease-in-out infinite',
            zIndex: 10,
          }}>
            {boss.name} approaches…
          </div>
        )}

        {/* ── DEFEATED PHASE ───────────────────────────── */}
        {phase === 'defeated' && (
          <div style={{
            position: 'absolute', bottom: '8%', left: '4%',
            width: 'min(500px, 50vw)', zIndex: 10,
            background: 'rgba(4,14,4,0.97)',
            border: `2px solid ${boss.clr}`,
            borderRadius: 14, padding: '1.4rem 1.6rem',
            boxShadow: `0 0 55px ${boss.glowClr}40`,
            animation: 'popIn 0.55s cubic-bezier(0.34,1.56,0.64,1)',
          }}>
            <div style={{ fontFamily: "'Cinzel', serif", fontSize: '0.8rem', color: boss.clr, letterSpacing: '0.12em', marginBottom: '0.6rem' }}>
              ✦ {boss.name} — Defeated
            </div>
            <div style={{ fontFamily: "'Crimson Text', serif", fontSize: '1.1rem', lineHeight: 1.8, color: '#d8e8d8', fontStyle: 'italic', marginBottom: '1rem' }}>
              {boss.defeatLines[defeatLine]}
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button onClick={advanceDefeat}
                onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.04)'}
                onMouseLeave={e => e.currentTarget.style.transform = ''}
                style={{
                  fontFamily: "'Cinzel', serif", fontSize: '0.75rem', letterSpacing: '0.15em',
                  color: '#040f06', background: `linear-gradient(135deg, ${boss.clr}, ${boss.clr}bb)`,
                  padding: '0.6rem 1.5rem', borderRadius: 6,
                  boxShadow: `0 0 18px ${boss.glowClr}`,
                  transition: 'transform 0.2s',
                }}>
                {defeatLine < boss.defeatLines.length - 1 ? 'Continue ▶' : 'Victory! ✦'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
