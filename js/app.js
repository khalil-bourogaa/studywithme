/* ==========================================================================
   Maison d'Étude — Single-View Desktop Study Home Controller
   ========================================================================== */

import {
  I18N,
  MUSIC_PRESETS,
  createDefaultState,
  loadState,
  saveState,
  loadAllPhotos,
  savePhotoRecord,
  deletePhotoRecord,
  parseMusicUrl,
  getTodayISO,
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
  updateCloudPhotoStyle,
  deleteCloudPhoto,
} from './supabase-client.js';

let currentAccount = null; // { id, name, identifier, isCloud: true } | null
let state = loadState('guest');
let photos = [];
let cloudSaveTimer = null;

// Widget local UI states
let taskFilter = 'today';
let activeNoteId = state.notes[0]?.id || null;
let activeDeckId = state.decks[0]?.id || null;
let flashcardMode = 'study'; // 'study' | 'manage'
let cardIndex = 0;
let cardFlipped = false;
let showHint = false;

const nowInit = new Date();
let calYear = nowInit.getFullYear();
let calMonth = nowInit.getMonth();
let selectedCalDate = getTodayISO();

let activePhotoIndex = 0;
let activeLightboxPhotoId = null;
let expandedWidgetId = null;

// Live Focus / Task Timer Engine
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
  return dict[key] || I18N.en[key] || key;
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
    el.style.transform = 'translateY(6px)';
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

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return t('goodMorning');
  if (h < 18) return t('goodAfternoon');
  return t('goodEvening');
}

/* ---------------- Theme, Language & Clock ---------------- */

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

function initPointerGlow() {
  document.querySelectorAll('.widget').forEach((card) => {
    card.addEventListener('pointermove', (e) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - rect.left}px`);
      card.style.setProperty('--my', `${e.clientY - rect.top}px`);
    });
  });
}

function applyStaticI18n() {
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.getAttribute('data-i18n');
    if (key) el.textContent = t(key);
  });
  const langBtn = document.getElementById('langToggleBtn');
  if (langBtn) langBtn.textContent = state.lang === 'en' ? 'EN · FR' : 'FR · EN';
  updateGreeting();
  renderAmbientSliders();
}

function updateGreeting() {
  const el = document.getElementById('liveGreeting');
  if (el) {
    el.textContent = `${getGreeting()}, ${state.profile.name || 'Study Desk'}`;
  }
}

function updateClock() {
  const now = new Date();
  const locale = state.lang === 'fr' ? 'fr-FR' : 'en-US';
  const clockEl = document.getElementById('liveClock');
  const dateEl = document.getElementById('liveDate');
  if (clockEl) {
    clockEl.textContent = now.toLocaleTimeString(locale, {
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

/* ---------------- Focus / Task Timer Engine ---------------- */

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
  document.querySelector('.topbar-focus-bar')?.classList.toggle('is-running', timer.running);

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
      showToast(state.lang === 'fr' ? 'Session terminée ! 🎉' : 'Focus session complete! 🎉');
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

/* ---------------- Widget Expand / Collapse ---------------- */

function toggleExpandWidget(widgetId) {
  const backdrop = document.getElementById('expandBackdrop');
  if (expandedWidgetId === widgetId) {
    document.getElementById(widgetId)?.classList.remove('expanded');
    expandedWidgetId = null;
    if (backdrop) backdrop.hidden = true;
    return;
  }
  if (expandedWidgetId) {
    document.getElementById(expandedWidgetId)?.classList.remove('expanded');
  }
  const target = document.getElementById(widgetId);
  if (target) {
    target.classList.add('expanded');
    expandedWidgetId = widgetId;
    if (backdrop) backdrop.hidden = false;
  }
}

/* ==========================================================================
   WIDGET 1: YOUR PHOTO CORNER
   ========================================================================== */

function readImageAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

async function handlePhotoUpload(file) {
  if (!file) return;
  const caption = file.name.replace(/\.[^.]+$/, '') || 'My Study Photo';
  try {
    if (currentAccount?.isCloud) {
      if (file.size > 5 * 1024 * 1024) {
        showToast('Photo must be under 5 MB for cloud storage.');
        return;
      }
      showToast('Uploading photo to cloud...');
      const cloudRecord = await uploadCloudPhoto(currentAccount.id, file, {
        caption,
        date: getTodayISO(),
        style: 'polaroid',
      });
      photos.unshift(cloudRecord);
      activePhotoIndex = 0;
      state.profile.deskPhotoId = cloudRecord.id;
      persist();
      showToast('Photo synced to your cloud desk! ☁️');
      renderPhotoWidget();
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
    activePhotoIndex = 0;
    state.profile.deskPhotoId = record.id;
    persist();
    showToast('Photo added to your desk!');
    renderPhotoWidget();
  } catch (err) {
    showToast(err.message || 'Could not upload that image.');
  }
}

function renderPhotoWidget() {
  const el = document.getElementById('photoWidgetBody');
  if (!el) return;

  if (photos.length > 0) {
    activePhotoIndex = ((activePhotoIndex % photos.length) + photos.length) % photos.length;
  } else {
    activePhotoIndex = 0;
  }
  const current = photos[activePhotoIndex] || null;

  el.innerHTML = `
    ${
      current
        ? `
          <div class="photo-desk-frame" id="photoDropTarget">
            <div class="photo-desk-img-wrap ${current.style === 'arch' ? 'arch' : ''}" id="openActivePhoto">
              <img src="${current.dataUrl}" alt="${escapeHtml(current.caption)}" />
              ${
                photos.length > 1
                  ? `<div class="photo-nav-overlay">
                       <button class="photo-nav-btn" type="button" id="photoPrevBtn" title="Prev">‹</button>
                       <button class="photo-nav-btn" type="button" id="photoNextBtn" title="Next">›</button>
                     </div>`
                  : ''
              }
            </div>
            <div class="photo-desk-caption">
              <strong>${escapeHtml(current.caption)}</strong>
              <button class="btn ghost xs" type="button" id="toggleFrameStyleBtn" title="Switch Polaroid / Arch">
                ${current.style === 'arch' ? 'Arch' : 'Polaroid'}
              </button>
            </div>
          </div>
        `
        : `<div class="empty-mini">Drop or upload your photo</div>`
    }

    <div class="photo-thumbs-strip">
      <button class="photo-upload-tile" type="button" id="inlinePhotoUploadBtn">📷 + Photo</button>
      ${photos.map((p, idx) => `
        <button class="photo-thumb ${idx === activePhotoIndex ? 'active' : ''}" type="button" data-pick-photo="${idx}" title="${escapeHtml(p.caption)}">
          <img src="${p.dataUrl}" alt="${escapeHtml(p.caption)}" />
        </button>
      `).join('')}
    </div>

    <form class="profile-mini-bar" id="miniProfileForm">
      <input type="text" name="name" value="${escapeHtml(state.profile.name)}" placeholder="Your name..." />
      <button class="btn secondary xs" type="submit">OK</button>
    </form>
  `;

  el.querySelector('#inlinePhotoUploadBtn')?.addEventListener('click', () => {
    document.getElementById('globalPhotoInput')?.click();
  });

  el.querySelector('#photoPrevBtn')?.addEventListener('click', (e) => {
    e.stopPropagation();
    activePhotoIndex -= 1;
    renderPhotoWidget();
  });

  el.querySelector('#photoNextBtn')?.addEventListener('click', (e) => {
    e.stopPropagation();
    activePhotoIndex += 1;
    renderPhotoWidget();
  });

  el.querySelector('#openActivePhoto')?.addEventListener('click', () => {
    if (current) openLightbox(current.id);
  });

  el.querySelector('#toggleFrameStyleBtn')?.addEventListener('click', async () => {
    if (!current) return;
    current.style = current.style === 'arch' ? 'polaroid' : 'arch';
    if (current.isCloud) {
      try {
        await updateCloudPhotoStyle(current.id, current.style);
      } catch (err) {
        console.warn('Could not update cloud photo style:', err);
      }
    } else {
      await savePhotoRecord(current);
    }
    renderPhotoWidget();
  });

  el.querySelectorAll('[data-pick-photo]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activePhotoIndex = Number(btn.dataset.pickPhoto);
      state.profile.deskPhotoId = photos[activePhotoIndex]?.id;
      persist();
      renderPhotoWidget();
    });
  });

  const dropTarget = el.querySelector('#photoDropTarget');
  dropTarget?.addEventListener('dragover', (e) => {
    e.preventDefault();
    dropTarget.style.outline = '2px dashed var(--accent)';
  });
  dropTarget?.addEventListener('dragleave', () => {
    dropTarget.style.outline = '';
  });
  dropTarget?.addEventListener('drop', (e) => {
    e.preventDefault();
    dropTarget.style.outline = '';
    if (e.dataTransfer.files?.[0]) handlePhotoUpload(e.dataTransfer.files[0]);
  });

  el.querySelector('#miniProfileForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    state.profile.name = String(fd.get('name') || '').trim() || 'Study Desk';
    persist();
    updateGreeting();
    showToast('Name updated!');
  });
}

function openLightbox(photoId) {
  const photo = photos.find((p) => p.id === photoId) || photos[0];
  if (!photo) return;
  activeLightboxPhotoId = photo.id;
  document.getElementById('lightboxImg').src = photo.dataUrl;
  document.getElementById('lightboxTitle').textContent = photo.caption;
  document.getElementById('lightboxDate').textContent = photo.date || '';
  document.getElementById('photoLightbox').hidden = false;
}

function initLightbox() {
  const lb = document.getElementById('photoLightbox');
  const close = () => {
    lb.hidden = true;
    activeLightboxPhotoId = null;
  };
  document.getElementById('lightboxClose')?.addEventListener('click', close);
  lb?.addEventListener('click', (e) => {
    if (e.target === lb) close();
  });

  document.getElementById('lightboxSetDeskBtn')?.addEventListener('click', () => {
    const idx = photos.findIndex((p) => p.id === activeLightboxPhotoId);
    if (idx >= 0) {
      activePhotoIndex = idx;
      state.profile.deskPhotoId = activeLightboxPhotoId;
      persist();
      renderPhotoWidget();
      showToast('Pinned to desk!');
    }
    close();
  });

  document.getElementById('lightboxDeleteBtn')?.addEventListener('click', async () => {
    if (!activeLightboxPhotoId) return;
    if (photos.length <= 1) {
      showToast('Keep at least one photo.');
      return;
    }
    const target = photos.find((p) => p.id === activeLightboxPhotoId);
    if (target?.isCloud) {
      try {
        await deleteCloudPhoto(target);
      } catch (err) {
        showToast(err.message || 'Could not delete cloud photo.');
        return;
      }
    } else {
      await deletePhotoRecord(activeLightboxPhotoId);
    }
    photos = photos.filter((p) => p.id !== activeLightboxPhotoId);
    activePhotoIndex = 0;
    state.profile.deskPhotoId = photos[0]?.id;
    persist();
    renderPhotoWidget();
    showToast('Photo deleted');
    close();
  });
}

/* ==========================================================================
   WIDGET 2: TÂCHES WITH TIME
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
      <span>Logged: <strong>${formatDuration(trackedMin)}</strong></span>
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
                    <button class="icon-btn-xs" type="button" data-tk-del="${tk.id}" title="${escapeHtml(t('delete'))}">✕</button>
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
    showToast('Task added!');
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
   WIDGET 3: MUSIC LOUNGE (YOUTUBE + SPOTIFY + AMBIENT)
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

function renderMusicPresets() {
  const container = document.getElementById('musicPresetChips');
  if (!container) return;
  const list = MUSIC_PRESETS[state.music.source] || MUSIC_PRESETS.youtube;
  container.innerHTML = list.map((p) => `
    <button class="preset-chip ${state.music.embedUrl === p.embedUrl ? 'active' : ''}" type="button" data-preset-id="${p.id}">
      ${escapeHtml(p.title)}
    </button>
  `).join('');

  container.querySelectorAll('[data-preset-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const preset = list.find((p) => p.id === btn.dataset.presetId);
      if (preset) {
        loadMusicIntoPlayer(state.music.source, preset.embedUrl, preset.title);
        showToast(`Loaded: ${preset.title}`);
      }
    });
  });
}

function renderAmbientSliders() {
  const container = document.getElementById('ambientSliders');
  if (!container) return;
  container.innerHTML = AMBIENT_CHANNELS.map((ch) => {
    const val = Math.round((ambientMixer.levels[ch.id] || 0) * 100);
    const shortName = ch.id === 'rain' ? 'Rain' : ch.id === 'brown' ? 'Brown' : ch.id === 'fire' ? 'Fire' : 'Wind';
    return `
      <div class="ambient-mini-cell" title="${escapeHtml(state.lang === 'fr' ? ch.labelFr : ch.labelEn)}">
        <div class="ambient-mini-top">
          <span>${ch.icon} ${shortName}</span>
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

  loadMusicIntoPlayer(state.music.source, state.music.embedUrl, state.music.title);
  renderAmbientSliders();
}

/* ==========================================================================
   WIDGET 4: NOTES
   ========================================================================== */

function createNewNote() {
  const note = {
    id: uid('note'),
    title: state.lang === 'fr' ? 'Nouvelle note' : 'Untitled Note',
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
        <button class="note-tab ${n.id === activeNoteId ? 'active' : ''}" type="button" data-select-note="${n.id}" title="${escapeHtml(n.title)}">
          ${n.pinned ? '📌 ' : ''}${escapeHtml(n.title || 'Untitled')}
        </button>
      `).join('')}
    </div>

    ${
      activeNote
        ? `
          <div class="note-meta-bar">
            <input class="note-title-inline" type="text" id="noteTitleInput" value="${escapeHtml(activeNote.title)}" placeholder="Note title..." />
            <input type="text" id="noteTagInput" value="${escapeHtml(activeNote.tag || '')}" placeholder="Tag" style="width:76px;" />
            <button class="icon-btn-xs" type="button" id="pinNoteBtn" title="${escapeHtml(t('pin'))}">${activeNote.pinned ? '📌' : '📍'}</button>
            <button class="icon-btn-xs" type="button" id="exportNoteBtn" title="${escapeHtml(t('exportMd'))}">⬇</button>
            <button class="icon-btn-xs" type="button" id="deleteNoteBtn" title="${escapeHtml(t('delete'))}">✕</button>
          </div>

          <div class="note-toolbar">
            <button class="tool-btn" type="button" data-md="h1">H1</button>
            <button class="tool-btn" type="button" data-md="bold">B</button>
            <button class="tool-btn" type="button" data-md="italic">I</button>
            <button class="tool-btn" type="button" data-md="bullet">• List</button>
            <button class="tool-btn" type="button" data-md="check">☑ Task</button>
            <button class="tool-btn" type="button" data-md="quote">❝</button>
            <button class="tool-btn" type="button" data-md="code">&lt;/&gt;</button>
          </div>

          <textarea class="note-textarea" id="noteBodyInput" placeholder="Write your study notes here...">${escapeHtml(activeNote.content)}</textarea>

          <div class="note-status-row">
            <span id="noteWordCount">${words} words</span>
            <span id="noteSavedStamp">Auto-saved</span>
          </div>
        `
        : `<div class="empty-mini">Click "+ New" to create your first note.</div>`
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
    const savedEl = el.querySelector('#noteSavedStamp');

    const syncNote = () => {
      activeNote.title = titleInp.value;
      activeNote.tag = tagInp.value.trim() || 'Study';
      activeNote.content = bodyInp.value;
      activeNote.updatedAt = Date.now();
      persist();
      const w = activeNote.content.trim() ? activeNote.content.trim().split(/\s+/).length : 0;
      if (wcEl) wcEl.textContent = `${w} words`;
      if (savedEl) savedEl.textContent = `Saved ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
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
        else if (type === 'code') insert = `\`${sel || 'code'}\``;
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
      showToast('Exported .md');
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
   WIDGET 5: FLASHCARDS
   ========================================================================== */

function renderFlashcardsWidget() {
  const el = document.getElementById('flashcardsWidgetBody');
  if (!el) return;

  if (!activeDeckId || !state.decks.some((d) => d.id === activeDeckId)) {
    activeDeckId = state.decks[0]?.id || null;
  }
  const deck = state.decks.find((d) => d.id === activeDeckId) || null;
  if (deck && deck.cards.length > 0) {
    cardIndex = ((cardIndex % deck.cards.length) + deck.cards.length) % deck.cards.length;
  } else {
    cardIndex = 0;
  }
  const card = deck?.cards[cardIndex] || null;
  const mastered = deck ? deck.cards.filter((c) => c.mastery === 'easy' || c.mastery === 'good').length : 0;
  const pct = deck && deck.cards.length ? Math.round((mastered / deck.cards.length) * 100) : 0;

  document.querySelectorAll('#fcModeSeg .seg-btn').forEach((b) => {
    b.classList.toggle('active', b.dataset.fcmode === flashcardMode);
  });

  el.innerHTML = `
    <div class="fc-top-bar">
      <select id="deckSelect" style="flex:1;">
        ${state.decks.map((d) => `<option value="${d.id}" ${d.id === activeDeckId ? 'selected' : ''}>${escapeHtml(d.name)} (${d.cards.length})</option>`).join('')}
      </select>
      <button class="btn secondary xs" type="button" id="quickNewDeckBtn">+ Deck</button>
      <span class="tag sage">${pct}%</span>
    </div>

    <div class="progress-bar-track">
      <div class="progress-bar-fill" style="width:${pct}%"></div>
    </div>

    ${
      flashcardMode === 'study'
        ? card
          ? `
            <div class="flashcard-scene" id="flashcardScene">
              <div class="flashcard-inner ${cardFlipped ? 'flipped' : ''}" id="flashcardInner">
                <div class="flashcard-face">
                  <div style="display:flex;justify-content:space-between;align-items:center;">
                    <span class="tag accent">${escapeHtml(t('question'))}</span>
                    <span class="tag">${cardIndex + 1}/${deck.cards.length}</span>
                  </div>
                  <div class="flashcard-text">${escapeHtml(card.front)}</div>
                  <div style="text-align:center;font-size:0.71rem;color:var(--text-muted);">
                    ${card.hint ? (showHint ? `💡 ${escapeHtml(card.hint)}` : `<button class="btn ghost xs" type="button" id="revealHintBtn">💡 Hint</button>`) : escapeHtml(t('tapToFlip'))}
                  </div>
                </div>
                <div class="flashcard-face flashcard-back">
                  <div style="display:flex;justify-content:space-between;align-items:center;">
                    <span class="tag sage">${escapeHtml(t('answer'))}</span>
                    <span class="tag">${cardIndex + 1}/${deck.cards.length}</span>
                  </div>
                  <div class="flashcard-text">${escapeHtml(card.back)}</div>
                  <div style="text-align:center;font-size:0.71rem;color:var(--text-muted);">${escapeHtml(t('tapToFlip'))}</div>
                </div>
              </div>
            </div>

            <div class="fc-controls-row">
              <div style="display:flex;gap:4px;">
                <button class="btn secondary xs" type="button" id="fcPrevBtn">←</button>
                <button class="btn secondary xs" type="button" id="fcShuffleBtn" title="${escapeHtml(t('shuffle'))}">🔀</button>
                <button class="btn secondary xs" type="button" id="fcNextBtn">→</button>
              </div>
              <div style="display:flex;gap:4px;">
                <button class="btn danger xs" type="button" data-rate="again">${escapeHtml(t('again'))}</button>
                <button class="btn secondary xs" type="button" data-rate="good">${escapeHtml(t('good'))}</button>
                <button class="btn primary xs" type="button" data-rate="easy">${escapeHtml(t('easy'))}</button>
              </div>
            </div>
          `
          : `<div class="empty-mini">No cards yet. Switch to "Edit" to add flashcards.</div>`
        : `
          <form class="inline-form" id="addCardForm" style="flex-direction:column;align-items:stretch;">
            <input type="text" name="front" placeholder="${escapeHtml(t('question'))} (Front)" required />
            <input type="text" name="back" placeholder="${escapeHtml(t('answer'))} (Back)" required />
            <div class="inline-form">
              <input type="text" name="hint" placeholder="Optional hint..." />
              <button class="btn primary xs" type="submit">+ ${escapeHtml(t('addCard'))}</button>
            </div>
          </form>
          <div class="fc-manage-list">
            ${
              deck?.cards.length
                ? deck.cards.map((c) => `
                  <div class="fc-mini-row">
                    <div style="min-width:0;flex:1;">
                      <strong style="display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(c.front)}</strong>
                      <span class="muted" style="display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(c.back)}</span>
                    </div>
                    <button class="icon-btn-xs" type="button" data-del-card="${c.id}">✕</button>
                  </div>`).join('')
                : `<div class="empty-mini">Add your first card above.</div>`
            }
          </div>
        `
    }
  `;

  el.querySelector('#deckSelect')?.addEventListener('change', (e) => {
    activeDeckId = e.target.value;
    cardIndex = 0;
    cardFlipped = false;
    showHint = false;
    renderFlashcardsWidget();
  });

  el.querySelector('#quickNewDeckBtn')?.addEventListener('click', () => {
    const name = window.prompt(state.lang === 'fr' ? 'Nom du nouveau paquet :' : 'New flashcard deck name:');
    if (!name || !name.trim()) return;
    const nd = { id: uid('deck'), name: name.trim(), subject: 'Study', cards: [] };
    state.decks.push(nd);
    activeDeckId = nd.id;
    flashcardMode = 'manage';
    persist();
    renderFlashcardsWidget();
  });

  el.querySelector('#revealHintBtn')?.addEventListener('click', (e) => {
    e.stopPropagation();
    showHint = true;
    renderFlashcardsWidget();
  });

  el.querySelector('#flashcardScene')?.addEventListener('click', () => {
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
    if (!deck) return;
    for (let i = deck.cards.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [deck.cards[i], deck.cards[j]] = [deck.cards[j], deck.cards[i]];
    }
    cardIndex = 0;
    cardFlipped = false;
    showHint = false;
    persist();
    showToast('Shuffled!');
    renderFlashcardsWidget();
  });

  el.querySelectorAll('[data-rate]').forEach((b) => {
    b.addEventListener('click', () => {
      if (!card) return;
      card.mastery = b.dataset.rate;
      cardIndex += 1;
      cardFlipped = false;
      showHint = false;
      persist();
      renderFlashcardsWidget();
    });
  });

  el.querySelector('#addCardForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!deck) return;
    const fd = new FormData(e.target);
    const front = String(fd.get('front') || '').trim();
    const back = String(fd.get('back') || '').trim();
    if (!front || !back) return;
    deck.cards.push({
      id: uid('card'),
      front,
      back,
      hint: String(fd.get('hint') || '').trim(),
      mastery: 'new',
    });
    persist();
    showToast('Card added!');
    renderFlashcardsWidget();
  });

  el.querySelectorAll('[data-del-card]').forEach((b) => {
    b.addEventListener('click', () => {
      if (!deck) return;
      deck.cards = deck.cards.filter((c) => c.id !== b.dataset.delCard);
      persist();
      renderFlashcardsWidget();
    });
  });
}

/* ==========================================================================
   WIDGET 6: CALENDRIER / CALENDAR
   ========================================================================== */

function renderCalendarWidget() {
  const el = document.getElementById('calendarWidgetBody');
  if (!el) return;

  const locale = state.lang === 'fr' ? 'fr-FR' : 'en-US';
  const todayISO = getTodayISO();
  const monthLabel = new Date(calYear, calMonth, 1).toLocaleDateString(locale, {
    month: 'long',
    year: 'numeric',
  });
  const weekdays = state.lang === 'fr'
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

    <div class="cal-weekdays">
      ${weekdays.map((w) => `<div>${w}</div>`).join('')}
    </div>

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
            <button class="icon-btn-xs" type="button" data-del-event="${ev.id}">✕</button>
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
    showToast('Saved to Calendar!');
    renderCalendarWidget();
  });
}

/* ==========================================================================
   ACCOUNT AUTHENTICATION, SWITCHING & BACKUP SYNC
   ========================================================================== */

function userToAccount(user) {
  if (!user) return null;
  const email = user.email || '';
  const name = user.user_metadata?.display_name || email.split('@')[0] || 'Study Desk';
  return {
    id: user.id,
    name,
    identifier: email,
    isCloud: true,
  };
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
    pill.title = `${currentAccount.name} (${currentAccount.identifier}) · Supabase Cloud`;
  } else {
    pill.classList.remove('signed-in');
    avatar.textContent = '👤';
    label.textContent = t('signIn');
    pill.title = t('signIn');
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
  const signInForm = document.getElementById('signInForm');
  const signUpForm = document.getElementById('signUpForm');
  if (signInForm) signInForm.hidden = mode !== 'signin';
  if (signUpForm) signUpForm.hidden = mode !== 'signup';
}

function openAuthModal(defaultTab = 'signin') {
  setAuthTab(defaultTab);
  const modal = document.getElementById('authModal');
  if (modal) modal.hidden = false;
}

function closeAuthModal() {
  const modal = document.getElementById('authModal');
  if (modal) modal.hidden = true;
}

function openAccountModal() {
  if (!currentAccount) {
    openAuthModal('signin');
    return;
  }
  const modal = document.getElementById('accountModal');
  document.getElementById('accountModalAvatar').textContent = (currentAccount.name || 'U').slice(0, 1).toUpperCase();
  document.getElementById('accountModalName').textContent = state.profile?.name || currentAccount.name;
  document.getElementById('accountModalIdentifier').textContent = `${currentAccount.identifier} · Supabase Cloud ☁️`;

  const totalCards = state.decks.reduce((s, d) => s + d.cards.length, 0);
  document.getElementById('accountModalStats').innerHTML = `
    <div class="account-stat-box"><strong>${state.tasks.length}</strong><span>Tasks</span></div>
    <div class="account-stat-box"><strong>${state.notes.length}</strong><span>Notes</span></div>
    <div class="account-stat-box"><strong>${totalCards}</strong><span>Cards</span></div>
    <div class="account-stat-box"><strong>${photos.length}</strong><span>Photos</span></div>
  `;
  if (modal) modal.hidden = false;
}

function closeAccountModal() {
  const modal = document.getElementById('accountModal');
  if (modal) modal.hidden = true;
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
        };
        saveState(state, currentAccount.id);
      } else {
        state = seedState ? JSON.parse(JSON.stringify(seedState)) : createDefaultState();
        state.profile.name = currentAccount.name;
        saveState(state, currentAccount.id);
        await saveCloudWorkspace(currentAccount.id, state.profile.name, state);
      }

      const cloudPhotos = await fetchCloudPhotos(currentAccount.id);
      const fallbackStarters = await loadAllPhotos('guest');
      photos = cloudPhotos.length > 0 ? [...cloudPhotos, ...fallbackStarters.slice(0, 1)] : fallbackStarters;
      setSaveDotState('ok', 'Cloud Synced ✓');
    } catch (err) {
      console.warn('Could not load cloud workspace, falling back to cache:', err);
      state = loadState(currentAccount.id);
      photos = await loadAllPhotos(currentAccount.id);
      setSaveDotState('error', 'Offline cache active');
    }
  } else {
    state = loadState('guest');
    photos = await loadAllPhotos('guest');
    setSaveDotState('ok', 'Saved locally');
  }

  const deskIdx = photos.findIndex((p) => p.id === state.profile.deskPhotoId);
  activePhotoIndex = deskIdx >= 0 ? deskIdx : 0;
  activeNoteId = state.notes[0]?.id || null;
  activeDeckId = state.decks[0]?.id || null;
  cardIndex = 0;
  cardFlipped = false;
  showHint = false;

  applyTheme(state.theme || 'library');
  applyGlow(state.glow || 'radiant');
  applyStaticI18n();
  updateAccountPillUI();
  updateGreeting();
  updateTimerUI();
  loadMusicIntoPlayer(state.music.source, state.music.embedUrl, state.music.title);
  renderPhotoWidget();
  renderTasksWidget();
  renderNotesWidget();
  renderFlashcardsWidget();
  renderCalendarWidget();
}

function initAuthUI() {
  const authModal = document.getElementById('authModal');
  const accountModal = document.getElementById('accountModal');
  const errEl = document.getElementById('authError');
  const infoEl = document.getElementById('authInfo');

  const showAuthErr = (msg) => {
    if (infoEl) infoEl.hidden = true;
    if (!errEl) return;
    errEl.textContent = msg;
    errEl.hidden = false;
  };

  const showAuthInfo = (msg) => {
    if (errEl) errEl.hidden = true;
    if (!infoEl) return;
    infoEl.textContent = msg;
    infoEl.hidden = false;
  };

  document.getElementById('accountBtn')?.addEventListener('click', () => {
    if (currentAccount) openAccountModal();
    else openAuthModal('signin');
  });

  document.getElementById('authCloseBtn')?.addEventListener('click', () => {
    sessionStorage.setItem('maison_etude_guest_ok', '1');
    closeAuthModal();
  });
  document.getElementById('continueGuestBtn')?.addEventListener('click', () => {
    sessionStorage.setItem('maison_etude_guest_ok', '1');
    closeAuthModal();
    showToast('Using Guest Desk (saved on this browser)');
  });
  authModal?.addEventListener('click', (e) => {
    if (e.target === authModal) {
      sessionStorage.setItem('maison_etude_guest_ok', '1');
      closeAuthModal();
    }
  });

  document.getElementById('accountCloseBtn')?.addEventListener('click', closeAccountModal);
  accountModal?.addEventListener('click', (e) => {
    if (e.target === accountModal) closeAccountModal();
  });

  document.querySelectorAll('#authTabs .seg-btn').forEach((btn) => {
    btn.addEventListener('click', () => setAuthTab(btn.dataset.authTab));
  });

  document.getElementById('signInForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (errEl) errEl.hidden = true;
    if (infoEl) infoEl.hidden = true;
    const submitBtn = e.target.querySelector('button[type="submit"]');
    const fd = new FormData(e.target);
    try {
      if (submitBtn) submitBtn.disabled = true;
      const user = await cloudSignIn({
        email: fd.get('identifier'),
        password: fd.get('password'),
      });
      currentAccount = userToAccount(user);
      e.target.reset();
      closeAuthModal();
      await reloadWorkspaceForCurrentAccount();
      showToast(`Welcome back, ${currentAccount.name}! ☁️`);
    } catch (err) {
      showAuthErr(err.message || 'Sign in failed.');
    } finally {
      if (submitBtn) submitBtn.disabled = false;
    }
  });

  document.getElementById('signUpForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (errEl) errEl.hidden = true;
    if (infoEl) infoEl.hidden = true;
    const submitBtn = e.target.querySelector('button[type="submit"]');
    const fd = new FormData(e.target);
    const pw = String(fd.get('password') || '');
    const cpw = String(fd.get('confirmPassword') || '');
    if (pw !== cpw) {
      showAuthErr('Passwords do not match.');
      return;
    }
    const importGuest = Boolean(fd.get('importGuest'));
    const guestSnapshot = importGuest ? JSON.parse(JSON.stringify(state)) : null;
    try {
      if (submitBtn) submitBtn.disabled = true;
      const result = await cloudSignUp({
        name: fd.get('name'),
        email: fd.get('identifier'),
        password: pw,
      });
      if (result.needsEmailConfirmation) {
        showAuthInfo(
          state.lang === 'fr'
            ? 'Compte créé ! Vérifiez votre boîte mail pour confirmer votre adresse, puis connectez-vous.'
            : 'Account created! Please check your email inbox to confirm your address, then sign in.'
        );
        e.target.reset();
        return;
      }
      currentAccount = userToAccount(result.user);
      e.target.reset();
      closeAuthModal();
      await reloadWorkspaceForCurrentAccount({ seedState: guestSnapshot });
      showToast(`Cloud account created! Welcome, ${currentAccount.name} ✨`);
    } catch (err) {
      showAuthErr(err.message || 'Could not create account.');
    } finally {
      if (submitBtn) submitBtn.disabled = false;
    }
  });

  document.getElementById('cloudSyncNowBtn')?.addEventListener('click', async () => {
    if (!currentAccount?.isCloud) return;
    await flushCloudSave();
    showToast('Synced to Supabase Cloud! ☁️');
  });

  document.getElementById('signOutBtn')?.addEventListener('click', async () => {
    try {
      if (cloudSaveTimer) {
        clearTimeout(cloudSaveTimer);
        cloudSaveTimer = null;
        await flushCloudSave();
      }
      await cloudSignOut();
    } catch (err) {
      console.warn('Sign out note:', err);
    }
    currentAccount = null;
    closeAccountModal();
    await reloadWorkspaceForCurrentAccount();
    showToast('Signed out');
    openAuthModal('signin');
  });

  document.getElementById('exportBackupBtn')?.addEventListener('click', () => {
    const payload = {
      app: 'maison-detude',
      version: 2,
      exportedAt: new Date().toISOString(),
      account: currentAccount ? { name: currentAccount.name, identifier: currentAccount.identifier } : null,
      state,
      photos: photos.filter((p) => !p.isCloud),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `maison-detude-backup-${getTodayISO()}.json`;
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
      const text = await file.text();
      const parsed = JSON.parse(text);
      if (!parsed.state) throw new Error('Invalid backup file');
      state = { ...createDefaultState(), ...parsed.state };
      persist();
      if (currentAccount?.isCloud) await flushCloudSave();
      await reloadWorkspaceForCurrentAccount();
      closeAccountModal();
      showToast('Backup restored & synced!');
    } catch {
      showToast('Invalid backup JSON file.');
    } finally {
      e.target.value = '';
    }
  });

  // Automatically pick up auth session changes (e.g., after email confirmation redirect)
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
      const auth = document.getElementById('authModal');
      if (auth && !auth.hidden) {
        sessionStorage.setItem('maison_etude_guest_ok', '1');
        closeAuthModal();
        return;
      }
      const acc = document.getElementById('accountModal');
      if (acc && !acc.hidden) {
        closeAccountModal();
        return;
      }
      const lb = document.getElementById('photoLightbox');
      if (lb && !lb.hidden) {
        lb.hidden = true;
        return;
      }
      if (expandedWidgetId) {
        toggleExpandWidget(expandedWidgetId);
        return;
      }
    }
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

    if (e.code === 'Space' && flashcardMode === 'study') {
      e.preventDefault();
      cardFlipped = !cardFlipped;
      document.getElementById('flashcardInner')?.classList.toggle('flipped', cardFlipped);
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

  // Glow intensity toggle (radiant -> soft -> off)
  document.getElementById('glowToggleBtn')?.addEventListener('click', () => {
    const order = ['radiant', 'soft', 'off'];
    const idx = order.indexOf(state.glow || 'radiant');
    const next = order[(idx + 1) % order.length];
    applyGlow(next);
    showToast(next === 'radiant' ? '✨ Radiant Glow' : next === 'soft' ? '✨ Soft Glow' : 'Glow Off');
  });

  // Language toggle EN / FR
  document.getElementById('langToggleBtn')?.addEventListener('click', () => {
    state.lang = state.lang === 'en' ? 'fr' : 'en';
    persist();
    applyStaticI18n();
    updateAccountPillUI();
    updateClock();
    renderTasksWidget();
    renderNotesWidget();
    renderFlashcardsWidget();
    renderCalendarWidget();
    renderPhotoWidget();
    showToast(state.lang === 'fr' ? 'Langue : Français' : 'Language: English');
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

  // Widget expand / collapse controls
  document.querySelectorAll('[data-expand-widget]').forEach((btn) => {
    btn.addEventListener('click', () => toggleExpandWidget(btn.dataset.expandWidget));
  });
  document.getElementById('expandBackdrop')?.addEventListener('click', () => {
    if (expandedWidgetId) toggleExpandWidget(expandedWidgetId);
  });

  // Header widget buttons
  document.getElementById('quickUploadPhotoBtn')?.addEventListener('click', () => {
    document.getElementById('globalPhotoInput')?.click();
  });
  document.getElementById('globalPhotoInput')?.addEventListener('change', (e) => {
    if (e.target.files?.[0]) {
      handlePhotoUpload(e.target.files[0]);
      e.target.value = '';
    }
  });

  document.querySelectorAll('#taskFilterSeg .seg-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      taskFilter = btn.dataset.tfilter;
      renderTasksWidget();
    });
  });

  document.getElementById('newNoteHeaderBtn')?.addEventListener('click', createNewNote);

  document.querySelectorAll('#fcModeSeg .seg-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      flashcardMode = btn.dataset.fcmode;
      cardFlipped = false;
      showHint = false;
      renderFlashcardsWidget();
    });
  });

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

  initPointerGlow();
  initAuthUI();
  updateClock();
  setInterval(updateClock, 15000);
  initLightbox();
  initMusicWidget();
  initKeyboardShortcuts();

  // Load either Supabase cloud workspace or Guest local desk, then render all 6 widgets!
  await reloadWorkspaceForCurrentAccount();

  // Prompt Sign In / Create Account on first visit when not signed in
  if (!currentAccount && !sessionStorage.getItem('maison_etude_guest_ok')) {
    openAuthModal('signin');
  }
}

bootstrap();
