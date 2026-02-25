import { useState, useEffect } from 'react'
import { LOCATIONS, HIDDEN_LOCATIONS, DIFFICULTY } from '../../data/locations_enhanced.js'

// ─── Admin password (simple classroom PIN) ─────────────────────────────────
const ADMIN_PIN = '1234'
const STORAGE_KEY = 'wordforest_teacher_data'

function saveTeacherData(data) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)) } catch {}
}
function loadTeacherData() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) } catch { return null }
}

// ─── Sub-components ─────────────────────────────────────────────────────────
function Panel({ title, children, accent = '#4dff91' }) {
  return (
    <div style={{
      background: 'rgba(4,14,6,0.95)', border: `1px solid ${accent}30`,
      borderRadius: 12, padding: '1.2rem', marginBottom: '1rem',
    }}>
      <div style={{ fontFamily: "'Cinzel', serif", fontSize: '0.75rem', color: accent, letterSpacing: '0.15em', marginBottom: '0.9rem' }}>
        ✦ {title}
      </div>
      {children}
    </div>
  )
}

function InputField({ label, value, onChange, placeholder = '', type = 'text', style = {} }) {
  return (
    <div style={{ marginBottom: '0.6rem' }}>
      {label && <div style={{ fontSize: '0.68rem', color: '#789878', fontFamily: "'Cinzel', serif", letterSpacing: '0.1em', marginBottom: '0.25rem' }}>{label}</div>}
      <input
        type={type}
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        style={{
          width: '100%', padding: '0.55rem 0.8rem',
          background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.12)',
          borderRadius: 6, color: '#e8f4ea', fontFamily: "'Cinzel', serif", fontSize: '0.8rem',
          ...style,
        }}
      />
    </div>
  )
}

function Badge({ label, color = '#4dff91' }) {
  return (
    <span style={{
      background: `${color}18`, border: `1px solid ${color}40`, color,
      padding: '0.15rem 0.45rem', borderRadius: 3,
      fontFamily: "'Cinzel', serif", fontSize: '0.62rem', letterSpacing: '0.08em',
    }}>{label}</span>
  )
}

function Btn({ onClick, children, color = '#4dff91', danger = false, small = false, disabled = false }) {
  const bg = danger ? '#e05050' : color
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      style={{
        fontFamily: "'Cinzel', serif", fontSize: small ? '0.62rem' : '0.72rem',
        letterSpacing: '0.12em', color: disabled ? '#555' : '#040f06',
        background: disabled ? 'rgba(255,255,255,0.08)' : `linear-gradient(135deg,${bg},${bg}cc)`,
        padding: small ? '0.3rem 0.7rem' : '0.55rem 1.1rem',
        borderRadius: 5, border: 'none', cursor: disabled ? 'default' : 'pointer',
        transition: 'all 0.2s', whiteSpace: 'nowrap',
      }}
    >{children}</button>
  )
}

// ─── Word Editor Row ─────────────────────────────────────────────────────────
function WordRow({ word, index, accent, onUpdate, onDelete }) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState({ ...word })

  const save = () => { onUpdate(index, draft); setEditing(false) }

  return (
    <div style={{
      background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)',
      borderRadius: 8, padding: '0.7rem 0.9rem', marginBottom: '0.5rem',
    }}>
      {!editing ? (
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
          <span style={{ fontFamily: "'Cinzel', serif", fontSize: '0.85rem', color: accent, minWidth: 90 }}>
            {word.answer}
          </span>
          <span style={{ color: '#789878', fontSize: '0.75rem', flex: 1 }}>{word.hint.slice(0, 55)}…</span>
          <Badge label={word.difficulty || 'normal'} color={word.difficulty === 'hard' ? '#ff8060' : word.difficulty === 'easy' ? '#4dff91' : '#7ad4ff'} />
          <div style={{ display: 'flex', gap: '0.4rem' }}>
            <Btn small color={accent} onClick={() => setEditing(true)}>Edit</Btn>
            <Btn small danger onClick={() => onDelete(index)}>✕</Btn>
          </div>
        </div>
      ) : (
        <div>
          <InputField label="ANSWER" value={draft.answer} onChange={v => setDraft(d => ({ ...d, answer: v.toUpperCase() }))} />
          <InputField label="SCRAMBLED" value={draft.scrambled} onChange={v => setDraft(d => ({ ...d, scrambled: v.toUpperCase() }))} />
          <InputField label="HINT" value={draft.hint} onChange={v => setDraft(d => ({ ...d, hint: v }))} />
          <div style={{ marginBottom: '0.6rem' }}>
            <div style={{ fontSize: '0.68rem', color: '#789878', fontFamily: "'Cinzel', serif", letterSpacing: '0.1em', marginBottom: '0.25rem' }}>DIFFICULTY</div>
            <div style={{ display: 'flex', gap: '0.4rem' }}>
              {['easy','normal','hard'].map(d => (
                <button key={d} onClick={() => setDraft(f => ({ ...f, difficulty: d }))} style={{
                  padding: '0.25rem 0.65rem', borderRadius: 4, border: '1px solid',
                  borderColor: draft.difficulty === d ? accent : 'rgba(255,255,255,0.15)',
                  background: draft.difficulty === d ? `${accent}22` : 'transparent',
                  color: draft.difficulty === d ? accent : '#789878',
                  fontFamily: "'Cinzel', serif", fontSize: '0.65rem', cursor: 'pointer',
                }}>{d}</button>
              ))}
            </div>
          </div>
          <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem' }}>
            <Btn color={accent} onClick={save}>Save</Btn>
            <Btn color="#789878" onClick={() => { setDraft({ ...word }); setEditing(false) }}>Cancel</Btn>
          </div>
        </div>
      )}
    </div>
  )
}

// ─── Add Word Form ────────────────────────────────────────────────────────────
function AddWordForm({ accent, onAdd }) {
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState({ answer: '', scrambled: '', hint: '', difficulty: 'normal' })
  const autoScramble = (ans) => {
    const arr = ans.toUpperCase().split('')
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]]
    }
    // ensure it's actually different
    return arr.join('') === ans.toUpperCase() ? arr.reverse().join('') : arr.join('')
  }

  const handleAdd = () => {
    if (!form.answer.trim() || !form.hint.trim()) return
    const scr = form.scrambled.trim() || autoScramble(form.answer)
    onAdd({ ...form, answer: form.answer.toUpperCase(), scrambled: scr })
    setForm({ answer: '', scrambled: '', hint: '', difficulty: 'normal' })
    setOpen(false)
  }

  if (!open) return (
    <button onClick={() => setOpen(true)} style={{
      width: '100%', padding: '0.6rem', background: `${accent}08`,
      border: `1px dashed ${accent}35`, borderRadius: 8, color: accent,
      fontFamily: "'Cinzel', serif", fontSize: '0.72rem', letterSpacing: '0.12em', cursor: 'pointer',
    }}>+ Add New Word</button>
  )

  return (
    <div style={{ background: `${accent}08`, border: `1px solid ${accent}30`, borderRadius: 8, padding: '0.9rem', marginTop: '0.5rem' }}>
      <InputField label="ANSWER (the correct word)" value={form.answer} onChange={v => setForm(f => ({ ...f, answer: v }))} placeholder="e.g. FOREST" />
      <InputField label="SCRAMBLED (leave blank to auto-generate)" value={form.scrambled} onChange={v => setForm(f => ({ ...f, scrambled: v.toUpperCase() }))} placeholder="e.g. ROFSTE" />
      <InputField label="HINT FOR STUDENTS" value={form.hint} onChange={v => setForm(f => ({ ...f, hint: v }))} placeholder="Describe the word..." />
      <div style={{ marginBottom: '0.6rem' }}>
        <div style={{ fontSize: '0.68rem', color: '#789878', fontFamily: "'Cinzel', serif", letterSpacing: '0.1em', marginBottom: '0.25rem' }}>DIFFICULTY</div>
        <div style={{ display: 'flex', gap: '0.4rem' }}>
          {['easy','normal','hard'].map(d => (
            <button key={d} onClick={() => setForm(f => ({ ...f, difficulty: d }))} style={{
              padding: '0.25rem 0.65rem', borderRadius: 4, border: '1px solid',
              borderColor: form.difficulty === d ? accent : 'rgba(255,255,255,0.15)',
              background: form.difficulty === d ? `${accent}22` : 'transparent',
              color: form.difficulty === d ? accent : '#789878',
              fontFamily: "'Cinzel', serif", fontSize: '0.65rem', cursor: 'pointer',
            }}>{d}</button>
          ))}
        </div>
      </div>
      <div style={{ display: 'flex', gap: '0.5rem' }}>
        <Btn color={accent} onClick={handleAdd}>Add Word</Btn>
        <Btn color="#789878" onClick={() => setOpen(false)}>Cancel</Btn>
      </div>
    </div>
  )
}

// ─── Location Section ─────────────────────────────────────────────────────────
function LocationSection({ loc, locData, onUpdateWord, onDeleteWord, onAddWord, onUpdateHints, onUpdateDifficulty }) {
  const [expanded, setExpanded] = useState(false)
  const hints = locData.hintSettings || { showAfter: 2, partialAfter: 5 }
  const diff  = locData.difficulty  || 'normal'

  return (
    <div style={{ marginBottom: '0.7rem', border: `1px solid ${loc.accent}25`, borderRadius: 10, overflow: 'hidden' }}>
      <button
        onClick={() => setExpanded(e => !e)}
        style={{
          width: '100%', textAlign: 'left', padding: '0.9rem 1.1rem',
          background: `${loc.accent}0a`, border: 'none', cursor: 'pointer',
          display: 'flex', alignItems: 'center', gap: '0.8rem',
        }}
      >
        <span style={{ fontSize: '1rem' }}>
          {['🌿','🌫️','🌊','🔥','🌑','🌳'][loc.id] || '📍'}
        </span>
        <span style={{ fontFamily: "'Cinzel', serif", fontSize: '0.82rem', color: loc.accent, letterSpacing: '0.12em', flex: 1 }}>
          {loc.name}
        </span>
        <Badge label={`${(locData.words || loc.words).length} words`} color={loc.accent} />
        <Badge label={diff} color={diff === 'hard' ? '#ff8060' : diff === 'easy' ? '#4dff91' : '#7ad4ff'} />
        <span style={{ color: '#789878', fontSize: '0.8rem' }}>{expanded ? '▲' : '▼'}</span>
      </button>

      {expanded && (
        <div style={{ padding: '0.9rem 1.1rem', background: 'rgba(0,0,0,0.3)' }}>
          {/* Difficulty & Hint Settings */}
          <div style={{ display: 'flex', gap: '1rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
            <div>
              <div style={{ fontSize: '0.65rem', color: '#789878', fontFamily: "'Cinzel', serif", letterSpacing: '0.1em', marginBottom: '0.3rem' }}>DIFFICULTY MODE</div>
              <div style={{ display: 'flex', gap: '0.35rem' }}>
                {['easy','normal','hard','timed'].map(d => (
                  <button key={d} onClick={() => onUpdateDifficulty(loc.id, d)} style={{
                    padding: '0.22rem 0.55rem', borderRadius: 4, border: '1px solid',
                    borderColor: diff === d ? loc.accent : 'rgba(255,255,255,0.12)',
                    background: diff === d ? `${loc.accent}22` : 'transparent',
                    color: diff === d ? loc.accent : '#789878',
                    fontFamily: "'Cinzel', serif", fontSize: '0.62rem', cursor: 'pointer',
                  }}>{d}</button>
                ))}
              </div>
            </div>
            <div>
              <div style={{ fontSize: '0.65rem', color: '#789878', fontFamily: "'Cinzel', serif", letterSpacing: '0.1em', marginBottom: '0.3rem' }}>SHOW HINT AFTER (wrong answers)</div>
              <div style={{ display: 'flex', gap: '0.35rem' }}>
                {[1,2,3,4].map(n => (
                  <button key={n} onClick={() => onUpdateHints(loc.id, { ...hints, showAfter: n })} style={{
                    width: 32, height: 32, borderRadius: 4, border: '1px solid',
                    borderColor: hints.showAfter === n ? loc.accent : 'rgba(255,255,255,0.12)',
                    background: hints.showAfter === n ? `${loc.accent}22` : 'transparent',
                    color: hints.showAfter === n ? loc.accent : '#789878',
                    fontFamily: "'Cinzel', serif", fontSize: '0.75rem', cursor: 'pointer',
                  }}>{n}</button>
                ))}
              </div>
            </div>
          </div>

          {/* Words List */}
          {(locData.words || loc.words).map((w, i) => (
            <WordRow
              key={i} word={w} index={i} accent={loc.accent}
              onUpdate={(idx, updated) => onUpdateWord(loc.id, idx, updated)}
              onDelete={(idx) => onDeleteWord(loc.id, idx)}
            />
          ))}
          <AddWordForm accent={loc.accent} onAdd={(w) => onAddWord(loc.id, w)} />

          {/* Boss Words */}
          <div style={{ marginTop: '1.2rem', borderTop: `1px solid ${loc.accent}20`, paddingTop: '0.9rem' }}>
            <div style={{ fontFamily: "'Cinzel', serif", fontSize: '0.68rem', color: `${loc.accent}aa`, letterSpacing: '0.12em', marginBottom: '0.6rem' }}>
              ⚔ BOSS WORDS — {loc.boss.name}
            </div>
            {(locData.bossWords || loc.boss.words).map((w, i) => (
              <WordRow
                key={i} word={w} index={i} accent={loc.boss.clr || loc.accent}
                onUpdate={(idx, updated) => onUpdateWord(`boss_${loc.id}`, idx, updated)}
                onDelete={(idx) => onDeleteWord(`boss_${loc.id}`, idx)}
              />
            ))}
            <AddWordForm accent={loc.boss.clr || loc.accent} onAdd={(w) => onAddWord(`boss_${loc.id}`, w)} />
          </div>
        </div>
      )}
    </div>
  )
}

// ─── Login Screen ─────────────────────────────────────────────────────────────
function LoginScreen({ onLogin }) {
  const [pin, setPin] = useState('')
  const [err, setErr] = useState(false)

  const attempt = () => {
    if (pin === ADMIN_PIN) { onLogin(); setErr(false) }
    else { setErr(true); setPin('') }
  }

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 200,
      background: 'rgba(3,8,5,0.97)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
    }}>
      <div style={{
        background: 'rgba(4,14,6,0.99)', border: '2px solid #4dff9155',
        borderRadius: 18, padding: '3rem 3.5rem', textAlign: 'center', maxWidth: 400,
        boxShadow: '0 0 80px rgba(77,255,145,0.15)',
        animation: 'fadeScaleIn 0.4s ease',
      }}>
        <div style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>🔐</div>
        <div style={{ fontFamily: "'Cinzel', serif", fontSize: '1.1rem', color: '#4dff91', letterSpacing: '0.2em', marginBottom: '0.5rem' }}>
          TEACHER PANEL
        </div>
        <div style={{ fontFamily: "'Crimson Text', serif", color: '#789878', fontSize: '0.9rem', fontStyle: 'italic', marginBottom: '1.8rem' }}>
          Enter your admin PIN to access the control panel
        </div>
        <input
          type="password"
          value={pin}
          onChange={e => { setPin(e.target.value); setErr(false) }}
          onKeyDown={e => e.key === 'Enter' && attempt()}
          placeholder="PIN"
          maxLength={6}
          style={{
            width: '100%', padding: '0.8rem', textAlign: 'center',
            background: 'rgba(255,255,255,0.05)', border: `1px solid ${err ? '#ff5050' : '#4dff9140'}`,
            borderRadius: 8, color: '#e8f4ea', fontFamily: "'Cinzel', serif",
            fontSize: '1.2rem', letterSpacing: '0.4em', marginBottom: '0.5rem',
          }}
        />
        {err && <div style={{ color: '#ff8080', fontSize: '0.78rem', fontFamily: "'Crimson Text', serif", fontStyle: 'italic', marginBottom: '0.7rem' }}>
          Incorrect PIN. Try again.
        </div>}
        <button onClick={attempt} style={{
          width: '100%', padding: '0.8rem',
          background: 'linear-gradient(135deg, #4dff91, #4dff91bb)',
          color: '#040f06', fontFamily: "'Cinzel', serif", fontSize: '0.78rem',
          letterSpacing: '0.15em', borderRadius: 7, border: 'none', cursor: 'pointer',
          marginTop: '0.4rem',
        }}>ENTER ✦</button>
        <div style={{ color: '#405040', fontSize: '0.68rem', fontFamily: "'Crimson Text', serif", marginTop: '1rem', fontStyle: 'italic' }}>
          Default PIN: 1234 — change in TeacherPanel.jsx
        </div>
      </div>
    </div>
  )
}

// ─── Main Teacher Panel ───────────────────────────────────────────────────────
export default function TeacherPanel({ onClose, onDataChange }) {
  const [loggedIn, setLoggedIn] = useState(false)
  const [activeTab, setActiveTab] = useState('words')
  const [teacherData, setTeacherData] = useState(() => loadTeacherData() || {
    locations: {},        // overrides per location id: { words, bossWords, difficulty, hintSettings }
    globalSettings: {
      livesCount: 5,
      timedMode: false,
      defaultDifficulty: 'normal',
      comboStreakBonus: 20,
      hintCharges: 3,
    },
    stats: {
      resetCount: 0,
      lastModified: null,
    },
  })
  const [saved, setSaved] = useState(false)

  const persist = (data) => {
    setTeacherData(data)
    saveTeacherData(data)
    if (onDataChange) onDataChange(data)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  const updateWord = (locKey, idx, updated) => {
    const isBoss = String(locKey).startsWith('boss_')
    const locId  = isBoss ? parseInt(locKey.replace('boss_', '')) : locKey
    const field  = isBoss ? 'bossWords' : 'words'
    const base   = isBoss ? LOCATIONS[locId].boss.words : LOCATIONS[locId].words
    const current = teacherData.locations[locId]?.[field] || [...base]
    const updated_ = [...current]
    updated_[idx] = updated
    persist({
      ...teacherData,
      locations: {
        ...teacherData.locations,
        [locId]: { ...(teacherData.locations[locId] || {}), [field]: updated_ }
      }
    })
  }

  const deleteWord = (locKey, idx) => {
    const isBoss = String(locKey).startsWith('boss_')
    const locId  = isBoss ? parseInt(locKey.replace('boss_', '')) : locKey
    const field  = isBoss ? 'bossWords' : 'words'
    const base   = isBoss ? LOCATIONS[locId].boss.words : LOCATIONS[locId].words
    const current = [...(teacherData.locations[locId]?.[field] || base)]
    current.splice(idx, 1)
    persist({
      ...teacherData,
      locations: {
        ...teacherData.locations,
        [locId]: { ...(teacherData.locations[locId] || {}), [field]: current }
      }
    })
  }

  const addWord = (locKey, word) => {
    const isBoss = String(locKey).startsWith('boss_')
    const locId  = isBoss ? parseInt(locKey.replace('boss_', '')) : locKey
    const field  = isBoss ? 'bossWords' : 'words'
    const base   = isBoss ? LOCATIONS[locId].boss.words : LOCATIONS[locId].words
    const current = [...(teacherData.locations[locId]?.[field] || base), word]
    persist({
      ...teacherData,
      locations: {
        ...teacherData.locations,
        [locId]: { ...(teacherData.locations[locId] || {}), [field]: current }
      }
    })
  }

  const updateHints = (locId, hints) => {
    persist({
      ...teacherData,
      locations: { ...teacherData.locations, [locId]: { ...(teacherData.locations[locId] || {}), hintSettings: hints } }
    })
  }

  const updateDifficulty = (locId, diff) => {
    persist({
      ...teacherData,
      locations: { ...teacherData.locations, [locId]: { ...(teacherData.locations[locId] || {}), difficulty: diff } }
    })
  }

  const updateGlobal = (key, value) => {
    persist({ ...teacherData, globalSettings: { ...teacherData.globalSettings, [key]: value } })
  }

  const resetAllData = () => {
    if (window.confirm('Reset ALL teacher customizations? This cannot be undone.')) {
      const fresh = { locations: {}, globalSettings: teacherData.globalSettings, stats: { ...teacherData.stats, resetCount: (teacherData.stats?.resetCount || 0) + 1, lastModified: new Date().toISOString() } }
      persist(fresh)
    }
  }

  const gs = teacherData.globalSettings

  const TABS = [
    { key: 'words',    label: '📚 Words',    },
    { key: 'settings', label: '⚙️ Settings',  },
    { key: 'stats',    label: '📊 Stats',     },
  ]

  if (!loggedIn) return <LoginScreen onLogin={() => setLoggedIn(true)} />

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 200,
      background: 'rgba(3,8,5,0.97)',
      display: 'flex', flexDirection: 'column',
      fontFamily: "'Crimson Text', Georgia, serif",
    }}>
      {/* Header */}
      <div style={{
        display: 'flex', alignItems: 'center', padding: '1rem 1.8rem',
        borderBottom: '1px solid rgba(77,255,145,0.15)',
        background: 'rgba(4,14,6,0.98)', flexShrink: 0,
      }}>
        <div style={{ fontSize: '1.4rem', marginRight: '0.8rem' }}>🎓</div>
        <div>
          <div style={{ fontFamily: "'Cinzel', serif", fontSize: '1rem', color: '#4dff91', letterSpacing: '0.18em' }}>TEACHER CONTROL PANEL</div>
          <div style={{ fontFamily: "'Crimson Text', serif", fontSize: '0.78rem', color: '#789878', fontStyle: 'italic' }}>Word Forest — Admin Mode</div>
        </div>
        <div style={{ flex: 1 }} />
        {saved && <span style={{ color: '#4dff91', fontSize: '0.75rem', fontFamily: "'Cinzel', serif", marginRight: '1rem', animation: 'fadeIn 0.3s ease' }}>✓ Saved</span>}
        <button onClick={onClose} style={{
          fontFamily: "'Cinzel', serif", fontSize: '0.72rem', letterSpacing: '0.12em',
          color: '#789878', background: 'rgba(255,255,255,0.06)',
          border: '1px solid rgba(255,255,255,0.1)', padding: '0.5rem 1rem',
          borderRadius: 6, cursor: 'pointer',
        }}>✕ Close</button>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '0.3rem', padding: '0.8rem 1.8rem', borderBottom: '1px solid rgba(77,255,145,0.08)', flexShrink: 0, background: 'rgba(4,14,6,0.9)' }}>
        {TABS.map(t => (
          <button key={t.key} onClick={() => setActiveTab(t.key)} style={{
            fontFamily: "'Cinzel', serif", fontSize: '0.72rem', letterSpacing: '0.1em',
            padding: '0.45rem 1rem', borderRadius: 6, border: '1px solid',
            borderColor: activeTab === t.key ? '#4dff91' : 'rgba(255,255,255,0.1)',
            background: activeTab === t.key ? '#4dff9122' : 'transparent',
            color: activeTab === t.key ? '#4dff91' : '#789878', cursor: 'pointer',
          }}>{t.label}</button>
        ))}
      </div>

      {/* Content */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '1.4rem 1.8rem' }}>
        {/* ── WORDS TAB ── */}
        {activeTab === 'words' && (
          <div>
            <p style={{ color: '#789878', fontStyle: 'italic', fontSize: '0.88rem', marginBottom: '1.2rem' }}>
              Edit, delete, or add words per location. Changes override the defaults immediately.
              Boss words are listed separately within each location.
            </p>
            {LOCATIONS.map(loc => (
              <LocationSection
                key={loc.id} loc={loc}
                locData={teacherData.locations[loc.id] || {}}
                onUpdateWord={updateWord}
                onDeleteWord={deleteWord}
                onAddWord={addWord}
                onUpdateHints={updateHints}
                onUpdateDifficulty={updateDifficulty}
              />
            ))}
          </div>
        )}

        {/* ── SETTINGS TAB ── */}
        {activeTab === 'settings' && (
          <div>
            <Panel title="LIVES & DIFFICULTY">
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div>
                  <div style={{ fontSize: '0.68rem', color: '#789878', fontFamily: "'Cinzel', serif", letterSpacing: '0.1em', marginBottom: '0.4rem' }}>PLAYER LIVES (hearts)</div>
                  <div style={{ display: 'flex', gap: '0.35rem' }}>
                    {[3,4,5,6].map(n => (
                      <button key={n} onClick={() => updateGlobal('livesCount', n)} style={{
                        width: 40, height: 40, borderRadius: 6, border: '1px solid',
                        borderColor: gs.livesCount === n ? '#ff8080' : 'rgba(255,255,255,0.12)',
                        background: gs.livesCount === n ? '#ff808022' : 'transparent',
                        color: gs.livesCount === n ? '#ff8080' : '#789878',
                        fontFamily: "'Cinzel', serif", fontSize: '0.85rem', cursor: 'pointer',
                      }}>{n}</button>
                    ))}
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: '0.68rem', color: '#789878', fontFamily: "'Cinzel', serif", letterSpacing: '0.1em', marginBottom: '0.4rem' }}>DEFAULT DIFFICULTY</div>
                  <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
                    {['easy','normal','hard','timed'].map(d => (
                      <button key={d} onClick={() => updateGlobal('defaultDifficulty', d)} style={{
                        padding: '0.25rem 0.65rem', borderRadius: 4, border: '1px solid',
                        borderColor: gs.defaultDifficulty === d ? '#4dff91' : 'rgba(255,255,255,0.12)',
                        background: gs.defaultDifficulty === d ? '#4dff9122' : 'transparent',
                        color: gs.defaultDifficulty === d ? '#4dff91' : '#789878',
                        fontFamily: "'Cinzel', serif", fontSize: '0.65rem', cursor: 'pointer',
                      }}>{d}</button>
                    ))}
                  </div>
                </div>
              </div>
            </Panel>

            <Panel title="COMBO & HINTS">
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div>
                  <div style={{ fontSize: '0.68rem', color: '#789878', fontFamily: "'Cinzel', serif", letterSpacing: '0.1em', marginBottom: '0.4rem' }}>COMBO STREAK BONUS POINTS</div>
                  <input type="number" value={gs.comboStreakBonus} min={5} max={100} step={5}
                    onChange={e => updateGlobal('comboStreakBonus', parseInt(e.target.value))}
                    style={{ width: 90, padding: '0.5rem', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.15)', borderRadius: 6, color: '#e8f4ea', fontFamily: "'Cinzel', serif", fontSize: '0.9rem' }}
                  />
                </div>
                <div>
                  <div style={{ fontSize: '0.68rem', color: '#789878', fontFamily: "'Cinzel', serif", letterSpacing: '0.1em', marginBottom: '0.4rem' }}>STARTING HINT CHARGES</div>
                  <div style={{ display: 'flex', gap: '0.35rem' }}>
                    {[1,2,3,4,5].map(n => (
                      <button key={n} onClick={() => updateGlobal('hintCharges', n)} style={{
                        width: 36, height: 36, borderRadius: 6, border: '1px solid',
                        borderColor: gs.hintCharges === n ? '#ffd700' : 'rgba(255,255,255,0.12)',
                        background: gs.hintCharges === n ? '#ffd70022' : 'transparent',
                        color: gs.hintCharges === n ? '#ffd700' : '#789878',
                        fontFamily: "'Cinzel', serif", fontSize: '0.82rem', cursor: 'pointer',
                      }}>{n}</button>
                    ))}
                  </div>
                </div>
              </div>
            </Panel>

            <Panel title="DANGER ZONE" accent="#ff8060">
              <p style={{ color: '#789878', fontStyle: 'italic', fontSize: '0.85rem', marginBottom: '1rem' }}>
                Resetting will remove all custom words and revert to game defaults.
              </p>
              <Btn danger onClick={resetAllData}>Reset All Customizations</Btn>
            </Panel>
          </div>
        )}

        {/* ── STATS TAB ── */}
        {activeTab === 'stats' && (
          <div>
            <Panel title="CONFIGURATION SUMMARY">
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.8rem' }}>
                {[
                  { label: 'Lives per game',      val: gs.livesCount + ' ❤️' },
                  { label: 'Default difficulty',   val: gs.defaultDifficulty },
                  { label: 'Starting hints',       val: gs.hintCharges + ' 💡' },
                  { label: 'Streak bonus',         val: `+${gs.comboStreakBonus} pts` },
                  { label: 'Customized locations', val: Object.keys(teacherData.locations).length + ' / ' + LOCATIONS.length },
                  { label: 'Resets performed',     val: teacherData.stats?.resetCount || 0 },
                ].map((r, i) => (
                  <div key={i} style={{ background: 'rgba(255,255,255,0.03)', borderRadius: 7, padding: '0.7rem 0.9rem' }}>
                    <div style={{ fontSize: '0.62rem', color: '#789878', fontFamily: "'Cinzel', serif", letterSpacing: '0.1em' }}>{r.label}</div>
                    <div style={{ fontSize: '1.05rem', color: '#4dff91', fontFamily: "'Cinzel', serif", marginTop: '0.2rem' }}>{r.val}</div>
                  </div>
                ))}
              </div>
            </Panel>

            <Panel title="LOCATION OVERVIEW">
              {LOCATIONS.map(loc => {
                const custom = teacherData.locations[loc.id]
                return (
                  <div key={loc.id} style={{
                    display: 'flex', alignItems: 'center', gap: '0.8rem',
                    padding: '0.55rem 0.8rem', marginBottom: '0.4rem',
                    background: 'rgba(255,255,255,0.03)', borderRadius: 7,
                  }}>
                    <span style={{ color: loc.accent, fontFamily: "'Cinzel', serif", fontSize: '0.8rem', flex: 1 }}>{loc.name}</span>
                    <Badge label={(custom?.words || loc.words).length + ' words'} color={loc.accent} />
                    {custom?.difficulty && <Badge label={custom.difficulty} color="#7ad4ff" />}
                    {custom ? <span style={{ color: '#4dff91', fontSize: '0.7rem' }}>✦ Modified</span> : <span style={{ color: '#405040', fontSize: '0.7rem' }}>Default</span>}
                  </div>
                )
              })}
            </Panel>
          </div>
        )}
      </div>
    </div>
  )
}