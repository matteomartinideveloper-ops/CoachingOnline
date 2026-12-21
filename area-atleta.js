/**
 * Coaching Online Ciclismo — Logica Area Riservata Atleta
 * Supporta:
 * - Modalità Live: Firebase Auth + Cloud Firestore + Cloud Functions (coachChat -> Gemini API)
 * - Modalità Demo Locale: attiva automaticamente quando firebase-config.js ha demoMode: true o apiKey vuota
 */

const cfg = window.COC_FIREBASE_CONFIG || { demoMode: true, functionsRegion: 'europe-west1', firebase: {} };
const IS_DEMO = Boolean(cfg.demoMode || !cfg.firebase || !cfg.firebase.apiKey);

const DEMO_STORAGE_KEY = 'coc_demo_db_v1';
const DEMO_SESSION_KEY = 'coc_demo_session_uid';

// Mobile nav toggle & footer year
const menuToggle = document.querySelector('.menu-toggle');
const mainNav = document.querySelector('.main-nav');
if (menuToggle && mainNav) {
  menuToggle.addEventListener('click', () => {
    const isOpen = mainNav.classList.toggle('open');
    menuToggle.setAttribute('aria-expanded', String(isOpen));
    menuToggle.textContent = isOpen ? '×' : '☰';
  });
}
const yearEl = document.getElementById('year');
if (yearEl) yearEl.textContent = new Date().getFullYear();

// DOM elements
const demoBanner = document.getElementById('demo-banner');
const authView = document.getElementById('auth-view');
const dashboardView = document.getElementById('dashboard-view');
const authForm = document.getElementById('auth-form');
const authAlert = document.getElementById('auth-alert');
const tabLogin = document.getElementById('tab-login');
const tabRegister = document.getElementById('tab-register');
const fieldNameWrap = document.getElementById('field-name-wrap');
const resetPwdWrap = document.getElementById('reset-pwd-wrap');
const btnResetPwd = document.getElementById('btn-reset-pwd');
const authNameInput = document.getElementById('auth-name');
const authEmailInput = document.getElementById('auth-email');
const authPwdInput = document.getElementById('auth-password');
const authSubmitBtn = document.getElementById('auth-submit-btn');

const athleteNameDisplay = document.getElementById('athlete-name-display');
const athleteEmailDisplay = document.getElementById('athlete-email-display');
const athleteStatusPill = document.getElementById('athlete-status-pill');
const btnGoAdmin = document.getElementById('btn-go-admin');
const btnLogout = document.getElementById('btn-logout');

const planBadgeId = document.getElementById('plan-badge-id');
const planActiveContent = document.getElementById('plan-active-content');
const planInactiveContent = document.getElementById('plan-inactive-content');
const planTitleVal = document.getElementById('plan-title-val');
const planStartVal = document.getElementById('plan-start-val');
const planEndVal = document.getElementById('plan-end-val');
const planGoalVal = document.getElementById('plan-goal-val');
const planNotesVal = document.getElementById('plan-notes-val');
const planExternalLink = document.getElementById('plan-external-link');

const chatQuotaBadge = document.getElementById('chat-quota-badge');
const btnClearChat = document.getElementById('btn-clear-chat');
const btnExpandChat = document.getElementById('btn-expand-chat');
const chatLockedOverlay = document.getElementById('chat-locked-overlay');
const chatMessagesEl = document.getElementById('chat-messages');
const chatForm = document.getElementById('chat-form');
const chatInput = document.getElementById('chat-input');
const chatSendBtn = document.getElementById('chat-send-btn');

let authMode = 'login';
let currentUser = null;
let currentProfile = null;
let isSendingChat = false;

// Firebase runtime handles (lazy-loaded only when !IS_DEMO)
let fbAuth = null;
let fbDb = null;
let fbFunctions = null;
let fbMods = null;

function todayKey() {
  return new Date().toISOString().slice(0, 10);
}

function isPlanExpired(endDate) {
  if (!endDate || !/^\d{4}-\d{2}-\d{2}$/.test(endDate)) return false;
  return endDate < todayKey();
}

function showAlert(msg, type = 'error') {
  authAlert.textContent = msg;
  authAlert.className = `portal-alert is-visible ${type === 'success' ? 'is-success' : 'is-error'}`;
}

function clearAlert() {
  authAlert.className = 'portal-alert';
  authAlert.textContent = '';
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function applyInlineMarkdown(str) {
  return str
    .replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+|mailto:[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer" class="chat-inline-link">$1</a>')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>');
}

function formatAiMarkdown(raw) {
  const safe = escapeHtml(raw);
  const lines = safe.split('\n');
  let html = '';
  let inList = false;

  for (const line of lines) {
    const bulletMatch = line.match(/^\s*[-*•]\s+(.*)$/);
    if (bulletMatch) {
      if (!inList) {
        html += '<ul>';
        inList = true;
      }
      html += `<li>${applyInlineMarkdown(bulletMatch[1])}</li>`;
    } else {
      if (inList) {
        html += '</ul>';
        inList = false;
      }
      const formatted = applyInlineMarkdown(line);
      html += formatted ? `<p style="margin:0 0 8px;">${formatted}</p>` : '';
    }
  }
  if (inList) html += '</ul>';
  return html || '<p style="margin:0;"></p>';
}

// ============================================================================
// DEMO LOCAL STORAGE ENGINE (condiviso con admin-coach.html)
// ============================================================================
function getDemoDb() {
  const raw = localStorage.getItem(DEMO_STORAGE_KEY);
  if (raw) {
    try {
      const parsed = JSON.parse(raw);
      // Migrazione automatica vecchio link demo trainingpeaks -> coachpeaking.com
      if (parsed && parsed.users && parsed.users['demo-active'] && parsed.users['demo-active'].planUrl === 'https://www.trainingpeaks.com') {
        parsed.users['demo-active'].planUrl = 'https://coachpeaking.com';
        localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(parsed));
      }
      return parsed;
    } catch (_) {}
  }
  const initial = {
    users: {
      'demo-active': {
        uid: 'demo-active',
        email: 'marco.rossi@demo.it',
        displayName: 'Marco Rossi',
        role: 'athlete',
        planId: 'BX-STR-01',
        planTitle: 'Nove Colli (Box 12 Settimane)',
        planStatus: 'active',
        planStartDate: '2026-03-01',
        planEndDate: '2026-12-31',
        goal: 'Nove Colli 200 km — Sotto le 7h 30m',
        planUrl: 'https://coachpeaking.com',
        coachNotes: 'Focus su estensione Sweetspot Z4 e gestione salite lunghe a cadenza 75-80 rpm. 2 sedute Core a settimana.',
        dailyMessageLimit: 30
      },
      'demo-inactive': {
        uid: 'demo-inactive',
        email: 'luca.bianchi@demo.it',
        displayName: 'Luca Bianchi',
        role: 'athlete',
        planId: '',
        planTitle: '',
        planStatus: 'inactive',
        planStartDate: '',
        planEndDate: '',
        goal: '',
        planUrl: '',
        coachNotes: '',
        dailyMessageLimit: 30
      }
    },
    messages: {
      'demo-active': []
    },
    usage: {},
    settings: {
      knowledgeBase:
        'Filosofia Daniel Rocchi: allenamento basato su Watt/FTP e tempo reale.\n- Pioggia: converti su rulli riducendo il volume del 20-30% mantenendo i blocchi di qualità.\n- Gambe pesanti / poco sonno: converti Z4/Z5 in Z1/Z2 breve (45-60 min) o riposo.\n- Nutrizione >90 min: 60-80g carboidrati/ora fin dalla prima ora.',
      coachTone: 'Diretto, tecnico ma accessibile, concreto e motivante.',
      defaultDailyLimit: 30,
      model: 'gemini-2.5-flash'
    }
  };
  localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(initial));
  return initial;
}

function saveDemoDb(db) {
  localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(db));
}

function generateDemoCoachReply(question, profile) {
  const q = question.toLowerCase();
  const name = (profile && profile.displayName ? profile.displayName.split(' ')[0] : 'Atleta');
  const plan = (profile && profile.planTitle) || 'il tuo percorso attivo';
  const planLink =
    profile && profile.planUrl && /^https?:\/\//i.test(profile.planUrl)
      ? profile.planUrl
      : 'https://coachpeaking.com';

  if (q.includes('acced') || q.includes('allenament') || q.includes('coachpeaking') || q.includes('sched') || q.includes('dove trovo') || q.includes('workout')) {
    return `Ciao ${name}! Tutti gli allenamenti del tuo piano **${plan}** sono caricati direttamente sulla piattaforma **CoachPeaking**.\n- Puoi accedere subito da qui: **[Vai su CoachPeaking](${planLink})**\n- Una volta dentro trovi il calendario settimanale, i file strutturati per ciclocomputer/rulli smart e i dettagli di ogni seduta.\n- Se hai problemi di accesso scrivi pure a [info@coachingonlineciclismo.it](mailto:info@coachingonlineciclismo.it).`;
  }

  if (q.includes('poco tempo') || q.includes('tempo') || q.includes('veloce') || q.includes('short')) {
    return `Ciao ${name}! Se oggi hai **poco tempo** (es. 45–60 min), **sì, puoi fare una versione compatta delle ripetute**:\n- Fai un riscaldamento rapido ma efficace di **10–12 minuti** con 2–3 progressioni brevi.\n- Taglia il fondo lento prima e dopo, ma **mantieni almeno il 60–70% dei blocchi di qualità** previsti dal piano **${plan}**.\n- Chiudi con 5 minuti di defaticamento agile: meglio 45 minuti fatti bene che saltare completamente lo stimolo!`;
  }
  if (q.includes('piov') || q.includes('rull') || q.includes('indoor') || q.includes('rain') || q.includes('trainer')) {
    return `Ciao ${name}! Con pioggia o poco tempo, **puoi convertire tranquillamente la seduta sui rulli**:\n- Riduci il volume totale del **20–30%** (sui rulli non hai discese né fasi di ruota libera).\n- Mantieni intatti i blocchi centrali di qualità in **ERG mode**.\n- Assicurati di avere un buon ventilatore frontale e **+1 borraccia con sali**.\n\nPerfetto per restare in linea con **${plan}**!`;
  }
  if (q.includes('non sono in forma') || q.includes('forma') || q.includes('sonno') || q.includes('stanc') || q.includes('pesant') || q.includes('fatic') || q.includes('tired') || q.includes('sleep')) {
    return `Ottima domanda ${name}: **ascoltare il recupero fa parte del metodo**.\n- Se hai dormito male o senti le gambe svuotate, **evita di forzare lavori in Z4/Z5**.\n- Trasforma la seduta in **45–60 min di Z1/Z2 agile (85–90 rpm)** oppure prendi un giorno di riposo completo.\n- Spostiamo la qualità al giorno dopo quando il motore risponde bene.`;
  }
  if (q.includes('dolor') || q.includes('infortun') || q.includes('ginocchi') || q.includes('febb') || q.includes('pain') || q.includes('injury')) {
    return `${name}, su questo applico una regola ferrea: **non forzare mai sul dolore acuto o con febbre**.\n- Fermati e valuta un controllo medico/fisioterapico se il fastidio persiste.\n- Scrivi direttamente a Daniel su **info@coachingonlineciclismo.it** così adattiamo in sicurezza i carichi di **${plan}**.`;
  }
  if (q.includes('mang') || q.includes('carbo') || q.includes('gel') || q.includes('nutriz') || q.includes('eat') || q.includes('fuel')) {
    return `Per un'uscita impegnativa o oltre i 90 minuti nel piano **${plan}**:\n- Punta a **60–80 g di carboidrati/ora** (combinando borraccia con maltodestrine + gel o barrette).\n- Inizia ad alimentarti già dai primi **30–40 minuti**, non aspettare la fame.\n- Per uscite brevi (<60 min) in Z1/Z2 bastano acqua e sali minerali.`;
  }
  return `Ciao ${name}! *(Risposta simulata in Modalità Demo)*\n\nNel contesto del tuo piano **${plan}** (Obiettivo: *${profile.goal || 'performance generale'}*):\n- Mantieni la coerenza sulle zone target previste dalla settimana in corso.\n- Cura riscaldamento (15 min progressivi) e idratazione.\n- Quando collegherai Firebase + Gemini API, qui risponderà il **Coach AI reale** con l'intera Knowledge Base configurabile dal tuo pannello Admin!`;
}

// ============================================================================
// UI RENDERING
// ============================================================================
function setAuthMode(mode) {
  authMode = mode;
  clearAlert();
  tabLogin.classList.toggle('active', mode === 'login');
  tabRegister.classList.toggle('active', mode === 'register');
  fieldNameWrap.classList.toggle('hidden', mode !== 'register');
  resetPwdWrap.classList.toggle('hidden', mode !== 'login');
  authPwdInput.autocomplete = mode === 'register' ? 'new-password' : 'current-password';

  const t = window.I18n ? window.I18n.getCurrentLang() : 'it';
  const labels = {
    it: { login: "ACCEDI ALL'AREA ATLETA ↗", register: 'CREA ACCOUNT ATLETA ↗' },
    en: { login: 'SIGN IN TO ATHLETE AREA ↗', register: 'CREATE ATHLETE ACCOUNT ↗' },
    de: { login: 'ZUM ATHLETENBEREICH ↗', register: 'ATHLETENKONTO ERSTELLEN ↗' },
    fr: { login: "ACCÉDER À L'ESPACE ATHLÈTE ↗", register: 'CRÉER UN COMPTE ATHLÈTE ↗' }
  };
  const langSet = labels[t] || labels.it;
  authSubmitBtn.textContent = mode === 'register' ? langSet.register : langSet.login;
}

function renderDashboard(profile, isAdmin, messages, usageToday) {
  currentProfile = profile;
  document.body.classList.add('portal-logged-in');
  authView.classList.add('hidden');
  dashboardView.classList.remove('hidden');

  athleteNameDisplay.textContent = profile.displayName || profile.email || 'ATLETA';
  athleteEmailDisplay.textContent = profile.email || '';
  btnGoAdmin.classList.toggle('hidden', !isAdmin);

  const expired = profile.planStatus === 'active' && isPlanExpired(profile.planEndDate);
  const isActive = profile.planStatus === 'active' && !expired;
  const canUseAi = isActive || isAdmin;

  if (isActive) {
    athleteStatusPill.className = 'status-pill is-active';
    athleteStatusPill.textContent = 'PIANO ATTIVO';
    planActiveContent.classList.remove('hidden');
    planInactiveContent.classList.add('hidden');

    planTitleVal.textContent = profile.planTitle || 'Piano Personalizzato';
    planStartVal.textContent = profile.planStartDate || 'In corso';
    planEndVal.textContent = profile.planEndDate || 'Continuativo';
    planGoalVal.textContent = profile.goal || 'Miglioramento performance';
    planNotesVal.textContent = profile.coachNotes || 'Nessuna nota aggiuntiva dal coach.';

    if (profile.planId) {
      planBadgeId.textContent = profile.planId;
      planBadgeId.classList.remove('hidden');
    } else {
      planBadgeId.classList.add('hidden');
    }

    planExternalLink.href =
      profile.planUrl && /^https?:\/\//i.test(profile.planUrl)
        ? profile.planUrl
        : 'https://coachpeaking.com';
    planExternalLink.classList.remove('hidden');
  } else {
    athleteStatusPill.className = `status-pill ${expired ? 'is-expired' : 'is-inactive'}`;
    athleteStatusPill.textContent = expired ? 'PIANO SCADUTO' : 'NESSUN PIANO ATTIVO';
    planActiveContent.classList.add('hidden');
    planInactiveContent.classList.remove('hidden');
    planBadgeId.classList.add('hidden');
  }

  chatLockedOverlay.classList.toggle('hidden', canUseAi);
  const limit = Number(profile.dailyMessageLimit || 30);
  const used = Number(usageToday || 0);
  chatQuotaBadge.textContent = `${used} / ${limit} oggi`;

  renderChatMessages(messages || [], canUseAi);
}

function getMessageDateKey(msg) {
  if (!msg) return '';
  if (msg.dateKey) return String(msg.dateKey);
  if (msg.createdAt && typeof msg.createdAt.toDate === 'function') {
    return msg.createdAt.toDate().toISOString().slice(0, 10);
  }
  if (typeof msg.sortOrder === 'number' && msg.sortOrder > 1000000000000) {
    return new Date(msg.sortOrder).toISOString().slice(0, 10);
  }
  return '';
}

function renderChatMessages(messages, canUseAi) {
  chatMessagesEl.innerHTML = '';
  const today = todayKey();
  const todayMessages = (messages || []).filter((m) => getMessageDateKey(m) === today);

  if (!todayMessages.length) {
    const welcome = document.createElement('div');
    welcome.className = 'chat-msg is-model';
    welcome.innerHTML = `
      <p style="margin:0 0 8px;">Ciao! Sono il tuo assistente AI personale, come posso aiutarti?</p>
      ${
        canUseAi
          ? `<div class="chat-welcome-prompts">
              <button type="button" class="chat-prompt-chip">Come accedo ai miei allenamenti?</button>
              <button type="button" class="chat-prompt-chip">Oggi piove, come adatto l'uscita sui rulli?</button>
              <button type="button" class="chat-prompt-chip">Oggi non sono in forma, faccio comunque le ripetute?</button>
              <button type="button" class="chat-prompt-chip">Oggi ho poco tempo, faccio comunque le ripetute?</button>
              <button type="button" class="chat-prompt-chip">Cosa mangio in un'uscita lunga da 3 ore?</button>
            </div>`
          : ''
      }
    `;
    chatMessagesEl.appendChild(welcome);

    welcome.querySelectorAll('.chat-prompt-chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        chatInput.value = chip.textContent;
        chatForm.requestSubmit();
      });
    });
    return;
  }

  todayMessages.forEach((m) => appendMessageBubble(m.role, m.text));
  chatMessagesEl.scrollTop = chatMessagesEl.scrollHeight;
}

function appendMessageBubble(role, text) {
  const div = document.createElement('div');
  div.className = `chat-msg ${role === 'user' ? 'is-user' : 'is-model'}`;
  const contentHtml = role === 'user' ? `<p style="margin:0; white-space:pre-wrap;">${escapeHtml(text)}</p>` : formatAiMarkdown(text);
  div.innerHTML = contentHtml;
  chatMessagesEl.appendChild(div);
  chatMessagesEl.scrollTop = chatMessagesEl.scrollHeight;
  return div;
}

function appendTypingBubble() {
  const div = document.createElement('div');
  div.className = 'chat-msg is-model';
  div.id = 'chat-typing-bubble';
  div.innerHTML = `<div class="chat-typing"><span></span><span></span><span></span></div>`;
  chatMessagesEl.appendChild(div);
  chatMessagesEl.scrollTop = chatMessagesEl.scrollHeight;
  return div;
}

// ============================================================================
// FIREBASE LIVE ADAPTER
// ============================================================================
async function initFirebaseLive() {
  const [appMod, authMod, fsMod, fnMod] = await Promise.all([
    import('https://www.gstatic.com/firebasejs/11.6.0/firebase-app.js'),
    import('https://www.gstatic.com/firebasejs/11.6.0/firebase-auth.js'),
    import('https://www.gstatic.com/firebasejs/11.6.0/firebase-firestore.js'),
    import('https://www.gstatic.com/firebasejs/11.6.0/firebase-functions.js')
  ]);

  fbMods = { appMod, authMod, fsMod, fnMod };
  const app = appMod.initializeApp(cfg.firebase);
  fbAuth = authMod.getAuth(app);
  fbDb = fsMod.getFirestore(app);
  fbFunctions = fnMod.getFunctions(app, cfg.functionsRegion || 'europe-west1');

  authMod.onAuthStateChanged(fbAuth, async (user) => {
    if (!user) {
      currentUser = null;
      currentProfile = null;
      document.body.classList.remove('portal-logged-in');
      dashboardView.classList.add('hidden');
      authView.classList.remove('hidden');
      return;
    }
    currentUser = user;
    await loadLiveUserDashboard(user);
  });
}

async function loadLiveUserDashboard(user) {
  const { fsMod } = fbMods;
  const userRef = fsMod.doc(fbDb, 'users', user.uid);
  let userSnap = await fsMod.getDoc(userRef);

  if (!userSnap.exists()) {
    const newProfile = {
      email: user.email || '',
      displayName: user.displayName || (user.email ? user.email.split('@')[0] : 'Atleta'),
      role: 'athlete',
      planStatus: 'inactive',
      createdAt: fsMod.serverTimestamp(),
      updatedAt: fsMod.serverTimestamp()
    };
    await fsMod.setDoc(userRef, newProfile);
    userSnap = await fsMod.getDoc(userRef);
  }

  const profile = { uid: user.uid, ...userSnap.data() };

  // Check admin status safely
  let isAdmin = false;
  try {
    const adminSnap = await fsMod.getDoc(fsMod.doc(fbDb, 'admins', user.uid));
    isAdmin = adminSnap.exists();
  } catch (_) {}

  // Load chat messages
  let messages = [];
  try {
    const msgQuery = fsMod.query(
      fsMod.collection(fbDb, 'users', user.uid, 'messages'),
      fsMod.orderBy('sortOrder', 'asc'),
      fsMod.limit(60)
    );
    const msgSnap = await fsMod.getDocs(msgQuery);
    messages = msgSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
  } catch (_) {}

  // Load today's usage
  let usedToday = 0;
  try {
    const usageSnap = await fsMod.getDoc(fsMod.doc(fbDb, 'users', user.uid, 'usage', todayKey()));
    if (usageSnap.exists()) usedToday = Number(usageSnap.data().count || 0);
  } catch (_) {}

  renderDashboard(profile, isAdmin, messages, usedToday);
}

// ============================================================================
// EVENT HANDLERS
// ============================================================================
tabLogin.addEventListener('click', () => setAuthMode('login'));
tabRegister.addEventListener('click', () => setAuthMode('register'));

authForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  clearAlert();

  const email = authEmailInput.value.trim().toLowerCase();
  const pwd = authPwdInput.value;
  const fullName = authNameInput.value.trim();

  if (!email || !email.includes('@')) {
    showAlert('Inserisci un indirizzo email valido.');
    return;
  }
  if (!pwd || pwd.length < 6) {
    showAlert('La password deve contenere almeno 6 caratteri.');
    return;
  }

  authSubmitBtn.disabled = true;

  try {
    if (IS_DEMO) {
      const db = getDemoDb();
      let found = Object.values(db.users).find((u) => u.email.toLowerCase() === email);
      if (authMode === 'register') {
        if (found) {
          showAlert('Esiste già un account Demo con questa email. Prova ad accedere.');
          return;
        }
        const uid = 'demo-' + Date.now();
        found = {
          uid,
          email,
          displayName: fullName || email.split('@')[0],
          role: 'athlete',
          planId: '',
          planTitle: '',
          planStatus: 'inactive',
          planStartDate: '',
          planEndDate: '',
          goal: '',
          planUrl: '',
          coachNotes: '',
          dailyMessageLimit: 30
        };
        db.users[uid] = found;
        db.messages[uid] = [];
        saveDemoDb(db);
      } else if (!found) {
        showAlert('Account Demo non trovato. Registrati oppure usa i pulsanti rapidi nel banner Demo in alto.');
        return;
      }
      localStorage.setItem(DEMO_SESSION_KEY, found.uid);
      loadDemoSession();
      return;
    }

    const { authMod, fsMod } = fbMods;
    if (authMode === 'register') {
      const cred = await authMod.createUserWithEmailAndPassword(fbAuth, email, pwd);
      const displayName = fullName || email.split('@')[0];
      await authMod.updateProfile(cred.user, { displayName });
      await fsMod.setDoc(fsMod.doc(fbDb, 'users', cred.user.uid), {
        email,
        displayName,
        role: 'athlete',
        planStatus: 'inactive',
        createdAt: fsMod.serverTimestamp(),
        updatedAt: fsMod.serverTimestamp()
      });
    } else {
      await authMod.signInWithEmailAndPassword(fbAuth, email, pwd);
    }
  } catch (err) {
    const code = err && err.code ? err.code : '';
    if (code === 'auth/email-already-in-use') {
      showAlert('Questa email è già registrata. Prova ad accedere.');
    } else if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found') {
      showAlert('Email o password non corretti.');
    } else {
      showAlert(err.message || 'Errore durante l’autenticazione.');
    }
  } finally {
    authSubmitBtn.disabled = false;
  }
});

btnResetPwd.addEventListener('click', async () => {
  clearAlert();
  const email = authEmailInput.value.trim();
  if (!email || !email.includes('@')) {
    showAlert('Inserisci prima la tua email nel campo sopra per ricevere il link di reset.');
    return;
  }
  if (IS_DEMO) {
    showAlert('In Modalità Demo il reset password è simulato. Usa i pulsanti rapidi in alto.', 'success');
    return;
  }
  try {
    await fbMods.authMod.sendPasswordResetEmail(fbAuth, email);
    showAlert('Email di ripristino password inviata! Controlla la tua casella.', 'success');
  } catch (err) {
    showAlert(err.message || 'Impossibile inviare l’email di reset.');
  }
});

btnLogout.addEventListener('click', async () => {
  if (IS_DEMO) {
    localStorage.removeItem(DEMO_SESSION_KEY);
    currentUser = null;
    currentProfile = null;
    document.body.classList.remove('portal-logged-in');
    dashboardView.classList.add('hidden');
    authView.classList.remove('hidden');
    return;
  }
  if (fbAuth && fbMods) {
    await fbMods.authMod.signOut(fbAuth);
  }
});

function updateChatComposerState() {
  const hasText = chatInput.value.trim().length > 0;
  chatSendBtn.classList.toggle('is-visible', hasText);
  chatInput.style.height = 'auto';
  chatInput.style.height = Math.min(chatInput.scrollHeight, 110) + 'px';
}

chatInput.addEventListener('input', updateChatComposerState);

chatInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    chatForm.requestSubmit();
  }
});

chatForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (isSendingChat) return;

  const text = chatInput.value.trim();
  if (!text) return;

  isSendingChat = true;
  chatSendBtn.disabled = true;
  chatInput.value = '';
  updateChatComposerState();

  // Remove welcome prompt card if it's the first message
  if (chatMessagesEl.querySelector('.chat-welcome-prompts')) {
    chatMessagesEl.innerHTML = '';
  }

  appendMessageBubble('user', text);
  const typingBubble = appendTypingBubble();

  try {
    if (IS_DEMO) {
      await new Promise((r) => setTimeout(r, 650));
      const db = getDemoDb();
      const uid = currentProfile.uid;
      const uKey = `${uid}_${todayKey()}`;
      const used = Number(db.usage[uKey] || 0);
      const limit = Number(currentProfile.dailyMessageLimit || 30);

      if (used >= limit) {
        typingBubble.remove();
        appendMessageBubble('model', `Hai raggiunto il limite giornaliero di ${limit} messaggi. Riprova domani oppure scrivi a info@coachingonlineciclismo.it.`);
        return;
      }

      const reply = generateDemoCoachReply(text, currentProfile);
      const today = todayKey();
      db.usage[uKey] = used + 1;
      db.messages[uid] = db.messages[uid] || [];
      db.messages[uid].push({ role: 'user', text, dateKey: today, sortOrder: Date.now() });
      db.messages[uid].push({ role: 'model', text: reply, dateKey: today, sortOrder: Date.now() + 1 });
      saveDemoDb(db);

      typingBubble.remove();
      appendMessageBubble('model', reply);
      chatQuotaBadge.textContent = `${used + 1} / ${limit} oggi`;
      return;
    }

    const callCoachChat = fbMods.fnMod.httpsCallable(fbFunctions, 'coachChat');
    const result = await callCoachChat({ message: text });
    const data = result.data || {};

    typingBubble.remove();
    appendMessageBubble('model', data.reply || 'Risposta ricevuta.');
    if (typeof data.usedToday === 'number' && typeof data.dailyLimit === 'number') {
      chatQuotaBadge.textContent = `${data.usedToday} / ${data.dailyLimit} oggi`;
    }
  } catch (err) {
    typingBubble.remove();
    appendMessageBubble('model', `⚠️ ${err.message || 'Errore di comunicazione con il Coach AI. Riprova tra poco.'}`);
  } finally {
    isSendingChat = false;
    chatSendBtn.disabled = false;
    chatInput.focus();
  }
});

btnClearChat.addEventListener('click', async () => {
  if (!currentProfile) return;
  if (!confirm('Vuoi cancellare la cronologia di questa chat?')) return;

  if (IS_DEMO) {
    const db = getDemoDb();
    db.messages[currentProfile.uid] = [];
    saveDemoDb(db);
    renderChatMessages([], true);
    return;
  }

  try {
    const { fsMod } = fbMods;
    const snap = await fsMod.getDocs(fsMod.collection(fbDb, 'users', currentUser.uid, 'messages'));
    await Promise.all(snap.docs.map((d) => fsMod.deleteDoc(d.ref)));
    renderChatMessages([], true);
  } catch (err) {
    alert('Errore durante la pulizia della chat: ' + (err.message || err));
  }
});

// ============================================================================
// DEMO MODE BOOTSTRAP
// ============================================================================
function loadDemoSession() {
  const uid = localStorage.getItem(DEMO_SESSION_KEY);
  if (!uid) {
    document.body.classList.remove('portal-logged-in');
    dashboardView.classList.add('hidden');
    authView.classList.remove('hidden');
    return;
  }
  const db = getDemoDb();
  const profile = db.users[uid];
  if (!profile) {
    localStorage.removeItem(DEMO_SESSION_KEY);
    document.body.classList.remove('portal-logged-in');
    dashboardView.classList.add('hidden');
    authView.classList.remove('hidden');
    return;
  }
  const messages = db.messages[uid] || [];
  const used = Number(db.usage[`${uid}_${todayKey()}`] || 0);
  renderDashboard(profile, false, messages, used);
}

if (IS_DEMO) {
  demoBanner.classList.remove('hidden');
  document.getElementById('demo-login-active').addEventListener('click', () => {
    getDemoDb();
    localStorage.setItem(DEMO_SESSION_KEY, 'demo-active');
    loadDemoSession();
  });
  document.getElementById('demo-login-inactive').addEventListener('click', () => {
    getDemoDb();
    localStorage.setItem(DEMO_SESSION_KEY, 'demo-inactive');
    loadDemoSession();
  });
  loadDemoSession();
} else {
  initFirebaseLive().catch((err) => {
    console.error('[Area Atleta] Errore inizializzazione Firebase:', err);
    showAlert('Errore di connessione a Firebase. Verifica firebase-config.js.');
  });
}

window.addEventListener('coc:languageChanged', () => {
  setAuthMode(authMode);
});

// ============================================================================
// MOBILE VIEW SWITCHER (Il tuo Piano <-> Coach AI)
// ============================================================================
const mobileViewTabs = document.querySelectorAll('.mobile-view-tab');
const panelPlan = document.getElementById('panel-plan');
const panelChat = document.getElementById('panel-chat');

mobileViewTabs.forEach((tab) => {
  tab.addEventListener('click', () => {
    const target = tab.dataset.panel;
    mobileViewTabs.forEach((t) => {
      const active = t === tab;
      t.classList.toggle('active', active);
      t.setAttribute('aria-selected', String(active));
    });
    if (panelPlan && panelChat) {
      panelPlan.classList.toggle('is-mobile-active', target === 'plan');
      panelChat.classList.toggle('is-mobile-active', target === 'chat');
      if (target === 'chat') {
        chatMessagesEl.scrollTop = chatMessagesEl.scrollHeight;
      }
    }
  });
});

// Fullscreen toggle per la chat AI
function setChatFullscreen(enabled) {
  if (!panelChat || !btnExpandChat) return;
  panelChat.classList.toggle('is-fullscreen', enabled);
  document.documentElement.classList.toggle('chat-fullscreen-open', enabled);
  document.body.classList.toggle('chat-fullscreen-open', enabled);
  btnExpandChat.setAttribute('aria-label', enabled ? 'Riduci chat' : 'Espandi a schermo intero');
  btnExpandChat.title = enabled ? 'Riduci schermo' : 'Schermo intero';
  if (enabled) window.scrollTo(0, 0);
  chatMessagesEl.scrollTop = chatMessagesEl.scrollHeight;
}

if (btnExpandChat && panelChat) {
  btnExpandChat.addEventListener('click', () => {
    setChatFullscreen(!panelChat.classList.contains('is-fullscreen'));
  });
}

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && panelChat && panelChat.classList.contains('is-fullscreen')) {
    setChatFullscreen(false);
  }
});

// ============================================================================
// PWA INSTALL BUTTON & SERVICE WORKER
// ============================================================================
let deferredInstallPrompt = null;
const installBtns = document.querySelectorAll('.js-install-app');
const installModal = document.getElementById('install-modal');
const installModalClose = document.getElementById('install-modal-close');
const installModalOk = document.getElementById('install-modal-ok');

const isStandalone =
  window.matchMedia('(display-mode: standalone)').matches ||
  window.navigator.standalone === true;

if (isStandalone) {
  installBtns.forEach((b) => b.classList.add('hidden'));
}

// Registra Service Worker solo su HTTPS o localhost (non su file://)
if (
  'serviceWorker' in navigator &&
  (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')
) {
  navigator.serviceWorker.register('./sw.js').catch(() => {});
}

window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredInstallPrompt = e;
  installBtns.forEach((b) => b.classList.remove('hidden'));
});

window.addEventListener('appinstalled', () => {
  deferredInstallPrompt = null;
  installBtns.forEach((b) => b.classList.add('hidden'));
});

function openInstallModal() {
  if (!installModal) return;
  const ua = navigator.userAgent || '';
  const isIos = /iPhone|iPad|iPod/i.test(ua);
  const iosBox = document.getElementById('install-guide-ios');
  const androidBox = document.getElementById('install-guide-android');
  if (iosBox && androidBox) {
    iosBox.classList.toggle('is-highlighted', isIos);
    androidBox.classList.toggle('is-highlighted', !isIos);
  }
  installModal.classList.remove('hidden');
}

function closeInstallModal() {
  if (installModal) installModal.classList.add('hidden');
}

installBtns.forEach((btn) => {
  btn.addEventListener('click', async () => {
    if (deferredInstallPrompt) {
      deferredInstallPrompt.prompt();
      try {
        const choice = await deferredInstallPrompt.userChoice;
        if (choice && choice.outcome === 'accepted') {
          deferredInstallPrompt = null;
          installBtns.forEach((b) => b.classList.add('hidden'));
        }
      } catch (_) {}
      return;
    }
    openInstallModal();
  });
});

if (installModalClose) installModalClose.addEventListener('click', closeInstallModal);
if (installModalOk) installModalOk.addEventListener('click', closeInstallModal);
if (installModal) {
  installModal.addEventListener('click', (e) => {
    if (e.target === installModal) closeInstallModal();
  });
}

