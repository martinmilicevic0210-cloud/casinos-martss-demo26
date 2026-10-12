/* =========================================================
   Lucky Arcade – giochi stile casinò con crediti virtuali
   ========================================================= */
'use strict';

/* ---------- Costanti ---------- */
const START_BALANCE = 5000;
const KEY_BALANCE = 'luckyArcade2Balance';
const KEY_STATS = 'luckyArcade2Stats';
const KEY_MISSIONS = 'luckyArcade2Missions';
const KEY_MUTE = 'luckyArcadeMuted';
const KEY_ACCOUNT = 'luckyArcade2Account';
const KEY_DIRTY = 'luckyArcade2Dirty';

/* Indirizzo del server (server.js). Se il sito è servito da server.js resta vuoto;
   se apri index.html direttamente dal computer si collega a un server locale. */
const API_BASE = location.protocol.indexOf('http') === 0 ? '' : 'http://localhost:3000';
const FEEDBACK_EMAIL = 'martin.nikee02@gmail.com';

let account = null;   // { token, username } quando si è connessi

const RED_NUMBERS = new Set([1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36]);
const WHEEL_ORDER = [0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10, 5, 24, 16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26];
const PIPS = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
const SUITS = ['♠', '♥', '♦', '♣'];
const RANKS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];

/* Ruota della fortuna: 24 spicchi con moltiplicatore */
const FW_SEG = [0, 0.5, 0, 1, 0, 2, 0.5, 0, 3, 0, 0.5, 1, 0, 10, 0.5, 0, 2, 0.5, 0, 1, 0, 0.5, 0, 0];
const FW_COL = { 0: '#2b2b3a', 0.5: '#2563c9', 1: '#1b9e5d', 2: '#7b3fc9', 3: '#e8590c', 10: '#e0a526' };
const fwFill = m => FW_COL[m];
const fwLabel = m => (m === 0 ? '✕' : m === 0.5 ? '×½' : '×' + m);

const GAME_NAMES = {
  slot: 'Slot Machine', blackjack: 'Blackjack', roulette: 'Roulette', dice: 'Dadi',
  poker: 'Video Poker', wheel: 'Ruota della Fortuna', hilo: 'Carta Alta o Bassa', scratch: 'Gratta e Vinci'
};
const GAME_IDS = Object.keys(GAME_NAMES);

const rand = n => Math.floor(Math.random() * n);
const sleep = ms => new Promise(r => setTimeout(r, ms));
const $ = id => document.getElementById(id);
const colorOf = n => (n === 0 ? 'green' : RED_NUMBERS.has(n) ? 'red' : 'black');
const colorName = { red: 'rosso', black: 'nero', green: 'verde' };
const rouletteFill = n => (n === 0 ? '#0f9d58' : RED_NUMBERS.has(n) ? '#cf2338' : '#14141c');
const easeOut = t => 1 - (1 - t) * (1 - t);
const easeIn = t => t * t;
const easeInOut = t => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
const clamp01 = t => Math.max(0, Math.min(1, t));

function shuffle(a) {
  for (let i = a.length - 1; i > 0; i--) {
    const j = rand(i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function storageGet(key) { try { return localStorage.getItem(key); } catch (e) { return null; } }
function storageSet(key, val) { try { localStorage.setItem(key, val); } catch (e) {} }

/* =========================================================
   SUONI (WebAudio, nessun file esterno)
   ========================================================= */
let muted = storageGet(KEY_MUTE) === '1';
let actx = null;

function tone(freq, dur = 0.12, type = 'sine', vol = 0.06, delay = 0) {
  if (muted) return;
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    const t = actx.currentTime + delay;
    const osc = actx.createOscillator();
    const gain = actx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(vol, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(gain);
    gain.connect(actx.destination);
    osc.start(t);
    osc.stop(t + dur);
  } catch (e) {}
}

const sfx = {
  click: () => tone(520, 0.05, 'square', 0.025),
  tick: () => tone(900, 0.03, 'square', 0.02),
  card: () => tone(300, 0.07, 'triangle', 0.06),
  thud: () => tone(110, 0.09, 'sine', 0.12),
  win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.2, 'triangle', 0.07, i * 0.1)),
  big: () => [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => tone(f, 0.25, 'triangle', 0.08, i * 0.09)),
  lose: () => { tone(220, 0.25, 'sawtooth', 0.035); tone(160, 0.35, 'sawtooth', 0.035, 0.15); },
  mission: () => [660, 880, 1100].forEach((f, i) => tone(f, 0.16, 'sine', 0.07, i * 0.09))
};

const muteBtn = $('mute-btn');
function renderMute() { muteBtn.textContent = muted ? '🔇' : '🔊'; }
muteBtn.addEventListener('click', () => {
  muted = !muted;
  storageSet(KEY_MUTE, muted ? '1' : '0');
  renderMute();
  sfx.click();
});
renderMute();

/* =========================================================
   PORTAFOGLIO E STATISTICHE
   ========================================================= */
let balance = START_BALANCE;
{
  const saved = parseInt(storageGet(KEY_BALANCE), 10);
  if (!isNaN(saved) && saved >= 0) balance = saved;
}

let stats = { plays: 0, best: 0 };
try {
  const s = JSON.parse(storageGet(KEY_STATS));
  if (s && typeof s.plays === 'number' && typeof s.best === 'number') stats = s;
} catch (e) {}

function renderStats() {
  $('stat-balance').textContent = balance;
  $('stat-plays').textContent = stats.plays;
  $('stat-best').textContent = stats.best;
}

function renderBalance(direction) {
  const el = $('balance');
  el.textContent = balance;
  storageSet(KEY_BALANCE, String(balance));
  if (direction) {
    el.classList.remove('up', 'down');
    void el.offsetWidth;
    el.classList.add(direction);
  }
  $('broke').classList.toggle('hidden', balance >= 1);
  renderStats();
}

function changeBalance(delta) {
  balance += delta;
  renderBalance(delta > 0 ? 'up' : delta < 0 ? 'down' : null);
  markDirty();
}

/* Registra l'esito di una mano (net = guadagno netto) e dà il feedback */
function settle(game, net, bet) {
  stats.plays += 1;
  if (net > stats.best) stats.best = net;
  storageSet(KEY_STATS, JSON.stringify(stats));
  renderStats();
  markDirty();
  if (net > 0) {
    if (net >= bet * 4) { sfx.big(); confetti(70); } else { sfx.win(); }
    toast('+' + net + ' crediti');
  } else if (net < 0) {
    sfx.lose();
  }
  missionsOnRound(game, bet, net);
}

/* ---------- Messaggi, toast, coriandoli ---------- */
function setMsg(id, text, type) {
  const el = $(id);
  el.textContent = text;
  el.className = 'message' + (type ? ' ' + type : '');
}

function toast(text, cls) {
  const sel = cls ? '.toast.' + cls : '.toast:not(.mission)';
  document.querySelectorAll(sel).forEach(t => t.remove());
  const el = document.createElement('div');
  el.className = 'toast' + (cls ? ' ' + cls : '');
  el.textContent = (cls === 'mission' ? '' : '🎉 ') + text;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), cls ? 3100 : 2500);
}

function confetti(n = 60) {
  const colors = ['#ffd36b', '#e63950', '#12b886', '#7c5cff', '#4dabf7', '#ffffff'];
  for (let i = 0; i < n; i++) {
    const el = document.createElement('i');
    el.className = 'confetti';
    el.style.left = Math.random() * 100 + 'vw';
    el.style.background = colors[rand(colors.length)];
    el.style.setProperty('--dx', (Math.random() * 240 - 120) + 'px');
    el.style.animationDuration = (1.8 + Math.random() * 1.8) + 's';
    el.style.animationDelay = (Math.random() * 0.4) + 's';
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 4500);
  }
}

/* =========================================================
   MISSIONI GIORNALIERE (si azzerano ogni 24 ore)
   ========================================================= */
const MISSION_TTL = 24 * 60 * 60 * 1000;

const MISSION_TYPES = [
  { type: 'plays', icon: '🎮', tiers: [[8, 150], [12, 220], [16, 300]], text: m => `Gioca ${m.target} partite` },
  { type: 'wins', icon: '🏆', tiers: [[3, 200], [5, 300], [7, 420]], text: m => `Vinci ${m.target} partite` },
  { type: 'wagered', icon: '💸', tiers: [[1000, 200], [2500, 350], [4000, 500]], text: m => `Punta in totale ${m.target} crediti` },
  { type: 'bigwin', icon: '💎', tiers: [[300, 250], [800, 450], [1500, 700]], text: m => `Ottieni una vincita singola di almeno ${m.target} crediti` },
  { type: 'variety', icon: '🎲', tiers: [[3, 200], [4, 300], [5, 450]], text: m => `Prova ${m.target} giochi diversi` },
  { type: 'gameplays', icon: '🎯', tiers: [[5, 180], [8, 260], [12, 350]], text: m => `Gioca ${m.target} partite a ${GAME_NAMES[m.game]}` },
  { type: 'gamewins', icon: '⭐', tiers: [[2, 220], [3, 320], [4, 450]], text: m => `Vinci ${m.target} volte a ${GAME_NAMES[m.game]}` }
];

function missionInfo(m) {
  if (m.type === 'login') return { icon: '🎁', text: 'Bonus giornaliero: entra nella sala giochi' };
  const def = MISSION_TYPES.find(t => t.type === m.type);
  return { icon: def.icon, text: def.text(m) };
}

function newMissions() {
  const list = [{ type: 'login', target: 1, reward: 150, progress: 1, claimed: false, done: true }];
  shuffle(MISSION_TYPES.slice()).slice(0, 4).forEach(t => {
    const tier = t.tiers[rand(t.tiers.length)];
    const m = { type: t.type, target: tier[0], reward: tier[1], progress: 0, claimed: false, done: false };
    if (t.type === 'gameplays' || t.type === 'gamewins') m.game = GAME_IDS[rand(GAME_IDS.length)];
    list.push(m);
  });
  return { start: Date.now(), list, played: [] };
}

let missions = null;
function saveMissions() { storageSet(KEY_MISSIONS, JSON.stringify(missions)); markDirty(); }

function validMissions(m) {
  return !!(m && typeof m.start === 'number' && Array.isArray(m.list) && Array.isArray(m.played) &&
    m.list.every(x => x && typeof x.target === 'number' && typeof x.reward === 'number'));
}

function loadMissions() {
  try {
    const m = JSON.parse(storageGet(KEY_MISSIONS));
    if (validMissions(m)) return m;
  } catch (e) {}
  return newMissions();
}

function renderMissions() {
  const box = $('missions-list');
  box.innerHTML = '';
  let claimable = 0;
  missions.list.forEach((m, i) => {
    const info = missionInfo(m);
    const shown = Math.min(m.progress, m.target);
    const pct = Math.min(100, Math.round((shown / m.target) * 100));
    if (m.done && !m.claimed) claimable++;
    const el = document.createElement('div');
    el.className = 'mission' + (m.done ? ' done' : '') + (m.claimed ? ' claimed' : '');
    let action;
    if (m.claimed) action = '<span class="m-reward">✓ Ritirata</span>';
    else if (m.done) action = `<button type="button" class="btn primary tiny m-claim" data-i="${i}">Ritira 🪙 ${m.reward}</button>`;
    else action = `<span class="m-reward">🪙 +${m.reward}</span>`;
    el.innerHTML =
      `<div class="m-icon">${info.icon}</div>` +
      `<div class="m-text">${info.text}</div>` +
      action +
      `<div class="m-bar"><div class="m-track"><div class="m-fill" style="width:${pct}%"></div></div>` +
      `<span class="m-count">${shown}/${m.target}</span></div>`;
    box.appendChild(el);
  });
  const badge = $('mission-badge');
  badge.textContent = claimable;
  badge.classList.toggle('hidden', claimable === 0);
}

function missionsOnRound(game, bet, net) {
  if (!missions) return;
  if (!missions.played.includes(game)) missions.played.push(game);
  let completed = 0;
  missions.list.forEach(m => {
    if (m.done || m.claimed) return;
    switch (m.type) {
      case 'plays': m.progress += 1; break;
      case 'wins': if (net > 0) m.progress += 1; break;
      case 'wagered': m.progress += bet; break;
      case 'bigwin': if (net > m.progress) m.progress = net; break;
      case 'variety': m.progress = missions.played.length; break;
      case 'gameplays': if (m.game === game) m.progress += 1; break;
      case 'gamewins': if (m.game === game && net > 0) m.progress += 1; break;
    }
    if (m.progress >= m.target) { m.done = true; completed++; }
  });
  saveMissions();
  renderMissions();
  if (completed) {
    setTimeout(() => {
      sfx.mission();
      toast(`🎯 ${completed === 1 ? 'Missione completata' : completed + ' missioni completate'}! Ritira la ricompensa.`, 'mission');
    }, 900);
  }
}

$('missions-list').addEventListener('click', e => {
  const b = e.target.closest('.m-claim');
  if (!b) return;
  const m = missions.list[Number(b.dataset.i)];
  if (!m || !m.done || m.claimed) return;
  m.claimed = true;
  changeBalance(m.reward);
  sfx.win();
  toast('+' + m.reward + ' crediti (missione)');
  saveMissions();
  renderMissions();
});

function renderMissionTimer() {
  const left = Math.max(0, missions.start + MISSION_TTL - Date.now());
  const h = Math.floor(left / 3600000);
  const mi = Math.floor((left % 3600000) / 60000);
  const s = Math.floor((left % 60000) / 1000);
  $('mission-timer').textContent = [h, mi, s].map(n => String(n).padStart(2, '0')).join(':');
}

function checkMissionReset() {
  if (Date.now() - missions.start >= MISSION_TTL) {
    missions = newMissions();
    saveMissions();
    renderMissions();
    toast('🎯 Nuove missioni giornaliere disponibili!', 'mission');
  }
  renderMissionTimer();
}

/* =========================================================
   ILLUSTRAZIONI SVG (create da zero, nessuna immagine esterna)
   ========================================================= */
function coin(cx, cy, r, color) {
  return `<g><circle cx="${cx}" cy="${cy}" r="${r}" fill="${color}" stroke="#fff" stroke-width="3" stroke-dasharray="${r * 0.55} ${r * 0.55}"/>` +
    `<circle cx="${cx}" cy="${cy}" r="${r * 0.62}" fill="none" stroke="rgba(255,255,255,.7)" stroke-width="1.5"/></g>`;
}

function dieArt(cx, cy, s, rot, n) {
  let pips = '';
  PIPS[n].forEach(i => {
    const dx = ((i % 3) - 1) * s * 0.26;
    const dy = (Math.floor(i / 3) - 1) * s * 0.26;
    pips += `<circle cx="${dx}" cy="${dy}" r="${s * 0.075}" fill="#1a1a1a"/>`;
  });
  return `<g transform="translate(${cx} ${cy}) rotate(${rot})">` +
    `<rect x="${-s / 2 + 3}" y="${-s / 2 + 5}" width="${s}" height="${s}" rx="${s * 0.18}" fill="rgba(0,0,0,.35)"/>` +
    `<rect x="${-s / 2}" y="${-s / 2}" width="${s}" height="${s}" rx="${s * 0.18}" fill="#fff" stroke="#e2dac4" stroke-width="2"/>${pips}</g>`;
}

function cardArt(x, y, rot, rank, suit, color, s = 1) {
  return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">` +
    `<rect x="-42" y="-60" width="90" height="126" rx="10" fill="rgba(0,0,0,.35)"/>` +
    `<rect x="-45" y="-65" width="90" height="130" rx="10" fill="#fffdf6" stroke="#e2dac4" stroke-width="2"/>` +
    `<text x="-36" y="-40" font-size="24" font-weight="800" fill="${color}" font-family="Georgia,serif">${rank}</text>` +
    `<text x="-36" y="-19" font-size="20" fill="${color}">${suit}</text>` +
    `<text x="0" y="22" font-size="56" text-anchor="middle" fill="${color}">${suit}</text></g>`;
}

/* Spicchi di una ruota (usata da roulette e ruota della fortuna) */
function wedges(cx, cy, R, items, fillFn, labelFn, labelFactor, fontSize, strokeW) {
  const step = 360 / items.length;
  const pt = (a, r) => [cx + r * Math.sin(a * Math.PI / 180), cy - r * Math.cos(a * Math.PI / 180)];
  let out = '';
  items.forEach((it, i) => {
    const [x0, y0] = pt(i * step, R);
    const [x1, y1] = pt((i + 1) * step, R);
    out += `<path d="M${cx} ${cy}L${x0.toFixed(2)} ${y0.toFixed(2)}A${R} ${R} 0 0 1 ${x1.toFixed(2)} ${y1.toFixed(2)}Z" fill="${fillFn(it)}" stroke="#d4a72c" stroke-width="${strokeW}"/>`;
    if (labelFn) {
      const am = (i + 0.5) * step;
      const [tx, ty] = pt(am, R * labelFactor);
      out += `<text x="${tx.toFixed(1)}" y="${ty.toFixed(1)}" transform="rotate(${am.toFixed(2)} ${tx.toFixed(1)} ${ty.toFixed(1)})" ` +
        `fill="#fff" stroke="rgba(0,0,0,.45)" stroke-width="2" style="paint-order:stroke" font-size="${fontSize}" text-anchor="middle" ` +
        `dominant-baseline="middle" font-family="Poppins,sans-serif" font-weight="700">${labelFn(it)}</text>`;
    }
  });
  return out;
}

const ARTS = {
  slot: p => `<svg viewBox="0 0 300 200" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">
    <defs>
      <linearGradient id="${p}b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff5a6e"/><stop offset="1" stop-color="#8f0f25"/></linearGradient>
      <linearGradient id="${p}g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe9a8"/><stop offset="1" stop-color="#d49a1f"/></linearGradient>
    </defs>
    <ellipse cx="150" cy="190" rx="110" ry="8" fill="rgba(0,0,0,.35)"/>
    <rect x="82" y="14" width="136" height="172" rx="20" fill="url(#${p}b)" stroke="url(#${p}g)" stroke-width="5"/>
    <rect x="96" y="28" width="108" height="26" rx="8" fill="#1a0b14"/>
    <text x="150" y="47" text-anchor="middle" font-size="15" fill="#ffd36b" font-weight="800" font-family="Georgia,serif" letter-spacing="2">JACKPOT</text>
    <rect x="94" y="64" width="112" height="60" rx="10" fill="#fff6dc" stroke="url(#${p}g)" stroke-width="3"/>
    <line x1="131" y1="67" x2="131" y2="121" stroke="#d9c58a"/><line x1="169" y1="67" x2="169" y2="121" stroke="#d9c58a"/>
    <text x="113" y="108" font-size="40" font-weight="800" fill="#d62839" text-anchor="middle" font-family="Georgia,serif">7</text>
    <text x="150" y="108" font-size="40" font-weight="800" fill="#d62839" text-anchor="middle" font-family="Georgia,serif">7</text>
    <text x="187" y="108" font-size="40" font-weight="800" fill="#d62839" text-anchor="middle" font-family="Georgia,serif">7</text>
    <rect x="104" y="136" width="92" height="38" rx="8" fill="#1a0b14"/>
    <rect x="136" y="150" width="28" height="7" rx="3.5" fill="url(#${p}g)"/>
    <rect x="224" y="60" width="9" height="72" rx="4.5" fill="#cfd3dc"/>
    <circle cx="228" cy="52" r="14" fill="url(#${p}g)" stroke="#a87412" stroke-width="2"/>
    ${coin(52, 168, 17, '#e0a526')}${coin(78, 178, 13, '#ffd36b')}${coin(252, 172, 15, '#e0a526')}
    <text x="40" y="60" font-size="22" fill="#ffd36b">✦</text><text x="255" y="110" font-size="18" fill="#ffd36b">✦</text><text x="58" y="120" font-size="14" fill="#fff">✦</text>
  </svg>`,

  blackjack: p => `<svg viewBox="0 0 300 200" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">
    <ellipse cx="150" cy="198" rx="140" ry="30" fill="rgba(0,0,0,.25)"/>
    ${cardArt(112, 100, -16, 'A', '♠', '#1a1a1a')}
    ${cardArt(188, 98, 13, 'K', '♥', '#cf2338')}
    ${coin(46, 166, 20, '#c62d3f')}${coin(46, 156, 20, '#c62d3f')}${coin(78, 176, 16, '#2563c9')}
    ${coin(256, 170, 20, '#1b1b24')}${coin(256, 160, 20, '#1b1b24')}${coin(228, 180, 15, '#1b9e5d')}
    <text x="34" y="46" font-size="22" fill="#ffd36b">✦</text><text x="262" y="48" font-size="18" fill="#ffd36b">✦</text>
  </svg>`,

  roulette: p => `<svg viewBox="0 0 300 200" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">
    <defs>
      <radialGradient id="${p}h" cx="0.35" cy="0.3"><stop offset="0" stop-color="#fff0b8"/><stop offset="1" stop-color="#c8921a"/></radialGradient>
    </defs>
    <ellipse cx="150" cy="196" rx="100" ry="8" fill="rgba(0,0,0,.35)"/>
    <circle cx="150" cy="100" r="96" fill="#3a2410" stroke="#d4a72c" stroke-width="4"/>
    <circle cx="150" cy="100" r="90" fill="#1d110b"/>
    ${wedges(150, 100, 76, WHEEL_ORDER, rouletteFill, null, 0, 0, 0.5)}
    <circle cx="150" cy="100" r="46" fill="#241238" stroke="#d4a72c" stroke-width="3"/>
    <circle cx="150" cy="100" r="18" fill="url(#${p}h)" stroke="#a87412" stroke-width="2"/>
    <rect x="147" y="64" width="6" height="72" rx="3" fill="url(#${p}h)" opacity=".85"/>
    <rect x="114" y="97" width="72" height="6" rx="3" fill="url(#${p}h)" opacity=".85"/>
    <circle cx="214" cy="46" r="6.5" fill="#fff" stroke="#bbb"/>
    <text x="30" y="40" font-size="18" fill="#ffd36b">✦</text><text x="262" y="170" font-size="20" fill="#ffd36b">✦</text>
  </svg>`,

  dice: p => `<svg viewBox="0 0 300 200" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">
    <ellipse cx="150" cy="190" rx="120" ry="9" fill="rgba(0,0,0,.35)"/>
    ${dieArt(108, 108, 84, -14, 5)}
    ${dieArt(200, 96, 84, 16, 2)}
    ${coin(40, 168, 18, '#e0a526')}${coin(262, 172, 16, '#c62d3f')}${coin(238, 28, 12, '#ffd36b')}
    <text x="34" y="48" font-size="22" fill="#ffd36b">✦</text><text x="262" y="110" font-size="16" fill="#fff">✦</text>
  </svg>`,

  poker: p => `<svg viewBox="0 0 300 200" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">
    <ellipse cx="150" cy="196" rx="130" ry="10" fill="rgba(0,0,0,.3)"/>
    ${cardArt(66, 112, -24, '10', '♥', '#cf2338', 0.78)}
    ${cardArt(108, 106, -12, 'J', '♥', '#cf2338', 0.78)}
    ${cardArt(150, 103, 0, 'Q', '♥', '#cf2338', 0.78)}
    ${cardArt(192, 106, 12, 'K', '♥', '#cf2338', 0.78)}
    ${cardArt(234, 112, 24, 'A', '♥', '#cf2338', 0.78)}
    <text x="24" y="40" font-size="20" fill="#ffd36b">✦</text><text x="264" y="40" font-size="16" fill="#ffd36b">✦</text>
    ${coin(150, 182, 12, '#e0a526')}
  </svg>`,

  wheel: p => `<svg viewBox="0 0 300 200" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">
    <defs>
      <radialGradient id="${p}h" cx="0.35" cy="0.3"><stop offset="0" stop-color="#fff0b8"/><stop offset="1" stop-color="#c8921a"/></radialGradient>
    </defs>
    <circle cx="150" cy="112" r="88" fill="#3a2410" stroke="#d4a72c" stroke-width="4"/>
    ${wedges(150, 112, 82, FW_SEG, fwFill, null, 0, 0, 0.6)}
    <circle cx="150" cy="112" r="20" fill="url(#${p}h)" stroke="#a87412" stroke-width="2"/>
    <polygon points="136,4 164,4 150,30" fill="#ffd36b" stroke="#a87412" stroke-width="2"/>
    <text x="30" y="44" font-size="18" fill="#ffd36b">✦</text><text x="266" y="170" font-size="18" fill="#ffd36b">✦</text>
  </svg>`,

  hilo: p => `<svg viewBox="0 0 300 200" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">
    <ellipse cx="150" cy="196" rx="120" ry="9" fill="rgba(0,0,0,.3)"/>
    ${cardArt(98, 108, -12, 'K', '♠', '#1a1a1a', 0.95)}
    ${cardArt(204, 104, 12, '3', '♦', '#cf2338', 0.95)}
    <text x="151" y="46" text-anchor="middle" font-size="30" fill="#5af0bd">▲</text>
    <text x="151" y="186" text-anchor="middle" font-size="30" fill="#ff7a86">▼</text>
    ${coin(30, 170, 14, '#e0a526')}${coin(272, 170, 14, '#c62d3f')}
  </svg>`,

  scratch: p => {
    const syms = { '1,1': '👑', '0,0': '💎', '2,2': '💎' };
    let cells = '';
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        const x = 110 + c * 40, y = 78 + r * 36;
        const s = syms[`${r},${c}`];
        cells += s
          ? `<circle cx="${x}" cy="${y}" r="15" fill="#fffdf3" stroke="#b99539" stroke-width="2"/><text x="${x}" y="${y + 7}" text-anchor="middle" font-size="20">${s}</text>`
          : `<circle cx="${x}" cy="${y}" r="15" fill="#c8ccd6" stroke="#8a8fa0" stroke-width="2"/><path d="M${x - 7} ${y - 5}l14 10M${x + 7} ${y - 5}l-14 10" stroke="#9aa0b0" stroke-width="2"/>`;
      }
    }
    return `<svg viewBox="0 0 300 200" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">
      <defs><linearGradient id="${p}g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe9a8"/><stop offset=".55" stop-color="#d49a1f"/><stop offset="1" stop-color="#ffe08c"/></linearGradient></defs>
      <g transform="rotate(-6 150 100)">
        <rect x="64" y="16" width="172" height="168" rx="14" fill="rgba(0,0,0,.3)" transform="translate(4 6)"/>
        <rect x="64" y="16" width="172" height="168" rx="14" fill="url(#${p}g)" stroke="#fff3c4" stroke-width="3"/>
        <text x="150" y="42" text-anchor="middle" font-size="14" font-weight="800" fill="#7a1022" font-family="Georgia,serif" letter-spacing="2">GRATTA &amp; VINCI</text>
        <rect x="88" y="52" width="124" height="116" rx="10" fill="#fff7dc"/>
        ${cells}
      </g>
      ${coin(36, 168, 16, '#e0a526')}${coin(268, 172, 14, '#c62d3f')}
    </svg>`;
  }
};

let artCounter = 0;
document.querySelectorAll('[data-art]').forEach(el => {
  const maker = ARTS[el.dataset.art];
  if (maker) el.innerHTML = maker('a' + (artCounter++));
});

/* =========================================================
   ROUTER (home + giochi, tramite #hash)
   ========================================================= */
const TITLES = {
  home: 'Lucky Arcade – La tua sala giochi', slot: 'Slot Machine – Lucky Arcade', blackjack: 'Blackjack – Lucky Arcade',
  roulette: 'Roulette – Lucky Arcade', dice: 'Dadi – Lucky Arcade', poker: 'Video Poker – Lucky Arcade',
  wheel: 'Ruota della Fortuna – Lucky Arcade', hilo: 'Carta Alta o Bassa – Lucky Arcade', scratch: 'Gratta e Vinci – Lucky Arcade',
  friends: 'Amici – Lucky Arcade'
};
const ANCHORS = { games: 'games', missions: 'missions-section' };
const views = Array.from(document.querySelectorAll('.view'));
let currentView = 'home';

function route() {
  const raw = (location.hash || '#home').slice(1);
  let id = raw, anchor = null;
  if (ANCHORS[raw]) { id = 'home'; anchor = ANCHORS[raw]; }
  if (!views.some(v => v.id === id)) id = 'home';
  views.forEach(v => v.classList.toggle('active', v.id === id));
  document.title = TITLES[id];
  currentView = id;
  if (id === 'friends') refreshFriends();
  if (id === 'dice') requestAnimationFrame(layoutDice);
  if (anchor) requestAnimationFrame(() => { const el = $(anchor); if (el) el.scrollIntoView({ behavior: 'smooth' }); });
  else window.scrollTo({ top: 0, behavior: 'smooth' });
}
window.addEventListener('hashchange', route);

/* Sfondo animato con simboli che salgono */
{
  const fx = $('bg-fx');
  const symbols = ['♠', '♥', '♦', '♣', '🎲', '🪙', '★'];
  for (let i = 0; i < 16; i++) {
    const s = document.createElement('span');
    s.textContent = symbols[rand(symbols.length)];
    s.style.left = Math.random() * 100 + '%';
    s.style.fontSize = (16 + Math.random() * 30) + 'px';
    s.style.animationDuration = (14 + Math.random() * 16) + 's';
    s.style.animationDelay = (-Math.random() * 20) + 's';
    fx.appendChild(s);
  }
}

/* =========================================================
   COMPONENTI: puntata con fiche e selettori
   ========================================================= */
document.querySelectorAll('.bet-box').forEach(box => {
  const id = box.dataset.input;
  box.innerHTML =
    `<span class="bet-label">Puntata</span>` +
    `<div class="bet-input"><button type="button" class="step" data-d="-1" aria-label="Diminuisci">−</button>` +
    `<input type="number" id="${id}" value="10" min="1" inputmode="numeric">` +
    `<button type="button" class="step" data-d="1" aria-label="Aumenta">+</button></div>` +
    `<div class="chips">${[5, 10, 25, 100, 500].map(v => `<button type="button" class="chip c${v}" data-v="${v}">${v}</button>`).join('')}` +
    `<button type="button" class="chip cmax" data-v="max">MAX</button></div>`;
  const input = $(id);
  box.querySelectorAll('.step').forEach(b => b.addEventListener('click', () => {
    const cur = Math.floor(Number(input.value)) || 0;
    input.value = Math.max(1, cur + Number(b.dataset.d) * 5);
    sfx.tick();
  }));
  box.querySelectorAll('.chip').forEach(b => b.addEventListener('click', () => {
    input.value = b.dataset.v === 'max' ? Math.max(1, balance) : b.dataset.v;
    sfx.click();
  }));
});

document.querySelectorAll('.seg').forEach(seg => {
  const first = seg.querySelector('.sel') || seg.querySelector('button');
  first.classList.add('sel');
  seg.dataset.value = first.dataset.v;
  seg.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    seg.querySelectorAll('button').forEach(x => x.classList.remove('sel'));
    b.classList.add('sel');
    seg.dataset.value = b.dataset.v;
    sfx.tick();
    seg.dispatchEvent(new Event('change'));
  });
});

/* Legge e valida la puntata; restituisce null se non valida */
function readBet(inputId, msgId) {
  const bet = Math.floor(Number($(inputId).value));
  if (!bet || bet < 1) { setMsg(msgId, 'Inserisci una puntata valida.', 'lose'); return null; }
  if (bet > balance) { setMsg(msgId, 'Crediti insufficienti: abbassa la puntata o ritira le ricompense delle missioni.', 'lose'); return null; }
  return bet;
}

/* =========================================================
   CARTE (condivise da blackjack, poker, hi-lo)
   ========================================================= */
function newDeck() {
  const deck = [];
  for (const s of SUITS) for (const r of RANKS) deck.push({ r, s });
  return shuffle(deck);
}

function rankNum(c) {
  return c.r === 'A' ? 14 : c.r === 'K' ? 13 : c.r === 'Q' ? 12 : c.r === 'J' ? 11 : parseInt(c.r, 10);
}

function cardEl(card, hidden) {
  const el = document.createElement('div');
  if (hidden) { el.className = 'card back'; return el; }
  const red = card.s === '♥' || card.s === '♦';
  el.className = 'card' + (red ? ' red' : '');
  el.innerHTML = `<span>${card.r}<br>${card.s}</span><span class="center">${card.s}</span><span class="bottom">${card.r}<br>${card.s}</span>`;
  return el;
}

/* =========================================================
   SLOT MACHINE
   ========================================================= */
const SLOT_SYMBOLS = ['🍒', '🍋', '🔔', '⭐', '💎', '7️⃣'];
const SLOT_WEIGHTS = [30, 25, 20, 13, 8, 4];
const SLOT_PAYOUT = { '🍒': 10, '🍋': 15, '🔔': 20, '⭐': 30, '💎': 50, '7️⃣': 100 };
let slotBusy = false;

function pickSymbol() {
  let r = rand(100);
  for (let i = 0; i < SLOT_SYMBOLS.length; i++) {
    if (r < SLOT_WEIGHTS[i]) return SLOT_SYMBOLS[i];
    r -= SLOT_WEIGHTS[i];
  }
  return SLOT_SYMBOLS[0];
}

async function spinSlot() {
  if (slotBusy) return;
  const bet = readBet('slot-bet', 'slot-msg');
  if (!bet) return;

  slotBusy = true;
  $('slot-spin').disabled = true;
  changeBalance(-bet);
  setMsg('slot-msg', 'Si gira...', '');

  const reels = [0, 1, 2].map(i => $('reel' + i));
  reels.forEach(r => r.classList.remove('win'));
  const result = [pickSymbol(), pickSymbol(), pickSymbol()];

  reels.forEach(r => r.classList.add('spinning'));
  const stopAt = [800, 1250, 1700];
  const start = Date.now();
  const stopped = [false, false, false];

  await new Promise(resolve => {
    const timer = setInterval(() => {
      const elapsed = Date.now() - start;
      reels.forEach((r, i) => {
        if (elapsed >= stopAt[i]) {
          if (!stopped[i]) {
            stopped[i] = true;
            r.classList.remove('spinning');
            r.textContent = result[i];
            sfx.card();
          }
        } else {
          r.textContent = SLOT_SYMBOLS[rand(6)];
        }
      });
      if (stopped.every(Boolean)) { clearInterval(timer); resolve(); }
    }, 80);
  });

  const [a, b, c] = result;
  let payout = 0;
  if (a === b && b === c) {
    payout = bet * SLOT_PAYOUT[a];
    reels.forEach(r => r.classList.add('win'));
    setMsg('slot-msg', `JACKPOT! Tre ${a}: vinci ${payout} crediti!`, 'win');
  } else if (result.filter(s => s === '🍒').length === 2) {
    payout = bet;
    setMsg('slot-msg', 'Due ciliegie: puntata restituita.', 'push');
  } else {
    setMsg('slot-msg', 'Nessuna combinazione. Riprova!', 'lose');
  }
  if (payout) changeBalance(payout);
  settle('slot', payout - bet, bet);

  slotBusy = false;
  $('slot-spin').disabled = false;
}
$('slot-spin').addEventListener('click', spinSlot);

/* =========================================================
   BLACKJACK
   ========================================================= */
const bj = { deck: [], player: [], dealer: [], bet: 0, active: false };

function drawCard() {
  if (bj.deck.length < 10) bj.deck = newDeck();
  sfx.card();
  return bj.deck.pop();
}

function handValue(hand) {
  let total = 0, aces = 0;
  for (const c of hand) {
    if (c.r === 'A') { aces++; total += 11; }
    else if ('JQK'.includes(c.r)) total += 10;
    else total += parseInt(c.r, 10);
  }
  while (total > 21 && aces > 0) { total -= 10; aces--; }
  return total;
}

function renderBJ(revealDealer) {
  const dEl = $('bj-dealer'), pEl = $('bj-player');
  dEl.innerHTML = '';
  pEl.innerHTML = '';
  bj.dealer.forEach((c, i) => dEl.appendChild(cardEl(c, !revealDealer && i === 1)));
  bj.player.forEach(c => pEl.appendChild(cardEl(c, false)));
  $('bj-dealer-score').textContent = bj.dealer.length ? (revealDealer ? handValue(bj.dealer) : handValue([bj.dealer[0]])) : '';
  $('bj-player-score').textContent = bj.player.length ? handValue(bj.player) : '';
}

function setBJButtons(active) {
  $('bj-deal').disabled = active;
  $('bj-hit').disabled = !active;
  $('bj-stand').disabled = !active;
}

function endBJ(outcome, text) {
  bj.active = false;
  renderBJ(true);
  setBJButtons(false);
  let payout = 0;
  if (outcome === 'blackjack') payout = Math.floor(bj.bet * 2.5);
  else if (outcome === 'win') payout = bj.bet * 2;
  else if (outcome === 'push') payout = bj.bet;
  if (payout) changeBalance(payout);
  setMsg('bj-msg', text, outcome === 'push' ? 'push' : (outcome === 'lose' ? 'lose' : 'win'));
  settle('blackjack', payout - bj.bet, bj.bet);
}

function dealBJ() {
  const bet = readBet('bj-bet', 'bj-msg');
  if (!bet) return;
  bj.bet = bet;
  changeBalance(-bet);
  if (bj.deck.length < 15) bj.deck = newDeck();
  bj.player = [drawCard(), drawCard()];
  bj.dealer = [drawCard(), drawCard()];
  bj.active = true;
  setMsg('bj-msg', '', '');
  setBJButtons(true);
  renderBJ(false);

  const p = handValue(bj.player), d = handValue(bj.dealer);
  if (p === 21 && d === 21) endBJ('push', 'Doppio blackjack: pareggio, puntata restituita.');
  else if (p === 21) endBJ('blackjack', `Blackjack! Vinci ${Math.floor(bet * 1.5)} crediti.`);
  else if (d === 21) endBJ('lose', 'Il banco ha blackjack. Hai perso.');
}

function hitBJ() {
  if (!bj.active) return;
  bj.player.push(drawCard());
  renderBJ(false);
  const v = handValue(bj.player);
  if (v > 21) endBJ('lose', `Sballato con ${v}! Hai perso ${bj.bet} crediti.`);
  else if (v === 21) standBJ();
}

async function standBJ() {
  if (!bj.active) return;
  setBJButtons(false);
  bj.active = false;
  renderBJ(true);
  while (handValue(bj.dealer) < 17) {
    await sleep(700);
    bj.dealer.push(drawCard());
    renderBJ(true);
  }
  await sleep(300);
  const p = handValue(bj.player), d = handValue(bj.dealer);
  if (d > 21) endBJ('win', `Il banco sballa con ${d}! Vinci ${bj.bet} crediti.`);
  else if (p > d) endBJ('win', `${p} contro ${d}: vinci ${bj.bet} crediti!`);
  else if (p < d) endBJ('lose', `${p} contro ${d}: hai perso ${bj.bet} crediti.`);
  else endBJ('push', `Pareggio a ${p}: puntata restituita.`);
}

$('bj-deal').addEventListener('click', dealBJ);
$('bj-hit').addEventListener('click', hitBJ);
$('bj-stand').addEventListener('click', standBJ);

/* =========================================================
   ROULETTE con pallina lanciata
   ========================================================= */
const RL_C = 160;          // centro della ruota (viewBox 320)
const RL_R_OUT = 139;      // raggio della pista della pallina
const RL_R_POCKET = 115;   // raggio delle tasche
const rlSvg = $('rl-wheel');

{
  let diamonds = '';
  for (let k = 0; k < 8; k++) {
    const a = k * 45 * Math.PI / 180;
    const x = RL_C + 133 * Math.sin(a), y = RL_C - 133 * Math.cos(a);
    diamonds += `<rect x="${(x - 3.5).toFixed(1)}" y="${(y - 3.5).toFixed(1)}" width="7" height="7" fill="#ffd36b" stroke="#a87412" transform="rotate(${k * 45 + 45} ${x.toFixed(1)} ${y.toFixed(1)})"/>`;
  }
  rlSvg.innerHTML =
    `<defs>` +
    `<radialGradient id="rlHub" cx="0.35" cy="0.3"><stop offset="0" stop-color="#fff0b8"/><stop offset="1" stop-color="#c8921a"/></radialGradient>` +
    `<radialGradient id="rlBall" cx="0.35" cy="0.3"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#b9bcc6"/></radialGradient>` +
    `</defs>` +
    `<circle cx="${RL_C}" cy="${RL_C}" r="158" fill="#3a2410" stroke="#d4a72c" stroke-width="4"/>` +
    `<circle cx="${RL_C}" cy="${RL_C}" r="150" fill="#1d110b" stroke="#8a5a2b" stroke-width="2"/>` +
    `<circle cx="${RL_C}" cy="${RL_C}" r="128" fill="none" stroke="rgba(255,211,107,.55)" stroke-width="2"/>` +
    diamonds +
    `<g id="rl-wheel-g">` +
    wedges(RL_C, RL_C, 124, WHEEL_ORDER, rouletteFill, n => n, 0.8, 9, 0.8) +
    `<circle cx="${RL_C}" cy="${RL_C}" r="78" fill="#241238" stroke="#d4a72c" stroke-width="3"/>` +
    `<circle cx="${RL_C}" cy="${RL_C}" r="62" fill="none" stroke="rgba(255,211,107,.3)" stroke-width="1.5"/>` +
    `<rect x="${RL_C - 3}" y="${RL_C - 72}" width="6" height="144" rx="3" fill="url(#rlHub)" opacity=".8"/>` +
    `<rect x="${RL_C - 72}" y="${RL_C - 3}" width="144" height="6" rx="3" fill="url(#rlHub)" opacity=".8"/>` +
    `</g>` +
    `<circle id="rl-ball-sh" r="6" fill="rgba(0,0,0,.45)"/>` +
    `<circle id="rl-ball" r="6" fill="url(#rlBall)" stroke="#8d909c" stroke-width="0.6"/>`;
}

const rlGroup = $('rl-wheel-g');
const rlBall = $('rl-ball');
const rlBallSh = $('rl-ball-sh');
let wheelRotation = 0;
let rouletteBusy = false;
const rlHistory = [];

function placeBall(angleDeg, r) {
  const a = angleDeg * Math.PI / 180;
  const x = RL_C + r * Math.sin(a), y = RL_C - r * Math.cos(a);
  rlBall.setAttribute('cx', x.toFixed(2));
  rlBall.setAttribute('cy', y.toFixed(2));
  rlBallSh.setAttribute('cx', (x + 1.6).toFixed(2));
  rlBallSh.setAttribute('cy', (y + 2).toFixed(2));
}
function setWheel(deg) { rlGroup.setAttribute('transform', `rotate(${deg.toFixed(2)} ${RL_C} ${RL_C})`); }

setWheel(0);
placeBall((0 + 0.5) * (360 / 37), RL_R_POCKET);

/* Anima ruota (oraria) e pallina (antioraria) fino alla tasca idx */
function animateRoulette(idx) {
  return new Promise(resolve => {
    const step = 360 / 37;
    const T = 7000;
    const wheelStart = wheelRotation;
    const W = 360 * (3 + rand(2)) + rand(360);
    const wheelEnd = wheelStart + W;
    const phiF = wheelEnd + (idx + 0.5) * step;       // posizione assoluta finale della pallina
    const launch = 300;                               // punto di lancio
    const D = ((((launch - phiF) % 360) + 360) % 360) + 360 * 6;
    const t0 = performance.now();
    let lastK = -1;

    function frame(now) {
      const u = clamp01((now - t0) / T);
      const ew = 1 - Math.pow(1 - u, 3);
      const eb = 1 - Math.pow(1 - u, 2);
      const th = wheelStart + W * ew;
      setWheel(th);

      let tb = phiF + D * (1 - eb);
      let r;
      if (u < 0.62) {
        r = RL_R_OUT;
      } else if (u < 0.9) {
        const v = (u - 0.62) / 0.28;
        r = RL_R_OUT - (RL_R_OUT - RL_R_POCKET) * v * v;
      } else {
        const v = (u - 0.9) / 0.1;
        r = RL_R_POCKET - 4 * Math.abs(Math.sin(v * Math.PI * 3)) * (1 - v);
      }
      if (u > 0.85) {
        const v = (u - 0.85) / 0.15;
        tb += 9 * Math.pow(1 - v, 2) * Math.sin(v * Math.PI * 5);
      }
      placeBall(tb, r);

      if (u > 0.55) {
        const rel = ((((tb - th) % 360) + 360) % 360);
        const k = Math.floor(rel / step);
        if (k !== lastK) { if (lastK !== -1) sfx.tick(); lastK = k; }
      }

      if (u < 1) requestAnimationFrame(frame);
      else { wheelRotation = wheelEnd; sfx.thud(); resolve(); }
    }
    requestAnimationFrame(frame);
  });
}

const rlType = $('rl-type');
rlType.addEventListener('change', () => {
  $('rl-number-wrap').classList.toggle('hidden', rlType.dataset.value !== 'number');
});

function rouletteWins(type, n, chosen) {
  switch (type) {
    case 'red': return colorOf(n) === 'red';
    case 'black': return colorOf(n) === 'black';
    case 'even': return n !== 0 && n % 2 === 0;
    case 'odd': return n % 2 === 1;
    case 'low': return n >= 1 && n <= 18;
    case 'high': return n >= 19 && n <= 36;
    case 'number': return n === chosen;
  }
  return false;
}

async function spinRoulette() {
  if (rouletteBusy) return;
  const bet = readBet('rl-bet', 'rl-msg');
  if (!bet) return;

  const type = rlType.dataset.value;
  let chosen = null;
  if (type === 'number') {
    chosen = Math.floor(Number($('rl-number').value));
    if (isNaN(chosen) || chosen < 0 || chosen > 36) {
      setMsg('rl-msg', 'Scegli un numero tra 0 e 36.', 'lose');
      return;
    }
  }

  rouletteBusy = true;
  $('rl-spin').disabled = true;
  changeBalance(-bet);
  setMsg('rl-msg', 'Rien ne va plus... la pallina è stata lanciata!', '');

  const ball = $('roulette-result');
  ball.textContent = '…';
  ball.className = 'roulette-ball waiting';

  const result = rand(37);
  await animateRoulette(WHEEL_ORDER.indexOf(result));

  ball.textContent = result;
  ball.className = 'roulette-ball ' + colorOf(result);

  rlHistory.unshift(result);
  if (rlHistory.length > 14) rlHistory.pop();
  $('rl-history').innerHTML = rlHistory.map(n => `<span class="${colorOf(n)}">${n}</span>`).join('');

  let payout = 0;
  if (rouletteWins(type, result, chosen)) {
    payout = bet * (type === 'number' ? 36 : 2);
    changeBalance(payout);
    setMsg('rl-msg', `Esce ${result} (${colorName[colorOf(result)]}): vinci ${payout} crediti!`, 'win');
  } else {
    setMsg('rl-msg', `Esce ${result} (${colorName[colorOf(result)]}): hai perso ${bet} crediti.`, 'lose');
  }
  settle('roulette', payout - bet, bet);

  rouletteBusy = false;
  $('rl-spin').disabled = false;
}
$('rl-spin').addEventListener('click', spinRoulette);

/* =========================================================
   DADI – tavolo 3D, mano virtuale e zoom finale
   ========================================================= */
const DIE = 64, DH = DIE / 2;
const arena = $('dice-arena'), arenaInner = $('arena-inner'), camera = $('dice-camera'), world = $('dice-world');
const hand = $('hand'), handMarker = $('hand-marker');
const die3 = [$('die3d0'), $('die3d1')];
const dieShadow = [$('sh0'), $('sh1')];
/* Rotazioni [rotateX, rotateY] che portano la faccia v verso l'alto */
const FINAL_ROT = { 1: [0, 0], 6: [0, 180], 3: [0, -90], 4: [0, 90], 2: [-90, 0], 5: [90, 0] };
const TILT = 58, TILT_ZOOM = 34;

let diceFit = 1, diceBusy = false, diceZoomed = false, diceHasResult = false;

/* Costruisce i due cubi con le sei facce */
die3.forEach(d => {
  [[1, 'rotateY(0deg)'], [6, 'rotateY(180deg)'], [3, 'rotateY(90deg)'], [4, 'rotateY(-90deg)'], [2, 'rotateX(90deg)'], [5, 'rotateX(-90deg)']].forEach(([v, rot]) => {
    const f = document.createElement('div');
    f.className = 'face';
    f.style.transform = `${rot} translateZ(${DH}px)`;
    for (let i = 0; i < 9; i++) {
      const p = document.createElement('span');
      p.className = 'pip' + (PIPS[v].includes(i) ? ' on' : '');
      f.appendChild(p);
    }
    d.appendChild(f);
  });
});

function layoutDice() {
  const w = arena.clientWidth;
  if (!w) return;
  diceFit = Math.min(1, w / 720);
  arenaInner.style.transform = `scale(${diceFit})`;
  arena.style.height = (460 * diceFit) + 'px';
}
window.addEventListener('resize', layoutDice);

function placeDie(i, x, y, z, a, b, c) {
  die3[i].style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,${z.toFixed(1)}px) rotateZ(${c.toFixed(1)}deg) rotateX(${a.toFixed(1)}deg) rotateY(${b.toFixed(1)}deg)`;
  const hgt = Math.max(0, z - DH);
  const sc = 1 / (1 + hgt / 160);
  dieShadow[i].style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0.5px) scale(${sc.toFixed(3)})`;
  dieShadow[i].style.opacity = (0.8 * sc).toFixed(2);
}

function zoomInDice() {
  camera.style.transform = 'scale(2.35) translate(0px,-6px)';
  world.style.transform = `rotateX(${TILT_ZOOM}deg)`;
  diceZoomed = true;
  arena.style.cursor = 'zoom-out';
}
function zoomOutDice() {
  camera.style.transform = '';
  world.style.transform = `rotateX(${TILT}deg)`;
  diceZoomed = false;
  arena.style.cursor = 'zoom-in';
}
arena.addEventListener('click', () => {
  if (diceBusy || !diceHasResult) return;
  if (diceZoomed) zoomOutDice(); else zoomInDice();
});

/* Posa iniziale: due dadi fermi sul tavolo */
placeDie(0, -62, 8, DH, FINAL_ROT[4][0], FINAL_ROT[4][1], 12);
placeDie(1, 62, -6, DH, FINAL_ROT[3][0], FINAL_ROT[3][1], -18);

/* Tempi della scena (ms) */
const T_ENTER = 600, T_SHAKE = 450, T_SWEEP = 250;
const T_REL = T_ENTER + T_SHAKE + T_SWEEP;
const T_FLIGHT = 2100, T_RETREAT = 550;

function handPos(t) {
  let x, y, z;
  if (t < T_ENTER) {
    const e = easeOut(t / T_ENTER);
    x = 480 - 150 * e; y = 24; z = 130;
  } else if (t < T_ENTER + T_SHAKE) {
    const s = t - T_ENTER;
    x = 330 + 16 * Math.sin(s / 48); y = 24; z = 130 + 14 * Math.sin(s / 38);
  } else if (t < T_REL) {
    const e = easeInOut((t - T_ENTER - T_SHAKE) / T_SWEEP);
    x = 330 - 120 * e; y = 24 - 24 * e; z = 130 - 25 * e;
  } else {
    const e = easeIn(clamp01((t - T_REL) / T_RETREAT));
    x = 210 + 270 * e; y = 0; z = 105 + 30 * e;
  }
  return { x, y, z };
}

function handTilt(t) {
  if (t >= T_ENTER && t < T_ENTER + T_SHAKE) return 8 * Math.sin((t - T_ENTER) / 48);
  if (t >= T_ENTER + T_SHAKE && t < T_REL) return -20 * easeInOut((t - T_ENTER - T_SHAKE) / T_SWEEP);
  if (t >= T_REL) return -20 * (1 - easeOut(clamp01((t - T_REL) / T_RETREAT)));
  return 0;
}

/* Volo del dado: parabola + rimbalzi che si smorzano */
function flightPos(u, S, Lp) {
  const e = 1 - Math.pow(1 - u, 2.2);
  const x = S.x + (Lp.x - S.x) * e;
  const y = S.y + (Lp.y - S.y) * e;
  let h = 0;
  const sz = Math.max(0, S.z - DH);
  if (u < 0.28) { const v = u / 0.28; h = sz * (1 - v * v); }
  else if (u < 0.54) { const v = (u - 0.28) / 0.26; h = 70 * 4 * v * (1 - v); }
  else if (u < 0.72) { const v = (u - 0.54) / 0.18; h = 28 * 4 * v * (1 - v); }
  else if (u < 0.84) { const v = (u - 0.72) / 0.12; h = 9 * 4 * v * (1 - v); }
  return { x, y, z: DH + h };
}

async function rollDice() {
  if (diceBusy) return;
  const bet = readBet('dice-bet', 'dice-msg');
  if (!bet) return;

  diceBusy = true;
  $('dice-roll').disabled = true;
  changeBalance(-bet);
  setMsg('dice-msg', 'La mano afferra i dadi...', '');
  $('dice-total').textContent = '…';
  $('arena-hint').textContent = '';
  layoutDice();
  zoomOutDice();

  const v = [1 + rand(6), 1 + rand(6)];
  const L = [{ x: -62 + rand(31) - 15, y: 6 + rand(45) - 22 }, { x: 62 + rand(31) - 15, y: -6 + rand(45) - 22 }];
  const sgn = () => (rand(2) ? 1 : -1);
  const A = [], B = [], C = [];
  for (let i = 0; i < 2; i++) {
    const f = FINAL_ROT[v[i]];
    A.push(f[0] + 360 * (2 + rand(2)) * sgn());
    B.push(f[1] + 360 * (2 + rand(2)) * sgn());
    C.push(rand(50) - 25 + 360 * (1 + rand(2)) * sgn());
  }

  hand.classList.remove('is-open');
  hand.style.opacity = '1';
  const OFF = [{ x: -22, y: -8, z: 0 }, { x: 16, y: 10, z: 8 }];
  let S = null, opened = false, landedSound = false;
  const T0 = performance.now();
  const END = T_REL + T_FLIGHT;

  await new Promise(resolve => {
    function frame(now) {
      const t = Math.max(0, now - T0);
      const hp = handPos(Math.min(t, T_REL + T_RETREAT));

      /* La mano è un overlay 2D: ne trovo la posizione proiettando un punto del mondo 3D */
      handMarker.style.transform = `translate3d(${hp.x}px,${hp.y}px,${hp.z}px)`;
      const mr = handMarker.getBoundingClientRect();
      const ir = arenaInner.getBoundingClientRect();
      const sx = (mr.left + mr.width / 2 - ir.left) / diceFit;
      const sy = (mr.top + mr.height / 2 - ir.top) / diceFit;
      hand.style.transform = `translate(${(sx - 40).toFixed(1)}px,${(sy - 78).toFixed(1)}px) rotate(${handTilt(t).toFixed(1)}deg)`;

      if (t < T_REL) {
        for (let i = 0; i < 2; i++) placeDie(i, hp.x + OFF[i].x, hp.y + OFF[i].y, hp.z + OFF[i].z, 0, 0, 0);
      } else {
        if (!opened) { opened = true; hand.classList.add('is-open'); }
        if (!S) S = [0, 1].map(i => ({ x: hp.x + OFF[i].x, y: hp.y + OFF[i].y, z: hp.z + OFF[i].z }));
        const u = clamp01((t - T_REL) / T_FLIGHT);
        const er = u < 0.9 ? 1 - Math.pow(1 - u / 0.9, 2) : 1;
        for (let i = 0; i < 2; i++) {
          const f = flightPos(u, S[i], L[i]);
          placeDie(i, f.x, f.y, f.z, A[i] * er, B[i] * er, C[i] * er);
        }
        if (!landedSound && u > 0.28) { landedSound = true; sfx.thud(); }
      }

      if (t >= T_REL + T_RETREAT) hand.style.opacity = '0';
      if (t < END) requestAnimationFrame(frame);
      else resolve();
    }
    requestAnimationFrame(frame);
  });

  hand.style.opacity = '0';
  setMsg('dice-msg', 'I dadi si sono fermati...', '');
  await sleep(350);
  zoomInDice();
  await sleep(1150);

  const total = v[0] + v[1];
  $('dice-total').textContent = total;
  diceHasResult = true;
  $('arena-hint').textContent = 'Clicca sul tavolo per cambiare vista';
  const type = $('dice-type').dataset.value;

  let mult = 0;
  if (type === 'under' && total < 7) mult = 2;
  else if (type === 'over' && total > 7) mult = 2;
  else if (type === 'seven' && total === 7) mult = 5;

  const payout = bet * mult;
  if (payout) {
    changeBalance(payout);
    setMsg('dice-msg', `${v[0]} + ${v[1]} = ${total}: vinci ${payout} crediti!`, 'win');
  } else {
    setMsg('dice-msg', `${v[0]} + ${v[1]} = ${total}: hai perso ${bet} crediti.`, 'lose');
  }
  settle('dice', payout - bet, bet);

  diceBusy = false;
  $('dice-roll').disabled = false;
}
$('dice-roll').addEventListener('click', rollDice);

/* =========================================================
   VIDEO POKER (Jacks or Better)
   ========================================================= */
const PK_PAY = [
  ['Scala reale', 250], ['Scala colore', 50], ['Poker', 25], ['Full', 9], ['Colore', 6],
  ['Scala', 4], ['Tris', 3], ['Doppia coppia', 2], ['Coppia di J o meglio', 1]
];
const pk = { deck: [], hand: [], held: [false, false, false, false, false], phase: 'idle', bet: 0 };
const pkSlots = [];

$('pk-pay').innerHTML = PK_PAY.map(([n, m]) => `<div class="pk-row"><span>${n}</span><b>×${m}</b></div>`).join('');
{
  const box = $('pk-hand');
  for (let i = 0; i < 5; i++) {
    const slot = document.createElement('div');
    slot.className = 'pk-slot locked';
    slot.innerHTML = '<span class="held-badge">TENUTA</span>';
    slot.appendChild(cardEl(null, true));
    slot.addEventListener('click', () => toggleHold(i));
    box.appendChild(slot);
    pkSlots.push(slot);
  }
}

function setPkCard(i, card) {
  const slot = pkSlots[i];
  slot.replaceChild(cardEl(card, !card), slot.querySelector('.card'));
}

function toggleHold(i) {
  if (pk.phase !== 'hold') return;
  pk.held[i] = !pk.held[i];
  pkSlots[i].classList.toggle('held', pk.held[i]);
  sfx.tick();
}

/* Restituisce l'indice in PK_PAY oppure -1 */
function evalPoker(hand) {
  const ranks = hand.map(rankNum).sort((a, b) => a - b);
  const flush = hand.every(c => c.s === hand[0].s);
  const counts = {};
  ranks.forEach(r => { counts[r] = (counts[r] || 0) + 1; });
  const freq = Object.values(counts).sort((a, b) => b - a);
  const uniq = Object.keys(counts).length;
  const straight = uniq === 5 && (ranks[4] - ranks[0] === 4 || ranks.join() === '2,3,4,5,14');
  if (straight && flush) return ranks[0] === 10 ? 0 : 1;
  if (freq[0] === 4) return 2;
  if (freq[0] === 3 && freq[1] === 2) return 3;
  if (flush) return 4;
  if (straight) return 5;
  if (freq[0] === 3) return 6;
  if (freq[0] === 2 && freq[1] === 2) return 7;
  if (freq[0] === 2) {
    const pairRank = Number(Object.keys(counts).find(r => counts[r] === 2));
    if (pairRank >= 11) return 8;
  }
  return -1;
}

async function dealPK() {
  if (pk.phase !== 'idle') return;
  const bet = readBet('pk-bet', 'pk-msg');
  if (!bet) return;
  pk.bet = bet;
  changeBalance(-bet);
  pk.deck = newDeck();
  pk.hand = [];
  pk.held = [false, false, false, false, false];
  pk.phase = 'dealing';
  $('pk-deal').disabled = true;
  document.querySelectorAll('.pk-row').forEach(r => r.classList.remove('win'));
  pkSlots.forEach(s => { s.classList.remove('held'); s.classList.add('locked'); });
  setMsg('pk-msg', '', '');

  for (let i = 0; i < 5; i++) {
    pk.hand.push(pk.deck.pop());
    setPkCard(i, pk.hand[i]);
    sfx.card();
    await sleep(130);
  }
  pk.phase = 'hold';
  pkSlots.forEach(s => s.classList.remove('locked'));
  $('pk-draw').disabled = false;
  setMsg('pk-msg', 'Clicca le carte da tenere, poi premi "Cambia carte".', 'push');
}

async function drawPK() {
  if (pk.phase !== 'hold') return;
  pk.phase = 'drawing';
  $('pk-draw').disabled = true;
  pkSlots.forEach(s => s.classList.add('locked'));

  for (let i = 0; i < 5; i++) {
    if (!pk.held[i]) {
      pk.hand[i] = pk.deck.pop();
      setPkCard(i, pk.hand[i]);
      sfx.card();
      await sleep(130);
    }
  }
  const idx = evalPoker(pk.hand);
  let payout = 0;
  if (idx >= 0) {
    payout = pk.bet * PK_PAY[idx][1];
    changeBalance(payout);
    document.querySelectorAll('.pk-row')[idx].classList.add('win');
    setMsg('pk-msg', `${PK_PAY[idx][0]}! Vinci ${payout} crediti.`, payout > pk.bet ? 'win' : 'push');
  } else {
    setMsg('pk-msg', 'Nessuna combinazione. Hai perso la puntata.', 'lose');
  }
  settle('poker', payout - pk.bet, pk.bet);
  pk.phase = 'idle';
  $('pk-deal').disabled = false;
}
$('pk-deal').addEventListener('click', dealPK);
$('pk-draw').addEventListener('click', drawPK);

/* =========================================================
   RUOTA DELLA FORTUNA
   ========================================================= */
const fwSvg = $('fw-wheel');
fwSvg.innerHTML =
  `<defs><radialGradient id="fwHub" cx="0.35" cy="0.3"><stop offset="0" stop-color="#fff0b8"/><stop offset="1" stop-color="#c8921a"/></radialGradient></defs>` +
  `<circle cx="160" cy="160" r="158" fill="#3a2410" stroke="#d4a72c" stroke-width="4"/>` +
  wedges(160, 160, 146, FW_SEG, fwFill, fwLabel, 0.8, 15, 1) +
  `<circle cx="160" cy="160" r="32" fill="url(#fwHub)" stroke="#a87412" stroke-width="3"/>` +
  `<circle cx="160" cy="160" r="9" fill="#a87412"/>`;

{
  const counts = {};
  FW_SEG.forEach(m => { counts[m] = (counts[m] || 0) + 1; });
  $('fw-legend').innerHTML = Object.keys(counts).map(Number).sort((a, b) => b - a)
    .map(m => `<span style="background:${FW_COL[m]}">${m === 0 ? 'Perso' : fwLabel(m)} · ${counts[m]}/24</span>`).join('');
}

let fwRotation = 0, fwBusy = false;

async function spinWheel() {
  if (fwBusy) return;
  const bet = readBet('fw-bet', 'fw-msg');
  if (!bet) return;
  fwBusy = true;
  $('fw-spin').disabled = true;
  changeBalance(-bet);
  setMsg('fw-msg', 'La ruota gira...', '');

  const idx = rand(FW_SEG.length);
  const step = 360 / FW_SEG.length;
  const target = (360 - (idx + 0.5) * step) % 360;
  const curMod = ((fwRotation % 360) + 360) % 360;
  const delta = (target - curMod + 360) % 360;
  fwRotation += 360 * 6 + delta;
  fwSvg.style.transform = `rotate(${fwRotation}deg)`;

  const t0 = Date.now();
  while (Date.now() - t0 < 5000) {
    sfx.tick();
    await sleep(90 + Math.floor((Date.now() - t0) / 12));
  }
  await sleep(150);

  const mult = FW_SEG[idx];
  const payout = Math.floor(bet * mult);
  if (payout) changeBalance(payout);
  if (mult === 0) setMsg('fw-msg', 'Spicchio nero: hai perso la puntata.', 'lose');
  else if (mult < 1) setMsg('fw-msg', `×½: recuperi ${payout} crediti.`, 'push');
  else if (mult === 1) setMsg('fw-msg', '×1: puntata restituita.', 'push');
  else setMsg('fw-msg', `×${mult}! Vinci ${payout} crediti!`, 'win');
  settle('wheel', payout - bet, bet);

  fwBusy = false;
  $('fw-spin').disabled = false;
}
$('fw-spin').addEventListener('click', spinWheel);

/* =========================================================
   CARTA ALTA O BASSA
   ========================================================= */
const hl = { active: false, card: null, bet: 0, mult: 1, streak: 0, hist: [] };
const randCard = () => ({ r: RANKS[rand(13)], s: SUITS[rand(4)] });
const hlStepMult = p => (p > 0 ? 0.95 / p : 0);

function renderHL() {
  const cur = $('hl-current');
  cur.innerHTML = '';
  cur.appendChild(hl.card ? cardEl(hl.card, false) : cardEl(null, true));
  $('hl-mult').textContent = '×' + hl.mult.toFixed(2);
  $('hl-streak').textContent = 'Serie: ' + hl.streak;
  const hist = $('hl-history');
  hist.innerHTML = '';
  hl.hist.slice(-10).forEach(c => hist.appendChild(cardEl(c, false)));

  const hi = $('hl-higher'), lo = $('hl-lower'), cash = $('hl-cash');
  if (hl.active && hl.card) {
    const r = rankNum(hl.card);
    const pHi = (14 - r) / 13, pLo = (r - 2) / 13;
    hi.disabled = pHi <= 0;
    lo.disabled = pLo <= 0;
    hi.innerHTML = pHi > 0 ? `▲ Più alta <small>×${hlStepMult(pHi).toFixed(2)}</small>` : '▲ Più alta';
    lo.innerHTML = pLo > 0 ? `▼ Più bassa <small>×${hlStepMult(pLo).toFixed(2)}</small>` : '▼ Più bassa';
    cash.disabled = hl.streak === 0;
    cash.textContent = hl.streak > 0 ? `Incassa ${Math.floor(hl.bet * hl.mult)}` : 'Incassa';
  } else {
    hi.disabled = lo.disabled = cash.disabled = true;
    hi.innerHTML = '▲ Più alta';
    lo.innerHTML = '▼ Più bassa';
    cash.textContent = 'Incassa';
  }
  $('hl-start').disabled = hl.active;
}

function startHL() {
  if (hl.active) return;
  const bet = readBet('hl-bet', 'hl-msg');
  if (!bet) return;
  hl.bet = bet;
  changeBalance(-bet);
  hl.active = true;
  hl.card = randCard();
  hl.mult = 1;
  hl.streak = 0;
  hl.hist = [];
  sfx.card();
  setMsg('hl-msg', 'La prossima carta sarà più alta o più bassa?', 'push');
  renderHL();
}

function guessHL(dir) {
  if (!hl.active) return;
  const r = rankNum(hl.card);
  const p = dir === 'hi' ? (14 - r) / 13 : (r - 2) / 13;
  if (p <= 0) return;
  const next = randCard();
  const nr = rankNum(next);
  const ok = dir === 'hi' ? nr > r : nr < r;
  sfx.card();
  hl.hist.push(hl.card);
  hl.card = next;
  if (ok) {
    hl.mult *= hlStepMult(p);
    hl.streak += 1;
    setMsg('hl-msg', `Giusto! Moltiplicatore ×${hl.mult.toFixed(2)}. Incassi o continui?`, 'win');
    renderHL();
  } else {
    hl.active = false;
    renderHL();
    setMsg('hl-msg', nr === r ? `Carta uguale: hai perso ${hl.bet} crediti.` : `Sbagliato: hai perso ${hl.bet} crediti.`, 'lose');
    settle('hilo', -hl.bet, hl.bet);
  }
}

function cashHL() {
  if (!hl.active || hl.streak === 0) return;
  const payout = Math.floor(hl.bet * hl.mult);
  hl.active = false;
  changeBalance(payout);
  renderHL();
  setMsg('hl-msg', `Incassi ${payout} crediti (×${hl.mult.toFixed(2)})!`, 'win');
  settle('hilo', payout - hl.bet, hl.bet);
}

$('hl-start').addEventListener('click', startHL);
$('hl-higher').addEventListener('click', () => guessHL('hi'));
$('hl-lower').addEventListener('click', () => guessHL('lo'));
$('hl-cash').addEventListener('click', cashHL);

/* =========================================================
   GRATTA E VINCI
   ========================================================= */
const SC_PAY = { '🍒': 1, '🍀': 2, '⭐': 5, '💎': 10, '👑': 50 };
const SC_DECOY = ['🔔', '💰', '🎲'];
const SC_ALL = Object.keys(SC_PAY).concat(SC_DECOY);
const SC_ODDS = [['👑', 0.2], ['💎', 2], ['⭐', 5], ['🍀', 10], ['🍒', 15]];  // % di probabilità (RTP ≈ 90%)
const sc = { cells: [], win: null, revealed: 0, bet: 0, active: false, finishing: false };
const scCells = [];

{
  const grid = $('sc-grid');
  for (let i = 0; i < 9; i++) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'sc-cell';
    b.disabled = true;
    b.innerHTML = '<span class="sym"></span><span class="cover">✦</span>';
    b.addEventListener('click', () => revealCell(i));
    grid.appendChild(b);
    scCells.push(b);
  }
}

function genTicket() {
  let r = Math.random() * 100, win = null;
  for (const [sym, p] of SC_ODDS) {
    if (r < p) { win = sym; break; }
    r -= p;
  }
  const cells = [], counts = {};
  if (win) { for (let i = 0; i < 3; i++) cells.push(win); counts[win] = 3; }
  const pool = SC_ALL.filter(s => s !== win);
  while (cells.length < 9) {
    const s = pool[rand(pool.length)];
    if ((counts[s] || 0) < 2) { cells.push(s); counts[s] = (counts[s] || 0) + 1; }
  }
  return { cells: shuffle(cells), win };
}

function buyTicket() {
  if (sc.active) return;
  const bet = readBet('sc-bet', 'sc-msg');
  if (!bet) return;
  sc.bet = bet;
  changeBalance(-bet);
  const t = genTicket();
  sc.cells = t.cells;
  sc.win = t.win;
  sc.revealed = 0;
  sc.active = true;
  sc.finishing = false;
  scCells.forEach((b, i) => {
    b.classList.remove('revealed', 'win');
    b.querySelector('.sym').textContent = sc.cells[i];
    b.disabled = false;
  });
  $('sc-buy').disabled = true;
  $('sc-all').disabled = false;
  setMsg('sc-msg', 'Gratta le caselle: servono 3 simboli uguali!', 'push');
}

function revealCell(i) {
  if (!sc.active || scCells[i].classList.contains('revealed')) return;
  scCells[i].classList.add('revealed');
  scCells[i].disabled = true;
  sfx.tick();
  sc.revealed += 1;
  if (sc.revealed === 9 && !sc.finishing) {
    sc.finishing = true;
    setTimeout(finishScratch, 550);
  }
}

async function scratchAll() {
  if (!sc.active) return;
  $('sc-all').disabled = true;
  for (let i = 0; i < 9; i++) {
    if (!scCells[i].classList.contains('revealed')) {
      revealCell(i);
      await sleep(140);
    }
  }
}

function finishScratch() {
  sc.active = false;
  $('sc-buy').disabled = false;
  $('sc-all').disabled = true;
  let payout = 0;
  if (sc.win) {
    payout = sc.bet * SC_PAY[sc.win];
    sc.cells.forEach((s, i) => { if (s === sc.win) scCells[i].classList.add('win'); });
    changeBalance(payout);
    setMsg('sc-msg', payout > sc.bet ? `Tre ${sc.win}! Vinci ${payout} crediti!` : `Tre ${sc.win}: puntata restituita.`, payout > sc.bet ? 'win' : 'push');
  } else {
    setMsg('sc-msg', 'Nessun tris. Riprova con un altro biglietto!', 'lose');
  }
  settle('scratch', payout - sc.bet, sc.bet);
}
$('sc-buy').addEventListener('click', buyTicket);
$('sc-all').addEventListener('click', scratchAll);

/* =========================================================
   ACCOUNT, SINCRONIZZAZIONE, AMICI E FEEDBACK
   (account e amici richiedono server.js; senza server si gioca come ospite)
   ========================================================= */
function storageDel(key) { try { localStorage.removeItem(key); } catch (e) {} }

try {
  const a = JSON.parse(storageGet(KEY_ACCOUNT));
  if (a && typeof a.token === 'string' && typeof a.username === 'string') account = a;
} catch (e) {}

let dirty = storageGet(KEY_DIRTY) === '1';   // ci sono modifiche non ancora salvate sul server
let rev = 0, syncTimer = null, syncing = false;
let friendsData = null;

/* Chiamata al server con timeout; non lancia mai eccezioni */
async function api(path, opts) {
  const o = opts || {};
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 8000);
  try {
    const headers = { 'Content-Type': 'application/json' };
    if (account) headers.Authorization = 'Bearer ' + account.token;
    const res = await fetch(API_BASE + path, {
      method: o.method || 'GET',
      headers,
      body: o.body ? JSON.stringify(o.body) : undefined,
      keepalive: !!o.keepalive,
      signal: ctrl.signal
    });
    let data = {};
    try { data = await res.json(); } catch (e) {}
    return { ok: res.ok, status: res.status, data };
  } catch (e) {
    return { ok: false, status: 0, data: { error: 'Server non raggiungibile. Avvia server.js (node server.js) e riprova.' } };
  } finally {
    clearTimeout(timer);
  }
}

const packState = () => ({ balance, stats, missions });

/* Sostituisce lo stato locale con quello ricevuto dal server (o con uno nuovo) */
function applyState(s) {
  s = s || {};
  balance = Math.max(0, Math.floor(Number(s.balance)) || 0);
  if (s.stats && typeof s.stats.plays === 'number' && typeof s.stats.best === 'number') {
    stats = { plays: s.stats.plays, best: s.stats.best };
  } else {
    stats = { plays: 0, best: 0 };
  }
  const missionsOk = validMissions(s.missions);
  missions = missionsOk ? s.missions : newMissions();
  storageSet(KEY_STATS, JSON.stringify(stats));
  storageSet(KEY_MISSIONS, JSON.stringify(missions));
  renderBalance();
  renderMissions();
  checkMissionReset();
  if (!missionsOk) markDirty();
}

function markDirty() {
  if (!account) return;
  dirty = true;
  rev++;
  storageSet(KEY_DIRTY, '1');
  scheduleSync();
}

function scheduleSync() {
  clearTimeout(syncTimer);
  syncTimer = setTimeout(() => syncNow(false), 1500);
}

function setSyncStatus(state) {
  const el = $('auth-sync');
  if (!el) return;
  el.textContent = state === 'ok' ? '✓ Progressi sincronizzati con il tuo account.'
    : state === 'error' ? '⚠ Server non raggiungibile: riproverò a salvare più tardi.'
    : 'Sincronizzazione in corso...';
}

async function syncNow(keepalive) {
  if (!account) return;
  if (syncing) { scheduleSync(); return; }
  syncing = true;
  const myRev = rev;
  const r = await api('/api/state', { method: 'PUT', body: packState(), keepalive: !!keepalive });
  syncing = false;
  if (r.ok) {
    if (rev === myRev) { dirty = false; storageSet(KEY_DIRTY, '0'); } else scheduleSync();
    setSyncStatus('ok');
  } else if (r.status === 401) {
    handleSessionExpired();
  } else {
    setSyncStatus('error');
    setTimeout(() => { if (dirty && account) scheduleSync(); }, 30000);
  }
}

function handleSessionExpired() {
  if (!account) return;
  account = null;
  storageDel(KEY_ACCOUNT);
  renderAccountUI();
  toast('Sessione scaduta: accedi di nuovo', 'mission');
}

/* Salva prima di chiudere la pagina o cambiare scheda */
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden' && account && dirty) syncNow(true);
});
window.addEventListener('pagehide', () => { if (account && dirty) syncNow(true); });

/* ---------- Finestra di accesso ---------- */
function renderAccountUI() {
  $('account-btn').textContent = account ? '👤 ' + account.username : '👤 Accedi';
  $('guest-banner').classList.toggle('hidden', !!account);
  $('auth-guest').classList.toggle('hidden', !!account);
  $('auth-user-panel').classList.toggle('hidden', !account);
  if (account) $('auth-name').textContent = account.username;
  renderFriends();
}

function setAuthMode(mode) {
  $('auth-submit').textContent = mode === 'register' ? 'Crea account' : 'Accedi';
  $('auth-pass').autocomplete = mode === 'register' ? 'new-password' : 'current-password';
  $('auth-note').textContent = mode === 'register'
    ? 'I progressi attuali (crediti, statistiche e missioni) verranno salvati nel nuovo account.'
    : 'Attenzione: i progressi fatti come ospite su questo dispositivo verranno sostituiti da quelli del tuo account.';
  setMsg('auth-msg', '', '');
}

function openAuth() {
  $('auth-modal').classList.remove('hidden');
  if (account) setSyncStatus(dirty ? 'pending' : 'ok');
  else { setAuthMode($('auth-tabs').dataset.value); setTimeout(() => $('auth-user').focus(), 50); }
}
function closeAuth() { $('auth-modal').classList.add('hidden'); }

$('account-btn').addEventListener('click', openAuth);
$('auth-close').addEventListener('click', closeAuth);
$('auth-modal').addEventListener('click', e => { if (e.target === $('auth-modal')) closeAuth(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeAuth(); });
document.addEventListener('click', e => { if (e.target.closest('[data-open-auth]')) openAuth(); });
$('auth-tabs').addEventListener('change', () => setAuthMode($('auth-tabs').dataset.value));

$('auth-form').addEventListener('submit', async e => {
  e.preventDefault();
  const mode = $('auth-tabs').dataset.value;
  const username = $('auth-user').value.trim();
  const password = $('auth-pass').value;
  if (!/^[A-Za-z0-9_]{3,20}$/.test(username)) { setMsg('auth-msg', 'Nome utente: 3-20 caratteri tra lettere, numeri e _.', 'lose'); return; }
  if (password.length < 6) { setMsg('auth-msg', 'La password deve avere almeno 6 caratteri.', 'lose'); return; }

  $('auth-submit').disabled = true;
  setMsg('auth-msg', 'Un attimo...', '');
  const body = mode === 'register' ? { username, password, state: packState() } : { username, password };
  const r = await api('/api/' + mode, { method: 'POST', body });
  $('auth-submit').disabled = false;
  if (!r.ok) { setMsg('auth-msg', r.data.error || 'Errore, riprova.', 'lose'); return; }

  account = { token: r.data.token, username: r.data.username };
  storageSet(KEY_ACCOUNT, JSON.stringify(account));
  dirty = false;
  storageSet(KEY_DIRTY, '0');
  applyState(r.data.state);
  $('auth-pass').value = '';
  setMsg('auth-msg', '', '');
  closeAuth();
  renderAccountUI();
  sfx.win();
  toast(mode === 'register' ? `Account creato! Benvenuto, ${account.username}` : `Bentornato, ${account.username}!`, 'mission');
  refreshFriends();
});

$('auth-logout').addEventListener('click', async () => {
  if (account) {
    if (dirty) await syncNow(false);
    await api('/api/logout', { method: 'POST' });
  }
  account = null;
  storageDel(KEY_ACCOUNT);
  storageDel(KEY_DIRTY);
  dirty = false;
  friendsData = null;
  /* Dopo l'uscita il dispositivo riparte da un profilo ospite nuovo */
  applyState({ balance: START_BALANCE, stats: { plays: 0, best: 0 }, missions: newMissions() });
  closeAuth();
  renderAccountUI();
  toast('Sei uscito dall\'account', 'mission');
  if (currentView === 'friends') location.hash = '#home';
});

/* ---------- Amici ---------- */
function mk(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
}

function avatarEl(name) {
  let h = 0;
  for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) % 360;
  const a = mk('div', 'fr-avatar', name.charAt(0).toUpperCase());
  a.style.background = `hsl(${h} 55% 42%)`;
  return a;
}

function actBtn(label, action, name, cls) {
  const b = mk('button', 'btn ' + cls, label);
  b.type = 'button';
  b.dataset.action = action;
  b.dataset.user = name;
  return b;
}

async function refreshFriends() {
  if (!account) { friendsData = null; renderFriends(); return; }
  const r = await api('/api/friends');
  if (r.status === 401) { handleSessionExpired(); return; }
  if (r.ok) friendsData = r.data;
  renderFriends();
}

function renderFriends() {
  const logged = !!account;
  $('fr-guest').classList.toggle('hidden', logged);
  $('fr-main').classList.toggle('hidden', !logged);
  const inc = friendsData ? friendsData.incoming.length : 0;
  const badge = $('friends-badge');
  badge.textContent = inc;
  badge.classList.toggle('hidden', inc === 0);
  if (!logged || !friendsData) return;

  const fmt = n => Number(n).toLocaleString('it-IT');

  const incBox = $('fr-incoming');
  incBox.innerHTML = '';
  if (!friendsData.incoming.length) incBox.appendChild(mk('p', 'fr-empty', 'Nessuna richiesta in arrivo.'));
  friendsData.incoming.forEach(name => {
    const row = mk('div', 'fr-row');
    row.appendChild(avatarEl(name));
    const info = mk('div', 'fr-info');
    info.appendChild(mk('div', 'fr-name', name));
    row.appendChild(info);
    const acts = mk('div', 'fr-actions');
    acts.appendChild(actBtn('Accetta', 'accept', name, 'primary tiny'));
    acts.appendChild(actBtn('Rifiuta', 'decline', name, 'tiny'));
    row.appendChild(acts);
    incBox.appendChild(row);
  });

  const list = $('fr-list');
  list.innerHTML = '';
  if (!friendsData.friends.length) {
    list.appendChild(mk('p', 'fr-empty', 'Non hai ancora amici: invia una richiesta qui sopra!'));
  } else {
    const me = { username: account.username, balance, best: stats.best, plays: stats.plays, online: true, me: true };
    friendsData.friends.concat([me]).sort((a, b) => b.balance - a.balance).forEach((f, i) => {
      const row = mk('div', 'fr-row' + (f.me ? ' me' : ''));
      row.appendChild(mk('div', 'fr-rank', String(i + 1)));
      row.appendChild(avatarEl(f.username));
      const info = mk('div', 'fr-info');
      const nm = mk('div', 'fr-name', f.username + (f.me ? ' (tu)' : ''));
      nm.appendChild(mk('span', 'dot' + (f.online ? ' on' : '')));
      info.appendChild(nm);
      info.appendChild(mk('div', 'fr-stats', `🪙 ${fmt(f.balance)} · 🏆 miglior vincita ${fmt(f.best)} · 🎮 ${fmt(f.plays)} partite`));
      row.appendChild(info);
      if (!f.me) {
        const acts = mk('div', 'fr-actions');
        acts.appendChild(actBtn('Rimuovi', 'remove', f.username, 'tiny'));
        row.appendChild(acts);
      }
      list.appendChild(row);
    });
  }

  const outBox = $('fr-outgoing');
  outBox.innerHTML = '';
  if (!friendsData.outgoing.length) outBox.appendChild(mk('p', 'fr-empty', 'Nessuna richiesta in attesa.'));
  friendsData.outgoing.forEach(name => {
    const row = mk('div', 'fr-row');
    row.appendChild(avatarEl(name));
    const info = mk('div', 'fr-info');
    info.appendChild(mk('div', 'fr-name', name));
    info.appendChild(mk('div', 'fr-stats', 'In attesa di risposta'));
    row.appendChild(info);
    const acts = mk('div', 'fr-actions');
    acts.appendChild(actBtn('Annulla', 'cancel', name, 'tiny'));
    row.appendChild(acts);
    outBox.appendChild(row);
  });
}

$('fr-form').addEventListener('submit', async e => {
  e.preventDefault();
  const name = $('fr-input').value.trim();
  if (!name) return;
  setMsg('fr-msg', 'Invio...', '');
  const r = await api('/api/friends/request', { method: 'POST', body: { username: name } });
  if (r.status === 401) { handleSessionExpired(); return; }
  if (!r.ok) { setMsg('fr-msg', r.data.error || 'Errore, riprova.', 'lose'); return; }
  $('fr-input').value = '';
  sfx.click();
  setMsg('fr-msg', r.data.status === 'friends' ? `Ora tu e ${r.data.username} siete amici!` : `Richiesta inviata a ${r.data.username}!`, 'win');
  refreshFriends();
});

$('fr-main').addEventListener('click', async e => {
  const b = e.target.closest('[data-action]');
  if (!b) return;
  const action = b.dataset.action, name = b.dataset.user;
  if (action === 'remove' && !confirm(`Rimuovere ${name} dagli amici?`)) return;
  b.disabled = true;
  const r = await api('/api/friends/respond', { method: 'POST', body: { username: name, action } });
  if (r.status === 401) { handleSessionExpired(); return; }
  setMsg('fr-msg', r.ok ? '' : (r.data.error || 'Errore, riprova.'), r.ok ? '' : 'lose');
  if (r.ok && action === 'accept') sfx.win();
  refreshFriends();
});

/* Aggiorna periodicamente amici e richieste (più spesso se la pagina Amici è aperta) */
let bgTick = 0;
setInterval(() => {
  if (!account) return;
  bgTick++;
  if (currentView === 'friends' || bgTick % 3 === 0) refreshFriends();
}, 12000);

/* ---------- Feedback via email ---------- */
let lastFeedback = 0;

function setFb(text, type) { setMsg('fb-status', text, type); }

$('fb-form').addEventListener('submit', async e => {
  e.preventDefault();
  if ($('fb-honey').value) return;   // campo trappola per i bot
  const message = $('fb-message').value.trim();
  const type = $('fb-type').value;
  const reply = $('fb-email').value.trim();
  const user = account ? account.username : 'ospite';
  if (message.length < 5) { setFb('Scrivi almeno qualche parola, grazie! 🙂', 'lose'); return; }
  if (reply && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(reply)) { setFb('L\'email di risposta non sembra valida.', 'lose'); return; }
  if (Date.now() - lastFeedback < 30000) { setFb('Attendi qualche secondo prima di inviare un altro messaggio.', 'lose'); return; }

  $('fb-submit').disabled = true;
  setFb('Invio in corso...', '');
  try {
    const payload = {
      _subject: `Feedback Lucky Arcade – ${type}`,
      _captcha: 'false',
      _template: 'table',
      Tipo: type,
      Utente: user,
      Messaggio: message
    };
    if (reply) payload.email = reply;
    const res = await fetch('https://formsubmit.co/ajax/' + FEEDBACK_EMAIL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(payload)
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !(data.success === 'true' || data.success === true)) throw new Error('invio non riuscito');
    lastFeedback = Date.now();
    $('fb-message').value = '';
    sfx.win();
    setFb('Grazie! Il tuo feedback è stato inviato. 💌', 'win');
  } catch (err) {
    const subject = encodeURIComponent(`Feedback Lucky Arcade – ${type}`);
    const body = encodeURIComponent(`${message}\n\n— Utente: ${user}${reply ? '\n— Email di risposta: ' + reply : ''}`);
    const box = $('fb-status');
    box.className = 'message lose';
    box.textContent = 'Non sono riuscito a inviarlo da qui. ';
    const link = document.createElement('a');
    link.href = `mailto:${FEEDBACK_EMAIL}?subject=${subject}&body=${body}`;
    link.textContent = 'Invialo con la tua app di posta';
    box.appendChild(link);
  }
  $('fb-submit').disabled = false;
});

/* =========================================================
   AVVIO
   ========================================================= */
missions = loadMissions();
storageSet(KEY_MISSIONS, JSON.stringify(missions));
renderBalance();
renderMissions();
renderMissionTimer();
checkMissionReset();
setInterval(checkMissionReset, 1000);
renderHL();
route();
layoutDice();
renderAccountUI();

/* Con un account salvato: scarica i progressi aggiornati dal server
   (oppure li invia, se ci sono modifiche fatte mentre il server non era raggiungibile) */
(async function initAccount() {
  if (!account) return;
  if (dirty) { await syncNow(false); }
  else {
    const r = await api('/api/me');
    if (r.status === 401) { handleSessionExpired(); return; }
    if (r.ok) applyState(r.data.state);
  }
  refreshFriends();
})();
