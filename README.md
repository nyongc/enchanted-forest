# 🌿 Words of the Enchanted Forest

A story-mode educational adventure game set in a mysterious forest.
Explore 6 unique locations on a **clickable world map**, defeat animated **boss monsters**, and restore the lost words of the forest.

## 🚀 Quick Start

```bash
# 1. Install dependencies  (one time only)
npm install

# 2. Launch dev server
npm run dev

# 3. Open → http://localhost:5173
```

---

## 🗺️ World Map & Game Flow

```
Intro Cutscene
     ↓
 World Map  ← ← ← ← ← ← ←
     ↓                     ↑
 Select Location           │
     ↓                     │
 NPC Dialogue              │
     ↓                     │
 Word Scrambles (NPC)      │
     ↓                     │
 Boss Encounter ⚔          │
     ↓                     │
 Area Cleared → Map ────── ┘
     (if last area)
     ↓
 Victory Screen 🌟
```

---

## 📍 Locations, NPCs & Bosses

| # | Area                    | NPC    | Boss                  | Difficulty |
|---|-------------------------|--------|-----------------------|------------|
| 1 | Forest Entrance         | Bramble | Thornhog             | Very Easy  |
| 2 | Whispering Path         | Sylph   | Mistveil             | Easy       |
| 3 | Old River Crossing      | Finn    | Rivertide Serpent    | Moderate   |
| 4 | Forgotten Camp          | Ember   | Ashwraith            | Challenging|
| 5 | Shadow Grove            | Shade   | Nightshade Predator  | Hard       |
| 6 | Ancient Tree Sanctuary  | Ancient Tree | The Unraveler   | Boss-level |

---

## ✨ Features

### 🗺️ World Map
- Interactive SVG map with all 6 locations
- Locked / Available / Completed node states with visual indicators
- Animated paths between nodes glow as you unlock areas
- Location tooltips on hover
- Locked nodes shake when clicked

### ⚔ Boss Encounters
- Every area ends with a unique boss monster (full SVG illustration)
- Each boss has intro dialogue, attack taunts, and defeat lines
- HP orbs deplete as you solve boss scramble words
- Screen shake on wrong answers
- Boss-specific visual effects and animations

### 📖 Story Mode
- 8-panel intro cutscene
- Each NPC has a unique personality and story role
- Boss dialogue integrates naturally into the narrative
- Full outro dialogue after each boss is defeated
- Final resolution at the Ancient Tree

### 🔤 Word Challenges
- NPC words: easy to moderate difficulty
- Boss words: always harder than the NPC in the same area
- Hint system (activates after 3 fails, partial reveal after 5)
- Score system (more points for fewer attempts)

### 💾 Checkpoints
- Progress saved to `localStorage` after each area
- Returning players start from the World Map at their furthest cleared area
- Word inventory preserved between sessions

### 🎨 Visual & Audio
- Unique color theme and environment per location
- Animated NPCs (blinking, talking, floating)
- Animated player with walking legs
- Particles, fireflies, mist, stars per biome
- Web Audio sound effects (typing, correct, wrong, boss fanfare, victory)
- Word inventory panel tracking all restored words

---

## 📁 Project Structure

```
enchanted-forest/
├── index.html
├── package.json
├── vite.config.js
└── src/
    ├── App.jsx                         ← Root: screen manager + checkpoint
    ├── main.jsx                        ← React entry point
    ├── animations.css                  ← All @keyframes + global reset
    ├── data/
    │   └── locations.js               ← All 6 locations, NPCs, bosses, words
    ├── hooks/
    │   ├── useAudio.js                ← Web Audio sound engine
    │   └── useCheckpoint.js           ← localStorage save/load/clear
    └── components/
        ├── GameScreen.jsx             ← Game orchestrator (NPC + boss phases)
        ├── map/
        │   └── WorldMap.jsx           ← Interactive SVG world map
        ├── boss/
        │   └── BossSprite.jsx         ← 6 unique animated boss SVG sprites
        ├── environment/
        │   ├── Stars.jsx
        │   ├── Particles.jsx
        │   ├── Fireflies.jsx
        │   ├── Mist.jsx
        │   ├── Trees.jsx
        │   └── GroundPath.jsx
        ├── characters/
        │   ├── Player.jsx
        │   └── NPC.jsx
        ├── game/
        │   ├── DialogueBox.jsx
        │   ├── WordPuzzle.jsx
        │   ├── Feedback.jsx
        │   ├── AreaComplete.jsx
        │   └── BossEncounter.jsx      ← Boss fight UI with HP orbs + screen shake
        ├── hud/
        │   └── HUD.jsx
        └── screens/
            ├── IntroScreen.jsx
            └── VictoryScreen.jsx
```

## 🛠 Built With

- **React 18** + **Vite 5**
- **Web Audio API** — no external audio dependencies
- **Pure CSS animations** — no animation libraries
- **Inline SVG** — all boss sprites and map drawn in code
- **localStorage** — checkpoint persistence
