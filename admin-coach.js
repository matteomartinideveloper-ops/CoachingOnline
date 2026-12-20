/**
 * Coaching Online Ciclismo — Logica Pannello Admin Coach
 * Consente al coach Daniel Rocchi di gestire atleti, piani attivi e Knowledge Base del Coach AI.
 * Funziona sia con Firebase Firestore (Live) sia in Modalità Demo locale (localStorage).
 */

const cfg = window.COC_FIREBASE_CONFIG || { demoMode: true, firebase: {} };
const IS_DEMO = Boolean(cfg.demoMode || !cfg.firebase || !cfg.firebase.apiKey);
const DEMO_STORAGE_KEY = 'coc_demo_db_v1';

const DEFAULT_KB_TEXT = `METODOLOGIA COACHING ONLINE CICLISMO (DANIEL ROCCHI):
- Filosofia: "Il piano migliore è quello che riesci a seguire, misurare e migliorare."
- Zone di potenza (Z1–Z7): Z1 <55%, Z2 56-75%, Z3 76-90%, Z4 91-105%, Z5 106-120%, Z6 121-150%, Z7 >150% FTP.
- Pioggia / Rulli Smart: converti la seduta outdoor sui rulli riducendo il volume del 20–30% mantenendo i blocchi di qualità in ERG mode.
- Sonno / Fatica: mai forzare Z4/Z5 con gambe svuotate; convertire in 45–60 min di Z1/Z2 agile o riposo.
- Nutrizione >90 min: 60–80g carboidrati/ora fin dalla prima ora.
- Supporto diretto: info@coachingonlineciclismo.it`;

// DOM elements
const demoBanner = document.getElementById('admin-demo-banner');
const adminAuthView = document.getElementById('admin-auth-view');
const adminWorkspace = document.getElementById('admin-workspace');
const adminAuthForm = document.getElementById('admin-auth-form');
const adminAuthAlert = document.getElementById('admin-auth-alert');
const adminEmailInput = document.getElementById('admin-email');
const adminPwdInput = document.getElementById('admin-password');
const adminUserEmail = document.getElementById('admin-user-email');
const adminLogoutBtn = document.getElementById('admin-logout-btn');

const tabButtons = document.querySelectorAll('.admin-tab-btn');
const tabAthletes = document.getElementById('tab-athletes');
const tabAiSettings = document.getElementById('tab-ai-settings');

const athleteSearch = document.getElementById('athlete-search');
const athleteListEl = document.getElementById('athlete-list');
const athleteCountBadge = document.getElementById('athlete-count-badge');

const editorHeading = document.getElementById('editor-heading');
const editorStatusPill = document.getElementById('editor-status-pill');
const editorEmpty = document.getElementById('editor-empty');
const editorForm = document.getElementById('athlete-editor-form');
const editorAlert = document.getElementById('editor-alert');

const edName = document.getElementById('ed-name');
const edEmail = document.getElementById('ed-email');
const edStatus = document.getElementById('ed-status');
const edLimit = document.getElementById('ed-limit');
const edPlanPreset = document.getElementById('ed-plan-preset');
const edPlanId = document.getElementById('ed-plan-id');
const edPlanTitle = document.getElementById('ed-plan-title');
const edStart = document.getElementById('ed-start');
const edEnd = document.getElementById('ed-end');
const edGoal = document.getElementById('ed-goal');
const edUrl = document.getElementById('ed-url');
const edNotes = document.getElementById('ed-notes');
const edSaveBtn = document.getElementById('ed-save-btn');

const aiSettingsForm = document.getElementById('ai-settings-form');
const aiSettingsAlert = document.getElementById('ai-settings-alert');
const aiModel = document.getElementById('ai-model');
const aiDefaultLimit = document.getElementById('ai-default-limit');
const aiTone = document.getElementById('ai-tone');
const aiKb = document.getElementById('ai-kb');
const aiSaveBtn = document.getElementById('ai-save-btn');

let allAthletes = [];
let selectedUid = null;
let fbAuth = null;
let fbDb = null;
let fbMods = null;

function showBoxAlert(el, msg, type = 'error') {
  el.textContent = msg;
  el.className = `portal-alert is-visible ${type === 'success' ? 'is-success' : 'is-error'}`;
}

function clearBoxAlert(el) {
  el.className = 'portal-alert';
  el.textContent = '';
}

function getDemoDb() {
  const raw = localStorage.getItem(DEMO_STORAGE_KEY);
  if (raw) {
    try {
      return JSON.parse(raw);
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
        planUrl: 'https://www.trainingpeaks.com',
        coachNotes: 'Focus su estensione Sweetspot Z4 e gestione salite lunghe.',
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
    messages: {},
    usage: {},
    settings: {
      knowledgeBase: DEFAULT_KB_TEXT,
      coachTone: 'Diretto, tecnico ma accessibile, motivante e concreto.',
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

function renderAthleteList() {
  const q = athleteSearch.value.trim().toLowerCase();
  const filtered = allAthletes.filter((a) => {
    const hay = `${a.displayName || ''} ${a.email || ''} ${a.planTitle || ''}`.toLowerCase();
    return !q || hay.includes(q);
  });

  athleteCountBadge.textContent = String(filtered.length);
  athleteListEl.innerHTML = '';

  if (!filtered.length) {
    athleteListEl.innerHTML = '<p style="color:var(--text-dim); font-size:13px; margin:8px 0;">Nessun atleta trovato.</p>';
    return;
  }

  filtered.forEach((athlete) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `athlete-row ${athlete.uid === selectedUid ? 'is-selected' : ''}`;

    const st = athlete.planStatus || 'inactive';
    const pillClass = st === 'active' ? 'is-active' : st === 'expired' ? 'is-expired' : 'is-inactive';
    const pillText = st === 'active' ? 'ATTIVO' : st === 'expired' ? 'SCADUTO' : 'INATTIVO';

    btn.innerHTML = `
      <div class="athlete-row-top">
        <span class="athlete-row-name">${escapeHtml(athlete.displayName || 'Senza nome')}</span>
        <span class="status-pill ${pillClass}" style="padding:3px 8px; font-size:9.5px;">${pillText}</span>
      </div>
      <span class="athlete-row-email">${escapeHtml(athlete.email || '')}</span>
      ${athlete.planTitle ? `<span class="athlete-row-plan">📋 ${escapeHtml(athlete.planTitle)}</span>` : ''}
    `;

    btn.addEventListener('click', () => selectAthlete(athlete.uid));
    athleteListEl.appendChild(btn);
  });
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function selectAthlete(uid) {
  selectedUid = uid;
  clearBoxAlert(editorAlert);
  const athlete = allAthletes.find((a) => a.uid === uid);
  if (!athlete) return;

  editorEmpty.classList.add('hidden');
  editorForm.classList.remove('hidden');
  editorHeading.textContent = athlete.displayName || athlete.email || 'ATLETA';

  const st = athlete.planStatus || 'inactive';
  editorStatusPill.className = `status-pill ${st === 'active' ? 'is-active' : st === 'expired' ? 'is-expired' : 'is-inactive'}`;
  editorStatusPill.textContent = st === 'active' ? 'ATTIVO' : st === 'expired' ? 'SCADUTO' : 'INATTIVO';
  editorStatusPill.classList.remove('hidden');

  edName.value = athlete.displayName || '';
  edEmail.value = athlete.email || '';
  edStatus.value = st;
  edLimit.value = athlete.dailyMessageLimit || 30;
  edPlanPreset.value = '';
  edPlanId.value = athlete.planId || '';
  edPlanTitle.value = athlete.planTitle || '';
  edStart.value = athlete.planStartDate || '';
  edEnd.value = athlete.planEndDate || '';
  edGoal.value = athlete.goal || '';
  edUrl.value = athlete.planUrl || '';
  edNotes.value = athlete.coachNotes || '';

  renderAthleteList();
}

edPlanPreset.addEventListener('change', () => {
  const val = edPlanPreset.value;
  if (!val) return;
  const [id, title] = val.split('|');
  edPlanId.value = id || '';
  edPlanTitle.value = title || '';
});

athleteSearch.addEventListener('input', renderAthleteList);

tabButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    tabButtons.forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    const target = btn.dataset.tab;
    tabAthletes.classList.toggle('hidden', target !== 'athletes');
    tabAiSettings.classList.toggle('hidden', target !== 'ai-settings');
  });
});

// Save Athlete Changes
editorForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (!selectedUid) return;
  clearBoxAlert(editorAlert);
  edSaveBtn.disabled = true;

  const payload = {
    displayName: edName.value.trim(),
    planStatus: edStatus.value,
    dailyMessageLimit: Math.max(1, Math.min(200, parseInt(edLimit.value, 10) || 30)),
    planId: edPlanId.value.trim(),
    planTitle: edPlanTitle.value.trim(),
    planStartDate: edStart.value.trim(),
    planEndDate: edEnd.value.trim(),
    goal: edGoal.value.trim(),
    planUrl: edUrl.value.trim(),
    coachNotes: edNotes.value.trim()
  };

  try {
    if (IS_DEMO) {
      const db = getDemoDb();
      db.users[selectedUid] = { ...db.users[selectedUid], ...payload };
      saveDemoDb(db);
      allAthletes = Object.values(db.users);
      selectAthlete(selectedUid);
      showBoxAlert(editorAlert, '✓ Modifiche salvate in Modalità Demo! Puoi verificarle subito in Area Atleta.', 'success');
      return;
    }

    const { fsMod } = fbMods;
    await fsMod.updateDoc(fsMod.doc(fbDb, 'users', selectedUid), {
      ...payload,
      updatedAt: fsMod.serverTimestamp()
    });
    const idx = allAthletes.findIndex((a) => a.uid === selectedUid);
    if (idx !== -1) allAthletes[idx] = { ...allAthletes[idx], ...payload };
    selectAthlete(selectedUid);
    showBoxAlert(editorAlert, '✓ Profilo e piano atleta aggiornati su Firebase Firestore.', 'success');
  } catch (err) {
    showBoxAlert(editorAlert, 'Errore salvataggio: ' + (err.message || err));
  } finally {
    edSaveBtn.disabled = false;
  }
});

// Save AI Knowledge Base Settings
aiSettingsForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  clearBoxAlert(aiSettingsAlert);
  aiSaveBtn.disabled = true;

  const settingsPayload = {
    model: aiModel.value,
    defaultDailyLimit: Math.max(1, Math.min(200, parseInt(aiDefaultLimit.value, 10) || 30)),
    coachTone: aiTone.value.trim(),
    knowledgeBase: aiKb.value.trim()
  };

  try {
    if (IS_DEMO) {
      const db = getDemoDb();
      db.settings = settingsPayload;
      saveDemoDb(db);
      showBoxAlert(aiSettingsAlert, '✓ Knowledge Base salvata in Modalità Demo.', 'success');
      return;
    }

    const { fsMod } = fbMods;
    await fsMod.setDoc(
      fsMod.doc(fbDb, 'settings', 'coach_ai'),
      {
        ...settingsPayload,
        updatedAt: fsMod.serverTimestamp()
      },
      { merge: true }
    );
    showBoxAlert(aiSettingsAlert, '✓ Impostazioni e Knowledge Base del Coach AI salvate su Firestore!', 'success');
  } catch (err) {
    showBoxAlert(aiSettingsAlert, 'Errore salvataggio impostazioni AI: ' + (err.message || err));
  } finally {
    aiSaveBtn.disabled = false;
  }
});

// ============================================================================
// FIREBASE LIVE ADAPTER
// ============================================================================
async function initAdminLive() {
  const [appMod, authMod, fsMod] = await Promise.all([
    import('https://www.gstatic.com/firebasejs/11.6.0/firebase-app.js'),
    import('https://www.gstatic.com/firebasejs/11.6.0/firebase-auth.js'),
    import('https://www.gstatic.com/firebasejs/11.6.0/firebase-firestore.js')
  ]);

  fbMods = { appMod, authMod, fsMod };
  const app = appMod.initializeApp(cfg.firebase);
  fbAuth = authMod.getAuth(app);
  fbDb = fsMod.getFirestore(app);

  adminAuthForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    clearBoxAlert(adminAuthAlert);
    try {
      await authMod.signInWithEmailAndPassword(fbAuth, adminEmailInput.value.trim(), adminPwdInput.value);
    } catch (err) {
      showBoxAlert(adminAuthAlert, 'Credenziali non valide o errore di accesso.');
    }
  });

  adminLogoutBtn.addEventListener('click', () => authMod.signOut(fbAuth));

  authMod.onAuthStateChanged(fbAuth, async (user) => {
    if (!user) {
      adminWorkspace.classList.add('hidden');
      adminAuthView.classList.remove('hidden');
      return;
    }

    // Verify admin membership in admins/{uid}
    try {
      const adminSnap = await fsMod.getDoc(fsMod.doc(fbDb, 'admins', user.uid));
      if (!adminSnap.exists()) {
        await authMod.signOut(fbAuth);
        showBoxAlert(
          adminAuthAlert,
          `L'account ${user.email} non è abilitato come Admin. Aggiungi il documento admins/${user.uid} in Firebase Console.`
        );
        return;
      }
    } catch (err) {
      showBoxAlert(adminAuthAlert, 'Errore verifica permessi admin: ' + (err.message || err));
      return;
    }

    adminAuthView.classList.add('hidden');
    adminWorkspace.classList.remove('hidden');
    adminUserEmail.textContent = `Loggato come: ${user.email}`;

    await loadLiveAdminData();
  });
}

async function loadLiveAdminData() {
  const { fsMod } = fbMods;

  const usersSnap = await fsMod.getDocs(fsMod.collection(fbDb, 'users'));
  allAthletes = usersSnap.docs.map((d) => ({ uid: d.id, ...d.data() }));
  allAthletes.sort((a, b) => (a.displayName || a.email || '').localeCompare(b.displayName || b.email || ''));
  renderAthleteList();
  if (allAthletes.length > 0 && !selectedUid) {
    selectAthlete(allAthletes[0].uid);
  }

  const settingsSnap = await fsMod.getDoc(fsMod.doc(fbDb, 'settings', 'coach_ai'));
  const st = settingsSnap.exists() ? settingsSnap.data() : {};
  aiModel.value = st.model || 'gemini-2.5-flash';
  aiDefaultLimit.value = st.defaultDailyLimit || 30;
  aiTone.value = st.coachTone || 'Diretto, tecnico ma accessibile, motivante e concreto.';
  aiKb.value = st.knowledgeBase || DEFAULT_KB_TEXT;
}

// ============================================================================
// BOOTSTRAP
// ============================================================================
if (IS_DEMO) {
  demoBanner.classList.remove('hidden');
  adminAuthView.classList.add('hidden');
  adminWorkspace.classList.remove('hidden');
  adminUserEmail.textContent = 'Modalità Demo Locale — Coach Daniel Rocchi';
  adminLogoutBtn.classList.add('hidden');

  const db = getDemoDb();
  allAthletes = Object.values(db.users);
  renderAthleteList();
  if (allAthletes.length > 0) selectAthlete(allAthletes[0].uid);

  const st = db.settings || {};
  aiModel.value = st.model || 'gemini-2.5-flash';
  aiDefaultLimit.value = st.defaultDailyLimit || 30;
  aiTone.value = st.coachTone || 'Diretto, tecnico ma accessibile, motivante e concreto.';
  aiKb.value = st.knowledgeBase || DEFAULT_KB_TEXT;
} else {
  initAdminLive().catch((err) => {
    console.error('[Admin Coach] Errore Firebase:', err);
    adminAuthView.classList.remove('hidden');
    showBoxAlert(adminAuthAlert, 'Errore connessione Firebase. Controlla firebase-config.js.');
  });
}
