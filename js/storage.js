/* ==========================================================================
   Storage, IndexedDB Photo Store, Curated Defaults & EN / FR / AR i18n
   ========================================================================== */

const STATE_KEY = 'study_with_me_state_v2';
const LEGACY_KEY = 'maison_etude_state_v1';
const DB_NAME = 'maison_etude_photos_db';
const STORE_NAME = 'photos';

export const I18N = {
  en: {
    siteBrand: 'www.studywithme',
    brandSubtitle: 'your cozy study desk',
    goodMorning: 'Good morning',
    goodAfternoon: 'Good afternoon',
    goodEvening: 'Good evening',
    focusSession: 'Focus',
    tidyLayout: 'Align Grid',
    snapGrid: 'Snap Grid',
    tourBtn: 'Guide',
    newWindowBtn: '+ My Window',
    navWallpaper: 'Background',
    navTasks: 'Tasks & Time',
    navNotes: 'Notes',
    navFlashcards: 'Flashcards',
    navCalendar: 'Calendar',
    navMusic: 'Music · YT & Spotify',
    connectSpotify: 'Connect Spotify',
    connectYoutube: 'Connect YouTube',
    savePlaylist: 'Save to My List',
    myLibrary: 'My Saved',
    loadTrack: 'Load',
    today: 'Today',
    all: 'All',
    completed: 'Done',
    plannedTime: 'Planned',
    loggedTime: 'Logged',
    startFocus: 'Focus',
    high: 'High',
    medium: 'Medium',
    low: 'Low',
    taskTitlePh: 'Add a task (e.g. Math Ch. 4)...',
    startTimeLabel: 'Start time',
    durationLabel: 'Minutes',
    priorityLabel: 'Priority',
    newNote: 'New',
    pin: 'Pin',
    exportMd: 'Export .md',
    delete: 'Delete',
    studyMode: 'Study',
    manageCards: 'Edit',
    question: 'Question',
    answer: 'Answer',
    tapToFlip: 'Click or press Space to flip',
    again: 'Hard',
    good: 'Medium',
    easy: 'Easy',
    shuffle: 'Shuffle',
    addCard: 'New Card',
    createFolder: 'Create Folder',
    fcGroups: 'Groups',
    fcAll: 'All',
    fcCompletedToday: 'completed today',
    fcNewCardTitle: 'Add a Card',
    fcNewFolderTitle: 'Add a New Folder',
    fcFolderNameLabel: 'Folder Name',
    fcFolderNamePh: 'e.g. Chapter 1 — Genetics',
    fcColorLabel: 'Choose Color',
    fcSubjectLabel: 'Select Subject',
    fcSelectSubjectPh: 'Select subject...',
    fcFrontLabel: 'Front - Question',
    fcFrontPh: 'What do you want to remember?',
    fcBackLabel: 'Back - Answer',
    fcBackPh: 'The answer you want to recall',
    fcHintPh: 'Optional memory hint...',
    fcNewBadge: 'New',
    fcHowTitle: 'How do flashcards work?',
    fcHowSub: 'Three quick steps. We manage the schedule, you just review.',
    fcHow1Title: 'Flip the card',
    fcHow1Body: 'Try to recall the answer first, then flip the card to verify.',
    fcHow2Title: 'Rate yourself',
    fcHow2Body: 'Be honest: did the answer come easily?',
    fcHow3Title: 'We schedule the next review',
    fcHow3Body: 'Hard cards come back sooner, easy ones come back later.',
    fcSoon: 'Soon',
    fcLater: 'Later',
    fcStartBtn: 'Start',
    fcNoCards: 'No cards to review yet.',
    fcCreateBtn: 'Create',
    fcAddBtn: 'Add',
    eventTitlePh: 'New event (e.g. Exam)...',
    exam: 'Exam',
    study: 'Study',
    deadline: 'Deadline',
    personal: 'Personal',
    noEventsDay: 'Nothing scheduled yet.',
    wallpaperTitle: 'Desktop Background',
    uploadWallpaper: 'Upload Your Photo',
    bgDimLabel: 'Screen Dim',
    bgBlurLabel: 'Backdrop Blur',
    bgClearBtn: 'Theme Only',
    yourNamePh: 'Your name...',
    signIn: 'Sign In',
    signUp: 'Create Account',
    signOut: 'Sign Out',
    saved: 'Saved',
    authSubtitle: 'Sign in to save your windows, notes, flashcards, tasks, calendar, and background photo across devices.',
    emailOrUser: 'Email',
    password: 'Password',
    confirmPassword: 'Confirm Password',
    displayName: 'Display Name',
    importGuestData: 'Save my current desk into this cloud account',
    continueGuest: 'Continue as Guest',
    exportBackup: 'Download Backup (.json)',
    importBackup: 'Restore Backup',
    localSyncNote: 'Cloud Sync active with Supabase — your workspace syncs automatically across your devices.',
    syncNow: 'Sync Now',
    createWindowTitle: 'Create Your Own Window',
    createWindowSub: 'Add a custom movable window to your study desktop.',
    winTitleLabel: 'Window Title',
    winTitlePh: 'e.g. Exam Countdown, Formulas, Checklist...',
    winTypeLabel: 'Window Type',
    typeNote: 'Sticky Note',
    typeChecklist: 'Checklist',
    typeCountdown: 'Goal Countdown',
    typeEmbed: 'Web / Embed URL',
    winColorLabel: 'Accent Color',
    winTargetDateLabel: 'Target Date',
    winEmbedUrlLabel: 'Embed URL (YouTube, Spotify, etc.)',
    createBtn: 'Create Window',
    cancel: 'Cancel',
    next: 'Next',
    back: 'Back',
    skip: 'Skip',
    finish: 'Start Studying',
    resetLayoutToast: 'Windows arranged neatly',
    tourSteps: [
      {
        title: 'Welcome to www.studywithme ✨',
        body: 'Everything you need to study lives on one glowing desktop screen: timed tasks, notes, 3D flashcards, calendar, YouTube & Spotify music, and your own background photo.',
        target: '.desktop-topbar',
      },
      {
        title: 'Move & Resize Any Window',
        body: 'Drag any window by its top bar to place it anywhere. Drag the bottom-right corner to resize it, click ⤢ to expand full-screen, or click "Arrange" in the top bar to snap everything neatly.',
        target: '#win-tasks',
      },
      {
        title: 'Create Your Own Windows',
        body: 'Click "+ My Window" in the bottom dock to add your own Sticky Notes, Checklists, Exam Countdowns, or custom Embed windows!',
        target: '#dockNewWinBtn',
      },
      {
        title: 'Your Photo as the Screen Background',
        body: 'Open the Background window (🖼️) to upload your own photo as the full-screen wallpaper behind all your glowing glass windows, with dim & blur controls.',
        target: '[data-dock-win="win-wallpaper"]',
      },
      {
        title: 'Music (YouTube, Spotify & Ambient)',
        body: 'Paste any YouTube or Spotify link or pick a preset station. Layer offline Rain, Brown Noise, Fire, or Wind sounds right underneath.',
        target: '#win-music',
      },
      {
        title: 'Save Everything to Your Account ☁️',
        body: 'Click Sign In in the top bar to create a free Supabase cloud account — your custom windows, notes, flashcards, tasks, calendar, and background photo sync everywhere!',
        target: '#accountBtn',
      },
    ],
  },
  fr: {
    siteBrand: 'www.studywithme',
    brandSubtitle: 'votre bureau d’étude',
    goodMorning: 'Bonjour',
    goodAfternoon: 'Bon après-midi',
    goodEvening: 'Bonsoir',
    focusSession: 'Focus',
    tidyLayout: 'Aligner Grille',
    snapGrid: 'Grille',
    tourBtn: 'Guide',
    newWindowBtn: '+ Ma Fenêtre',
    navWallpaper: 'Fond d’écran',
    navTasks: 'Tâches & Chrono',
    navNotes: 'Notes',
    navFlashcards: 'Flashcards',
    navCalendar: 'Calendrier',
    navMusic: 'Musique · YT & Spotify',
    connectSpotify: 'Connecter Spotify',
    connectYoutube: 'Connecter YouTube',
    savePlaylist: 'Enregistrer',
    myLibrary: 'Mes Favoris',
    loadTrack: 'Charger',
    today: 'Auj.',
    all: 'Tout',
    completed: 'Fait',
    plannedTime: 'Prévu',
    loggedTime: 'Chrono',
    startFocus: 'Focus',
    high: 'Haute',
    medium: 'Moyenne',
    low: 'Basse',
    taskTitlePh: 'Ajouter une tâche (ex. Maths Ch. 4)...',
    startTimeLabel: 'Heure',
    durationLabel: 'Minutes',
    priorityLabel: 'Priorité',
    newNote: 'Nouveau',
    pin: 'Épingler',
    exportMd: 'Exporter .md',
    delete: 'Supprimer',
    studyMode: 'Réviser',
    manageCards: 'Éditer',
    question: 'Question',
    answer: 'Réponse',
    tapToFlip: 'Cliquez ou Espace pour retourner',
    again: 'Difficile',
    good: 'Moyen',
    easy: 'Facile',
    shuffle: 'Mélanger',
    addCard: 'Nouvelle carte',
    createFolder: 'Créer un dossier',
    fcGroups: 'Groupes',
    fcAll: 'Toutes',
    fcCompletedToday: 'terminées aujourd’hui',
    fcNewCardTitle: 'Ajouter une carte',
    fcNewFolderTitle: 'Ajouter un nouveau dossier',
    fcFolderNameLabel: 'Nom du dossier',
    fcFolderNamePh: 'ex. Chapitre 1 — Génétique',
    fcColorLabel: 'Choisir la couleur',
    fcSubjectLabel: 'Sélectionnez la matière',
    fcSelectSubjectPh: 'Sélectionnez la matière',
    fcFrontLabel: 'Recto - Question',
    fcFrontPh: 'Que veux-tu retenir ?',
    fcBackLabel: 'Verso - Réponse',
    fcBackPh: 'La réponse que vous souhaitez retrouver',
    fcHintPh: 'Indice facultatif...',
    fcNewBadge: 'Nouveau',
    fcHowTitle: 'Comment fonctionnent les flashcards ?',
    fcHowSub: 'Trois étapes rapides. Nous gérons le calendrier, tu n’as plus qu’à réviser.',
    fcHow1Title: 'Retourne la carte',
    fcHow1Body: 'Essaie d’abord de retrouver la réponse, puis retourne la carte pour vérifier.',
    fcHow2Title: 'Évalue-toi',
    fcHow2Body: 'Sois honnête : la réponse est-elle venue facilement ?',
    fcHow3Title: 'On programme la suite',
    fcHow3Body: 'Les cartes difficiles reviennent plus vite, les faciles plus tard.',
    fcSoon: 'Bientôt',
    fcLater: 'Plus tard',
    fcStartBtn: 'Commencer',
    fcNoCards: 'Aucune carte à réviser pour l’instant.',
    fcCreateBtn: 'Créer',
    fcAddBtn: 'Ajouter',
    eventTitlePh: 'Événement (ex. Examen)...',
    exam: 'Examen',
    study: 'Révision',
    deadline: 'Échéance',
    personal: 'Personnel',
    noEventsDay: 'Rien de prévu pour ce jour.',
    wallpaperTitle: 'Fond d’écran du bureau',
    uploadWallpaper: 'Importer votre photo',
    bgDimLabel: 'Luminosité',
    bgBlurLabel: 'Flou arrière-plan',
    bgClearBtn: 'Thème seul',
    yourNamePh: 'Votre prénom...',
    signIn: 'Connexion',
    signUp: 'Créer un compte',
    signOut: 'Déconnexion',
    saved: 'Enregistré',
    authSubtitle: 'Connectez-vous pour sauvegarder vos fenêtres, notes, flashcards, tâches, calendrier et fond d’écran partout.',
    emailOrUser: 'Adresse email',
    password: 'Mot de passe',
    confirmPassword: 'Confirmer le mot de passe',
    displayName: 'Prénom / Nom',
    importGuestData: 'Garder mon bureau actuel dans ce compte cloud',
    continueGuest: 'Continuer en invité',
    exportBackup: 'Télécharger sauvegarde (.json)',
    importBackup: 'Importer sauvegarde',
    localSyncNote: 'Synchronisation Cloud Supabase active — votre bureau est sauvegardé sur tous vos appareils.',
    syncNow: 'Synchroniser',
    createWindowTitle: 'Créer votre propre fenêtre',
    createWindowSub: 'Ajoutez une fenêtre personnalisée déplaçable sur votre bureau.',
    winTitleLabel: 'Titre de la fenêtre',
    winTitlePh: 'ex. Compte à rebours Bac, Formules, Checklist...',
    winTypeLabel: 'Type de fenêtre',
    typeNote: 'Note rapide',
    typeChecklist: 'Liste à cocher',
    typeCountdown: 'Compte à rebours',
    typeEmbed: 'Lien Web / Embed',
    winColorLabel: 'Couleur',
    winTargetDateLabel: 'Date cible',
    winEmbedUrlLabel: 'URL Embed (YouTube, Spotify, etc.)',
    createBtn: 'Créer la fenêtre',
    cancel: 'Annuler',
    next: 'Suivant',
    back: 'Retour',
    skip: 'Passer',
    finish: 'Commencer',
    resetLayoutToast: 'Fenêtres rangées proprement',
    tourSteps: [
      {
        title: 'Bienvenue sur www.studywithme ✨',
        body: 'Tout votre espace d’étude est sur un seul écran lumineux : tâches horaires, notes, flashcards 3D, calendrier, YouTube & Spotify et votre photo en fond d’écran.',
        target: '.desktop-topbar',
      },
      {
        title: 'Déplacez et redimensionnez chaque fenêtre',
        body: 'Glissez la barre supérieure d’une fenêtre pour la déplacer, tirez le coin bas-droit pour changer sa taille, ou cliquez sur « Organiser » pour tout aligner.',
        target: '#win-tasks',
      },
      {
        title: 'Créez vos propres fenêtres',
        body: 'Cliquez sur « + Ma Fenêtre » dans la barre du bas pour ajouter vos propres Notes, Checklists, Comptes à rebours d’examen ou pages intégrées !',
        target: '#dockNewWinBtn',
      },
      {
        title: 'Votre photo en fond d’écran',
        body: 'Ouvrez « Fond d’écran » (🖼️) dans le dock pour importer votre propre photo comme fond d’écran complet avec réglage de flou et luminosité.',
        target: '[data-dock-win="win-wallpaper"]',
      },
      {
        title: 'Musique YouTube, Spotify et Ambiances',
        body: 'Collez n’importe quel lien YouTube ou Spotify et mixez des sons hors-ligne (pluie, cheminée, vent, bruit brun).',
        target: '#win-music',
      },
      {
        title: 'Sauvegarde Cloud automatique ☁️',
        body: 'Connectez-vous en haut à droite avec votre compte Supabase pour retrouver vos fenêtres, notes, flashcards, tâches et fond d’écran sur tous vos appareils !',
        target: '#accountBtn',
      },
    ],
  },
  ar: {
    siteBrand: 'www.studywithme',
    brandSubtitle: 'مكتبك الهادئ للدراسة',
    goodMorning: 'صباح الخير',
    goodAfternoon: 'مساء الخير',
    goodEvening: 'مساء النور',
    focusSession: 'تركيز',
    tidyLayout: 'محاذاة للشبكة',
    snapGrid: 'شبكة',
    tourBtn: 'شرح',
    newWindowBtn: '+ نافذتي',
    navWallpaper: 'خلفية الشاشة',
    navTasks: 'المهام والوقت',
    navNotes: 'الملاحظات',
    navFlashcards: 'البطاقات',
    navCalendar: 'التقويم',
    navMusic: 'موسيقى · يوتيوب وسبوتيفاي',
    connectSpotify: 'ربط سبوتيفاي',
    connectYoutube: 'ربط يوتيوب',
    savePlaylist: 'حفظ في قائمتي',
    myLibrary: 'مفضلاتي',
    loadTrack: 'تشغيل',
    today: 'اليوم',
    all: 'الكل',
    completed: 'مكتمل',
    plannedTime: 'المخطط',
    loggedTime: 'المنجز',
    startFocus: 'تركيز',
    high: 'عالية',
    medium: 'متوسطة',
    low: 'منخفضة',
    taskTitlePh: 'أضف مهمة (مثال: مراجعة رياضيات)...',
    startTimeLabel: 'الوقت',
    durationLabel: 'دقائق',
    priorityLabel: 'الأولوية',
    newNote: 'جديد',
    pin: 'تثبيت',
    exportMd: 'تصدير .md',
    delete: 'حذف',
    studyMode: 'مراجعة',
    manageCards: 'تعديل',
    question: 'السؤال',
    answer: 'الإجابة',
    tapToFlip: 'انقر أو اضغط المسافة للقلب',
    again: 'صعب',
    good: 'متوسط',
    easy: 'سهل',
    shuffle: 'خلط',
    addCard: 'بطاقة جديدة',
    createFolder: 'إنشاء مجلد',
    fcGroups: 'المجموعات',
    fcAll: 'الكل',
    fcCompletedToday: 'مكتملة اليوم',
    fcNewCardTitle: 'إضافة بطاقة',
    fcNewFolderTitle: 'إضافة مجلد جديد',
    fcFolderNameLabel: 'اسم المجلد',
    fcFolderNamePh: 'مثال: الفصل الأول — الوراثة',
    fcColorLabel: 'اختر اللون',
    fcSubjectLabel: 'اختر المادة',
    fcSelectSubjectPh: 'اختر المادة...',
    fcFrontLabel: 'الوجه - السؤال',
    fcFrontPh: 'ماذا تريد أن تتذكر؟',
    fcBackLabel: 'الخلف - الإجابة',
    fcBackPh: 'الإجابة التي تريد تذكرها',
    fcHintPh: 'تلميح اختياري...',
    fcNewBadge: 'جديد',
    fcHowTitle: 'كيف تعمل بطاقات المراجعة؟',
    fcHowSub: 'ثلاث خطوات سريعة. نحن ننظم الجدول وأنت تراجع فقط.',
    fcHow1Title: 'اقلب البطاقة',
    fcHow1Body: 'حاول تذكر الإجابة أولاً، ثم اقلب البطاقة للتحقق.',
    fcHow2Title: 'قيّم نفسك',
    fcHow2Body: 'كن صادقاً: هل تذكرت الإجابة بسهولة؟',
    fcHow3Title: 'نبرمج المراجعة القادمة',
    fcHow3Body: 'البطاقات الصعبة تعود أسرع، والسهلة تعود لاحقاً.',
    fcSoon: 'قريباً',
    fcLater: 'لاحقاً',
    fcStartBtn: 'ابدأ الآن',
    fcNoCards: 'لا توجد بطاقات للمراجعة بعد.',
    fcCreateBtn: 'إنشاء',
    fcAddBtn: 'إضافة',
    eventTitlePh: 'حدث جديد (مثال: امتحان)...',
    exam: 'امتحان',
    study: 'مراجعة',
    deadline: 'موعد نهائي',
    personal: 'شخصي',
    noEventsDay: 'لا توجد مواعيد لهذا اليوم.',
    wallpaperTitle: 'خلفية الشاشة',
    uploadWallpaper: 'رفع صورتك كخلفية',
    bgDimLabel: 'تعتيم الخلفية',
    bgBlurLabel: 'ضبابية الخلفية',
    bgClearBtn: 'بدون صورة',
    yourNamePh: 'اسمك...',
    signIn: 'تسجيل الدخول',
    signUp: 'إنشاء حساب',
    signOut: 'تسجيل الخروج',
    saved: 'تم الحفظ',
    authSubtitle: 'سجّل دخولك لحفظ نوافذك وملاحظاتك وبطاقاتك ومهامك وتقويمك وخلفية شاشتك على جميع أجهزتك.',
    emailOrUser: 'البريد الإلكتروني',
    password: 'كلمة المرور',
    confirmPassword: 'تأكيد كلمة المرور',
    displayName: 'الاسم',
    importGuestData: 'حفظ مكتبي الحالي داخل هذا الحساب السحابي',
    continueGuest: 'المتابعة كضيف',
    exportBackup: 'تنزيل نسخة احتياطية (.json)',
    importBackup: 'استعادة نسخة احتياطية',
    localSyncNote: 'المزامنة السحابية عبر Supabase مفعّلة — يتم حفظ مكتبك تلقائياً على جميع أجهزتك.',
    syncNow: 'مزامنة الآن',
    createWindowTitle: 'أنشئ نافذتك الخاصة',
    createWindowSub: 'أضف نافذة مخصصة يمكنك تحريكها وتكبيرها على شاشة الدراسة.',
    winTitleLabel: 'عنوان النافذة',
    winTitlePh: 'مثال: عد تنازلي للامتحان، ملخصات، قائمة...',
    winTypeLabel: 'نوع النافذة',
    typeNote: 'ملاحظة سريعة',
    typeChecklist: 'قائمة مهام',
    typeCountdown: 'عد تنازلي لهدف',
    typeEmbed: 'رابط ويب / تضمين',
    winColorLabel: 'اللون',
    winTargetDateLabel: 'التاريخ المستهدف',
    winEmbedUrlLabel: 'رابط التضمين (يوتيوب، سبوتيفاي...)',
    createBtn: 'إنشاء النافذة',
    cancel: 'إلغاء',
    next: 'التالي',
    back: 'السابق',
    skip: 'تخطي',
    finish: 'ابدأ الدراسة',
    resetLayoutToast: 'تم ترتيب النوافذ بنظام',
    tourSteps: [
      {
        title: 'مرحباً بك في www.studywithme ✨',
        body: 'كل ما تحتاجه للدراسة على شاشة واحدة مريحة: مهام مؤقتة، ملاحظات، بطاقات مراجعة، تقويم، موسيقى يوتيوب وسبوتيفاي، وخلفية شاشة من صورتك.',
        target: '.desktop-topbar',
      },
      {
        title: 'حرّك وغيّر حجم أي نافذة',
        body: 'اسحب أي نافذة من شريطها العلوي لوضعها أينما تريد، واسحب الزاوية السفلية لتغيير حجمها، أو اضغط «ترتيب» لإعادة تنظيمها فوراً.',
        target: '#win-tasks',
      },
      {
        title: 'اصنع نافذتك الخاصة',
        body: 'اضغط على «+ نافذتي» في الشريط السفلي لإضافة ملاحظة سريعة، قائمة مهام، عد تنازلي لامتحان، أو نافذة رابط مخصصة!',
        target: '#dockNewWinBtn',
      },
      {
        title: 'صورتك كخلفية للشاشة',
        body: 'افتح «خلفية الشاشة» (🖼️) من الشريط السفلي لرفع صورتك الخاصة وتعيينها كخلفية كاملة خلف النوافذ الزجاجية مع التحكم بالضبابية والإضاءة.',
        target: '[data-dock-win="win-wallpaper"]',
      },
      {
        title: 'موسيقى يوتيوب وسبوتيفاي وأصوات هادئة',
        body: 'ألصق أي رابط من يوتيوب أو سبوتيفاي، وامزج أصوات المطر والمدفأة والنسيم للتركيز التام.',
        target: '#win-music',
      },
      {
        title: 'احفظ عملك سحابياً ☁️',
        body: 'اضغط «تسجيل الدخول» في الشريط العلوي لحفظ ملاحظاتك وبطاقاتك ونوافذك وخلفيتك على سحابة Supabase والوصول إليها من أي جهاز!',
        target: '#accountBtn',
      },
    ],
  },
};

export const FLASHCARD_SUBJECTS = [
  'SVT',
  'Français',
  'Chimie',
  'Physique',
  'Mathématiques',
  'Anglais',
  'عربية',
  'فلسفة',
  'Espagnol',
  'Histoire-Géo',
  'Informatique',
  'نصائح و توجيه',
];

export const FOLDER_COLORS = [
  { id: 'sky', hex: '#4ea8ff', label: 'Sky Blue' },
  { id: 'rose', hex: '#e85a81', label: 'Rose Pink' },
  { id: 'mint', hex: '#4fd1a5', label: 'Emerald Mint' },
  { id: 'amber', hex: '#f5a642', label: 'Amber Gold' },
  { id: 'violet', hex: '#9b7bff', label: 'Violet' },
  { id: 'coral', hex: '#ff6f61', label: 'Coral' },
  { id: 'cyan', hex: '#38d2e0', label: 'Cyan' },
  { id: 'indigo', hex: '#6c84ff', label: 'Indigo' },
];

export const MUSIC_PRESETS = {
  youtube: [
    {
      id: 'yt-lofi',
      title: 'Lofi Girl — Beats to Study',
      embedUrl: 'https://www.youtube.com/embed/jfKfPfyJRdk?rel=0',
    },
    {
      id: 'yt-piano',
      title: 'Ghibli Piano Study',
      embedUrl: 'https://www.youtube.com/embed/HGl75kurxok?rel=0',
    },
    {
      id: 'yt-jazz',
      title: 'Rainy Café Jazz',
      embedUrl: 'https://www.youtube.com/embed/DSGyEsJ17cI?rel=0',
    },
    {
      id: 'yt-classical',
      title: 'Classical Focus',
      embedUrl: 'https://www.youtube.com/embed/4Tr0otuiQuU?rel=0',
    },
  ],
  spotify: [
    {
      id: 'sp-lofi',
      title: 'Lofi Beats',
      embedUrl: 'https://open.spotify.com/embed/playlist/37i9dQZF1DWWQRwui0ExPn?utm_source=generator',
    },
    {
      id: 'sp-focus',
      title: 'Deep Focus',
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
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 760">
    <defs>
      <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${c1}"/>
        <stop offset="100%" stop-color="${c2}"/>
      </linearGradient>
    </defs>
    <rect width="1200" height="760" fill="url(#sky)"/>
    <circle cx="880" cy="210" r="110" fill="${sun}" opacity="0.88"/>
    <path d="M0 510 Q280 375 560 460 T1200 420 L1200 760 L0 760 Z" fill="${c3}" opacity="0.7"/>
    <path d="M0 590 Q350 490 710 560 T1200 540 L1200 760 L0 760 Z" fill="${c3}"/>
    <text x="64" y="705" font-family="Georgia,serif" font-size="24" fill="rgba(255,255,255,0.65)">${label}</text>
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
    theme: 'midnight',
    glow: 'radiant',
    lang: 'en',
    tourSeen: false,
    profile: {
      name: 'Study Desk',
      motto: 'Steady focus, calm mind.',
      wallpaperPhotoId: 'starter-3',
      wallpaperDim: 0.42,
      wallpaperBlur: 4,
    },
    windowLayout: null, // Computed neatly on first render, then persisted on drag/resize!
    snapToGrid: true,
    customWindows: [],
    music: {
      source: 'youtube',
      title: MUSIC_PRESETS.youtube[0].title,
      embedUrl: MUSIC_PRESETS.youtube[0].embedUrl,
      savedTracks: [],
      spotifyConnected: false,
      youtubeConnected: false,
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
        title: 'Review 15 Flashcards',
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
        title: 'Practice Calculus Problems',
        date: today,
        startTime: '15:00',
        durationMin: 50,
        subject: 'Math',
        priority: 'high',
        completed: false,
        elapsedSec: 0,
      },
    ],
    notes: [
      {
        id: 'n1',
        title: 'Cellular Respiration — Summary',
        tag: 'Biology',
        pinned: true,
        updatedAt: Date.now() - 3600000,
        content:
`# Cellular Respiration

- **Glycolysis** (Cytoplasm): 2 ATP + 2 NADH
- **Krebs Cycle** (Mitochondrial matrix): CO2 + NADH + FADH2
- **Oxidative Phosphorylation**: ~28-32 ATP

> Oxygen is the final electron acceptor!`,
      },
      {
        id: 'n2',
        title: 'Weekly Study Goals',
        tag: 'Plan',
        pinned: false,
        updatedAt: Date.now() - 86400000,
        content:
`- [x] Set up www.studywithme desk
- [ ] Finish chapter summaries
- [ ] Review all flashcard decks`,
      },
    ],
    decks: [
      {
        id: 'd1',
        name: 'Biologie & SVT',
        subject: 'SVT',
        color: '#4fd1a5',
        cards: [
          {
            id: 'c1',
            front: 'What organelle produces most aerobic ATP?',
            back: 'Mitochondria — via oxidative phosphorylation.',
            hint: 'Has its own circular DNA',
            mastery: 'new',
          },
          {
            id: 'c2',
            front: 'Why does active recall beat re-reading?',
            back: 'Retrieving answers from memory strengthens neural pathways far more effectively.',
            hint: 'Flashcards use this',
            mastery: 'easy',
          },
          {
            id: 'c3',
            front: 'Which neurotransmitter drives motivation and reward prediction?',
            back: 'Dopamine.',
            hint: 'Starts with D',
            mastery: 'new',
          },
        ],
      },
      {
        id: 'd2',
        name: 'عربية & Français',
        subject: 'عربية',
        color: '#4ea8ff',
        cards: [
          {
            id: 'c4',
            front: 'Focus / Concentration / التركيز',
            back: 'Sustained attention on one meaningful study task.',
            hint: 'Top bar timer',
            mastery: 'new',
          },
        ],
      },
    ],
    events: [
      {
        id: 'e1',
        title: 'Biology Seminar',
        date: today,
        time: '14:00',
        category: 'study',
        notes: 'Bring chapter 4 notes.',
      },
      {
        id: 'e2',
        title: 'Essay Draft Deadline',
        date: tomorrow,
        time: '17:00',
        category: 'deadline',
        notes: '',
      },
      {
        id: 'e3',
        title: 'Calculus Midterm Exam',
        date: inThreeDays,
        time: '10:00',
        category: 'exam',
        notes: '',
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
    if (!raw) {
      raw = localStorage.getItem(`${LEGACY_KEY}::${ownerId || 'guest'}`);
    }
    if (!raw && ownerId === 'guest') {
      raw = localStorage.getItem(LEGACY_KEY);
    }
    if (!raw) return createDefaultState();
    const parsed = JSON.parse(raw);
    const defaults = createDefaultState();
    return {
      ...defaults,
      ...parsed,
      profile: { ...defaults.profile, ...(parsed.profile || {}) },
      music: { ...defaults.music, ...(parsed.music || {}) },
      customWindows: Array.isArray(parsed.customWindows) ? parsed.customWindows : [],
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

export function defaultPhotos(ownerId = 'guest') {
  const prefix = ownerId === 'guest' ? 'starter' : `${ownerId}-starter`;
  return [
    {
      id: `${prefix}-3`,
      ownerId,
      caption: 'Midnight Lo-Fi Horizon',
      date: getTodayISO(),
      style: 'polaroid',
      dataUrl: makeArtSvgDataUrl(['#192042', '#473c72', '#101428', '#f5b873'], 'Midnight Study'),
    },
    {
      id: `${prefix}-1`,
      ownerId,
      caption: 'Golden Library Sunset',
      date: getTodayISO(),
      style: 'polaroid',
      dataUrl: makeArtSvgDataUrl(['#c97e59', '#f2cfa9', '#4a3125', '#fff0c4'], 'Warm Library'),
    },
    {
      id: `${prefix}-2`,
      ownerId,
      caption: 'Quiet Matcha Mountains',
      date: getTodayISO(),
      style: 'arch',
      dataUrl: makeArtSvgDataUrl(['#6e9e82', '#d2e6d6', '#244535', '#f7f1c6'], 'Matcha Morning'),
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
