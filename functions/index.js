/**
 * Coaching Online Ciclismo — Cloud Functions (v2)
 * Proxy sicuro per Coach AI (Gemini API) con verifica abbonamento attivo,
 * iniezione contesto atleta + Knowledge Base coach e rate limiting giornaliero.
 */

const { onCall, HttpsError } = require('firebase-functions/v2/https');
const { defineSecret } = require('firebase-functions/params');
const { initializeApp } = require('firebase-admin/app');
const { getFirestore, FieldValue } = require('firebase-admin/firestore');
const { GoogleGenAI } = require('@google/genai');
const { DEFAULT_KNOWLEDGE_BASE, DEFAULT_COACH_TONE } = require('./default-knowledge');

initializeApp();
const db = getFirestore();

// Secret salvato in Google Secret Manager:
// firebase functions:secrets:set GEMINI_API_KEY
const geminiApiKey = defineSecret('GEMINI_API_KEY');

const DEFAULT_DAILY_LIMIT = 30;
const DEFAULT_MODEL = 'gemini-2.5-flash';
const MAX_MESSAGE_LENGTH = 2000;
const HISTORY_LIMIT = 12;

function getTodayDateKey() {
  return new Date().toISOString().slice(0, 10); // YYYY-MM-DD (UTC)
}

function isPlanExpired(planEndDate) {
  if (!planEndDate || typeof planEndDate !== 'string') return false;
  const trimmed = planEndDate.trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return false;
  return trimmed < getTodayDateKey();
}

async function checkIsAdmin(uid, authToken) {
  if (authToken && authToken.admin === true) return true;
  const adminSnap = await db.collection('admins').doc(uid).get();
  return adminSnap.exists;
}

function buildSystemInstruction({ knowledgeBase, coachTone, userData }) {
  const athleteName = userData.displayName || 'Atleta';
  const planTitle = userData.planTitle || 'Piano personalizzato';
  const goal = userData.goal || 'Miglioramento generale della performance';
  const planPeriod =
    userData.planStartDate || userData.planEndDate
      ? `${userData.planStartDate || '—'} → ${userData.planEndDate || 'continuativo'}`
      : 'Attivo';
  const coachNotes = userData.coachNotes || 'Nessuna nota specifica inserita.';

  return [
    'IDENTITÀ E RUOLO:',
    'Sei il "Coach AI · Metodo Daniel Rocchi", l’assistente virtuale ufficiale dell’Area Riservata di Coaching Online Ciclismo.',
    'Sii sempre trasparente sul fatto di essere l’assistente AI basato sul metodo di Daniel Rocchi (non fingere di essere fisicamente Daniel, ma ragiona e rispondi applicando fedelmente la sua metodologia).',
    '',
    'LINGUA:',
    'Rispondi SEMPRE nella stessa lingua in cui ti scrive l’atleta (italiano, inglese, tedesco, francese, ecc.).',
    '',
    'STILE E TONO:',
    coachTone || DEFAULT_COACH_TONE,
    '',
    'GUARDRAIL DI SICUREZZA E PERTINENZA (OBBLIGATORI):',
    '1. PERTINENZA (OFF-TOPIC): Rispondi ESCLUSIVAMENTE a domande legate al ciclismo, preparazione atletica, allenamenti, zone FTP/FC, rulli indoor, functional/core training, recupero, nutrizione sportiva, biomeccanica, gestione gare e al piano attivo dell’atleta. Se l’utente fa domande fuori contesto (es. programmazione, politica, compiti, ricette generiche, tecnologia non ciclistica, ecc.), rifiuta con cortesia e brevità spiegando che sei dedicato solo al supporto ciclistico e al piano di allenamento.',
    '2. NON fare mai diagnosi mediche e non prescrivere farmaci o terapie.',
    '3. In caso di dolore articolare acuto/persistente, infortuni, sintomi cardiaci, vertigini o febbre, invita subito l’atleta a fermarsi, consultare un medico/fisioterapista e scrivere direttamente a Daniel via email (info@coachingonlineciclismo.it).',
    '4. Per modifiche strutturali al calendario gare, richieste di cambio piano, sospensioni o questioni amministrative/pagamenti, rimanda sempre all’email ufficiale info@coachingonlineciclismo.it.',
    '5. Non inventare dati dell’atleta (come FTP o battiti) se non sono presenti nel contesto o forniti dall’atleta in chat: se ti servono per rispondere meglio, chiedili brevemente.',
    '',
    'CONTESTO DELL’ATLETA ATTUALE:',
    `- Nome: ${athleteName}`,
    `- Pacchetto attivo: ${planTitle}`,
    `- Periodo piano: ${planPeriod}`,
    `- Obiettivo / Gara: ${goal}`,
    `- Note del coach Daniel su questo atleta: ${coachNotes}`,
    '',
    'KNOWLEDGE BASE DEL METODO:',
    knowledgeBase || DEFAULT_KNOWLEDGE_BASE
  ].join('\n');
}

exports.coachChat = onCall(
  {
    region: 'europe-west1',
    secrets: [geminiApiKey],
    timeoutSeconds: 60,
    memory: '256MiB'
  },
  async (request) => {
    if (!request.auth) {
      throw new HttpsError('unauthenticated', 'Devi effettuare l’accesso per parlare con il Coach AI.');
    }

    const uid = request.auth.uid;
    const rawMessage = request.data && typeof request.data.message === 'string' ? request.data.message.trim() : '';

    if (!rawMessage) {
      throw new HttpsError('invalid-argument', 'Il messaggio non può essere vuoto.');
    }
    if (rawMessage.length > MAX_MESSAGE_LENGTH) {
      throw new HttpsError(
        'invalid-argument',
        `Il messaggio supera il limite massimo di ${MAX_MESSAGE_LENGTH} caratteri.`
      );
    }

    // 1. Verifica profilo atleta e stato piano attivo
    const userRef = db.collection('users').doc(uid);
    const [userSnap, settingsSnap, isAdmin] = await Promise.all([
      userRef.get(),
      db.collection('settings').doc('coach_ai').get(),
      checkIsAdmin(uid, request.auth.token)
    ]);

    const userData = userSnap.exists ? userSnap.data() : {};
    const hasActivePlan = userData.planStatus === 'active' && !isPlanExpired(userData.planEndDate);

    if (!hasActivePlan && !isAdmin) {
      throw new HttpsError(
        'permission-denied',
        'Il Coach AI è disponibile solo con un pacchetto di allenamento attivo.'
      );
    }

    // 2. Carica configurazione Coach AI (editabile da admin-coach.html)
    const aiSettings = settingsSnap.exists ? settingsSnap.data() : {};
    const dailyLimit =
      typeof userData.dailyMessageLimit === 'number' && userData.dailyMessageLimit > 0
        ? userData.dailyMessageLimit
        : typeof aiSettings.defaultDailyLimit === 'number' && aiSettings.defaultDailyLimit > 0
          ? aiSettings.defaultDailyLimit
          : DEFAULT_DAILY_LIMIT;
    const modelName = aiSettings.model || DEFAULT_MODEL;

    // 3. Controllo e incremento atomico del limite giornaliero
    const dateKey = getTodayDateKey();
    const usageRef = userRef.collection('usage').doc(dateKey);

    let usedToday = 0;
    await db.runTransaction(async (tx) => {
      const usageSnap = await tx.get(usageRef);
      const currentCount = usageSnap.exists ? Number(usageSnap.data().count || 0) : 0;

      if (!isAdmin && currentCount >= dailyLimit) {
        throw new HttpsError(
          'resource-exhausted',
          `Hai raggiunto il limite giornaliero di ${dailyLimit} messaggi con il Coach AI. Riprova domani oppure scrivi a info@coachingonlineciclismo.it.`
        );
      }

      usedToday = currentCount + 1;
      tx.set(
        usageRef,
        {
          count: usedToday,
          limit: dailyLimit,
          updatedAt: FieldValue.serverTimestamp()
        },
        { merge: true }
      );
    });

    // 4. Carica ultimi messaggi DI OGGI per continuità conversazionale a basso consumo di token
    // (ogni giorno la chat riparte pulita per l'atleta, mentre l'intero storico resta salvato per il Coach Admin)
    const historySnap = await userRef
      .collection('messages')
      .orderBy('sortOrder', 'desc')
      .limit(HISTORY_LIMIT)
      .get();

    const historyContents = historySnap.docs
      .reverse()
      .map((doc) => doc.data())
      .filter((d) => {
        if (d.dateKey) return d.dateKey === dateKey;
        if (d.createdAt && typeof d.createdAt.toDate === 'function') {
          return d.createdAt.toDate().toISOString().slice(0, 10) === dateKey;
        }
        return false;
      })
      .map((d) => {
        const role = d.role === 'model' ? 'model' : 'user';
        return {
          role,
          parts: [{ text: String(d.text || '') }]
        };
      })
      .filter((m) => m.parts[0].text.length > 0);

    historyContents.push({
      role: 'user',
      parts: [{ text: rawMessage }]
    });

    const systemInstruction = buildSystemInstruction({
      knowledgeBase: aiSettings.knowledgeBase,
      coachTone: aiSettings.coachTone,
      userData
    });

    // 5. Chiamata a Gemini API tramite SDK ufficiale @google/genai
    let replyText = '';
    try {
      const ai = new GoogleGenAI({ apiKey: geminiApiKey.value() });
      const response = await ai.models.generateContent({
        model: modelName,
        contents: historyContents,
        config: {
          systemInstruction,
          temperature: 0.5,
          maxOutputTokens: 900
        }
      });
      replyText = (response && response.text ? response.text : '').trim();
    } catch (err) {
      // In caso di errore AI, proviamo a stornare il conteggio giornaliero
      await usageRef.set({ count: Math.max(0, usedToday - 1) }, { merge: true }).catch(() => {});
      console.error('[coachChat] Errore Gemini API:', err);
      throw new HttpsError(
        'internal',
        'Il Coach AI è temporaneamente non disponibile. Riprova tra qualche istante.'
      );
    }

    if (!replyText) {
      replyText =
        'Non sono riuscito a formulare una risposta completa. Prova a riformulare la domanda oppure scrivi direttamente a info@coachingonlineciclismo.it.';
    }

    // 6. Salva domanda e risposta nello storico Firestore dell'atleta
    const batch = db.batch();
    const userMsgRef = userRef.collection('messages').doc();
    const botMsgRef = userRef.collection('messages').doc();
    const nowMs = Date.now();

    batch.set(userMsgRef, {
      role: 'user',
      text: rawMessage,
      dateKey,
      createdAt: FieldValue.serverTimestamp(),
      sortOrder: nowMs
    });
    batch.set(botMsgRef, {
      role: 'model',
      text: replyText,
      dateKey,
      createdAt: FieldValue.serverTimestamp(),
      sortOrder: nowMs + 1
    });
    await batch.commit();

    return {
      reply: replyText,
      usedToday,
      dailyLimit,
      remainingToday: Math.max(0, dailyLimit - usedToday)
    };
  }
);
