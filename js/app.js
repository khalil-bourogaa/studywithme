/* ==========================================================================
   www.studywithme — Floating Movable Desktop OS Controller
   Features: Drag/Resize/Max/Min Windows, Custom User Windows, Full-Screen
   Photo Wallpaper, YouTube/Spotify + Ambient Audio, Tasks+Timer, Notes,
   3D Flashcards, Calendar, EN/FR/AR (RTL), Interactive Tutorial, Supabase Sync
   ========================================================================== */

import {
  I18N,
  MUSIC_PRESETS,
  FLASHCARD_SUBJECTS,
  FOLDER_COLORS,
  createDefaultState,
  loadState,
  saveState,
  loadAllPhotos,
  savePhotoRecord,
  deletePhotoRecord,
  parseMusicUrl,
  getTodayISO,
  addDaysISO,
} from './storage.js';
import { AMBIENT_CHANNELS, ambientMixer } from './audio.js';
import {
  supabase,
  getCloudSessionUser,
  cloudSignUp,
  cloudSignIn,
  cloudSignOut,
  fetchCloudWorkspace,
  saveCloudWorkspace,
  fetchCloudPhotos,
  uploadCloudPhoto,
  deleteCloudPhoto,
} from './supabase-client.js';

const BUILTIN_WIN_IDS = [
  'win-tasks',
  'win-music',
  'win-notes',
  'win-flashcards',
  'win-calendar',
  'win-wallpaper',
];

let currentAccount = null;
let state = loadState('guest');
let photos = [];
let cloudSaveTimer = null;

// Window stacking & local states
const GRID_STEP = 24;
let topZIndex = 20;
let taskFilter = 'today';
let activeNoteId = state.notes[0]?.id || null;
let activeDeckId = 'all'; // 'all' or a specific folder deck id
let selectedFolderColor = FOLDER_COLORS[0].hex;
let cardIndex = 0;
let cardFlipped = false;
let showHint = false;

const nowInit = new Date();
let calYear = nowInit.getFullYear();
let calMonth = nowInit.getMonth();
let selectedCalDate = getTodayISO();

// Interactive Tutorial state
let tourStepIdx = 0;
let tourActive = false;

// Focus / Task Timer Engine
const timer = {
  totalSec: 25 * 60,
  remainingSec: 25 * 60,
  running: false,
  taskId: null,
  label: null,
  intervalId: null,
};

/* ---------------- Helpers ---------------- */

function t(key) {
  const dict = I18N[state.lang] || I18N.en;
  return dict[key] ?? I18N.en[key] ?? key;
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function uid(prefix = 'id') {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

function formatMMSS(sec) {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${String(m).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}

function formatDuration(minutes) {
  const m = Math.max(0, Math.round(minutes));
  const h = Math.floor(m / 60);
  const rem = m % 60;
  if (h === 0) return `${rem}m`;
  if (rem === 0) return `${h}h`;
  return `${h}h ${rem}m`;
}

function showToast(msg) {
  const container = document.getElementById('toastContainer');
  if (!container) return;
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = msg;
  container.appendChild(el);
  setTimeout(() => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(-6px)';
    el.style.transition = 'all 0.2s ease';
    setTimeout(() => el.remove(), 200);
  }, 2200);
}

function currentOwnerId() {
  return currentAccount?.id || 'guest';
}

function setSaveDotState(mode, titleText) {
  const dot = document.getElementById('saveStatusDot');
  if (!dot) return;
  dot.classList.remove('syncing', 'error');
  if (mode === 'syncing') dot.classList.add('syncing');
  else if (mode === 'error') dot.classList.add('error');
  if (titleText) dot.title = titleText;
}

async function flushCloudSave() {
  if (!currentAccount?.isCloud) return;
  setSaveDotState('syncing', 'Syncing to Supabase...');
  try {
    await saveCloudWorkspace(currentAccount.id, state.profile?.name || currentAccount.name, state);
    setSaveDotState(
      'ok',
      `Cloud Synced · ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`
    );
  } catch (err) {
    console.warn('Cloud sync failed:', err);
    setSaveDotState('error', 'Cloud sync error — saved locally');
  }
}

function persist() {
  saveState(state, currentOwnerId());
  if (currentAccount?.isCloud) {
    setSaveDotState('syncing', 'Saving to cloud...');
    if (cloudSaveTimer) clearTimeout(cloudSaveTimer);
    cloudSaveTimer = setTimeout(() => {
      cloudSaveTimer = null;
      flushCloudSave();
    }, 650);
  } else {
    setSaveDotState(
      'ok',
      `${t('saved')} · ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`
    );
  }
}

function getLocale() {
  if (state.lang === 'fr') return 'fr-FR';
  if (state.lang === 'ar') return 'ar-SA';
  return 'en-US';
}

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return t('goodMorning');
  if (h < 18) return t('goodAfternoon');
  return t('goodEvening');
}

/* ==========================================================================
   THEME, GLOW, LANGUAGE (EN / FR / AR + RTL) & WALLPAPER
   ========================================================================== */

function applyTheme(theme) {
  state.theme = theme;
  document.documentElement.setAttribute('data-theme', theme);
  document.querySelectorAll('.theme-swatch').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.themeSet === theme);
  });
  persist();
}

function applyGlow(mode) {
  state.glow = mode;
  document.documentElement.setAttribute('data-glow', mode);
  const btn = document.getElementById('glowToggleBtn');
  if (btn) {
    btn.classList.toggle('active', mode !== 'off');
    btn.textContent = mode === 'radiant' ? '✨ Glow+' : mode === 'soft' ? '✨ Glow' : 'Glow Off';
  }
  persist();
}

function applyLanguage() {
  const lang = ['en', 'fr', 'ar'].includes(state.lang) ? state.lang : 'en';
  state.lang = lang;
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';

  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.getAttribute('data-i18n');
    if (key) el.textContent = t(key);
  });
  document.querySelectorAll('[data-i18n-ph]').forEach((el) => {
    const key = el.getAttribute('data-i18n-ph');
    if (key) el.setAttribute('placeholder', t(key));
  });

  const langBtn = document.getElementById('langToggleBtn');
  if (langBtn) {
    langBtn.textContent = lang === 'en' ? 'EN' : lang === 'fr' ? 'FR' : 'عربي';
  }

  updateGreeting();
  updateClock();
  updateAccountPillUI();
  renderAmbientSliders();
  if (tourActive) renderTourStep();
}

function updateGreeting() {
  const el = document.getElementById('liveGreeting');
  if (el) {
    el.textContent = `${getGreeting()}, ${state.profile.name || 'Study Desk'}`;
  }
}

function updateClock() {
  const now = new Date();
  const locale = getLocale();
  const clockEl = document.getElementById('liveClock');
  const dateEl = document.getElementById('liveDate');
  if (clockEl) {
    clockEl.textContent = now.toLocaleTimeString('en-GB', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });
  }
  if (dateEl) {
    const formatted = now.toLocaleDateString(locale, {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
    });
    dateEl.textContent = formatted.charAt(0).toUpperCase() + formatted.slice(1);
  }
}

function applyDesktopWallpaper() {
  const img = document.getElementById('desktopWallpaperImg');
  const dim = document.getElementById('desktopWallpaperDim');
  const wpId = state.profile?.wallpaperPhotoId;
  const blurPx = Number(state.profile?.wallpaperBlur ?? 4);
  const dimVal = Number(state.profile?.wallpaperDim ?? 0.42);

  document.documentElement.style.setProperty('--wp-blur', `${blurPx}px`);
  document.documentElement.style.setProperty('--wp-dim', String(dimVal));

  const photo = wpId ? photos.find((p) => p.id === wpId) : null;
  if (img) {
    if (photo && photo.dataUrl) {
      img.src = photo.dataUrl;
      img.hidden = false;
      if (dim) dim.style.opacity = String(dimVal);
    } else {
      img.hidden = true;
      img.removeAttribute('src');
      if (dim) dim.style.opacity = '0';
    }
  }
}

/* ==========================================================================
   ROCK-SOLID FLOATING WINDOW MANAGER (DRAG, RESIZE, MAX, MIN, STACK, ARRANGE)
   ========================================================================== */

function getCanvasRect() {
  const canvas = document.getElementById('desktopCanvas');
  const rect = canvas?.getBoundingClientRect();
  return {
    width: Math.max(820, rect?.width || window.innerWidth - 20),
    height: Math.max(520, rect?.height || window.innerHeight - 130),
  };
}

function computeDefaultLayout() {
  const { width: W, height: H } = getCanvasRect();
  const gap = 10;
  const topH = Math.max(230, Math.floor((H - gap) * 0.48));
  const botH = Math.max(230, H - topH - gap);
  const topLeftW = Math.floor((W - gap) * 0.52);
  const topRightW = W - topLeftW - gap;
  const colW = Math.floor((W - gap * 2) / 3);
  const lastColW = W - colW * 2 - gap * 2;

  return {
    'win-tasks': { x: 0, y: 0, w: topLeftW, h: topH, z: 10, min: false, max: false },
    'win-music': { x: topLeftW + gap, y: 0, w: topRightW, h: topH, z: 11, min: false, max: false },
    'win-notes': { x: 0, y: topH + gap, w: colW, h: botH, z: 12, min: false, max: false },
    'win-flashcards': { x: colW + gap, y: topH + gap, w: colW, h: botH, z: 13, min: false, max: false },
    'win-calendar': { x: (colW + gap) * 2, y: topH + gap, w: lastColW, h: botH, z: 14, min: false, max: false },
    'win-wallpaper': {
      x: Math.max(20, Math.floor((W - 440) / 2)),
      y: Math.max(20, Math.floor((H - 380) / 2)),
      w: 440,
      h: 380,
      z: 15,
      min: true, // Opens from bottom dock so full background shines behind the 5 study windows
      max: false,
    },
  };
}

function ensureWindowLayout() {
  const defaults = computeDefaultLayout();
  if (!state.windowLayout || typeof state.windowLayout !== 'object') {
    state.windowLayout = defaults;
    return;
  }
  for (const id of BUILTIN_WIN_IDS) {
    if (!state.windowLayout[id]) {
      state.windowLayout[id] = defaults[id];
    }
  }
}

function clampRectToCanvas(rect) {
  const { width: W, height: H } = getCanvasRect();
  const w = Math.max(260, Math.min(rect.w || 380, W));
  const h = Math.max(210, Math.min(rect.h || 300, H));
  const x = Math.max(0, Math.min(rect.x || 0, Math.max(0, W - 120)));
  const y = Math.max(0, Math.min(rect.y || 0, Math.max(0, H - 60)));
  return { ...rect, x, y, w, h };
}

function applyWindowRect(winId) {
  const el = document.getElementById(winId);
  if (!el) return;
  const raw = state.windowLayout?.[winId];
  if (!raw) return;

  const rect = clampRectToCanvas(raw);
  state.windowLayout[winId] = rect;

  el.style.left = `${Math.round(rect.x)}px`;
  el.style.top = `${Math.round(rect.y)}px`;
  el.style.width = `${Math.round(rect.w)}px`;
  el.style.height = `${Math.round(rect.h)}px`;
  el.style.zIndex = String(rect.z || 10);

  el.classList.toggle('minimized', Boolean(rect.min));
  el.classList.toggle('maximized', Boolean(rect.max));

  const maxBtn = el.querySelector(`[data-win-max="${winId}"]`);
  if (maxBtn) maxBtn.textContent = rect.max ? '⤡' : '⤢';
}

function syncDockIndicators() {
  document.querySelectorAll('[data-dock-win]').forEach((btn) => {
    const id = btn.dataset.dockWin;
    const cfg = state.windowLayout?.[id];
    btn.classList.toggle('active', Boolean(cfg && !cfg.min));
  });
}

function focusWindow(winId) {
  if (!state.windowLayout?.[winId]) return;
  topZIndex += 1;
  state.windowLayout[winId].z = topZIndex;
  document.querySelectorAll('.desk-win').forEach((w) => {
    w.classList.toggle('focused', w.id === winId);
  });
  const el = document.getElementById(winId);
  if (el) el.style.zIndex = String(topZIndex);
}

function minimizeWindow(winId) {
  if (!state.windowLayout?.[winId]) return;
  state.windowLayout[winId].min = true;
  state.windowLayout[winId].max = false;
  applyWindowRect(winId);
  syncDockIndicators();
  persist();
}

function toggleMaximizeWindow(winId) {
  if (!state.windowLayout?.[winId]) return;
  const nextMax = !state.windowLayout[winId].max;
  // Unmaximize any other window cleanly so two maximized windows never fight
  if (nextMax) {
    for (const id of Object.keys(state.windowLayout)) {
      if (id !== winId && state.windowLayout[id]?.max) {
        state.windowLayout[id].max = false;
        applyWindowRect(id);
      }
    }
  }
  state.windowLayout[winId].max = nextMax;
  state.windowLayout[winId].min = false;
  focusWindow(winId);
  applyWindowRect(winId);
  syncDockIndicators();
  persist();
}

function toggleDockWindow(winId) {
  const cfg = state.windowLayout?.[winId];
  if (!cfg) return;
  const el = document.getElementById(winId);
  const isFocused = el?.classList.contains('focused');

  if (cfg.min) {
    cfg.min = false;
    focusWindow(winId);
  } else if (isFocused && !cfg.max) {
    cfg.min = true;
  } else {
    // If another window is maximized, unmaximize it so the clicked window is visible!
    for (const id of Object.keys(state.windowLayout)) {
      if (id !== winId && state.windowLayout[id]?.max) {
        state.windowLayout[id].max = false;
        applyWindowRect(id);
      }
    }
    focusWindow(winId);
  }
  applyWindowRect(winId);
  syncDockIndicators();
  persist();
}

function snapVal(v) {
  if (state.snapToGrid === false) return Math.round(v);
  return Math.round(v / GRID_STEP) * GRID_STEP;
}

function applySnapGridMode() {
  const on = state.snapToGrid !== false;
  document.body.classList.toggle('snap-grid-on', on);
  const btn = document.getElementById('snapGridBtn');
  if (btn) btn.classList.toggle('active', on);
}

function tidyAllWindows() {
  const { width: W, height: H } = getCanvasRect();
  const gap = 12;

  // Gather all visible (non-minimized) windows, keeping main 5 open by default
  const defaults = computeDefaultLayout();
  for (const id of BUILTIN_WIN_IDS) {
    if (!state.windowLayout[id]) state.windowLayout[id] = defaults[id];
    state.windowLayout[id].max = false;
    if (id !== 'win-wallpaper') state.windowLayout[id].min = false;
  }

  const openIds = [
    ...BUILTIN_WIN_IDS.filter((id) => !state.windowLayout[id]?.min),
    ...(state.customWindows || []).map((c) => c.id).filter((id) => !state.windowLayout[id]?.min),
  ];

  // Align open windows into a clean, symmetric multi-row grid!
  const count = openIds.length;
  if (count === 5 && !openIds.includes('win-wallpaper') && (state.customWindows || []).length === 0) {
    // Classic crisp 2-over-3 study desk grid
    for (const id of BUILTIN_WIN_IDS) {
      state.windowLayout[id] = {
        ...defaults[id],
        min: id === 'win-wallpaper' ? state.windowLayout[id].min : false,
        max: false,
      };
      applyWindowRect(id);
    }
  } else {
    const cols = count <= 2 ? count : count <= 4 ? 2 : 3;
    const rows = Math.ceil(count / cols);
    const cellH = Math.max(210, Math.floor((H - gap * (rows - 1)) / rows));

    openIds.forEach((id, idx) => {
      const r = Math.floor(idx / cols);
      const isLastRow = r === rows - 1;
      const itemsInRow = isLastRow ? count - r * cols : cols;
      const c = idx % cols;
      const cellW = Math.max(260, Math.floor((W - gap * (itemsInRow - 1)) / itemsInRow));
      state.windowLayout[id] = {
        x: c * (cellW + gap),
        y: r * (cellH + gap),
        w: cellW,
        h: cellH,
        z: 10 + idx,
        min: false,
        max: false,
      };
      applyWindowRect(id);
    });
  }

  // Ensure minimized windows stay cleanly hidden
  for (const id of Object.keys(state.windowLayout)) {
    if (state.windowLayout[id]?.min) applyWindowRect(id);
  }

  syncDockIndicators();
  persist();
  showToast(t('resetLayoutToast'));
}

function bindWindowInteractions(winEl) {
  const winId = winEl.id;
  if (!winId || winEl.dataset.wmBound === '1') return;
  winEl.dataset.wmBound = '1';

  // Pointer glow spotlight
  winEl.addEventListener('pointermove', (e) => {
    const r = winEl.getBoundingClientRect();
    winEl.style.setProperty('--mx', `${e.clientX - r.left}px`);
    winEl.style.setProperty('--my', `${e.clientY - r.top}px`);
  });

  // Bring to front on pointerdown
  winEl.addEventListener('pointerdown', () => focusWindow(winId));

  // Dragging by header (never triggers when clicking buttons/inputs inside header!)
  const head = winEl.querySelector('[data-drag-handle]');
  head?.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    if (e.target.closest('button, input, select, a, .segmented')) return;
    const cfg = state.windowLayout?.[winId];
    if (!cfg || cfg.max) return;

    e.preventDefault();
    focusWindow(winId);
    const startX = e.clientX;
    const startY = e.clientY;
    const origX = cfg.x;
    const origY = cfg.y;
    document.body.classList.add('is-dragging-win');

    const onMove = (ev) => {
      const { width: W, height: H } = getCanvasRect();
      const rawX = origX + (ev.clientX - startX);
      const rawY = origY + (ev.clientY - startY);
      cfg.x = Math.max(0, Math.min(snapVal(rawX), Math.max(0, W - 120)));
      cfg.y = Math.max(0, Math.min(snapVal(rawY), Math.max(0, H - 56)));
      winEl.style.left = `${Math.round(cfg.x)}px`;
      winEl.style.top = `${Math.round(cfg.y)}px`;
    };

    const onUp = () => {
      document.body.classList.remove('is-dragging-win');
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      persist();
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  });

  // Double-click titlebar to maximize/restore
  head?.addEventListener('dblclick', (e) => {
    if (e.target.closest('button, input, select, .segmented')) return;
    toggleMaximizeWindow(winId);
  });

  // Resize handle (bottom-right corner)
  const resizer = winEl.querySelector('[data-resize-handle]');
  resizer?.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    const cfg = state.windowLayout?.[winId];
    if (!cfg || cfg.max) return;
    e.preventDefault();
    e.stopPropagation();
    focusWindow(winId);

    const startX = e.clientX;
    const startY = e.clientY;
    const origW = cfg.w;
    const origH = cfg.h;
    document.body.classList.add('is-dragging-win');

    const onMove = (ev) => {
      const { width: W, height: H } = getCanvasRect();
      const rawW = origW + (ev.clientX - startX);
      const rawH = origH + (ev.clientY - startY);
      cfg.w = Math.max(260, Math.min(snapVal(rawW), W - cfg.x));
      cfg.h = Math.max(210, Math.min(snapVal(rawH), H - cfg.y));
      winEl.style.width = `${Math.round(cfg.w)}px`;
      winEl.style.height = `${Math.round(cfg.h)}px`;
    };

    const onUp = () => {
      document.body.classList.remove('is-dragging-win');
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      persist();
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  });

  // Minimize & Maximize buttons
  winEl.querySelector(`[data-win-min="${winId}"]`)?.addEventListener('click', (e) => {
    e.stopPropagation();
    minimizeWindow(winId);
  });
  winEl.querySelector(`[data-win-max="${winId}"]`)?.addEventListener('click', (e) => {
    e.stopPropagation();
    toggleMaximizeWindow(winId);
  });
}

function applyAllWindowRects() {
  ensureWindowLayout();
  document.querySelectorAll('.desk-win').forEach((el) => {
    bindWindowInteractions(el);
    applyWindowRect(el.id);
  });
  syncDockIndicators();
}

/* ==========================================================================
   CUSTOM USER WINDOWS ("MAKE YOUR OWN")
   ========================================================================== */

function getCustomWinIcon(type) {
  if (type === 'checklist') return '☑️';
  if (type === 'countdown') return '🎯';
  if (type === 'embed') return '🌐';
  return '📌';
}

function renderCustomWindows() {
  const host = document.getElementById('customWindowsHost');
  const dockGroup = document.getElementById('dockCustomGroup');
  if (!host || !dockGroup) return;

  const list = state.customWindows || [];
  host.innerHTML = '';
  dockGroup.innerHTML = '';

  list.forEach((cw) => {
    // Ensure layout exists
    if (!state.windowLayout[cw.id]) {
      const { width: W, height: H } = getCanvasRect();
      state.windowLayout[cw.id] = {
        x: Math.max(24, Math.floor((W - 340) / 2)),
        y: Math.max(24, Math.floor((H - 280) / 2)),
        w: 340,
        h: 270,
        z: ++topZIndex,
        min: false,
        max: false,
      };
    }

    const icon = getCustomWinIcon(cw.type);
    const sec = document.createElement('section');
    sec.className = 'desk-win';
    sec.id = cw.id;
    sec.dataset.winId = cw.id;
    sec.dataset.accent = cw.accent || 'accent';

    sec.innerHTML = `
      <div class="win-head" data-drag-handle>
        <div class="win-title-wrap">
          <span class="win-icon">${icon}</span>
          <h2>${escapeHtml(cw.title)}</h2>
        </div>
        <div class="win-controls">
          <button class="win-btn" data-win-min="${cw.id}" type="button" title="Minimize">−</button>
          <button class="win-btn" data-win-max="${cw.id}" type="button" title="Maximize">⤢</button>
          <button class="win-btn danger" data-del-custom="${cw.id}" type="button" title="${escapeHtml(t('delete'))}">✕</button>
        </div>
      </div>
      <div class="win-body" id="body-${cw.id}"></div>
      <div class="win-resize-handle" data-resize-handle="${cw.id}"></div>
    `;

    host.appendChild(sec);
    bindWindowInteractions(sec);
    applyWindowRect(cw.id);
    renderCustomWindowBody(cw);

    sec.querySelector(`[data-del-custom="${cw.id}"]`)?.addEventListener('click', (e) => {
      e.stopPropagation();
      state.customWindows = state.customWindows.filter((x) => x.id !== cw.id);
      delete state.windowLayout[cw.id];
      persist();
      renderCustomWindows();
      showToast('Window removed');
    });

    // Dock button for this custom window
    const dockBtn = document.createElement('button');
    dockBtn.className = 'dock-item';
    dockBtn.type = 'button';
    dockBtn.dataset.dockWin = cw.id;
    dockBtn.innerHTML = `<span>${icon}</span><small>${escapeHtml(cw.title.slice(0, 14))}</small>`;
    dockBtn.addEventListener('click', () => toggleDockWindow(cw.id));
    dockGroup.appendChild(dockBtn);
  });

  syncDockIndicators();
}

function renderCustomWindowBody(cw) {
  const body = document.getElementById(`body-${cw.id}`);
  if (!body) return;

  if (cw.type === 'note') {
    body.innerHTML = `
      <textarea class="note-textarea" placeholder="Write anything here...">${escapeHtml(cw.content || '')}</textarea>
    `;
    body.querySelector('textarea')?.addEventListener('input', (e) => {
      cw.content = e.target.value;
      persist();
    });
  } else if (cw.type === 'checklist') {
    const items = Array.isArray(cw.items) ? cw.items : [];
    body.innerHTML = `
      <form class="inline-form" data-cw-add-item>
        <input type="text" name="text" placeholder="Add item..." required />
        <button class="btn primary xs" type="submit">＋</button>
      </form>
      <div class="task-scroll-list">
        ${
          items.length
            ? items.map((it) => `
              <div class="task-row ${it.done ? 'done' : ''}">
                <button class="task-check ${it.done ? 'checked' : ''}" type="button" data-ci-toggle="${it.id}">${it.done ? '✓' : ''}</button>
                <div class="task-row-title">${escapeHtml(it.text)}</div>
                <button class="win-btn" type="button" data-ci-del="${it.id}">✕</button>
              </div>
            `).join('')
            : `<div class="empty-mini">Add items to your checklist</div>`
        }
      </div>
    `;
    body.querySelector('[data-cw-add-item]')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const text = String(new FormData(e.target).get('text') || '').trim();
      if (!text) return;
      cw.items = cw.items || [];
      cw.items.push({ id: uid('ci'), text, done: false });
      persist();
      renderCustomWindowBody(cw);
    });
    body.querySelectorAll('[data-ci-toggle]').forEach((b) => {
      b.addEventListener('click', () => {
        const it = (cw.items || []).find((x) => x.id === b.dataset.ciToggle);
        if (it) {
          it.done = !it.done;
          persist();
          renderCustomWindowBody(cw);
        }
      });
    });
    body.querySelectorAll('[data-ci-del]').forEach((b) => {
      b.addEventListener('click', () => {
        cw.items = (cw.items || []).filter((x) => x.id !== b.dataset.ciDel);
        persist();
        renderCustomWindowBody(cw);
      });
    });
  } else if (cw.type === 'countdown') {
    const target = cw.targetDate || addDaysISO(14);
    const diffMs = new Date(`${target}T09:00:00`).getTime() - Date.now();
    const days = Math.max(0, Math.ceil(diffMs / 86400000));
    body.innerHTML = `
      <div class="custom-countdown-box">
        <div class="countdown-big">${days}d</div>
        <div style="font-weight:700;font-size:0.92rem;">${escapeHtml(cw.title)}</div>
        <div class="muted">${escapeHtml(target)}</div>
      </div>
      <div class="inline-form">
        <input type="date" value="${escapeHtml(target)}" data-cw-date />
      </div>
    `;
    body.querySelector('[data-cw-date]')?.addEventListener('change', (e) => {
      cw.targetDate = e.target.value;
      persist();
      renderCustomWindowBody(cw);
    });
  } else if (cw.type === 'embed') {
    const rawUrl = cw.embedUrl || '';
    const parsedMusic = parseMusicUrl(rawUrl);
    const safeSrc = parsedMusic?.embedUrl || (rawUrl.startsWith('https://') ? rawUrl : '');
    body.innerHTML = `
      <form class="inline-form" data-cw-url-form>
        <input type="text" name="url" value="${escapeHtml(rawUrl)}" placeholder="https://..." />
        <button class="btn primary xs" type="submit">Go</button>
      </form>
      <div class="embed-shell" style="min-height:150px;">
        ${
          safeSrc
            ? `<iframe src="${escapeHtml(safeSrc)}" title="${escapeHtml(cw.title)}" allow="autoplay; clipboard-write; encrypted-media; fullscreen" allowfullscreen></iframe>`
            : `<div class="empty-mini" style="margin:20px;">Paste an https:// embed URL above</div>`
        }
      </div>
    `;
    body.querySelector('[data-cw-url-form]')?.addEventListener('submit', (e) => {
      e.preventDefault();
      cw.embedUrl = String(new FormData(e.target).get('url') || '').trim();
      persist();
      renderCustomWindowBody(cw);
    });
  }
}

function initCreateWindowModal() {
  const modal = document.getElementById('createWinModal');
  const typeSelect = document.getElementById('customWinTypeSelect');
  const dateField = document.getElementById('customWinDateField');
  const embedField = document.getElementById('customWinEmbedField');

  const syncFields = () => {
    const v = typeSelect?.value || 'note';
    if (dateField) dateField.hidden = v !== 'countdown';
    if (embedField) embedField.hidden = v !== 'embed';
  };

  typeSelect?.addEventListener('change', syncFields);

  const open = () => {
    syncFields();
    if (modal) modal.hidden = false;
  };
  const close = () => {
    if (modal) modal.hidden = true;
  };

  document.getElementById('dockNewWinBtn')?.addEventListener('click', open);
  document.getElementById('createWinCloseBtn')?.addEventListener('click', close);
  modal?.addEventListener('click', (e) => {
    if (e.target === modal) close();
  });

  document.getElementById('createWinForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const title = String(fd.get('title') || '').trim();
    const type = String(fd.get('type') || 'note');
    if (!title) return;

    const newWin = {
      id: uid('cwin'),
      title,
      type,
      accent: String(fd.get('accent') || 'accent'),
      content: '',
      items: [],
      targetDate: String(fd.get('targetDate') || addDaysISO(14)),
      embedUrl: String(fd.get('embedUrl') || '').trim(),
    };

    state.customWindows = state.customWindows || [];
    state.customWindows.push(newWin);
    persist();
    e.target.reset();
    close();
    renderCustomWindows();
    focusWindow(newWin.id);
    showToast(`✨ ${title}`);
  });
}

/* ==========================================================================
   FOCUS / TASK TIMER ENGINE
   ========================================================================== */

function updateTimerUI() {
  const clockText = formatMMSS(timer.remainingSec);
  const topClock = document.getElementById('topbarTimerClock');
  const topLabel = document.getElementById('topbarTimerLabel');
  const topDot = document.getElementById('topbarTimerDot');
  const topToggle = document.getElementById('topbarTimerToggle');

  if (topClock) topClock.textContent = clockText;
  if (topLabel) topLabel.textContent = timer.label || t('focusSession');
  if (topDot) topDot.classList.toggle('running', timer.running);
  if (topToggle) topToggle.textContent = timer.running ? '❚❚' : '▶';
  document.getElementById('topbarFocusBar')?.classList.toggle('is-running', timer.running);

  if (timer.taskId) {
    const badge = document.querySelector(`[data-task-countdown="${timer.taskId}"]`);
    if (badge) badge.textContent = clockText;
  }
}

function startTimer() {
  if (timer.running) return;
  if (timer.remainingSec <= 0) timer.remainingSec = timer.totalSec;
  timer.running = true;
  timer.intervalId = setInterval(() => {
    timer.remainingSec -= 1;
    if (timer.taskId) {
      const task = state.tasks.find((x) => x.id === timer.taskId);
      if (task) {
        task.elapsedSec = (task.elapsedSec || 0) + 1;
        if (task.elapsedSec % 10 === 0) persist();
      }
    }
    if (timer.remainingSec <= 0) {
      timer.remainingSec = 0;
      pauseTimer();
      ambientMixer.playChime();
      showToast('🎉 Focus session complete!');
      persist();
      renderTasksWidget();
    }
    updateTimerUI();
  }, 1000);
  updateTimerUI();
}

function pauseTimer() {
  timer.running = false;
  if (timer.intervalId) {
    clearInterval(timer.intervalId);
    timer.intervalId = null;
  }
  persist();
  updateTimerUI();
}

function toggleTimer() {
  if (timer.running) pauseTimer();
  else startTimer();
  renderTasksWidget();
}

function setTimerPreset(minutes, label = null, taskId = null) {
  pauseTimer();
  timer.totalSec = Math.max(60, Math.round(minutes * 60));
  timer.remainingSec = timer.totalSec;
  timer.label = label;
  timer.taskId = taskId;
  updateTimerUI();
  renderTasksWidget();
}

function startFocusForTask(taskId) {
  const task = state.tasks.find((x) => x.id === taskId);
  if (!task) return;
  if (timer.taskId === taskId && timer.running) {
    pauseTimer();
    renderTasksWidget();
    return;
  }
  const plannedSec = (task.durationMin || 25) * 60;
  const remaining = Math.max(60, plannedSec - (task.elapsedSec || 0));
  pauseTimer();
  timer.totalSec = plannedSec;
  timer.remainingSec = remaining;
  timer.taskId = task.id;
  timer.label = task.title;
  startTimer();
  showToast(`⏱ ${task.title}`);
  renderTasksWidget();
}

/* ==========================================================================
   WINDOW 1: DESKTOP BACKGROUND WALLPAPER (YOUR PHOTO -> FULL-SCREEN BACKGROUND)
   ========================================================================== */

function readImageAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

async function handleWallpaperUpload(file) {
  if (!file) return;
  const caption = file.name.replace(/\.[^.]+$/, '') || 'My Background';
  try {
    if (currentAccount?.isCloud) {
      if (file.size > 5 * 1024 * 1024) {
        showToast('Photo must be under 5 MB.');
        return;
      }
      showToast('Uploading background to cloud...');
      const cloudRec = await uploadCloudPhoto(currentAccount.id, file, {
        caption,
        date: getTodayISO(),
        style: 'polaroid',
      });
      photos.unshift(cloudRec);
      state.profile.wallpaperPhotoId = cloudRec.id;
      applyDesktopWallpaper();
      persist();
      renderWallpaperWidget();
      showToast('Background updated & synced ☁️');
      return;
    }

    const dataUrl = await readImageAsDataUrl(file);
    const record = {
      id: uid('photo'),
      ownerId: currentOwnerId(),
      caption,
      date: getTodayISO(),
      style: 'polaroid',
      dataUrl,
      createdAt: Date.now(),
    };
    await savePhotoRecord(record);
    photos.unshift(record);
    state.profile.wallpaperPhotoId = record.id;
    applyDesktopWallpaper();
    persist();
    renderWallpaperWidget();
    showToast('Background screen updated!');
  } catch (err) {
    showToast(err.message || 'Could not load image.');
  }
}

function renderWallpaperWidget() {
  const el = document.getElementById('wallpaperWidgetBody');
  if (!el) return;

  const activeId = state.profile?.wallpaperPhotoId || '';
  const dimPct = Math.round((state.profile?.wallpaperDim ?? 0.42) * 100);
  const blurPx = Number(state.profile?.wallpaperBlur ?? 4);

  el.innerHTML = `
    <div class="wp-upload-zone" id="wpUploadZone">
      <div style="font-size:1.3rem;">🖼️</div>
      <strong style="font-size:0.83rem;">${escapeHtml(t('uploadWallpaper'))}</strong>
      <div class="muted" style="font-size:0.71rem;margin-top:2px;">Click or drop JPG / PNG / WEBP</div>
    </div>

    <div class="wp-sliders">
      <div class="wp-slider-box">
        <div style="display:flex;justify-content:space-between;">
          <span>${escapeHtml(t('bgDimLabel'))}</span>
          <strong id="wpDimVal">${dimPct}%</strong>
        </div>
        <input type="range" id="wpDimSlider" min="0" max="80" value="${dimPct}" />
      </div>
      <div class="wp-slider-box">
        <div style="display:flex;justify-content:space-between;">
          <span>${escapeHtml(t('bgBlurLabel'))}</span>
          <strong id="wpBlurVal">${blurPx}px</strong>
        </div>
        <input type="range" id="wpBlurSlider" min="0" max="18" value="${blurPx}" />
      </div>
    </div>

    <div style="display:flex;justify-content:space-between;align-items:center;">
      <span class="muted">${photos.length} wallpapers</span>
      <button class="btn ghost xs" type="button" id="wpClearBtn">${escapeHtml(t('bgClearBtn'))}</button>
    </div>

    <div class="wp-grid">
      ${photos.map((p) => `
        <button class="wp-tile ${p.id === activeId ? 'active' : ''}" type="button" data-pick-wp="${p.id}" title="${escapeHtml(p.caption)}">
          <img src="${p.dataUrl}" alt="${escapeHtml(p.caption)}" />
          ${
            photos.length > 1 && !p.id.includes('starter')
              ? `<span class="wp-tile-del" data-del-wp="${p.id}" title="${escapeHtml(t('delete'))}">✕</span>`
              : ''
          }
        </button>
      `).join('')}
    </div>

    <form class="inline-form" id="miniProfileForm" style="margin-top:auto;">
      <input type="text" name="name" value="${escapeHtml(state.profile.name)}" placeholder="${escapeHtml(t('yourNamePh'))}" />
      <button class="btn secondary sm" type="submit">OK</button>
    </form>
  `;

  const zone = el.querySelector('#wpUploadZone');
  zone?.addEventListener('click', () => document.getElementById('globalPhotoInput')?.click());
  zone?.addEventListener('dragover', (e) => { e.preventDefault(); zone.style.borderColor = 'var(--accent)'; });
  zone?.addEventListener('dragleave', () => { zone.style.borderColor = ''; });
  zone?.addEventListener('drop', (e) => {
    e.preventDefault();
    zone.style.borderColor = '';
    if (e.dataTransfer.files?.[0]) handleWallpaperUpload(e.dataTransfer.files[0]);
  });

  el.querySelector('#wpDimSlider')?.addEventListener('input', (e) => {
    const pct = Number(e.target.value);
    state.profile.wallpaperDim = pct / 100;
    const lbl = el.querySelector('#wpDimVal');
    if (lbl) lbl.textContent = `${pct}%`;
    applyDesktopWallpaper();
    persist();
  });

  el.querySelector('#wpBlurSlider')?.addEventListener('input', (e) => {
    const px = Number(e.target.value);
    state.profile.wallpaperBlur = px;
    const lbl = el.querySelector('#wpBlurVal');
    if (lbl) lbl.textContent = `${px}px`;
    applyDesktopWallpaper();
    persist();
  });

  el.querySelector('#wpClearBtn')?.addEventListener('click', () => {
    state.profile.wallpaperPhotoId = null;
    applyDesktopWallpaper();
    persist();
    renderWallpaperWidget();
  });

  el.querySelectorAll('[data-pick-wp]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      if (e.target.closest('[data-del-wp]')) return;
      state.profile.wallpaperPhotoId = btn.dataset.pickWp;
      applyDesktopWallpaper();
      persist();
      renderWallpaperWidget();
    });
  });

  el.querySelectorAll('[data-del-wp]').forEach((btn) => {
    btn.addEventListener('click', async (e) => {
      e.stopPropagation();
      const id = btn.dataset.delWp;
      const target = photos.find((x) => x.id === id);
      if (target?.isCloud) await deleteCloudPhoto(target);
      else await deletePhotoRecord(id);
      photos = photos.filter((x) => x.id !== id);
      if (state.profile.wallpaperPhotoId === id) {
        state.profile.wallpaperPhotoId = photos[0]?.id || null;
        applyDesktopWallpaper();
      }
      persist();
      renderWallpaperWidget();
    });
  });

  el.querySelector('#miniProfileForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    state.profile.name = String(new FormData(e.target).get('name') || '').trim() || 'Study Desk';
    persist();
    updateGreeting();
    showToast('Name saved!');
  });
}

/* ==========================================================================
   WINDOW 2: TIMED TASKS
   ========================================================================== */

function renderTasksWidget() {
  const el = document.getElementById('tasksWidgetBody');
  if (!el) return;
  const today = getTodayISO();

  let list = [...state.tasks];
  if (taskFilter === 'today') list = list.filter((x) => x.date === today);
  else if (taskFilter === 'completed') list = list.filter((x) => x.completed);

  list.sort((a, b) => {
    if (a.completed !== b.completed) return a.completed ? 1 : -1;
    return `${a.date} ${a.startTime}`.localeCompare(`${b.date} ${b.startTime}`);
  });

  const plannedMin = list.reduce((s, x) => s + (Number(x.durationMin) || 0), 0);
  const doneCount = list.filter((x) => x.completed).length;
  const trackedMin = Math.round(list.reduce((s, x) => s + (x.elapsedSec || 0), 0) / 60);

  const badge = document.getElementById('tasksSummaryBadge');
  if (badge) badge.textContent = `${doneCount}/${list.length}`;

  document.querySelectorAll('#taskFilterSeg .seg-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.tfilter === taskFilter);
  });

  el.innerHTML = `
    <form class="task-add-grid" id="addTaskForm">
      <input type="text" name="title" placeholder="${escapeHtml(t('taskTitlePh'))}" required />
      <input type="time" name="startTime" value="14:00" title="${escapeHtml(t('startTimeLabel'))}" required />
      <input type="number" name="durationMin" min="5" max="240" value="30" title="${escapeHtml(t('durationLabel'))}" required />
      <select name="priority" title="${escapeHtml(t('priorityLabel'))}">
        <option value="high">${escapeHtml(t('high'))}</option>
        <option value="medium" selected>${escapeHtml(t('medium'))}</option>
        <option value="low">${escapeHtml(t('low'))}</option>
      </select>
      <button class="btn primary sm" type="submit">＋</button>
    </form>

    <div class="task-budget-row">
      <span>${escapeHtml(t('plannedTime'))}: <strong>${formatDuration(plannedMin)}</strong></span>
      <span>${escapeHtml(t('loggedTime'))}: <strong>${formatDuration(trackedMin)}</strong></span>
      <span>${escapeHtml(t('completed'))}: <strong>${doneCount}/${list.length}</strong></span>
    </div>

    <div class="task-scroll-list">
      ${
        list.length
          ? list.map((tk) => {
              const isActive = timer.taskId === tk.id;
              const prioClass = tk.priority === 'high' ? 'danger' : tk.priority === 'medium' ? 'amber' : 'sage';
              return `
                <div class="task-row ${tk.completed ? 'done' : ''} ${isActive ? 'active-timer' : ''}">
                  <button class="task-check ${tk.completed ? 'checked' : ''}" type="button" data-tk-toggle="${tk.id}">
                    ${tk.completed ? '✓' : ''}
                  </button>
                  <div style="min-width:0;">
                    <div class="task-row-title">${escapeHtml(tk.title)}</div>
                    <div class="task-row-meta">
                      <span class="time-chip">🕒 ${escapeHtml(tk.startTime || '--:--')} · ${tk.durationMin}m</span>
                      <span class="tag ${prioClass}">${escapeHtml(t(tk.priority))}</span>
                      ${isActive ? `<span class="tag accent" data-task-countdown="${tk.id}">${formatMMSS(timer.remainingSec)}</span>` : ''}
                    </div>
                  </div>
                  <div style="display:flex;gap:4px;">
                    <button class="btn ${isActive && timer.running ? 'primary' : 'secondary'} xs" type="button" data-tk-focus="${tk.id}">
                      ${isActive && timer.running ? '❚❚' : '▶'} ${escapeHtml(t('startFocus'))}
                    </button>
                    <button class="win-btn" type="button" data-tk-del="${tk.id}" title="${escapeHtml(t('delete'))}">✕</button>
                  </div>
                </div>`;
            }).join('')
          : `<div class="empty-mini">${escapeHtml(t('noEventsDay'))}</div>`
      }
    </div>
  `;

  el.querySelector('#addTaskForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const title = String(fd.get('title') || '').trim();
    if (!title) return;
    state.tasks.unshift({
      id: uid('task'),
      title,
      date: selectedCalDate || today,
      startTime: String(fd.get('startTime') || '14:00'),
      durationMin: Math.max(5, Number(fd.get('durationMin')) || 30),
      subject: 'Study',
      priority: String(fd.get('priority') || 'medium'),
      completed: false,
      elapsedSec: 0,
    });
    persist();
    renderTasksWidget();
    renderCalendarWidget();
  });

  el.querySelectorAll('[data-tk-toggle]').forEach((b) => {
    b.addEventListener('click', () => {
      const tk = state.tasks.find((x) => x.id === b.dataset.tkToggle);
      if (tk) {
        tk.completed = !tk.completed;
        if (tk.completed && timer.taskId === tk.id) pauseTimer();
        persist();
        renderTasksWidget();
      }
    });
  });

  el.querySelectorAll('[data-tk-focus]').forEach((b) => {
    b.addEventListener('click', () => startFocusForTask(b.dataset.tkFocus));
  });

  el.querySelectorAll('[data-tk-del]').forEach((b) => {
    b.addEventListener('click', () => {
      const id = b.dataset.tkDel;
      if (timer.taskId === id) {
        pauseTimer();
        timer.taskId = null;
        timer.label = null;
      }
      state.tasks = state.tasks.filter((x) => x.id !== id);
      persist();
      renderTasksWidget();
      renderCalendarWidget();
    });
  });
}

/* ==========================================================================
   WINDOW 3: MUSIC (YOUTUBE + SPOTIFY + AMBIENT)
   ========================================================================== */

function loadMusicIntoPlayer(source, embedUrl, title) {
  state.music.source = source;
  state.music.embedUrl = embedUrl;
  state.music.title = title;
  persist();

  const shell = document.getElementById('musicEmbedShell');
  if (shell) {
    shell.innerHTML = `
      <iframe
        src="${escapeHtml(embedUrl)}"
        title="${escapeHtml(title)}"
        allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
        loading="lazy"
        allowfullscreen>
      </iframe>`;
  }

  document.querySelectorAll('#musicSourceTabs .seg-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.source === source);
  });

  renderMusicPresets();
}

function syncMusicConnectButtons() {
  const spBtn = document.getElementById('connectSpotifyBtn');
  const ytBtn = document.getElementById('connectYoutubeBtn');
  if (spBtn) spBtn.classList.toggle('connected', Boolean(state.music?.spotifyConnected));
  if (ytBtn) ytBtn.classList.toggle('connected', Boolean(state.music?.youtubeConnected));
}

function renderMusicPresets() {
  const container = document.getElementById('musicPresetChips');
  if (!container) return;
  const presets = MUSIC_PRESETS[state.music.source] || MUSIC_PRESETS.youtube;
  const saved = (state.music.savedTracks || []).filter((s) => s.source === state.music.source);

  container.innerHTML = `
    ${saved.map((s) => `
      <button class="preset-chip ${state.music.embedUrl === s.embedUrl ? 'active' : ''}" type="button" data-saved-id="${s.id}">
        ★ ${escapeHtml(s.title)} <span data-del-saved="${s.id}" style="margin-inline-start:4px;opacity:0.7;">✕</span>
      </button>
    `).join('')}
    ${presets.map((p) => `
      <button class="preset-chip ${state.music.embedUrl === p.embedUrl ? 'active' : ''}" type="button" data-preset-id="${p.id}">
        ${escapeHtml(p.title)}
      </button>
    `).join('')}
  `;

  container.querySelectorAll('[data-saved-id]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      const delEl = e.target.closest('[data-del-saved]');
      if (delEl) {
        e.stopPropagation();
        state.music.savedTracks = (state.music.savedTracks || []).filter((x) => x.id !== delEl.dataset.delSaved);
        persist();
        renderMusicPresets();
        return;
      }
      const item = saved.find((x) => x.id === btn.dataset.savedId);
      if (item) loadMusicIntoPlayer(item.source, item.embedUrl, item.title);
    });
  });

  container.querySelectorAll('[data-preset-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const preset = presets.find((p) => p.id === btn.dataset.presetId);
      if (preset) {
        loadMusicIntoPlayer(state.music.source, preset.embedUrl, preset.title);
      }
    });
  });
}

function renderAmbientSliders() {
  const container = document.getElementById('ambientSliders');
  if (!container) return;
  const labels = {
    en: { rain: 'Rain', brown: 'Brown', fire: 'Fire', wind: 'Wind' },
    fr: { rain: 'Pluie', brown: 'Brun', fire: 'Feu', wind: 'Vent' },
    ar: { rain: 'مطر', brown: 'هدوء', fire: 'مدفأة', wind: 'نسيم' },
  };
  const map = labels[state.lang] || labels.en;

  container.innerHTML = AMBIENT_CHANNELS.map((ch) => {
    const val = Math.round((ambientMixer.levels[ch.id] || 0) * 100);
    return `
      <div class="ambient-mini-cell">
        <div class="ambient-mini-top">
          <span>${ch.icon} ${map[ch.id] || ch.id}</span>
          <span id="ambVal-${ch.id}">${val}%</span>
        </div>
        <input type="range" min="0" max="100" value="${val}" data-ambient-ch="${ch.id}" />
      </div>`;
  }).join('');

  container.querySelectorAll('[data-ambient-ch]').forEach((slider) => {
    slider.addEventListener('input', (e) => {
      const chId = slider.dataset.ambientCh;
      const pct = Number(e.target.value);
      ambientMixer.setLevel(chId, pct / 100);
      const valEl = document.getElementById(`ambVal-${chId}`);
      if (valEl) valEl.textContent = `${pct}%`;
    });
  });
}

function initMusicWidget() {
  document.querySelectorAll('#musicSourceTabs .seg-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const src = btn.dataset.source;
      const first = MUSIC_PRESETS[src][0];
      loadMusicIntoPlayer(src, first.embedUrl, first.title);
    });
  });

  document.getElementById('connectSpotifyBtn')?.addEventListener('click', () => {
    window.open('https://open.spotify.com/', 'spotify_connect', 'width=560,height=700');
    state.music.spotifyConnected = true;
    syncMusicConnectButtons();
    const firstSp = MUSIC_PRESETS.spotify[0];
    if (state.music.source !== 'spotify') {
      loadMusicIntoPlayer('spotify', firstSp.embedUrl, firstSp.title);
    } else {
      persist();
    }
    showToast('Spotify opened — sign in to play full tracks & paste any playlist link!');
  });

  document.getElementById('connectYoutubeBtn')?.addEventListener('click', () => {
    window.open('https://music.youtube.com/', 'youtube_connect', 'width=560,height=700');
    state.music.youtubeConnected = true;
    syncMusicConnectButtons();
    const firstYt = MUSIC_PRESETS.youtube[0];
    if (state.music.source !== 'youtube') {
      loadMusicIntoPlayer('youtube', firstYt.embedUrl, firstYt.title);
    } else {
      persist();
    }
    showToast('YouTube opened — sign in & paste any video or playlist link!');
  });

  document.getElementById('saveMusicTrackBtn')?.addEventListener('click', () => {
    const customName = window.prompt('Save current track/playlist as:', state.music.title || 'My Study Playlist');
    if (!customName || !customName.trim()) return;
    state.music.savedTracks = state.music.savedTracks || [];
    state.music.savedTracks.unshift({
      id: uid('trk'),
      source: state.music.source,
      title: customName.trim(),
      embedUrl: state.music.embedUrl,
    });
    persist();
    renderMusicPresets();
    showToast('Saved to your music library ★');
  });

  document.getElementById('musicUrlForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const input = document.getElementById('musicUrlInput');
    const parsed = parseMusicUrl(input.value);
    if (!parsed) {
      showToast('Paste a valid YouTube or Spotify link');
      return;
    }
    loadMusicIntoPlayer(parsed.source, parsed.embedUrl, parsed.title);
    input.value = '';
    showToast(`Loaded ${parsed.title}`);
  });

  syncMusicConnectButtons();
  loadMusicIntoPlayer(state.music.source, state.music.embedUrl, state.music.title);
  renderAmbientSliders();
}

/* ==========================================================================
   WINDOW 4: NOTES
   ========================================================================== */

function createNewNote() {
  const note = {
    id: uid('note'),
    title: state.lang === 'ar' ? 'ملاحظة جديدة' : state.lang === 'fr' ? 'Nouvelle note' : 'Untitled Note',
    tag: 'Study',
    pinned: false,
    updatedAt: Date.now(),
    content: '',
  };
  state.notes.unshift(note);
  activeNoteId = note.id;
  persist();
  renderNotesWidget();
}

function renderNotesWidget() {
  const el = document.getElementById('notesWidgetBody');
  if (!el) return;

  const sorted = [...state.notes].sort(
    (a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0) || (b.updatedAt || 0) - (a.updatedAt || 0)
  );
  if (!activeNoteId || !state.notes.some((n) => n.id === activeNoteId)) {
    activeNoteId = sorted[0]?.id || null;
  }
  const activeNote = state.notes.find((n) => n.id === activeNoteId) || null;
  const words = activeNote?.content?.trim() ? activeNote.content.trim().split(/\s+/).length : 0;

  el.innerHTML = `
    <div class="notes-tabs-bar">
      ${sorted.map((n) => `
        <button class="note-tab ${n.id === activeNoteId ? 'active' : ''}" type="button" data-select-note="${n.id}">
          ${n.pinned ? '📌 ' : ''}${escapeHtml(n.title || 'Untitled')}
        </button>
      `).join('')}
    </div>

    ${
      activeNote
        ? `
          <div class="note-meta-bar">
            <input class="note-title-inline" type="text" id="noteTitleInput" value="${escapeHtml(activeNote.title)}" />
            <input type="text" id="noteTagInput" value="${escapeHtml(activeNote.tag || '')}" style="width:72px;" />
            <button class="win-btn" type="button" id="pinNoteBtn" title="${escapeHtml(t('pin'))}">${activeNote.pinned ? '📌' : '📍'}</button>
            <button class="win-btn" type="button" id="exportNoteBtn" title="${escapeHtml(t('exportMd'))}">⬇</button>
            <button class="win-btn danger" type="button" id="deleteNoteBtn" title="${escapeHtml(t('delete'))}">✕</button>
          </div>
          <div class="note-toolbar">
            <button class="tool-btn" type="button" data-md="h1">H1</button>
            <button class="tool-btn" type="button" data-md="bold">B</button>
            <button class="tool-btn" type="button" data-md="italic">I</button>
            <button class="tool-btn" type="button" data-md="bullet">•</button>
            <button class="tool-btn" type="button" data-md="check">☑</button>
            <button class="tool-btn" type="button" data-md="quote">❝</button>
          </div>
          <textarea class="note-textarea" id="noteBodyInput">${escapeHtml(activeNote.content)}</textarea>
          <div class="note-status-row">
            <span id="noteWordCount">${words} words</span>
            <span id="noteSavedStamp">${escapeHtml(t('saved'))}</span>
          </div>
        `
        : `<div class="empty-mini">+ ${escapeHtml(t('newNote'))}</div>`
    }
  `;

  el.querySelectorAll('[data-select-note]').forEach((b) => {
    b.addEventListener('click', () => {
      activeNoteId = b.dataset.selectNote;
      renderNotesWidget();
    });
  });

  if (activeNote) {
    const titleInp = el.querySelector('#noteTitleInput');
    const tagInp = el.querySelector('#noteTagInput');
    const bodyInp = el.querySelector('#noteBodyInput');
    const wcEl = el.querySelector('#noteWordCount');

    const syncNote = () => {
      activeNote.title = titleInp.value;
      activeNote.tag = tagInp.value.trim() || 'Study';
      activeNote.content = bodyInp.value;
      activeNote.updatedAt = Date.now();
      persist();
      const w = activeNote.content.trim() ? activeNote.content.trim().split(/\s+/).length : 0;
      if (wcEl) wcEl.textContent = `${w} words`;
      const tab = el.querySelector(`[data-select-note="${activeNote.id}"]`);
      if (tab) tab.textContent = `${activeNote.pinned ? '📌 ' : ''}${activeNote.title || 'Untitled'}`;
    };

    titleInp?.addEventListener('input', syncNote);
    tagInp?.addEventListener('input', syncNote);
    bodyInp?.addEventListener('input', syncNote);

    el.querySelectorAll('[data-md]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const start = bodyInp.selectionStart;
        const end = bodyInp.selectionEnd;
        const sel = bodyInp.value.slice(start, end);
        const type = btn.dataset.md;
        let insert = sel;
        if (type === 'h1') insert = `\n# ${sel || 'Heading'}\n`;
        else if (type === 'bold') insert = `**${sel || 'bold'}**`;
        else if (type === 'italic') insert = `*${sel || 'italic'}*`;
        else if (type === 'bullet') insert = `\n- ${sel || 'Item'}`;
        else if (type === 'check') insert = `\n- [ ] ${sel || 'Task'}`;
        else if (type === 'quote') insert = `\n> ${sel || 'Quote'}`;
        bodyInp.setRangeText(insert, start, end, 'end');
        bodyInp.focus();
        syncNote();
      });
    });

    el.querySelector('#pinNoteBtn')?.addEventListener('click', () => {
      activeNote.pinned = !activeNote.pinned;
      persist();
      renderNotesWidget();
    });

    el.querySelector('#exportNoteBtn')?.addEventListener('click', () => {
      const blob = new Blob([`# ${activeNote.title}\n\n${activeNote.content}`], { type: 'text/markdown;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${(activeNote.title || 'note').toLowerCase().replace(/[^a-z0-9]+/g, '-')}.md`;
      a.click();
      URL.revokeObjectURL(url);
    });

    el.querySelector('#deleteNoteBtn')?.addEventListener('click', () => {
      state.notes = state.notes.filter((n) => n.id !== activeNote.id);
      activeNoteId = state.notes[0]?.id || null;
      persist();
      renderNotesWidget();
    });
  }
}

/* ==========================================================================
   WINDOW 5: FLASHCARDS STUDIO (FOLDERS + COLORS + SUBJECTS + 3-STEP GUIDE)
   ========================================================================== */

function getFlashcardViewCards() {
  if (activeDeckId === 'all') {
    return state.decks.flatMap((d) =>
      d.cards.map((c) => ({ ...c, _deckId: d.id, _deckName: d.name, _subject: d.subject, _color: d.color || '#4ea8ff' }))
    );
  }
  const deck = state.decks.find((d) => d.id === activeDeckId);
  if (!deck) return [];
  return deck.cards.map((c) => ({
    ...c,
    _deckId: deck.id,
    _deckName: deck.name,
    _subject: deck.subject,
    _color: deck.color || '#4ea8ff',
  }));
}

function renderFlashcardsWidget() {
  const el = document.getElementById('flashcardsWidgetBody');
  if (!el) return;

  if (activeDeckId !== 'all' && !state.decks.some((d) => d.id === activeDeckId)) {
    activeDeckId = 'all';
  }

  const allCards = state.decks.flatMap((d) => d.cards);
  const doneToday = allCards.filter((c) => c.mastery === 'easy').length;
  const badge = document.getElementById('fcTodayBadge');
  if (badge) badge.textContent = `${doneToday}/${allCards.length}`;

  const viewCards = getFlashcardViewCards();
  if (viewCards.length > 0) {
    cardIndex = ((cardIndex % viewCards.length) + viewCards.length) % viewCards.length;
  } else {
    cardIndex = 0;
  }
  const currentCard = viewCards[cardIndex] || null;
  const currentDeck = activeDeckId === 'all' ? null : state.decks.find((d) => d.id === activeDeckId);
  const masteredView = viewCards.filter((c) => c.mastery === 'easy').length;
  const pct = viewCards.length ? Math.round((masteredView / viewCards.length) * 100) : 0;

  el.innerHTML = `
    <div class="fc-studio-grid">
      <!-- Left Pane: Folders / Groups -->
      <div class="fc-folders-pane">
        <div class="fc-pane-label">${escapeHtml(t('fcGroups'))}</div>
        <button class="fc-folder-item ${activeDeckId === 'all' ? 'active' : ''}" type="button" data-fc-folder="all">
          <span class="fc-folder-dot" style="background:#94a3b8;"></span>
          <span class="fc-folder-name">${escapeHtml(t('fcAll'))}</span>
          <span class="muted" style="font-size:0.68rem;">${allCards.length}</span>
        </button>
        ${state.decks.map((d) => `
          <button class="fc-folder-item ${activeDeckId === d.id ? 'active' : ''}" type="button" data-fc-folder="${d.id}" title="${escapeHtml(d.name)} (${escapeHtml(d.subject || '')})">
            <span class="fc-folder-dot" style="background:${escapeHtml(d.color || '#4ea8ff')};box-shadow:0 0 8px ${escapeHtml(d.color || '#4ea8ff')};"></span>
            <span class="fc-folder-name">${escapeHtml(d.name)}</span>
            <span class="muted" style="font-size:0.68rem;">${d.cards.length}</span>
          </button>
        `).join('')}
      </div>

      <!-- Middle Pane (visible when maximized): Card Previews in Folder -->
      <div class="fc-cards-col">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <div>
            <strong style="font-size:0.86rem;">${escapeHtml(currentDeck ? currentDeck.name : t('fcAll'))}</strong>
            <div class="muted" style="font-size:0.7rem;">
              ${currentDeck ? `${escapeHtml(currentDeck.subject || '')} · ` : ''}${viewCards.length} cards
            </div>
          </div>
          ${
            currentDeck
              ? `<button class="win-btn danger" type="button" id="fcDeleteFolderBtn" title="${escapeHtml(t('delete'))}">✕</button>`
              : ''
          }
        </div>
        ${
          viewCards.length
            ? viewCards.map((c, i) => `
              <div class="fc-list-preview ${i === cardIndex ? 'active' : ''}" data-fc-jump="${i}">
                <div style="display:flex;justify-content:space-between;gap:6px;align-items:center;">
                  <strong style="font-size:0.78rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(c.front)}</strong>
                  <button class="win-btn" type="button" data-fc-del-card="${c._deckId}::${c.id}" title="${escapeHtml(t('delete'))}">✕</button>
                </div>
                <div class="muted" style="font-size:0.7rem;">•••••</div>
                <div>
                  <span class="tag ${c.mastery === 'easy' ? 'sage' : c.mastery === 'again' ? 'danger' : c.mastery === 'good' ? 'amber' : ''}">
                    ${c.mastery === 'easy' ? escapeHtml(t('easy')) : c.mastery === 'again' ? escapeHtml(t('again')) : c.mastery === 'good' ? escapeHtml(t('good')) : escapeHtml(t('fcNewBadge'))}
                  </span>
                </div>
              </div>
            `).join('')
            : `<div class="empty-mini">${escapeHtml(t('fcNoCards'))}</div>`
        }
      </div>

      <!-- Right Pane: 3D Flip Study Stage -->
      <div class="fc-stage-pane">
        <div class="fc-stage-top">
          <div style="display:flex;align-items:center;gap:6px;min-width:0;">
            ${
              currentDeck
                ? `<span class="fc-folder-dot" style="background:${escapeHtml(currentDeck.color || '#4ea8ff')};"></span>
                   <span class="tag" style="white-space:nowrap;">${escapeHtml(currentDeck.subject || 'Study')}</span>`
                : `<span class="tag">${escapeHtml(t('fcAll'))}</span>`
            }
            <span class="muted" style="font-size:0.7rem;">${doneToday}/${allCards.length} ${escapeHtml(t('fcCompletedToday'))}</span>
          </div>
          <div style="display:flex;align-items:center;gap:6px;">
            <span style="font-family:'JetBrains Mono',monospace;font-size:0.73rem;font-weight:700;">
              ${viewCards.length ? `${String(cardIndex + 1).padStart(2, '0')} / ${String(viewCards.length).padStart(2, '0')}` : '00 / 00'}
            </span>
            <button class="win-btn" type="button" id="fcShuffleBtn" title="${escapeHtml(t('shuffle'))}">🔀</button>
          </div>
        </div>

        <div class="progress-bar-track">
          <div class="progress-bar-fill" style="width:${pct}%"></div>
        </div>

        ${
          currentCard
            ? `
              <div class="flashcard-scene" id="flashcardScene">
                <div class="flashcard-inner ${cardFlipped ? 'flipped' : ''}" id="flashcardInner">
                  <div class="flashcard-face" style="border-top:3px solid ${escapeHtml(currentCard._color)};">
                    <div style="display:flex;justify-content:space-between;align-items:center;">
                      <span class="tag accent">${escapeHtml(currentCard._subject || t('question'))}</span>
                      <button class="win-btn" type="button" data-fc-del-card="${currentCard._deckId}::${currentCard.id}" title="${escapeHtml(t('delete'))}">✕</button>
                    </div>
                    <div class="flashcard-text">${escapeHtml(currentCard.front)}</div>
                    <div style="text-align:center;font-size:0.7rem;color:var(--text-muted);">
                      ${currentCard.hint ? (showHint ? `💡 ${escapeHtml(currentCard.hint)}` : `<button class="btn ghost xs" type="button" id="revealHintBtn">💡</button>`) : escapeHtml(t('tapToFlip'))}
                    </div>
                  </div>
                  <div class="flashcard-face flashcard-back">
                    <div style="display:flex;justify-content:space-between;align-items:center;">
                      <span class="tag sage">${escapeHtml(t('answer'))}</span>
                      <span class="tag">${escapeHtml(currentCard._deckName)}</span>
                    </div>
                    <div class="flashcard-text">${escapeHtml(currentCard.back)}</div>
                    <div style="text-align:center;font-size:0.7rem;color:var(--text-muted);">${escapeHtml(t('tapToFlip'))}</div>
                  </div>
                </div>
              </div>

              <div class="fc-controls-row">
                <div style="display:flex;gap:4px;">
                  <button class="win-btn" type="button" id="fcPrevBtn">‹</button>
                  <button class="win-btn" type="button" id="fcNextBtn">›</button>
                </div>
                <div style="display:flex;gap:5px;flex-wrap:wrap;">
                  <button class="rate-pill easy" type="button" data-rate="easy">🔥 ${escapeHtml(t('easy'))}</button>
                  <button class="rate-pill medium" type="button" data-rate="good">🔥 ${escapeHtml(t('good'))}</button>
                  <button class="rate-pill hard" type="button" data-rate="again">🔥 ${escapeHtml(t('again'))}</button>
                </div>
              </div>
            `
            : `<div class="empty-mini" style="margin:auto 0;">
                 <div style="margin-bottom:8px;">${escapeHtml(t('fcNoCards'))}</div>
                 <button class="btn sky xs" type="button" id="fcEmptyAddBtn">+ ${escapeHtml(t('addCard'))}</button>
               </div>`
        }
      </div>
    </div>
  `;

  el.querySelectorAll('[data-fc-folder]').forEach((b) => {
    b.addEventListener('click', () => {
      activeDeckId = b.dataset.fcFolder;
      cardIndex = 0;
      cardFlipped = false;
      showHint = false;
      renderFlashcardsWidget();
    });
  });

  el.querySelectorAll('[data-fc-jump]').forEach((item) => {
    item.addEventListener('click', (e) => {
      if (e.target.closest('[data-fc-del-card]')) return;
      cardIndex = Number(item.dataset.fcJump);
      cardFlipped = false;
      showHint = false;
      renderFlashcardsWidget();
    });
  });

  el.querySelector('#fcDeleteFolderBtn')?.addEventListener('click', () => {
    if (!currentDeck) return;
    state.decks = state.decks.filter((d) => d.id !== currentDeck.id);
    activeDeckId = 'all';
    cardIndex = 0;
    persist();
    renderFlashcardsWidget();
    showToast('Folder deleted');
  });

  el.querySelectorAll('[data-fc-del-card]').forEach((b) => {
    b.addEventListener('click', (e) => {
      e.stopPropagation();
      const [deckId, cId] = b.dataset.fcDelCard.split('::');
      const d = state.decks.find((x) => x.id === deckId);
      if (d) {
        d.cards = d.cards.filter((c) => c.id !== cId);
        persist();
        renderFlashcardsWidget();
      }
    });
  });

  el.querySelector('#fcEmptyAddBtn')?.addEventListener('click', openNewCardModal);

  el.querySelector('#revealHintBtn')?.addEventListener('click', (e) => {
    e.stopPropagation();
    showHint = true;
    renderFlashcardsWidget();
  });

  el.querySelector('#flashcardScene')?.addEventListener('click', (e) => {
    if (e.target.closest('button')) return;
    cardFlipped = !cardFlipped;
    el.querySelector('#flashcardInner')?.classList.toggle('flipped', cardFlipped);
  });

  el.querySelector('#fcPrevBtn')?.addEventListener('click', () => {
    cardIndex -= 1;
    cardFlipped = false;
    showHint = false;
    renderFlashcardsWidget();
  });

  el.querySelector('#fcNextBtn')?.addEventListener('click', () => {
    cardIndex += 1;
    cardFlipped = false;
    showHint = false;
    renderFlashcardsWidget();
  });

  el.querySelector('#fcShuffleBtn')?.addEventListener('click', () => {
    state.decks.forEach((d) => {
      for (let i = d.cards.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [d.cards[i], d.cards[j]] = [d.cards[j], d.cards[i]];
      }
    });
    cardIndex = 0;
    cardFlipped = false;
    persist();
    renderFlashcardsWidget();
  });

  el.querySelectorAll('[data-rate]').forEach((b) => {
    b.addEventListener('click', () => {
      if (!currentCard) return;
      const d = state.decks.find((x) => x.id === currentCard._deckId);
      const realCard = d?.cards.find((c) => c.id === currentCard.id);
      if (realCard) {
        realCard.mastery = b.dataset.rate;
        // Spaced-repetition smart scheduling: move Easy to end, keep Hard nearby
        if (b.dataset.rate === 'easy' && d.cards.length > 1) {
          d.cards = [...d.cards.filter((c) => c.id !== realCard.id), realCard];
        }
      }
      cardIndex += 1;
      cardFlipped = false;
      showHint = false;
      persist();
      renderFlashcardsWidget();
    });
  });
}

function openNewFolderModal() {
  const modal = document.getElementById('fcFolderModal');
  const colorsEl = document.getElementById('fcFolderColors');
  const subjSel = document.getElementById('fcSubjectSelect');

  if (colorsEl) {
    colorsEl.innerHTML = FOLDER_COLORS.map((c) => `
      <button class="folder-color-btn ${c.hex === selectedFolderColor ? 'active' : ''}" type="button"
        data-pick-fcolor="${c.hex}" style="background:${c.hex};color:${c.hex};" title="${c.label}"></button>
    `).join('');
    colorsEl.querySelectorAll('[data-pick-fcolor]').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedFolderColor = btn.dataset.pickFcolor;
        colorsEl.querySelectorAll('.folder-color-btn').forEach((x) => {
          x.classList.toggle('active', x.dataset.pickFcolor === selectedFolderColor);
        });
      });
    });
  }

  if (subjSel) {
    subjSel.innerHTML = `
      <option value="" disabled selected>${escapeHtml(t('fcSelectSubjectPh'))}</option>
      ${FLASHCARD_SUBJECTS.map((s) => `<option value="${escapeHtml(s)}">${escapeHtml(s)}</option>`).join('')}
    `;
  }

  if (modal) modal.hidden = false;
}

function openNewCardModal() {
  if (state.decks.length === 0) {
    openNewFolderModal();
    showToast('Create a folder first!');
    return;
  }
  const modal = document.getElementById('fcCardModal');
  const deckSel = document.getElementById('fcCardDeckSelect');
  if (deckSel) {
    const preferred = activeDeckId !== 'all' ? activeDeckId : state.decks[0]?.id;
    deckSel.innerHTML = state.decks
      .map((d) => `<option value="${d.id}" ${d.id === preferred ? 'selected' : ''}>${escapeHtml(d.name)} (${escapeHtml(d.subject || '')})</option>`)
      .join('');
  }
  if (modal) modal.hidden = false;
}

function initFlashcardModals() {
  const folderModal = document.getElementById('fcFolderModal');
  const cardModal = document.getElementById('fcCardModal');
  const howModal = document.getElementById('fcHowModal');

  const closeFolder = () => { if (folderModal) folderModal.hidden = true; };
  const closeCard = () => { if (cardModal) cardModal.hidden = true; };
  const closeHow = () => { if (howModal) howModal.hidden = true; };

  document.getElementById('openNewFolderModalBtn')?.addEventListener('click', openNewFolderModal);
  document.getElementById('openNewCardModalBtn')?.addEventListener('click', openNewCardModal);
  document.getElementById('openFcHowModalBtn')?.addEventListener('click', () => {
    if (howModal) howModal.hidden = false;
  });

  document.getElementById('fcFolderCloseBtn')?.addEventListener('click', closeFolder);
  document.getElementById('fcFolderCancelBtn')?.addEventListener('click', closeFolder);
  folderModal?.addEventListener('click', (e) => { if (e.target === folderModal) closeFolder(); });

  document.getElementById('fcCardCloseBtn')?.addEventListener('click', closeCard);
  document.getElementById('fcCardCancelBtn')?.addEventListener('click', closeCard);
  cardModal?.addEventListener('click', (e) => { if (e.target === cardModal) closeCard(); });

  document.getElementById('fcHowCloseBtn')?.addEventListener('click', closeHow);
  document.getElementById('fcHowStartBtn')?.addEventListener('click', closeHow);
  howModal?.addEventListener('click', (e) => { if (e.target === howModal) closeHow(); });

  document.getElementById('fcFolderForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const name = String(fd.get('name') || '').trim();
    const subject = String(fd.get('subject') || 'SVT').trim();
    if (!name) return;
    const newDeck = {
      id: uid('deck'),
      name,
      subject,
      color: selectedFolderColor || '#4ea8ff',
      cards: [],
    };
    state.decks.push(newDeck);
    activeDeckId = newDeck.id;
    cardIndex = 0;
    persist();
    e.target.reset();
    closeFolder();
    renderFlashcardsWidget();
    showToast(`📁 ${name} (${subject})`);
  });

  document.getElementById('fcCardForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const deckId = String(fd.get('deckId') || '');
    const front = String(fd.get('front') || '').trim();
    const back = String(fd.get('back') || '').trim();
    const hint = String(fd.get('hint') || '').trim();
    const deck = state.decks.find((d) => d.id === deckId) || state.decks[0];
    if (!deck || !front || !back) return;

    deck.cards.push({ id: uid('card'), front, back, hint, mastery: 'new' });
    activeDeckId = deck.id;
    cardIndex = deck.cards.length - 1;
    cardFlipped = false;
    persist();
    e.target.reset();
    closeCard();
    renderFlashcardsWidget();
    showToast('Card added!');
  });
}

/* ==========================================================================
   WINDOW 6: CALENDAR
   ========================================================================== */

function renderCalendarWidget() {
  const el = document.getElementById('calendarWidgetBody');
  if (!el) return;

  const locale = getLocale();
  const todayISO = getTodayISO();
  const monthLabel = new Date(calYear, calMonth, 1).toLocaleDateString(locale, {
    month: 'long',
    year: 'numeric',
  });
  const weekdays =
    state.lang === 'ar'
      ? ['ن', 'ث', 'ر', 'خ', 'ج', 'س', 'ح']
      : state.lang === 'fr'
        ? ['L', 'M', 'M', 'J', 'V', 'S', 'D']
        : ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

  const firstDay = new Date(calYear, calMonth, 1);
  const startOffset = (firstDay.getDay() + 6) % 7;
  const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();
  const prevMonthDays = new Date(calYear, calMonth, 0).getDate();

  const cells = [];
  for (let i = 0; i < 42; i++) {
    let dayNum, m = calMonth, y = calYear, other = false;
    if (i < startOffset) {
      dayNum = prevMonthDays - startOffset + i + 1;
      m = calMonth - 1;
      if (m < 0) { m = 11; y -= 1; }
      other = true;
    } else if (i >= startOffset + daysInMonth) {
      dayNum = i - (startOffset + daysInMonth) + 1;
      m = calMonth + 1;
      if (m > 11) { m = 0; y += 1; }
      other = true;
    } else {
      dayNum = i - startOffset + 1;
    }
    const iso = `${y}-${String(m + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
    const dayEvents = state.events.filter((ev) => ev.date === iso);
    const dayTasks = state.tasks.filter((tk) => tk.date === iso);
    cells.push({ dayNum, iso, other, dayEvents, dayTasks });
  }

  const selEvents = state.events
    .filter((ev) => ev.date === selectedCalDate)
    .sort((a, b) => (a.time || '').localeCompare(b.time || ''));
  const selTasks = state.tasks
    .filter((tk) => tk.date === selectedCalDate)
    .sort((a, b) => (a.startTime || '').localeCompare(b.startTime || ''));

  el.innerHTML = `
    <div class="cal-month-row">
      <span>${escapeHtml(monthLabel)}</span>
      <span class="tag accent">${escapeHtml(selectedCalDate)}</span>
    </div>
    <div class="cal-weekdays">${weekdays.map((w) => `<div>${w}</div>`).join('')}</div>
    <div class="cal-grid">
      ${cells.map((c) => {
        const dots = [
          ...c.dayEvents.map((ev) => `<span class="cal-dot ${escapeHtml(ev.category)}"></span>`),
          ...c.dayTasks.map(() => `<span class="cal-dot task"></span>`),
        ].slice(0, 3);
        return `
          <button class="cal-day ${c.other ? 'other-month' : ''} ${c.iso === todayISO ? 'today' : ''} ${c.iso === selectedCalDate ? 'selected' : ''}" type="button" data-cal-date="${c.iso}">
            <span>${c.dayNum}</span>
            ${dots.length ? `<div class="cal-dots">${dots.join('')}</div>` : ''}
          </button>`;
      }).join('')}
    </div>
    <form class="cal-add-row" id="addEventForm">
      <input type="text" name="title" placeholder="${escapeHtml(t('eventTitlePh'))}" required />
      <input type="time" name="time" value="10:00" />
      <select name="category">
        <option value="study">${escapeHtml(t('study'))}</option>
        <option value="exam">${escapeHtml(t('exam'))}</option>
        <option value="deadline">${escapeHtml(t('deadline'))}</option>
        <option value="personal">${escapeHtml(t('personal'))}</option>
      </select>
      <button class="btn primary xs" type="submit">＋</button>
    </form>
    <div class="cal-agenda">
      ${selEvents.map((ev) => `
        <div class="cal-agenda-item">
          <div style="min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">
            <strong>${escapeHtml(ev.time || '')}</strong> ${escapeHtml(ev.title)}
          </div>
          <div style="display:flex;gap:4px;align-items:center;flex-shrink:0;">
            <span class="tag ${ev.category === 'exam' ? 'danger' : ev.category === 'deadline' ? 'amber' : 'sage'}">${escapeHtml(t(ev.category))}</span>
            <button class="win-btn" type="button" data-del-event="${ev.id}">✕</button>
          </div>
        </div>
      `).join('')}
      ${selTasks.map((tk) => `
        <div class="cal-agenda-item">
          <div style="min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">
            🕒 <strong>${escapeHtml(tk.startTime)}</strong> ${escapeHtml(tk.title)}
          </div>
          <span class="tag accent">${tk.durationMin}m</span>
        </div>
      `).join('')}
      ${selEvents.length + selTasks.length === 0 ? `<div class="empty-mini">${escapeHtml(t('noEventsDay'))}</div>` : ''}
    </div>
  `;

  el.querySelectorAll('[data-cal-date]').forEach((b) => {
    b.addEventListener('click', () => {
      selectedCalDate = b.dataset.calDate;
      renderCalendarWidget();
    });
  });

  el.querySelectorAll('[data-del-event]').forEach((b) => {
    b.addEventListener('click', () => {
      state.events = state.events.filter((ev) => ev.id !== b.dataset.delEvent);
      persist();
      renderCalendarWidget();
    });
  });

  el.querySelector('#addEventForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const title = String(fd.get('title') || '').trim();
    if (!title) return;
    state.events.push({
      id: uid('ev'),
      title,
      date: selectedCalDate,
      time: String(fd.get('time') || ''),
      category: String(fd.get('category') || 'study'),
      notes: '',
    });
    persist();
    renderCalendarWidget();
  });
}

/* ==========================================================================
   STEP-BY-STEP INTERACTIVE TUTORIAL (EN / FR / AR)
   ========================================================================== */

function startTour(step = 0) {
  tourStepIdx = step;
  tourActive = true;
  document.getElementById('tourOverlay').hidden = false;
  renderTourStep();
}

function endTour() {
  tourActive = false;
  state.tourSeen = true;
  persist();
  document.getElementById('tourOverlay').hidden = true;
  document.getElementById('tourHighlight').hidden = true;
}

function renderTourStep() {
  const steps = t('tourSteps');
  if (!Array.isArray(steps) || steps.length === 0) return;
  const idx = Math.max(0, Math.min(tourStepIdx, steps.length - 1));
  tourStepIdx = idx;
  const step = steps[idx];

  document.getElementById('tourStepCount').textContent = `${idx + 1} / ${steps.length}`;
  document.getElementById('tourTitle').textContent = step.title;
  document.getElementById('tourBody').textContent = step.body;

  const dots = document.getElementById('tourDots');
  dots.innerHTML = steps.map((_, i) => `<span class="tour-dot ${i === idx ? 'active' : ''}"></span>`).join('');

  const prevBtn = document.getElementById('tourPrevBtn');
  const nextBtn = document.getElementById('tourNextBtn');
  prevBtn.disabled = idx === 0;
  prevBtn.style.opacity = idx === 0 ? '0.45' : '1';
  nextBtn.textContent = idx === steps.length - 1 ? t('finish') : t('next');

  const hl = document.getElementById('tourHighlight');
  const targetEl = step.target ? document.querySelector(step.target) : null;
  if (targetEl && hl) {
    const r = targetEl.getBoundingClientRect();
    if (r.width > 0 && r.height > 0) {
      hl.hidden = false;
      hl.style.left = `${Math.max(4, r.left - 4)}px`;
      hl.style.top = `${Math.max(4, r.top - 4)}px`;
      hl.style.width = `${r.width + 8}px`;
      hl.style.height = `${r.height + 8}px`;
    } else {
      hl.hidden = true;
    }
  } else if (hl) {
    hl.hidden = true;
  }
}

function initTourUI() {
  document.getElementById('openTourBtn')?.addEventListener('click', () => startTour(0));
  document.getElementById('tourSkipBtn')?.addEventListener('click', endTour);
  document.getElementById('tourPrevBtn')?.addEventListener('click', () => {
    if (tourStepIdx > 0) {
      tourStepIdx -= 1;
      renderTourStep();
    }
  });
  document.getElementById('tourNextBtn')?.addEventListener('click', () => {
    const steps = t('tourSteps') || [];
    if (tourStepIdx < steps.length - 1) {
      tourStepIdx += 1;
      renderTourStep();
    } else {
      endTour();
      showToast('✨ Happy studying!');
    }
  });
}

/* ==========================================================================
   SUPABASE CLOUD AUTH & WORKSPACE SYNC
   ========================================================================== */

function userToAccount(user) {
  if (!user) return null;
  const email = user.email || '';
  const name = user.user_metadata?.display_name || email.split('@')[0] || 'Study Desk';
  return { id: user.id, name, identifier: email, isCloud: true };
}

function updateAccountPillUI() {
  const pill = document.getElementById('accountBtn');
  const avatar = document.getElementById('accountAvatar');
  const label = document.getElementById('accountLabel');
  if (!pill || !avatar || !label) return;

  if (currentAccount) {
    pill.classList.add('signed-in');
    avatar.textContent = (currentAccount.name || 'U').trim().slice(0, 1).toUpperCase();
    label.textContent = currentAccount.name;
  } else {
    pill.classList.remove('signed-in');
    avatar.textContent = '👤';
    label.textContent = t('signIn');
  }
}

function setAuthTab(mode) {
  const errEl = document.getElementById('authError');
  const infoEl = document.getElementById('authInfo');
  if (errEl) errEl.hidden = true;
  if (infoEl) infoEl.hidden = true;
  document.querySelectorAll('#authTabs .seg-btn').forEach((b) => {
    b.classList.toggle('active', b.dataset.authTab === mode);
  });
  document.getElementById('signInForm').hidden = mode !== 'signin';
  document.getElementById('signUpForm').hidden = mode !== 'signup';
}

function openAuthModal(defaultTab = 'signin') {
  setAuthTab(defaultTab);
  document.getElementById('authModal').hidden = false;
}

function closeAuthModal() {
  document.getElementById('authModal').hidden = true;
}

function openAccountModal() {
  if (!currentAccount) {
    openAuthModal('signin');
    return;
  }
  document.getElementById('accountModalAvatar').textContent = (currentAccount.name || 'U').slice(0, 1).toUpperCase();
  document.getElementById('accountModalName').textContent = state.profile?.name || currentAccount.name;
  document.getElementById('accountModalIdentifier').textContent = `${currentAccount.identifier} · Supabase Cloud ☁️`;

  const totalCards = state.decks.reduce((s, d) => s + d.cards.length, 0);
  document.getElementById('accountModalStats').innerHTML = `
    <div class="account-stat-box"><strong>${state.tasks.length}</strong><span>Tasks</span></div>
    <div class="account-stat-box"><strong>${state.notes.length}</strong><span>Notes</span></div>
    <div class="account-stat-box"><strong>${totalCards}</strong><span>Cards</span></div>
    <div class="account-stat-box"><strong>${(state.customWindows || []).length}</strong><span>Custom</span></div>
  `;
  document.getElementById('accountModal').hidden = false;
}

function closeAccountModal() {
  document.getElementById('accountModal').hidden = true;
}

async function reloadWorkspaceForCurrentAccount({ seedState = null } = {}) {
  pauseTimer();
  timer.taskId = null;
  timer.label = null;

  if (currentAccount?.isCloud) {
    setSaveDotState('syncing', 'Loading from Supabase...');
    try {
      const remote = await fetchCloudWorkspace(currentAccount.id);
      if (remote?.workspace_state && Object.keys(remote.workspace_state).length > 0) {
        const defaults = createDefaultState();
        state = {
          ...defaults,
          ...remote.workspace_state,
          profile: {
            ...defaults.profile,
            ...(remote.workspace_state.profile || {}),
            name: remote.workspace_state.profile?.name || remote.display_name || currentAccount.name,
          },
          music: { ...defaults.music, ...(remote.workspace_state.music || {}) },
          customWindows: Array.isArray(remote.workspace_state.customWindows)
            ? remote.workspace_state.customWindows
            : [],
        };
        saveState(state, currentAccount.id);
      } else {
        state = seedState ? JSON.parse(JSON.stringify(seedState)) : createDefaultState();
        state.profile.name = currentAccount.name;
        saveState(state, currentAccount.id);
        await saveCloudWorkspace(currentAccount.id, state.profile.name, state);
      }

      const cloudPhotos = await fetchCloudPhotos(currentAccount.id);
      const starters = await loadAllPhotos('guest');
      photos = [...cloudPhotos, ...starters];
      setSaveDotState('ok', 'Cloud Synced ✓');
    } catch (err) {
      console.warn('Cloud load fallback:', err);
      state = loadState(currentAccount.id);
      photos = await loadAllPhotos(currentAccount.id);
      setSaveDotState('error', 'Offline cache');
    }
  } else {
    state = loadState('guest');
    photos = await loadAllPhotos('guest');
    setSaveDotState('ok', 'Saved locally');
  }

  activeNoteId = state.notes[0]?.id || null;
  activeDeckId = 'all';
  cardIndex = 0;
  cardFlipped = false;
  showHint = false;

  applyTheme(state.theme || 'midnight');
  applyGlow(state.glow || 'radiant');
  applySnapGridMode();
  applyLanguage();
  applyDesktopWallpaper();
  updateTimerUI();
  syncMusicConnectButtons();
  loadMusicIntoPlayer(state.music.source, state.music.embedUrl, state.music.title);

  applyAllWindowRects();
  renderWallpaperWidget();
  renderTasksWidget();
  renderNotesWidget();
  renderFlashcardsWidget();
  renderCalendarWidget();
  renderCustomWindows();
}

function initAuthUI() {
  const authModal = document.getElementById('authModal');
  const accountModal = document.getElementById('accountModal');
  const errEl = document.getElementById('authError');
  const infoEl = document.getElementById('authInfo');

  const showAuthErr = (msg) => {
    if (infoEl) infoEl.hidden = true;
    errEl.textContent = msg;
    errEl.hidden = false;
  };
  const showAuthInfo = (msg) => {
    if (errEl) errEl.hidden = true;
    infoEl.textContent = msg;
    infoEl.hidden = false;
  };

  document.getElementById('accountBtn')?.addEventListener('click', () => {
    if (currentAccount) openAccountModal();
    else openAuthModal('signin');
  });

  document.getElementById('authCloseBtn')?.addEventListener('click', closeAuthModal);
  document.getElementById('continueGuestBtn')?.addEventListener('click', closeAuthModal);
  authModal?.addEventListener('click', (e) => { if (e.target === authModal) closeAuthModal(); });

  document.getElementById('accountCloseBtn')?.addEventListener('click', closeAccountModal);
  accountModal?.addEventListener('click', (e) => { if (e.target === accountModal) closeAccountModal(); });

  document.querySelectorAll('#authTabs .seg-btn').forEach((btn) => {
    btn.addEventListener('click', () => setAuthTab(btn.dataset.authTab));
  });

  document.getElementById('signInForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    errEl.hidden = true;
    infoEl.hidden = true;
    const btn = e.target.querySelector('button[type="submit"]');
    const fd = new FormData(e.target);
    try {
      if (btn) btn.disabled = true;
      const user = await cloudSignIn({ email: fd.get('identifier'), password: fd.get('password') });
      currentAccount = userToAccount(user);
      e.target.reset();
      closeAuthModal();
      await reloadWorkspaceForCurrentAccount();
      showToast(`Welcome back, ${currentAccount.name}! ☁️`);
    } catch (err) {
      showAuthErr(err.message || 'Sign in failed.');
    } finally {
      if (btn) btn.disabled = false;
    }
  });

  document.getElementById('signUpForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    errEl.hidden = true;
    infoEl.hidden = true;
    const btn = e.target.querySelector('button[type="submit"]');
    const fd = new FormData(e.target);
    const pw = String(fd.get('password') || '');
    if (pw !== String(fd.get('confirmPassword') || '')) {
      showAuthErr('Passwords do not match.');
      return;
    }
    const guestSnapshot = fd.get('importGuest') ? JSON.parse(JSON.stringify(state)) : null;
    try {
      if (btn) btn.disabled = true;
      const result = await cloudSignUp({ name: fd.get('name'), email: fd.get('identifier'), password: pw });
      if (result.needsEmailConfirmation) {
        showAuthInfo('Account created! Check your email to confirm, then Sign In.');
        e.target.reset();
        return;
      }
      currentAccount = userToAccount(result.user);
      e.target.reset();
      closeAuthModal();
      await reloadWorkspaceForCurrentAccount({ seedState: guestSnapshot });
      showToast(`Welcome, ${currentAccount.name} ✨`);
    } catch (err) {
      showAuthErr(err.message || 'Could not create account.');
    } finally {
      if (btn) btn.disabled = false;
    }
  });

  document.getElementById('cloudSyncNowBtn')?.addEventListener('click', async () => {
    await flushCloudSave();
    showToast('Synced to Supabase Cloud ☁️');
  });

  document.getElementById('signOutBtn')?.addEventListener('click', async () => {
    if (cloudSaveTimer) {
      clearTimeout(cloudSaveTimer);
      cloudSaveTimer = null;
      await flushCloudSave();
    }
    try { await cloudSignOut(); } catch {}
    currentAccount = null;
    closeAccountModal();
    await reloadWorkspaceForCurrentAccount();
    showToast('Signed out');
  });

  document.getElementById('exportBackupBtn')?.addEventListener('click', () => {
    const blob = new Blob([JSON.stringify({ app: 'www.studywithme', version: 2, state }, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `studywithme-backup-${getTodayISO()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Backup downloaded!');
  });

  const importInput = document.getElementById('importBackupInput');
  document.getElementById('importBackupBtn')?.addEventListener('click', () => importInput?.click());
  importInput?.addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text());
      if (!parsed.state) throw new Error('Invalid backup');
      state = { ...createDefaultState(), ...parsed.state };
      persist();
      if (currentAccount?.isCloud) await flushCloudSave();
      await reloadWorkspaceForCurrentAccount();
      closeAccountModal();
      showToast('Backup restored!');
    } catch {
      showToast('Invalid JSON backup.');
    } finally {
      e.target.value = '';
    }
  });

  supabase.auth.onAuthStateChange(async (event, session) => {
    if (event === 'SIGNED_IN' && session?.user) {
      const nextAcc = userToAccount(session.user);
      if (!currentAccount || currentAccount.id !== nextAcc.id) {
        currentAccount = nextAcc;
        closeAuthModal();
        await reloadWorkspaceForCurrentAccount();
      }
    } else if (event === 'SIGNED_OUT' && currentAccount) {
      currentAccount = null;
      await reloadWorkspaceForCurrentAccount();
    }
  });
}

/* ==========================================================================
   KEYBOARD SHORTCUTS & BOOTSTRAP
   ========================================================================== */

function initKeyboardShortcuts() {
  window.addEventListener('keydown', (e) => {
    const tag = document.activeElement?.tagName;
    if (e.key === 'Escape') {
      if (tourActive) { endTour(); return; }
      const cwm = document.getElementById('createWinModal');
      if (cwm && !cwm.hidden) { cwm.hidden = true; return; }
      const fcf = document.getElementById('fcFolderModal');
      if (fcf && !fcf.hidden) { fcf.hidden = true; return; }
      const fcc = document.getElementById('fcCardModal');
      if (fcc && !fcc.hidden) { fcc.hidden = true; return; }
      const fch = document.getElementById('fcHowModal');
      if (fch && !fch.hidden) { fch.hidden = true; return; }
      const auth = document.getElementById('authModal');
      if (auth && !auth.hidden) { closeAuthModal(); return; }
      const acc = document.getElementById('accountModal');
      if (acc && !acc.hidden) { closeAccountModal(); return; }
      // Restore any maximized window on Esc
      for (const id of Object.keys(state.windowLayout || {})) {
        if (state.windowLayout[id]?.max) {
          toggleMaximizeWindow(id);
          return;
        }
      }
    }
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

    if (e.code === 'Space') {
      const inner = document.getElementById('flashcardInner');
      if (inner) {
        e.preventDefault();
        cardFlipped = !cardFlipped;
        inner.classList.toggle('flipped', cardFlipped);
      }
    }
  });
}

async function bootstrap() {
  try {
    const user = await getCloudSessionUser();
    currentAccount = userToAccount(user);
  } catch {
    currentAccount = null;
  }

  // Theme swatches
  document.querySelectorAll('.theme-swatch').forEach((btn) => {
    btn.addEventListener('click', () => applyTheme(btn.dataset.themeSet));
  });

  // Glow intensity toggle
  document.getElementById('glowToggleBtn')?.addEventListener('click', () => {
    const order = ['radiant', 'soft', 'off'];
    const next = order[(order.indexOf(state.glow || 'radiant') + 1) % order.length];
    applyGlow(next);
  });

  // 3-Language toggle: EN -> FR -> AR (العربية)
  document.getElementById('langToggleBtn')?.addEventListener('click', () => {
    const order = ['en', 'fr', 'ar'];
    const next = order[(order.indexOf(state.lang || 'en') + 1) % order.length];
    state.lang = next;
    persist();
    applyLanguage();
    renderWallpaperWidget();
    renderTasksWidget();
    renderNotesWidget();
    renderFlashcardsWidget();
    renderCalendarWidget();
    showToast(next === 'ar' ? 'اللغة: العربية' : next === 'fr' ? 'Langue : Français' : 'Language: English');
  });

  // Tidy / Align Grid & Snap-to-Grid toggle
  document.getElementById('tidyLayoutBtn')?.addEventListener('click', tidyAllWindows);
  document.getElementById('snapGridBtn')?.addEventListener('click', () => {
    state.snapToGrid = state.snapToGrid === false;
    applySnapGridMode();
    persist();
    showToast(state.snapToGrid ? '🧲 Snap-to-Grid ON' : 'Snap-to-Grid OFF');
  });

  // Topbar Focus Timer controls
  document.getElementById('topbarTimerToggle')?.addEventListener('click', toggleTimer);
  document.getElementById('topbarTimerReset')?.addEventListener('click', () => {
    pauseTimer();
    timer.remainingSec = timer.totalSec;
    updateTimerUI();
  });
  document.querySelectorAll('[data-pomo-min]').forEach((b) => {
    b.addEventListener('click', () => {
      const m = Number(b.dataset.pomoMin);
      setTimerPreset(m, m === 5 ? 'Break' : t('focusSession'), null);
    });
  });

  // Built-in Dock Buttons
  document.querySelectorAll('.desktop-dock [data-dock-win]').forEach((btn) => {
    btn.addEventListener('click', () => toggleDockWindow(btn.dataset.dockWin));
  });

  // Wallpaper Upload Input
  document.getElementById('globalPhotoInput')?.addEventListener('change', (e) => {
    if (e.target.files?.[0]) {
      handleWallpaperUpload(e.target.files[0]);
      e.target.value = '';
    }
  });

  // Tasks Filter
  document.querySelectorAll('#taskFilterSeg .seg-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      taskFilter = btn.dataset.tfilter;
      renderTasksWidget();
    });
  });

  // Notes New Button
  document.getElementById('newNoteHeaderBtn')?.addEventListener('click', createNewNote);

  // Calendar Month Controls
  document.getElementById('calPrevBtn')?.addEventListener('click', () => {
    calMonth -= 1;
    if (calMonth < 0) { calMonth = 11; calYear -= 1; }
    renderCalendarWidget();
  });
  document.getElementById('calNextBtn')?.addEventListener('click', () => {
    calMonth += 1;
    if (calMonth > 11) { calMonth = 0; calYear += 1; }
    renderCalendarWidget();
  });
  document.getElementById('calTodayBtn')?.addEventListener('click', () => {
    const n = new Date();
    calYear = n.getFullYear();
    calMonth = n.getMonth();
    selectedCalDate = getTodayISO();
    renderCalendarWidget();
  });

  // Keep windows clamped nicely if the user resizes their browser window!
  window.addEventListener('resize', () => {
    for (const id of Object.keys(state.windowLayout || {})) {
      applyWindowRect(id);
    }
    if (tourActive) renderTourStep();
  });

  initAuthUI();
  initCreateWindowModal();
  initFlashcardModals();
  initTourUI();
  initMusicWidget();
  initKeyboardShortcuts();
  updateClock();
  setInterval(updateClock, 15000);

  await reloadWorkspaceForCurrentAccount();

  // Automatically show the step-by-step tutorial on first visit!
  if (!state.tourSeen) {
    startTour(0);
  }
}

bootstrap();
