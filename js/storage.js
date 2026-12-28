/* ==========================================================================
   Storage, IndexedDB Photo Store, Curated Defaults & EN/FR Localization
   ========================================================================== */

const STATE_KEY = 'maison_etude_state_v1';
const ACCOUNTS_KEY = 'maison_etude_accounts_v1';
const SESSION_KEY = 'maison_etude_session_v1';
const DB_NAME = 'maison_etude_photos_db';
const STORE_NAME = 'photos';

export const I18N = {
  en: {
    brandSubtitle: 'Cozy Study Home',
    readyToFocus: 'Ready to focus',
    navHome: 'Home Desk',
    navTasks: 'Tasks & Timer',
    navNotes: 'Notes',
    navFlashcards: 'Flashcards',
    navCalendar: 'Calendar',
    navMusic: 'Music Lounge',
    navPhotos: 'Photo Corner',
    roomMood: 'Room Atmosphere',
    miniPlayer: 'Music Bar',
    focusSession: 'Focus Session',
    musicPlayerTitle: 'Study Music Player',
    musicPlayerSub: 'Stream YouTube or Spotify playlists without interrupting your study session.',
    loadTrack: 'Load',
    curatedStations: 'Curated Study Stations',
    ambientMixerTitle: 'Room Soundscapes',
    ambientMixerSub: 'Layer cozy offline ambient textures generated live in your browser.',
    muteAll: 'Mute All',
    ambientTip: 'Tip: Music & soundscapes stay active while you switch to Notes, Flashcards, Calendar, or Tasks.',
    openLounge: 'Open Lounge',
    pinToDesk: 'Pin to Home Desk',
    setProfilePhoto: 'Set as Profile Photo',
    delete: 'Delete',
    welcomeBack: 'Welcome home to your desk',
    goodMorning: 'Good morning',
    goodAfternoon: 'Good afternoon',
    goodEvening: 'Good evening',
    deskQuote: 'Small, steady sessions build remarkable mastery. Put on your music, pick one task, and breathe.',
    tasksToday: 'Tasks Today',
    plannedTime: 'Planned Time',
    cardsMastered: 'Cards Mastered',
    notesSaved: 'Notes Saved',
    deskPhotoTitle: 'Your Desk Photo',
    changePhoto: 'Upload / Change',
    focusTimerTitle: 'Pomodoro Focus Timer',
    start: 'Start',
    pause: 'Pause',
    reset: 'Reset',
    upcomingTasks: 'Today’s Timed Tasks',
    viewAll: 'View all',
    recentNotes: 'Recent Notes',
    quickMusic: 'Now in Music Lounge',
    upcomingEvents: 'Upcoming on Calendar',
    addTask: 'Add Timed Task',
    taskTitleLabel: 'Task title',
    taskTitlePh: 'e.g. Review Organic Chemistry Ch. 4',
    dateLabel: 'Date',
    startTimeLabel: 'Start time',
    durationLabel: 'Duration (min)',
    subjectLabel: 'Subject',
    priorityLabel: 'Priority',
    high: 'High',
    medium: 'Medium',
    low: 'Low',
    addBtn: 'Add Task',
    all: 'All',
    today: 'Today',
    completed: 'Completed',
    startFocus: 'Focus',
    running: 'Running',
    newNote: 'New Note',
    searchNotes: 'Search notes...',
    exportMd: 'Export .md',
    pin: 'Pin',
    pinned: 'Pinned',
    newDeck: 'New Deck',
    addCard: 'Add Card',
    studyMode: 'Study Mode',
    manageCards: 'Manage Cards',
    tapToFlip: 'Click card or press Space to flip',
    question: 'Question',
    answer: 'Answer',
    again: 'Again',
    good: 'Good',
    easy: 'Easy',
    shuffle: 'Shuffle',
    prev: 'Prev',
    next: 'Next',
    addEvent: 'Schedule Event',
    eventTitlePh: 'e.g. Calculus Midterm Exam',
    categoryLabel: 'Category',
    exam: 'Exam',
    study: 'Study Session',
    deadline: 'Deadline',
    personal: 'Personal',
    saveEvent: 'Save to Calendar',
    noEventsDay: 'No events or tasks on this day yet.',
    uploadPhotoTitle: 'Add Your Own Photo',
    dropzoneText: 'Click or drag a photo here (JPG, PNG, WEBP)',
    captionLabel: 'Photo caption',
    captionPh: 'e.g. Sunset at the library',
    frameStyleLabel: 'Frame style',
    polaroidFrame: 'Classic Polaroid',
    archFrame: 'Soft Arch',
    profileSettings: 'Your Study Profile',
    yourNameLabel: 'Your name',
    studyGoalLabel: 'Daily motto / goal',
    saveProfile: 'Save Profile',
    photoWallTitle: 'Personal Photo Wall & Vision Board',
    signIn: 'Sign In',
    signUp: 'Create Account',
    signOut: 'Sign Out',
    account: 'Account',
    saved: 'Saved',
    authSubtitle: 'Sign in to save your notes, flashcards, tasks, calendar, and photos.',
    emailOrUser: 'Email',
    password: 'Password',
    confirmPassword: 'Confirm Password',
    displayName: 'Display Name',
    importGuestData: 'Save my current desk items into this cloud account',
    continueGuest: 'Continue as Guest',
    exportBackup: 'Download Backup (.json)',
    importBackup: 'Restore Backup',
    localSyncNote: 'Cloud Sync active with Supabase — your notes, tasks, flashcards, calendar, and photos sync across all your devices.',
    syncNow: 'Sync Now',
  },
  fr: {
    brandSubtitle: 'Maison d’Étude Cosy',
    readyToFocus: 'Prêt à étudier',
    navHome: 'Bureau',
    navTasks: 'Tâches & Chrono',
    navNotes: 'Notes',
    navFlashcards: 'Flashcards',
    navCalendar: 'Calendrier',
    navMusic: 'Salon Musique',
    navPhotos: 'Coin Photos',
    roomMood: 'Ambiance',
    miniPlayer: 'Barre Audio',
    focusSession: 'Session Focus',
    musicPlayerTitle: 'Lecteur Musique d’Étude',
    musicPlayerSub: 'Écoutez YouTube ou Spotify sans interrompre votre travail.',
    loadTrack: 'Charger',
    curatedStations: 'Playlists d’étude',
    ambientMixerTitle: 'Ambiances Sonores',
    ambientMixerSub: 'Mixez des sons apaisants générés localement hors ligne.',
    muteAll: 'Tout couper',
    ambientTip: 'Astuce : la musique continue pendant que vous utilisez Notes, Flashcards, Calendrier ou Tâches.',
    openLounge: 'Ouvrir Salon',
    pinToDesk: 'Épingler au Bureau',
    setProfilePhoto: 'Photo de profil',
    delete: 'Supprimer',
    welcomeBack: 'Bienvenue à votre bureau',
    goodMorning: 'Bonjour',
    goodAfternoon: 'Bon après-midi',
    goodEvening: 'Bonsoir',
    deskQuote: 'De petites sessions régulières créent une grande maîtrise. Lancez votre musique et avancez sereinement.',
    tasksToday: 'Tâches du jour',
    plannedTime: 'Temps prévu',
    cardsMastered: 'Cartes maîtrisées',
    notesSaved: 'Notes enregistrées',
    deskPhotoTitle: 'Votre Photo de Bureau',
    changePhoto: 'Importer / Changer',
    focusTimerTitle: 'Minuteur Pomodoro',
    start: 'Démarrer',
    pause: 'Pause',
    reset: 'Réinitialiser',
    upcomingTasks: 'Tâches planifiées',
    viewAll: 'Tout voir',
    recentNotes: 'Notes récentes',
    quickMusic: 'Dans le Salon Musique',
    upcomingEvents: 'À venir sur le Calendrier',
    addTask: 'Nouvelle tâche horaire',
    taskTitleLabel: 'Titre de la tâche',
    taskTitlePh: 'ex. Réviser Chimie Organique Ch. 4',
    dateLabel: 'Date',
    startTimeLabel: 'Heure de début',
    durationLabel: 'Durée (min)',
    subjectLabel: 'Matière',
    priorityLabel: 'Priorité',
    high: 'Haute',
    medium: 'Moyenne',
    low: 'Basse',
    addBtn: 'Ajouter la tâche',
    all: 'Toutes',
    today: 'Aujourd’hui',
    completed: 'Terminées',
    startFocus: 'Chrono',
    running: 'En cours',
    newNote: 'Nouvelle note',
    searchNotes: 'Rechercher une note...',
    exportMd: 'Exporter .md',
    pin: 'Épingler',
    pinned: 'Épinglée',
    newDeck: 'Nouveau paquet',
    addCard: 'Ajouter carte',
    studyMode: 'Mode Révision',
    manageCards: 'Gérer les cartes',
    tapToFlip: 'Cliquez ou appuyez sur Espace pour retourner',
    question: 'Question',
    answer: 'Réponse',
    again: 'À revoir',
    good: 'Bien',
    easy: 'Facile',
    shuffle: 'Mélanger',
    prev: 'Préc.',
    next: 'Suiv.',
    addEvent: 'Planifier un événement',
    eventTitlePh: 'ex. Examen de Mathématiques',
    categoryLabel: 'Catégorie',
    exam: 'Examen',
    study: 'Révision',
    deadline: 'Échéance',
    personal: 'Personnel',
    saveEvent: 'Ajouter au calendrier',
    noEventsDay: 'Aucun événement ou tâche pour cette journée.',
    uploadPhotoTitle: 'Ajouter votre photo',
    dropzoneText: 'Cliquez ou glissez une photo ici (JPG, PNG, WEBP)',
    captionLabel: 'Légende',
    captionPh: 'ex. Coucher de soleil à la bibliothèque',
    frameStyleLabel: 'Style de cadre',
    polaroidFrame: 'Polaroid Classique',
    archFrame: 'Arche Douce',
    profileSettings: 'Votre Profil d’Étude',
    yourNameLabel: 'Votre prénom',
    studyGoalLabel: 'Devise / objectif du jour',
    saveProfile: 'Enregistrer',
    photoWallTitle: 'Mur Photo Personnel & Vision Board',
    signIn: 'Connexion',
    signUp: 'Créer un compte',
    signOut: 'Déconnexion',
    account: 'Compte',
    saved: 'Enregistré',
    authSubtitle: 'Connectez-vous pour sauvegarder vos notes, flashcards, tâches, calendrier et photos.',
    emailOrUser: 'Adresse email',
    password: 'Mot de passe',
    confirmPassword: 'Confirmer le mot de passe',
    displayName: 'Prénom / Nom',
    importGuestData: 'Sauvegarder mon bureau actuel dans ce compte cloud',
    continueGuest: 'Continuer en invité',
    exportBackup: 'Télécharger sauvegarde (.json)',
    importBackup: 'Importer sauvegarde',
    localSyncNote: 'Synchronisation Cloud Supabase active — vos notes, tâches, flashcards, calendrier et photos sont synchronisés sur tous vos appareils.',
    syncNow: 'Synchroniser',
  },
};

export const MUSIC_PRESETS = {
  youtube: [
    {
      id: 'yt-lofi',
      title: 'Lofi Girl — Beats to Relax/Study',
      embedUrl: 'https://www.youtube.com/embed/jfKfPfyJRdk?rel=0',
    },
    {
      id: 'yt-piano',
      title: 'Studio Ghibli Piano Study',
      embedUrl: 'https://www.youtube.com/embed/HGl75kurxok?rel=0',
    },
    {
      id: 'yt-jazz',
      title: 'Cozy Rainy Café Jazz',
      embedUrl: 'https://www.youtube.com/embed/DSGyEsJ17cI?rel=0',
    },
    {
      id: 'yt-classical',
      title: 'Dark Academia Classical',
      embedUrl: 'https://www.youtube.com/embed/4Tr0otuiQuU?rel=0',
    },
  ],
  spotify: [
    {
      id: 'sp-lofi',
      title: 'Lofi Beats — Deep Study',
      embedUrl: 'https://open.spotify.com/embed/playlist/37i9dQZF1DWWQRwui0ExPn?utm_source=generator',
    },
    {
      id: 'sp-focus',
      title: 'Deep Focus Instrumental',
      embedUrl: 'https://open.spotify.com/embed/playlist/37i9dQZF1DWZeKCadgRdKQ?utm_source=generator',
    },
    {
      id: 'sp-piano',
      title: 'Peaceful Piano',
      embedUrl: 'https://open.spotify.com/embed/playlist/37i9dQZF1DX4sWSpwq3LiO?utm_source=generator',
    },
    {
      id: 'sp-jazz',
      title: 'Coffee Table Jazz',
      embedUrl: 'https://open.spotify.com/embed/playlist/37i9dQZF1DWVqfgj8NZEp1?utm_source=generator',
    },
  ],
};

function makeArtSvgDataUrl(palette, label) {
  const [c1, c2, c3, sun] = palette;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 540">
    <defs>
      <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${c1}"/>
        <stop offset="100%" stop-color="${c2}"/>
      </linearGradient>
    </defs>
    <rect width="800" height="540" fill="url(#sky)"/>
    <circle cx="585" cy="155" r="72" fill="${sun}" opacity="0.88"/>
    <path d="M0 370 Q180 265 370 330 T800 300 L800 540 L0 540 Z" fill="${c3}" opacity="0.72"/>
    <path d="M0 420 Q230 350 470 400 T800 385 L800 540 L0 540 Z" fill="${c3}"/>
    <rect x="64" y="446" width="240" height="44" rx="22" fill="rgba(255,255,255,0.18)"/>
    <text x="184" y="474" text-anchor="middle" font-family="Georgia,serif" font-size="20" fill="#fff">${label}</text>
  </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export function getTodayISO() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addDaysISO(offsetDays) {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function createDefaultState() {
  const today = getTodayISO();
  const tomorrow = addDaysISO(1);
  const inThreeDays = addDaysISO(3);

  return {
    theme: 'library',
    lang: 'en',
    profile: {
      name: 'My Study Home',
      motto: 'Steady focus, warm tea, calm mind.',
      avatarPhotoId: 'starter-1',
      deskPhotoId: 'starter-1',
    },
    music: {
      source: 'youtube',
      title: MUSIC_PRESETS.youtube[0].title,
      embedUrl: MUSIC_PRESETS.youtube[0].embedUrl,
      showMiniBar: false,
    },
    tasks: [
      {
        id: 't1',
        title: 'Summarize Chapter 4 Lecture Notes',
        date: today,
        startTime: '09:30',
        durationMin: 45,
        subject: 'Biology',
        priority: 'high',
        completed: false,
        elapsedSec: 0,
      },
      {
        id: 't2',
        title: 'Review 15 French & Science Flashcards',
        date: today,
        startTime: '11:00',
        durationMin: 25,
        subject: 'Revision',
        priority: 'medium',
        completed: false,
        elapsedSec: 0,
      },
      {
        id: 't3',
        title: 'Practice Calculus Integration Problems',
        date: today,
        startTime: '15:00',
        durationMin: 50,
        subject: 'Mathematics',
        priority: 'high',
        completed: false,
        elapsedSec: 0,
      },
      {
        id: 't4',
        title: 'Organize Weekly Study Plan',
        date: today,
        startTime: '18:00',
        durationMin: 20,
        subject: 'Planning',
        priority: 'low',
        completed: true,
        elapsedSec: 1200,
      },
    ],
    notes: [
      {
        id: 'n1',
        title: 'Cellular Respiration — Key Takeaways',
        tag: 'Biology',
        pinned: true,
        updatedAt: Date.now() - 3600000,
        content:
`# Cellular Respiration Overview

Cellular respiration converts glucose and oxygen into usable energy (ATP).

## Three Main Stages
- **Glycolysis** (Cytoplasm): Splits glucose into 2 pyruvate molecules. Net gain: 2 ATP + 2 NADH.
- **Citric Acid (Krebs) Cycle** (Mitochondrial matrix): Oxidizes acetyl-CoA, releasing CO2 and generating NADH & FADH2.
- **Oxidative Phosphorylation** (Inner membrane): Electron transport chain + chemiosmosis produces ~28-32 ATP.

> Remember: Oxygen acts as the final electron acceptor at the end of the electron transport chain!

### Quick Checklist
- [x] Draw glycolysis diagram
- [ ] Memorize ATP yields per stage`,
      },
      {
        id: 'n2',
        title: 'Essay Outline — Modern Architecture',
        tag: 'History',
        pinned: false,
        updatedAt: Date.now() - 86400000,
        content:
`# Form Follows Function

1. Industrial Revolution & new materials (steel, reinforced concrete, plate glass)
2. Bauhaus movement and minimalist living spaces
3. Contemporary sustainable design & biophilic interiors

## References to cite
- Le Corbusier, *Towards a New Architecture*
- Walter Gropius, Bauhaus Manifesto (1919)`,
      },
    ],
    decks: [
      {
        id: 'd1',
        name: 'Biology & Neuroscience',
        subject: 'Science',
        cards: [
          {
            id: 'c1',
            front: 'What is the powerhouse organelle responsible for aerobic ATP synthesis?',
            back: 'Mitochondria — specifically via oxidative phosphorylation across the inner mitochondrial membrane.',
            hint: 'Has its own circular DNA',
            mastery: 'good',
          },
          {
            id: 'c2',
            front: 'What is the difference between active recall and passive re-reading?',
            back: 'Active recall forces your brain to retrieve information from memory, strengthening synaptic pathways far more effectively than re-reading.',
            hint: 'Flashcards use this principle',
            mastery: 'easy',
          },
          {
            id: 'c3',
            front: 'Which neurotransmitter is primarily linked with reward prediction and motivation?',
            back: 'Dopamine, synthesized in regions such as the substantia nigra and ventral tegmental area (VTA).',
            hint: 'Starts with D',
            mastery: 'new',
          },
        ],
      },
      {
        id: 'd2',
        name: 'Vocabulaire Français ↔ English',
        subject: 'Languages',
        cards: [
          {
            id: 'c4',
            front: 'L’échéance (f.)',
            back: 'Deadline / due date (e.g., "respecter une échéance").',
            hint: 'Calendar & tasks word',
            mastery: 'new',
          },
          {
            id: 'c5',
            front: 'Approfondir',
            back: 'To deepen / to study in greater depth.',
            hint: 'Root: profond (deep)',
            mastery: 'good',
          },
        ],
      },
    ],
    events: [
      {
        id: 'e1',
        title: 'Biology Seminar & Lab',
        date: today,
        time: '14:00',
        category: 'study',
        notes: 'Bring chapter 4 summary and lab notebook.',
      },
      {
        id: 'e2',
        title: 'Essay Draft Deadline',
        date: tomorrow,
        time: '17:00',
        category: 'deadline',
        notes: 'Upload final PDF before 5 PM.',
      },
      {
        id: 'e3',
        title: 'Calculus Midterm Exam',
        date: inThreeDays,
        time: '10:00',
        category: 'exam',
        notes: 'Room B-204 · Integrals & series.',
      },
    ],
  };
}

function stateKeyFor(ownerId) {
  return `${STATE_KEY}::${ownerId || 'guest'}`;
}

export function loadState(ownerId = 'guest') {
  try {
    let raw = localStorage.getItem(stateKeyFor(ownerId));
    // Seamless migration from legacy single-user key for guest
    if (!raw && ownerId === 'guest') {
      raw = localStorage.getItem(STATE_KEY);
    }
    if (!raw) return createDefaultState();
    const parsed = JSON.parse(raw);
    const defaults = createDefaultState();
    return {
      ...defaults,
      ...parsed,
      profile: { ...defaults.profile, ...(parsed.profile || {}) },
      music: { ...defaults.music, ...(parsed.music || {}) },
    };
  } catch {
    return createDefaultState();
  }
}

export function saveState(state, ownerId = 'guest') {
  try {
    localStorage.setItem(stateKeyFor(ownerId), JSON.stringify(state));
  } catch (err) {
    console.warn('Could not save state to localStorage', err);
  }
}

/* ---------------- Account Authentication (Salted SHA-256) ---------------- */

function loadAccounts() {
  try {
    return JSON.parse(localStorage.getItem(ACCOUNTS_KEY) || '[]');
  } catch {
    return [];
  }
}

function saveAccounts(accounts) {
  localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
}

async function hashPassword(password, salt) {
  const input = `${salt}::${password}`;
  if (window.crypto?.subtle) {
    const buf = new TextEncoder().encode(input);
    const digest = await window.crypto.subtle.digest('SHA-256', buf);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  // Fallback hash if SubtleCrypto unavailable in non-secure context
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(16).padStart(8, '0');
}

function generateSalt() {
  if (window.crypto?.getRandomValues) {
    const arr = new Uint8Array(12);
    window.crypto.getRandomValues(arr);
    return Array.from(arr, (b) => b.toString(16).padStart(2, '0')).join('');
  }
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

export function getActiveSession() {
  try {
    const raw = localStorage.getItem(SESSION_KEY) || sessionStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const { userId } = JSON.parse(raw);
    const accounts = loadAccounts();
    return accounts.find((a) => a.id === userId) || null;
  } catch {
    return null;
  }
}

export function setActiveSession(userId, remember = true) {
  localStorage.removeItem(SESSION_KEY);
  sessionStorage.removeItem(SESSION_KEY);
  if (!userId) return;
  const payload = JSON.stringify({ userId, signedInAt: Date.now() });
  if (remember) localStorage.setItem(SESSION_KEY, payload);
  else sessionStorage.setItem(SESSION_KEY, payload);
}

export async function registerAccount({ name, identifier, password, importState = null, importPhotos = [] }) {
  const cleanId = String(identifier || '').trim().toLowerCase();
  const cleanName = String(name || '').trim();
  if (!cleanName) throw new Error('Please enter your name.');
  if (cleanId.length < 3) throw new Error('Email or username must be at least 3 characters.');
  if (String(password || '').length < 6) throw new Error('Password must be at least 6 characters.');

  const accounts = loadAccounts();
  if (accounts.some((a) => a.identifier === cleanId)) {
    throw new Error('An account with this email/username already exists.');
  }

  const salt = generateSalt();
  const passwordHash = await hashPassword(password, salt);
  const account = {
    id: `u-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    name: cleanName,
    identifier: cleanId,
    salt,
    passwordHash,
    createdAt: Date.now(),
  };

  accounts.push(account);
  saveAccounts(accounts);

  const initialState = importState ? JSON.parse(JSON.stringify(importState)) : createDefaultState();
  initialState.profile = { ...initialState.profile, name: cleanName };
  saveState(initialState, account.id);

  if (importPhotos && importPhotos.length > 0) {
    for (const p of importPhotos) {
      await savePhotoRecord({ ...p, id: `${account.id}-${p.id}`, ownerId: account.id });
    }
  }

  setActiveSession(account.id, true);
  return account;
}

export async function loginAccount({ identifier, password, remember = true }) {
  const cleanId = String(identifier || '').trim().toLowerCase();
  const accounts = loadAccounts();
  const account = accounts.find((a) => a.identifier === cleanId);
  if (!account) {
    throw new Error('No account found with that email or username.');
  }
  const hash = await hashPassword(password, account.salt);
  if (hash !== account.passwordHash) {
    throw new Error('Incorrect password. Please try again.');
  }
  setActiveSession(account.id, remember);
  return account;
}

export function logoutAccount() {
  setActiveSession(null);
}

/* ---------------- IndexedDB Photo Store ---------------- */

function openPhotoDB() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

function defaultPhotos(ownerId = 'guest') {
  const prefix = ownerId === 'guest' ? 'starter' : `${ownerId}-starter`;
  return [
    {
      id: `${prefix}-1`,
      ownerId,
      caption: 'Golden Hour Study Desk',
      date: getTodayISO(),
      style: 'polaroid',
      dataUrl: makeArtSvgDataUrl(['#e6b89c', '#f5e1ce', '#6c4f3d', '#fff3d1'], 'Warm Library'),
    },
    {
      id: `${prefix}-2`,
      ownerId,
      caption: 'Quiet Mountain Morning',
      date: getTodayISO(),
      style: 'arch',
      dataUrl: makeArtSvgDataUrl(['#a8c8b5', '#e4efe7', '#355c47', '#f7f3cf'], 'Calm Focus'),
    },
    {
      id: `${prefix}-3`,
      ownerId,
      caption: 'Midnight Lo-Fi Horizon',
      date: getTodayISO(),
      style: 'polaroid',
      dataUrl: makeArtSvgDataUrl(['#232c4b', '#524b75', '#171c2e', '#f2b872'], 'Late Night Study'),
    },
  ];
}

export async function loadAllPhotos(ownerId = 'guest') {
  try {
    const db = await openPhotoDB();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.getAll();
      req.onsuccess = async () => {
        const all = req.result || [];
        const items = all.filter((p) => (p.ownerId || 'guest') === ownerId);
        if (items.length === 0) {
          const starters = defaultPhotos(ownerId);
          for (const p of starters) {
            await savePhotoRecord(p);
          }
          resolve(starters);
        } else {
          items.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
          resolve(items);
        }
      };
      req.onerror = () => reject(req.error);
    });
  } catch {
    return defaultPhotos(ownerId);
  }
}

export async function savePhotoRecord(photo) {
  const db = await openPhotoDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put({
      ...photo,
      ownerId: photo.ownerId || 'guest',
      createdAt: photo.createdAt || Date.now(),
    });
    tx.oncomplete = () => resolve(true);
    tx.onerror = () => reject(tx.error);
  });
}

export async function deletePhotoRecord(id) {
  const db = await openPhotoDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).delete(id);
    tx.oncomplete = () => resolve(true);
    tx.onerror = () => reject(tx.error);
  });
}

/* ---------------- Music URL Parser (YouTube & Spotify) ---------------- */

export function parseMusicUrl(rawInput) {
  const urlStr = (rawInput || '').trim();
  if (!urlStr) return null;

  // Spotify
  if (urlStr.includes('spotify.com')) {
    const match = urlStr.match(/open\.spotify\.com\/(?:intl-[a-z]+\/)?(track|playlist|album|episode|show)\/([A-Za-z0-9]+)/i);
    if (match) {
      const [, kind, id] = match;
      return {
        source: 'spotify',
        title: `Spotify ${kind[0].toUpperCase() + kind.slice(1)}`,
        embedUrl: `https://open.spotify.com/embed/${kind}/${id}?utm_source=generator`,
      };
    }
    return null;
  }

  // YouTube playlist or video
  try {
    const url = new URL(urlStr.startsWith('http') ? urlStr : `https://${urlStr}`);
    const listId = url.searchParams.get('list');
    let videoId = url.searchParams.get('v');

    if (!videoId && url.hostname.includes('youtu.be')) {
      videoId = url.pathname.replace(/^\//, '').split('/')[0];
    }
    if (!videoId && url.pathname.includes('/embed/')) {
      videoId = url.pathname.split('/embed/')[1]?.split('/')[0];
    }
    if (!videoId && url.pathname.includes('/live/')) {
      videoId = url.pathname.split('/live/')[1]?.split('/')[0];
    }

    if (videoId) {
      const listPart = listId ? `&list=${encodeURIComponent(listId)}` : '';
      return {
        source: 'youtube',
        title: 'Custom YouTube Stream',
        embedUrl: `https://www.youtube.com/embed/${encodeURIComponent(videoId)}?rel=0${listPart}`,
      };
    }
    if (listId) {
      return {
        source: 'youtube',
        title: 'Custom YouTube Playlist',
        embedUrl: `https://www.youtube.com/embed/videoseries?list=${encodeURIComponent(listId)}`,
      };
    }
  } catch {
    // Allow raw 11-char YouTube video ID
    if (/^[A-Za-z0-9_-]{11}$/.test(urlStr)) {
      return {
        source: 'youtube',
        title: 'Custom YouTube Video',
        embedUrl: `https://www.youtube.com/embed/${urlStr}?rel=0`,
      };
    }
  }

  return null;
}
