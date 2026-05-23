/* ═══════════════════════════════════════════
   STUDYNEST — app.js
   Immersive Pomodoro Timer with Theme System
═══════════════════════════════════════════ */

'use strict';

// ─── THEME CONFIG ────────────────────────────────────────────
const THEMES = {
  cafe: {
    name:     'Rainy Café',
    ambient:  'Rainy Café · Cozy Study Mode',
    session:  'Cozy Focus',
    sounds: [
      { name: 'Rain',       icon: '🌧', key: 'rain' },
      { name: 'Café noise', icon: '☕', key: 'cafe' },
      { name: 'Fireplace',  icon: '🔥', key: 'fire' },
    ],
  },
  forest: {
    name:     'Forest Focus',
    ambient:  'Forest Focus · Nature Mode',
    session:  'Nature Flow',
    sounds: [
      { name: 'Birdsong',  icon: '🐦', key: 'birds' },
      { name: 'Wind',      icon: '🍃', key: 'wind' },
      { name: 'Stream',    icon: '💧', key: 'stream' },
    ],
  },
  midnight: {
    name:     'Midnight Gradient',
    ambient:  'Midnight Gradient · Deep Focus Mode',
    session:  'Deep Focus',
    sounds: [
      { name: 'Lo-fi beats',  icon: '🎵', key: 'lofi'  },
      { name: 'Brown noise',  icon: '🌊', key: 'brown' },
      { name: 'Keyboard',     icon: '⌨️', key: 'keys'  },
    ],
  },
};

// ─── STATE ───────────────────────────────────────────────────
let currentTheme  = 'midnight';
let totalSeconds  = 25 * 60;
let remaining     = totalSeconds;
let running       = false;
let timerInterval = null;
let sessions      = 0;
let totalMinutes  = 0;
let activeSounds  = new Set();

const DEFAULT_TASKS = [
  { text: 'Review lecture notes', done: false },
  { text: 'Write summary',        done: false },
];
let tasks = JSON.parse(localStorage.getItem('sn_tasks') || 'null') || DEFAULT_TASKS;

const CIRCUMFERENCE = 2 * Math.PI * 96; // r = 96

// ─── ELEMENTS ────────────────────────────────────────────────
const $ = id => document.getElementById(id);
const app             = $('app');
const ringProgress    = $('ringProgress');
const timerDisplay    = $('timerDisplay');
const timerLabel      = $('timerLabel');
const playIcon        = $('playIcon');
const soundList       = $('soundList');
const taskList        = $('taskList');
const taskInput       = $('taskInput');
const sessionsGrid    = $('sessionsGrid');
const statMin         = $('statMin');
const statSessions    = $('statSessions');
const sessionLabel    = $('sessionLabel');
const ambientLabel    = $('ambientLabel');
const themeToast      = $('themeToast');
const completionFlash = $('completionFlash');

// ─── THEME SWITCHING ─────────────────────────────────────────
function switchTheme(t) {
  if (t === currentTheme) return;
  currentTheme = t;

  // Swap app class
  app.className = 'app ' + t;

  // Swap bg layers
  document.querySelectorAll('.bg-layer').forEach(l => l.classList.remove('active'));
  $('bg-' + t).classList.add('active');

  // Swap theme buttons
  document.querySelectorAll('.theme-btn').forEach(b => b.classList.remove('active'));
  $('btn-' + t).classList.add('active');

  // Toast
  themeToast.textContent = THEMES[t].name;
  themeToast.classList.add('show');
  clearTimeout(themeToast._to);
  themeToast._to = setTimeout(() => themeToast.classList.remove('show'), 2200);

  // Labels
  ambientLabel.textContent = THEMES[t].ambient;
  sessionLabel.textContent = THEMES[t].session;

  // Reset sounds
  activeSounds.clear();
  renderSounds();

  // Environment effects
  if (t === 'cafe')   initRain();
  if (t === 'forest') initParticles();
}

// ─── RAIN ────────────────────────────────────────────────────
function initRain() {
  const container = $('rain');
  container.innerHTML = '';
  for (let i = 0; i < 50; i++) {
    const d = document.createElement('div');
    d.className = 'raindrop';
    const h = 35 + Math.random() * 90;
    Object.assign(d.style, {
      left:             (Math.random() * 112 - 6) + '%',
      height:           h + 'px',
      opacity:          (0.18 + Math.random() * 0.55).toFixed(2),
      animationDuration:(0.5 + Math.random() * 0.9) + 's',
      animationDelay:   (Math.random() * 2.5) + 's',
    });
    container.appendChild(d);
  }
}

// ─── PARTICLES ───────────────────────────────────────────────
function initParticles() {
  const container = $('particles');
  container.innerHTML = '';
  for (let i = 0; i < 24; i++) {
    const p = document.createElement('div');
    p.className = 'particle';
    const sz = 3 + Math.random() * 9;
    Object.assign(p.style, {
      width:            sz + 'px',
      height:           sz + 'px',
      left:             Math.random() * 100 + '%',
      bottom:           Math.random() * 45 + '%',
      animationDuration:(5 + Math.random() * 9) + 's',
      animationDelay:   (Math.random() * 7) + 's',
    });
    container.appendChild(p);
  }
}

// ─── SOUNDS ──────────────────────────────────────────────────
function renderSounds() {
  const sounds = THEMES[currentTheme].sounds;
  soundList.innerHTML = sounds.map(s => {
    const on = activeSounds.has(s.key);
    return `
      <div class="sound-item ${on ? 'snd-on' : ''}" onclick="toggleSound('${s.key}')">
        <span class="sound-icon">${s.icon}</span>
        <span class="sound-name">${s.name}</span>
        <div class="sound-toggle ${on ? 'on' : ''}"></div>
      </div>
    `;
  }).join('');
}

function toggleSound(key) {
  activeSounds.has(key) ? activeSounds.delete(key) : activeSounds.add(key);
  renderSounds();
}

// ─── TIMER ───────────────────────────────────────────────────
function setMode(btn) {
  document.querySelectorAll('.mode-tab').forEach(t => t.classList.remove('active'));
  btn.classList.add('active');

  const mins  = parseInt(btn.dataset.mins, 10);
  const label = btn.dataset.label;

  // Reset timer
  clearInterval(timerInterval);
  running      = false;
  totalSeconds = mins * 60;
  remaining    = totalSeconds;

  timerLabel.textContent = label;
  updateTimerDisplay();
  updateRing();
  updatePlayIcon();
}

function toggleTimer() {
  running = !running;
  if (running) {
    timerInterval = setInterval(tick, 1000);
  } else {
    clearInterval(timerInterval);
  }
  updatePlayIcon();
}

function tick() {
  remaining--;
  if (remaining < 0) {
    clearInterval(timerInterval);
    running = false;
    onSessionComplete();
    return;
  }
  updateTimerDisplay();
  updateRing();
}

function resetTimer() {
  clearInterval(timerInterval);
  running   = false;
  remaining = totalSeconds;
  updateTimerDisplay();
  updateRing();
  updatePlayIcon();
}

function skipSession() {
  clearInterval(timerInterval);
  running = false;
  updatePlayIcon();
  onSessionComplete();
}

function onSessionComplete() {
  // Flash
  completionFlash.classList.add('flash');
  setTimeout(() => completionFlash.classList.remove('flash'), 1000);

  // Count focus sessions only
  const activeTab = document.querySelector('.mode-tab.active');
  if (activeTab && activeTab.dataset.mode === 'focus') {
    sessions++;
    totalMinutes += parseInt(activeTab.dataset.mins, 10);
    statMin.textContent      = totalMinutes;
    statSessions.textContent = sessions;
    renderSessionDots();

    // Auto-switch to short break
    const shortTab = document.querySelector('.mode-tab[data-mode="short"]');
    if (shortTab) setMode(shortTab);
  } else {
    // Back to focus
    const focusTab = document.querySelector('.mode-tab[data-mode="focus"]');
    if (focusTab) setMode(focusTab);
  }
}

function updateTimerDisplay() {
  const m = Math.floor(remaining / 60);
  const s = remaining % 60;
  timerDisplay.textContent =
    String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
}

function updateRing() {
  const pct    = remaining / totalSeconds;
  const offset = CIRCUMFERENCE * (1 - pct);
  ringProgress.style.strokeDashoffset = offset;
}

function updatePlayIcon() {
  playIcon.innerHTML = running
    ? '<rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/>'
    : '<polygon points="5,3 19,12 5,21"/>';
}

// ─── SESSIONS ────────────────────────────────────────────────
function renderSessionDots() {
  const MAX = 8;
  sessionsGrid.innerHTML = Array.from({ length: MAX }, (_, i) =>
    `<div class="session-dot${i < sessions ? ' done' : ''}"></div>`
  ).join('');
}

// ─── TASKS ───────────────────────────────────────────────────
function renderTasks() {
  if (tasks.length === 0) {
    taskList.innerHTML = '<div style="font-size:12px;opacity:0.28;padding:6px 4px;">No tasks yet — add one above.</div>';
    return;
  }
  taskList.innerHTML = tasks.map((t, i) => `
    <div class="task-item${t.done ? ' done' : ''}" onclick="toggleTask(${i})">
      <div class="task-check">${t.done ? '✓' : ''}</div>
      <span class="task-text">${escHtml(t.text)}</span>
    </div>
  `).join('');
}

function toggleTask(i) {
  tasks[i].done = !tasks[i].done;
  saveTasks();
  renderTasks();
}

function addTask() {
  const val = taskInput.value.trim();
  if (!val) return;
  tasks.unshift({ text: val, done: false });
  taskInput.value = '';
  saveTasks();
  renderTasks();
}

function saveTasks() {
  try { localStorage.setItem('sn_tasks', JSON.stringify(tasks)); } catch (_) {}
}

function escHtml(s) {
  return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

// ─── KEYBOARD ────────────────────────────────────────────────
document.addEventListener('keydown', e => {
  if (e.target === taskInput) return;
  if (e.code === 'Space')  { e.preventDefault(); toggleTimer(); }
  if (e.code === 'KeyR')   resetTimer();
  if (e.code === 'Digit1') switchTheme('cafe');
  if (e.code === 'Digit2') switchTheme('forest');
  if (e.code === 'Digit3') switchTheme('midnight');
});

// ─── INIT ────────────────────────────────────────────────────
(function init() {
  renderSounds();
  renderTasks();
  renderSessionDots();
  updateTimerDisplay();
  updateRing();

  // Start on midnight — trigger particles/rain for initial theme
  // (midnight has no special DOM effects, just CSS)

  // Title bar update every second
  setInterval(() => {
    if (running) {
      document.title = `${timerDisplay.textContent} · StudyNest`;
    } else {
      document.title = 'StudyNest — Immersive Focus';
    }
  }, 1000);
})();
