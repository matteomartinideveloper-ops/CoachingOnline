# Guida Rapida Setup — Area Riservata Atleta & Coach AI (Fase 1)

Tutta l'infrastruttura dell'Area Riservata è già pronta e funziona subito in **Modalità Demo Locale** aprendo `area-atleta.html` e `admin-coach.html` nel browser.

Quando sei pronto ad andare online con **Firebase + Gemini API**, segui questi 6 passaggi:

---

## 1. Crea il progetto Firebase
1. Vai su [Firebase Console](https://console.firebase.google.com) e crea un nuovo progetto (es. `coaching-online-ciclismo`).
2. Nel menu laterale abilita:
   - **Authentication** → *Sign-in method* → attiva **Email/Password**.
   - **Firestore Database** → *Crea database* → scegli regione `eur3` (Europa) o `europe-west1`.
   - **Functions** → passa al piano **Blaze** (pay-as-you-go; include una fascia gratuita di 2 milioni di invocazioni/mese, quindi a traffico basso il costo è 0€).

## 2. Configura le chiavi Web nel sito
1. In Firebase Console → **Impostazioni Progetto** → *Le tue app* → aggiungi un'app **Web**.
2. Copia i valori di `firebaseConfig` dentro [`firebase-config.js`](firebase-config.js).
3. Cambia `demoMode: true` in `demoMode: false`.

## 3. Ottieni la chiave API di Gemini
1. Vai su [Google AI Studio](https://aistudio.google.com/apikey) e crea una chiave API (`GEMINI_API_KEY`).
2. **Non incollarla mai nei file del sito** — la salveremo nel Secret Manager di Firebase al punto 5.

## 4. Abilita il tuo account come Admin Coach
1. Registrati una prima volta da `area-atleta.html` con la tua email (es. `info@coachingonlineciclismo.it`).
2. In Firebase Console → **Authentication** → copia il tuo **UID** utente.
3. In **Firestore Database** crea la collezione `admins`, aggiungi un documento con **ID = il tuo UID** e un campo `role: "admin"` (stringa).
4. Da quel momento potrai accedere a `admin-coach.html` per gestire atleti, piani e Knowledge Base del Coach AI.

## 5. Deploy di Firestore Rules e Cloud Function (`coachChat`)
Apri il terminale nella cartella `CoachingOnline_v3` (richiede Node.js 20+):

```bash
# Installa le dipendenze della Cloud Function
cd functions
npm install
cd ..

# Collega il tuo progetto Firebase
npx firebase-tools login
npx firebase-tools use --add

# Salva la chiave Gemini in modo sicuro (ti chiederà di incollarla)
npx firebase-tools functions:secrets:set GEMINI_API_KEY

# Pubblica regole di sicurezza Firestore + Cloud Function Coach AI
npx firebase-tools deploy --only firestore:rules,functions
```

## 6. Personalizza la Knowledge Base del Coach AI
1. Apri `admin-coach.html` e accedi con il tuo account coach.
2. Vai nella scheda **Knowledge Base Coach AI**: lì puoi aggiornare in qualsiasi momento il tuo metodo, tono di voce, modello Gemini e limite giornaliero messaggi (default: 30/giorno).
3. Nella scheda **Atleti & Piani Attivi** seleziona qualsiasi atleta registrato, imposta stato **ATTIVO**, scegli il pacchetto, aggiungi link TrainingPeaks/PDF e note personali: l'atleta vedrà subito il piano e il Coach AI userà quelle note per rispondergli in modo personalizzato.
