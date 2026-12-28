/* ==========================================================================
   www.studywithme — Storage, Bac Tunisie Subjects, IndexedDB & EN/FR/AR i18n
   ========================================================================== */

const STATE_KEY = 'study_with_me_state_v3';
const LEGACY_KEYS = ['study_with_me_state_v2', 'maison_etude_state_v1'];
const DB_NAME = 'maison_etude_photos_db';
const STORE_NAME = 'photos';

export const BAC_SUBJECTS = [
  { id: 'Maths', label: 'Maths', color: '#3b9eff' },
  { id: 'Physique', label: 'Physique', color: '#8b5cf6' },
  { id: 'SVT', label: 'SVT', color: '#10b981' },
  { id: 'Français', label: 'Français', color: '#ec4899' },
  { id: 'Chimie', label: 'Chimie', color: '#06b6d4' },
  { id: 'Anglais', label: 'Anglais', color: '#f59e0b' },
  { id: 'عربيّة', label: 'عربيّة', color: '#ef4444' },
  { id: 'فلسفة', label: 'فلسفة', color: '#a855f7' },
  { id: 'Espagnol', label: 'Espagnol', color: '#f97316' },
  { id: 'Informatique (Python)', label: 'Informatique (Python)', color: '#22d3ee' },
  { id: 'Économie & Gestion', label: 'Économie & Gestion', color: '#14b8a6' },
  { id: 'Histoire-Géo', label: 'Histoire-Géo', color: '#eab308' },
  { id: 'نصائح و توجيه', label: 'نصائح و توجيه', color: '#64748b' },
];

export const FLASHCARD_SUBJECTS = BAC_SUBJECTS.map((s) => s.label);

export const FOLDER_COLORS = [
  { id: 'sky', hex: '#3b9eff', label: 'Sapphire Blue' },
  { id: 'rose', hex: '#e84c7c', label: 'Rose' },
  { id: 'mint', hex: '#2dd4bf', label: 'Emerald' },
  { id: 'amber', hex: '#f59e0b', label: 'Amber' },
  { id: 'violet', hex: '#8b5cf6', label: 'Violet' },
  { id: 'coral', hex: '#f97316', label: 'Coral' },
  { id: 'cyan', hex: '#22d3ee', label: 'Cyan' },
  { id: 'indigo', hex: '#6366f1', label: 'Indigo' },
];

export const I18N = {
  en: {
    siteBrand: 'www.studywithme',
    goodMorning: 'Good morning',
    goodAfternoon: 'Good afternoon',
    goodEvening: 'Good evening',
    heroMotto: 'Calm focus, steady progress — one session at a time.',
    focusSession: 'Focus',
    tidyLayout: 'Align Grid',
    snapGrid: 'Snap to Grid',
    tourBtn: 'Guide',
    settingsTitle: 'Workspace Settings',
    themeLabel: 'Theme',
    glowLabel: 'Glow Effect',
    langLabel: 'Language',
    heroClockLabel: 'Desktop Clock',
    newWindowBtn: 'New Window',
    navWallpaper: 'Background',
    navTasks: 'Tasks',
    navNotes: 'Notes',
    navFlashcards: 'Flashcards',
    navCalendar: 'Calendar',
    navMusic: 'Music',
    connectSpotify: 'Connect Spotify',
    connectYoutube: 'Connect YouTube',
    savePlaylist: 'Save Link',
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
    taskTitlePh: 'What are you studying? (e.g. Intégrales Maths)...',
    startTimeLabel: 'Time',
    durationLabel: 'Min',
    priorityLabel: 'Priority',
    newNote: 'New Note',
    writeTab: 'Write',
    previewTab: 'Preview',
    pin: 'Pin',
    exportMd: 'Export .md',
    delete: 'Delete',
    question: 'Question',
    answer: 'Answer',
    tapToFlip: 'Click card or press Space to flip',
    again: 'Hard',
    good: 'Medium',
    easy: 'Easy',
    shuffle: 'Shuffle',
    addCard: 'New Card',
    createFolder: 'Create Folder',
    fcGroups: 'Folders',
    fcAll: 'All Cards',
    fcCompletedToday: 'completed today',
    fcNewCardTitle: 'Add a Card',
    fcNewFolderTitle: 'Create a New Folder',
    fcFolderNameLabel: 'Folder Name',
    fcFolderNamePh: 'e.g. Chapitre 2 — Fonctions / Python',
    fcColorLabel: 'Folder Color',
    fcSubjectLabel: 'Subject (Matière)',
    fcSelectSubjectPh: 'Select your subject...',
    fcFrontLabel: 'Front — Question',
    fcFrontPh: 'What do you want to remember?',
    fcBackLabel: 'Back — Answer',
    fcBackPh: 'The answer you want to recall',
    fcHintPh: 'Optional memory hint...',
    fcNewBadge: 'New',
    fcHowTitle: 'How do flashcards work?',
    fcHowSub: 'Three simple steps. We schedule your reviews, you just focus.',
    fcHow1Title: 'Flip the card',
    fcHow1Body: 'Try to recall the answer first, then flip the card to check.',
    fcHow2Title: 'Rate yourself',
    fcHow2Body: 'Be honest: did the answer come easily?',
    fcHow3Title: 'Smart scheduling',
    fcHow3Body: 'Hard cards return sooner, easy ones return later.',
    fcSoon: 'Soon',
    fcLater: 'Later',
    fcStartBtn: 'Start Reviewing',
    fcNoCards: 'No cards in this folder yet.',
    fcCreateBtn: 'Create Folder',
    fcAddBtn: 'Add Card',
    eventTitlePh: 'Add exam or study session...',
    exam: 'Exam',
    study: 'Study',
    deadline: 'Deadline',
    personal: 'Personal',
    noEventsDay: 'No events scheduled for this day.',
    wallpaperTitle: 'Screen Background',
    uploadWallpaper: 'Upload Your Background Photo',
    bgDimLabel: 'Dim Overlay',
    bgBlurLabel: 'Blur',
    bgClearBtn: 'No Image',
    yourNamePh: 'Your name...',
    signIn: 'Sign In',
    signUp: 'Create Account',
    signOut: 'Sign Out',
    saved: 'Saved',
    authSubtitle: 'Sign in with Supabase Cloud to save your windows, flashcards, notes, tasks, calendar, and background photo across all devices.',
    emailOrUser: 'Email',
    password: 'Password',
    confirmPassword: 'Confirm Password',
    displayName: 'Display Name',
    importGuestData: 'Save my current desk into this cloud account',
    continueGuest: 'Continue as Guest',
    exportBackup: 'Download Backup (.json)',
    importBackup: 'Restore Backup',
    localSyncNote: 'Supabase Cloud Sync is active — every change saves automatically across your devices.',
    syncNow: 'Sync Now',
    createWindowTitle: 'Create Your Own Window',
    createWindowSub: 'Add a custom movable widget to your desktop.',
    winTitleLabel: 'Window Title',
    winTitlePh: 'e.g. Bac Tunisie Countdown, Python Snippets...',
    winTypeLabel: 'Window Type',
    typeNote: 'Sticky Note',
    typeChecklist: 'Checklist',
    typeCountdown: 'Exam Countdown',
    typeEmbed: 'Web / Embed URL',
    winColorLabel: 'Accent Color',
    winTargetDateLabel: 'Target Date',
    winEmbedUrlLabel: 'Embed URL (YouTube, Spotify, etc.)',
    createBtn: 'Create Window',
    cancel: 'Cancel',
    next: 'Next',
    back: 'Back',
    finish: 'Start Studying',
    resetLayoutToast: 'Windows aligned to grid',
    tourSteps: [
      {
        title: 'Welcome to www.studywithme',
        body: 'Your calm, luminous desktop study space. Open only the tools you need from the bottom dock, or click Align Grid to arrange everything cleanly.',
        target: '.desktop-topbar',
      },
      {
        title: 'Move, Resize & Snap to Grid',
        body: 'Drag any window header to move it (it snaps cleanly to the 24px grid), resize from the bottom-right corner, or click ⤢ for full-screen focus.',
        target: '.desktop-dock',
      },
      {
        title: 'Bac Tunisie Flashcards Studio',
        body: 'Create color-coded folders for Maths, Physique, SVT, Chimie, Français, Anglais, عربيّة, فلسفة, Espagnol, and Informatique (Python) — then flip and rate Easy, Medium, or Hard.',
        target: '[data-dock-win="win-flashcards"]',
      },
      {
        title: 'Connect Spotify & YouTube Easily',
        body: 'Open Music to connect your Spotify or YouTube account, save your favorite study playlists, and layer offline Rain, Brown Noise, Fire, or Wind sounds.',
        target: '[data-dock-win="win-music"]',
      },
      {
        title: 'Your Own Full-Screen Background',
        body: 'Click Background in the dock to upload your own photo as the desktop wallpaper with dim & blur controls — and click + to create your own custom windows.',
        target: '[data-dock-win="win-wallpaper"]',
      },
      {
        title: 'Cloud Save Everywhere',
        body: 'Sign in at the top right to save your entire desk, custom folders, notes, tasks, and background photo to Supabase Cloud.',
        target: '#accountBtn',
      },
    ],
  },
  fr: {
    siteBrand: 'www.studywithme',
    goodMorning: 'Bonjour',
    goodAfternoon: 'Bon après-midi',
    goodEvening: 'Bonsoir',
    heroMotto: 'Concentration calme, progrès régulier — une session à la fois.',
    focusSession: 'Focus',
    tidyLayout: 'Aligner Grille',
    snapGrid: 'Aimant Grille',
    tourBtn: 'Guide',
    settingsTitle: 'Paramètres du bureau',
    themeLabel: 'Thème',
    glowLabel: 'Effet Glow',
    langLabel: 'Langue',
    heroClockLabel: 'Horloge Bureau',
    newWindowBtn: 'Ma Fenêtre',
    navWallpaper: 'Fond d’écran',
    navTasks: 'Tâches',
    navNotes: 'Notes',
    navFlashcards: 'Flashcards',
    navCalendar: 'Calendrier',
    navMusic: 'Musique',
    connectSpotify: 'Connecter Spotify',
    connectYoutube: 'Connecter YouTube',
    savePlaylist: 'Sauvegarder',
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
    taskTitlePh: 'Que révises-tu ? (ex. Intégrales Maths)...',
    startTimeLabel: 'Heure',
    durationLabel: 'Min',
    priorityLabel: 'Priorité',
    newNote: 'Nouvelle note',
    writeTab: 'Écrire',
    previewTab: 'Aperçu',
    pin: 'Épingler',
    exportMd: 'Exporter .md',
    delete: 'Supprimer',
    question: 'Question',
    answer: 'Réponse',
    tapToFlip: 'Cliquez ou appuyez sur Espace pour retourner',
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
    fcFolderNamePh: 'ex. Chapitre 2 — Fonctions / Python',
    fcColorLabel: 'Couleur du dossier',
    fcSubjectLabel: 'Sélectionnez la matière',
    fcSelectSubjectPh: 'Sélectionnez la matière...',
    fcFrontLabel: 'Recto — Question',
    fcFrontPh: 'Que veux-tu retenir ?',
    fcBackLabel: 'Verso — Réponse',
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
    eventTitlePh: 'Ajouter un examen ou une révision...',
    exam: 'Examen',
    study: 'Révision',
    deadline: 'Échéance',
    personal: 'Personnel',
    noEventsDay: 'Aucun événement prévu ce jour.',
    wallpaperTitle: 'Fond d’écran',
    uploadWallpaper: 'Importer votre photo de fond',
    bgDimLabel: 'Assombrir',
    bgBlurLabel: 'Flou',
    bgClearBtn: 'Sans image',
    yourNamePh: 'Votre prénom...',
    signIn: 'Connexion',
    signUp: 'Créer un compte',
    signOut: 'Déconnexion',
    saved: 'Enregistré',
    authSubtitle: 'Connectez-vous avec Supabase Cloud pour sauvegarder vos fenêtres, flashcards, notes, tâches, calendrier et fond d’écran partout.',
    emailOrUser: 'Adresse email',
    password: 'Mot de passe',
    confirmPassword: 'Confirmer le mot de passe',
    displayName: 'Prénom / Nom',
    importGuestData: 'Sauvegarder mon bureau actuel dans ce compte cloud',
    continueGuest: 'Continuer en invité',
    exportBackup: 'Télécharger sauvegarde (.json)',
    importBackup: 'Importer sauvegarde',
    localSyncNote: 'Synchronisation Cloud Supabase active — votre espace est sauvegardé automatiquement sur tous vos appareils.',
    syncNow: 'Synchroniser',
    createWindowTitle: 'Créer votre propre fenêtre',
    createWindowSub: 'Ajoutez un widget personnalisé et déplaçable sur votre bureau.',
    winTitleLabel: 'Titre de la fenêtre',
    winTitlePh: 'ex. Compte à rebours Bac, Fiches Python...',
    winTypeLabel: 'Type de fenêtre',
    typeNote: 'Note rapide',
    typeChecklist: 'Checklist',
    typeCountdown: 'Compte à rebours',
    typeEmbed: 'Lien Web / Embed',
    winColorLabel: 'Couleur',
    winTargetDateLabel: 'Date cible',
    winEmbedUrlLabel: 'URL Embed (YouTube, Spotify, etc.)',
    createBtn: 'Créer',
    cancel: 'Annuler',
    next: 'Suivant',
    back: 'Retour',
    finish: 'Commencer',
    resetLayoutToast: 'Fenêtres alignées sur la grille',
    tourSteps: [
      {
        title: 'Bienvenue sur www.studywithme',
        body: 'Votre bureau d’étude calme et lumineux. Ouvrez les outils souhaités depuis la barre du bas ou cliquez sur Aligner Grille pour tout ranger.',
        target: '.desktop-topbar',
      },
      {
        title: 'Déplacez, redimensionnez et alignez',
        body: 'Glissez l’en-tête d’une fenêtre pour la placer sur la grille, redimensionnez par le coin bas-droit, ou cliquez sur ⤢ pour passer en plein écran.',
        target: '.desktop-dock',
      },
      {
        title: 'Studio Flashcards Bac Tunisie',
        body: 'Créez des dossiers colorés pour Maths, Physique, SVT, Chimie, Français, Anglais, عربيّة, فلسفة, Espagnol et Informatique (Python).',
        target: '[data-dock-win="win-flashcards"]',
      },
      {
        title: 'Connectez Spotify et YouTube',
        body: 'Ouvrez Musique pour connecter votre compte Spotify ou YouTube, sauvegarder vos playlists et mixer des sons apaisants hors-ligne.',
        target: '[data-dock-win="win-music"]',
      },
      {
        title: 'Votre photo en fond d’écran',
        body: 'Cliquez sur Fond d’écran dans le dock pour importer votre propre photo avec réglage de flou et luminosité, ou créez vos propres fenêtres.',
        target: '[data-dock-win="win-wallpaper"]',
      },
      {
        title: 'Sauvegarde Cloud automatique',
        body: 'Connectez-vous en haut à droite pour retrouver tout votre espace d’étude sur PC, tablette ou téléphone.',
        target: '#accountBtn',
      },
    ],
  },
  ar: {
    siteBrand: 'www.studywithme',
    goodMorning: 'صباح الخير',
    goodAfternoon: 'مساء الخير',
    goodEvening: 'مساء النور',
    heroMotto: 'تركيز هادئ وتقدّم مستمر — جلسة واحدة في كل مرة.',
    focusSession: 'تركيز',
    tidyLayout: 'محاذاة للشبكة',
    snapGrid: 'تثبيت بالشبكة',
    tourBtn: 'شرح',
    settingsTitle: 'إعدادات المكتب',
    themeLabel: 'المظهر',
    glowLabel: 'التوهّج',
    langLabel: 'اللغة',
    heroClockLabel: 'ساعة الخلفية',
    newWindowBtn: 'نافذتي',
    navWallpaper: 'الخلفية',
    navTasks: 'المهام',
    navNotes: 'الملاحظات',
    navFlashcards: 'البطاقات',
    navCalendar: 'التقويم',
    navMusic: 'الموسيقى',
    connectSpotify: 'ربط سبوتيفاي',
    connectYoutube: 'ربط يوتيوب',
    savePlaylist: 'حفظ الرابط',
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
    taskTitlePh: 'ماذا ستدرس الآن؟ (مثال: تمارين رياضيات)...',
    startTimeLabel: 'الوقت',
    durationLabel: 'دقيقة',
    priorityLabel: 'الأولوية',
    newNote: 'ملاحظة جديدة',
    writeTab: 'كتابة',
    previewTab: 'معاينة',
    pin: 'تثبيت',
    exportMd: 'تصدير .md',
    delete: 'حذف',
    question: 'السؤال',
    answer: 'الإجابة',
    tapToFlip: 'انقر على البطاقة أو اضغط المسافة للقلب',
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
    fcFolderNamePh: 'مثال: الفصل الثاني — الدوال / Python',
    fcColorLabel: 'لون المجلد',
    fcSubjectLabel: 'اختر المادة',
    fcSelectSubjectPh: 'اختر المادة...',
    fcFrontLabel: 'الوجه — السؤال',
    fcFrontPh: 'ماذا تريد أن تتذكر؟',
    fcBackLabel: 'الخلف — الإجابة',
    fcBackPh: 'الإجابة التي تريد تذكرها',
    fcHintPh: 'تلميح اختياري...',
    fcNewBadge: 'جديد',
    fcHowTitle: 'كيف تعمل بطاقات المراجعة؟',
    fcHowSub: 'ثلاث خطوات بسيطة. نحن ننظم جدول المراجعة وأنت تركز فقط.',
    fcHow1Title: 'اقلب البطاقة',
    fcHow1Body: 'حاول تذكر الإجابة أولاً، ثم اقلب البطاقة للتحقق.',
    fcHow2Title: 'قيّم نفسك',
    fcHow2Body: 'كن صادقاً: هل تذكرت الإجابة بسهولة؟',
    fcHow3Title: 'جدولة ذكية للمراجعة',
    fcHow3Body: 'البطاقات الصعبة تعود أسرع، والسهلة تعود لاحقاً.',
    fcSoon: 'قريباً',
    fcLater: 'لاحقاً',
    fcStartBtn: 'ابدأ المراجعة',
    fcNoCards: 'لا توجد بطاقات في هذا المجلد بعد.',
    fcCreateBtn: 'إنشاء',
    fcAddBtn: 'إضافة',
    eventTitlePh: 'أضف امتحاناً أو جلسة مراجعة...',
    exam: 'امتحان',
    study: 'مراجعة',
    deadline: 'موعد نهائي',
    personal: 'شخصي',
    noEventsDay: 'لا توجد مواعيد لهذا اليوم.',
    wallpaperTitle: 'خلفية الشاشة',
    uploadWallpaper: 'رفع صورتك كخلفية للشاشة',
    bgDimLabel: 'تعتيم الخلفية',
    bgBlurLabel: 'الضبابية',
    bgClearBtn: 'بدون صورة',
    yourNamePh: 'اسمك...',
    signIn: 'تسجيل الدخول',
    signUp: 'إنشاء حساب',
    signOut: 'تسجيل الخروج',
    saved: 'تم الحفظ',
    authSubtitle: 'سجّل دخولك عبر Supabase Cloud لحفظ نوافذك وبطاقاتك وملاحظاتك ومهامك وتقويمك وخلفية شاشتك على كل أجهزتك.',
    emailOrUser: 'البريد الإلكتروني',
    password: 'كلمة المرور',
    confirmPassword: 'تأكيد كلمة المرور',
    displayName: 'الاسم',
    importGuestData: 'حفظ مكتبي الحالي داخل هذا الحساب السحابي',
    continueGuest: 'المتابعة كضيف',
    exportBackup: 'تنزيل نسخة احتياطية (.json)',
    importBackup: 'استعادة نسخة احتياطية',
    localSyncNote: 'المزامنة السحابية عبر Supabase مفعّلة — كل تعديل يُحفظ تلقائياً على جميع أجهزتك.',
    syncNow: 'مزامنة الآن',
    createWindowTitle: 'أنشئ نافذتك الخاصة',
    createWindowSub: 'أضف نافذة مخصصة وقابلة للتحريك على مكتبك.',
    winTitleLabel: 'عنوان النافذة',
    winTitlePh: 'مثال: العد التنازلي للباكالوريا، ملخص بايثون...',
    winTypeLabel: 'نوع النافذة',
    typeNote: 'ملاحظة سريعة',
    typeChecklist: 'قائمة مهام',
    typeCountdown: 'عد تنازلي للامتحان',
    typeEmbed: 'رابط ويب / تضمين',
    winColorLabel: 'اللون',
    winTargetDateLabel: 'التاريخ المستهدف',
    winEmbedUrlLabel: 'رابط التضمين (يوتيوب، سبوتيفاي...)',
    createBtn: 'إنشاء',
    cancel: 'إلغاء',
    next: 'التالي',
    back: 'السابق',
    finish: 'ابدأ الدراسة',
    resetLayoutToast: 'تمت محاذاة النوافذ للشبكة',
    tourSteps: [
      {
        title: 'مرحباً بك في www.studywithme',
        body: 'مساحتك الاحترافية الهادئة للدراسة. افتح النوافذ التي تحتاجها من الشريط السفلي أو اضغط محاذاة للشبكة لترتيبها فوراً.',
        target: '.desktop-topbar',
      },
      {
        title: 'تحريك وتغيير حجم وتثبيت بالشبكة',
        body: 'اسحب أي نافذة من شريطها العلوي لتحريكها بدقة على الشبكة، أو غيّر حجمها من الزاوية السفلية، أو اضغط ⤢ للتكبير الكامل.',
        target: '.desktop-dock',
      },
      {
        title: 'استوديو بطاقات الباكالوريا التونسية',
        body: 'أنشئ مجلدات بألوانك لكل المواد: Maths وPhysique وSVT وChimie وFrançais وAnglais وعربيّة وفلسفة وEspagnol وInformatique (Python).',
        target: '[data-dock-win="win-flashcards"]',
      },
      {
        title: 'ربط سبوتيفاي ويوتيوب بسهولة',
        body: 'افتح نافذة الموسيقى لربط حسابك في سبوتيفاي أو يوتيوب، وحفظ قوائمك المفضلة مع أصوات المطر والمدفأة الهادئة.',
        target: '[data-dock-win="win-music"]',
      },
      {
        title: 'صورتك كخلفية كاملة للشاشة',
        body: 'افتح «الخلفية» من الشريط السفلي لرفع صورتك الخاصة وتعديل الضبابية والإضاءة، أو اضغط + لصنع نافذتك الخاصة.',
        target: '[data-dock-win="win-wallpaper"]',
      },
      {
        title: 'حفظ سحابي على جميع أجهزتك',
        body: 'سجّل الدخول من الأعلى لحفظ مكتبك ومجلداتك وملاحظاتك ومهامك وخلفيتك على Supabase Cloud.',
        target: '#accountBtn',
      },
    ],
  },
};

export const MUSIC_PRESETS = {
  youtube: [
    {
      id: 'yt-lofi',
      title: 'Lofi Girl — Study Beats',
      embedUrl: 'https://www.youtube.com/embed/jfKfPfyJRdk?rel=0',
    },
    {
      id: 'yt-piano',
      title: 'Ghibli Piano Focus',
      embedUrl: 'https://www.youtube.com/embed/HGl75kurxok?rel=0',
    },
    {
      id: 'yt-jazz',
      title: 'Midnight Café Jazz',
      embedUrl: 'https://www.youtube.com/embed/DSGyEsJ17cI?rel=0',
    },
    {
      id: 'yt-classical',
      title: 'Classical Study',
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

function makeScenicSvg(c1, c2, c3, glow, stars = false) {
  const starDots = stars
    ? `<circle cx="190" cy="110" r="1.6" fill="#fff" opacity="0.65"/>
       <circle cx="340" cy="180" r="1.2" fill="#fff" opacity="0.5"/>
       <circle cx="520" cy="95" r="1.8" fill="#fff" opacity="0.7"/>
       <circle cx="760" cy="140" r="1.3" fill="#fff" opacity="0.55"/>
       <circle cx="1010" cy="105" r="1.7" fill="#fff" opacity="0.65"/>
       <circle cx="1140" cy="210" r="1.2" fill="#fff" opacity="0.45"/>`
    : '';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1440 900">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${c1}"/>
        <stop offset="55%" stop-color="${c2}"/>
        <stop offset="100%" stop-color="${c3}"/>
      </linearGradient>
      <radialGradient id="halo" cx="72%" cy="28%" r="44%">
        <stop offset="0%" stop-color="${glow}" stop-opacity="0.55"/>
        <stop offset="100%" stop-color="${glow}" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <rect width="1440" height="900" fill="url(#bg)"/>
    <rect width="1440" height="900" fill="url(#halo)"/>
    ${starDots}
    <path d="M0 640 Q320 510 690 590 T1440 540 L1440 900 L0 900 Z" fill="#040914" opacity="0.45"/>
    <path d="M0 730 Q410 640 850 710 T1440 680 L1440 900 L0 900 Z" fill="#040914" opacity="0.7"/>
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

export function getSubjectColor(subjectName) {
  const found = BAC_SUBJECTS.find((s) => s.label === subjectName || s.id === subjectName);
  return found?.color || '#3b9eff';
}

export function createDefaultState() {
  const today = getTodayISO();
  const tomorrow = addDaysISO(1);
  const inThreeDays = addDaysISO(3);

  return {
    theme: 'sapphire',
    glow: 'radiant',
    lang: 'fr',
    showHeroClock: true,
    tourSeen: false,
    snapToGrid: true,
    profile: {
      name: 'Khalil',
      motto: 'Bac Tunisie · Focus & Excellence',
      wallpaperPhotoId: 'starter-sapphire',
      wallpaperDim: 0.38,
      wallpaperBlur: 3,
    },
    windowLayout: null,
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
        title: 'Série Intégrales & Nombres Complexes',
        date: today,
        startTime: '09:30',
        durationMin: 45,
        subject: 'Maths',
        priority: 'high',
        completed: false,
        elapsedSec: 0,
      },
      {
        id: 't2',
        title: 'Révision Dipôle RC / RL & Oscillations',
        date: today,
        startTime: '11:00',
        durationMin: 40,
        subject: 'Physique',
        priority: 'high',
        completed: false,
        elapsedSec: 0,
      },
      {
        id: 't3',
        title: 'Exercices Récursivité & Fichiers',
        date: today,
        startTime: '15:00',
        durationMin: 35,
        subject: 'Informatique (Python)',
        priority: 'medium',
        completed: false,
        elapsedSec: 0,
      },
      {
        id: 't4',
        title: 'Synthèse Génétique Humaine',
        date: today,
        startTime: '17:30',
        durationMin: 30,
        subject: 'SVT',
        priority: 'medium',
        completed: false,
        elapsedSec: 0,
      },
    ],
    notes: [
      {
        id: 'n1',
        title: 'Python — Algorithmes de tri & récursivité',
        tag: 'Informatique (Python)',
        pinned: true,
        updatedAt: Date.now() - 3600000,
        content:
`# Algorithmes clés (Bac Info)

## Factorielle récursive
\`def fact(n): return 1 if n <= 1 else n * fact(n - 1)\`

## Points à vérifier à l'examen
- Toujours définir la **condition d'arrêt**
- Vérifier les types (\`int\`, \`str\`, \`list\`) et les fichiers texte
- Tester les cas limites (\`n = 0\`, liste vide)

> Astuce : écrire la trace d'exécution au brouillon avant de coder !`,
      },
      {
        id: 'n2',
        title: 'Formules Essentielles — Dipôle RC & RLC',
        tag: 'Physique',
        pinned: false,
        updatedAt: Date.now() - 86400000,
        content:
`# Circuit RC & RLC

- Constante de temps : **τ = R · C**
- Énergie emmagasinée dans un condensateur : **Ec = ½ · C · u_c²**
- Période propre : **T₀ = 2π √(L · C)**

- [x] Revoir les courbes de charge/décharge
- [ ] Faire le sujet Bac 2024 session principale`,
      },
    ],
    decks: [
      {
        id: 'd1',
        name: 'Génétique & Neurophysiologie',
        subject: 'SVT',
        color: '#2dd4bf',
        cards: [
          {
            id: 'c1',
            front: 'Quel est le rôle principal de la synapse excitatrice ?',
            back: 'Elle génère un PPSE (dépolarisation locale) grâce à la libération d’un neurotransmetteur excitateur comme l’acétylcholine.',
            hint: 'PPSE vs PPSI',
            mastery: 'new',
          },
          {
            id: 'c2',
            front: 'Comment reconnaître une maladie récessive liée au chromosome X ?',
            back: 'Elle touche majoritairement les garçons ; un père sain ne transmet jamais l’allèle muté à ses fils, mais une mère conductrice peut le transmettre.',
            hint: 'Arbre généalogique',
            mastery: 'easy',
          },
        ],
      },
      {
        id: 'd2',
        name: 'Fonctions & Intégrales',
        subject: 'Maths',
        color: '#3b9eff',
        cards: [
          {
            id: 'c3',
            front: 'Quelle est la primitive de u\'(x) / u(x) sur un intervalle où u(x) ≠ 0 ?',
            back: 'ln(|u(x)|) + C',
            hint: 'Logarithme népérien',
            mastery: 'new',
          },
          {
            id: 'c4',
            front: 'Formule d’intégration par parties (IPP) ?',
            back: '∫ u(x)·v\'(x) dx = [u(x)·v(x)] − ∫ u\'(x)·v(x) dx',
            hint: 'u·v moins intégrale de u\'·v',
            mastery: 'good',
          },
        ],
      },
      {
        id: 'd3',
        name: 'مفاهيم أساسية — الإنية والغيرية',
        subject: 'فلسفة',
        color: '#8b5cf6',
        cards: [
          {
            id: 'c5',
            front: 'كيف يعرّف ديكارت الإنية في الكوجيتو؟',
            back: 'جوهر مفكّر واعٍ بذاته («أنا أفكّر إذن أنا موجود») مستقل عن الجسد والحواس.',
            hint: 'الكوجيتو الديكارتي',
            mastery: 'new',
          },
        ],
      },
    ],
    events: [
      {
        id: 'e1',
        title: 'Devoir de Synthèse Maths',
        date: today,
        time: '10:00',
        category: 'exam',
        notes: 'Nombres complexes & Probabilités',
      },
      {
        id: 'e2',
        title: 'Révision Chimie Organique',
        date: tomorrow,
        time: '16:00',
        category: 'study',
        notes: 'Estérification & Hydrolyse',
      },
      {
        id: 'e3',
        title: 'TP Informatique (Python)',
        date: inThreeDays,
        time: '14:00',
        category: 'deadline',
        notes: 'Projet algorithmes & fichiers',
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
      for (const k of LEGACY_KEYS) {
        raw = localStorage.getItem(`${k}::${ownerId || 'guest'}`) || (ownerId === 'guest' ? localStorage.getItem(k) : null);
        if (raw) break;
      }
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
      id: `${prefix}-sapphire`,
      ownerId,
      caption: 'Midnight Sapphire',
      date: getTodayISO(),
      style: 'polaroid',
      dataUrl: makeScenicSvg('#061124', '#0e2448', '#091529', '#3b9eff', true),
    },
    {
      id: `${prefix}-aurora`,
      ownerId,
      caption: 'Emerald Aurora',
      date: getTodayISO(),
      style: 'polaroid',
      dataUrl: makeScenicSvg('#051b1b', '#0d3632', '#061318', '#2dd4bf', true),
    },
    {
      id: `${prefix}-sunset`,
      ownerId,
      caption: 'Velvet Dusk',
      date: getTodayISO(),
      style: 'polaroid',
      dataUrl: makeScenicSvg('#1c0d1b', '#3a1a35', '#120b18', '#f472b6', true),
    },
    {
      id: `${prefix}-atelier`,
      ownerId,
      caption: 'Warm Library',
      date: getTodayISO(),
      style: 'polaroid',
      dataUrl: makeScenicSvg('#261710', '#4a2c1d', '#170f0b', '#f59e0b', false),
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
        title: 'YouTube Stream',
        embedUrl: `https://www.youtube.com/embed/${encodeURIComponent(videoId)}?rel=0${listPart}`,
      };
    }
    if (listId) {
      return {
        source: 'youtube',
        title: 'YouTube Playlist',
        embedUrl: `https://www.youtube.com/embed/videoseries?list=${encodeURIComponent(listId)}`,
      };
    }
  } catch {
    if (/^[A-Za-z0-9_-]{11}$/.test(urlStr)) {
      return {
        source: 'youtube',
        title: 'YouTube Video',
        embedUrl: `https://www.youtube.com/embed/${urlStr}?rel=0`,
      };
    }
  }

  return null;
}
