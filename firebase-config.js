/**
 * Coaching Online Ciclismo — Configurazione Firebase & Area Riservata
 *
 * ISTRUZIONI RAPIDE:
 * 1. Crea un progetto su https://console.firebase.google.com
 * 2. Abilita Authentication (Email/Password), Cloud Firestore e Cloud Functions.
 * 3. In Impostazioni Progetto -> Le tue app -> Aggiungi app Web, copia qui i valori di firebaseConfig.
 * 4. Imposta `demoMode: false` quando hai inserito le tue chiavi reali e fatto il deploy delle Cloud Functions.
 *
 * Finché `demoMode` è `true` (o `apiKey` è vuota), l'Area Atleta e il Pannello Admin
 * funzionano in Modalità Demo locale (localStorage) per farti testare subito tutta la UI.
 */

window.COC_FIREBASE_CONFIG = {
  // Imposta su false dopo aver incollato le chiavi reali di Firebase
  demoMode: true,

  // Regione delle Cloud Functions (es. 'europe-west1' per l'Europa)
  functionsRegion: 'europe-west1',

  // Configurazione Web App Firebase (da Firebase Console)
  firebase: {
    apiKey: '',
    authDomain: '',
    projectId: '',
    storageBucket: '',
    messagingSenderId: '',
    appId: ''
  }
};
