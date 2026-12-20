/**
 * Coaching Online Ciclismo — Configurazione Dinamica Corsi & Google Fogli
 * 
 * ISTRUZIONI PER COLLEGARE IL TUO FOGLIO GOOGLE:
 * 1. Vai su Google Drive (drive.google.com) e crea un nuovo foglio "Google Fogli" (oppure importa Pacchetti_Template_Google_Sheets.csv).
 * 2. In alto a destra clicca "Condividi" -> "Accesso generale" -> scegli "Chiunque abbia il link" (Ruolo: Visualizzatore).
 * 3. Copia l'ID del foglio dal link del tuo browser:
 *    Esempio URL: https://docs.google.com/spreadsheets/d/1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms/edit
 *    Il tuo ID è: 1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms
 * 4. Incolla il tuo ID nella variabile 'googleSheetId' qui sotto tra gli apici.
 * 5. Salva questo file. Fine! Il sito leggerà i corsi in tempo reale da Google Fogli!
 */

const COURSES_CONFIG = {
  // Incolla qui il tuo Google Sheet ID
  googleSheetId: '1hBguMQ5Dd8hI6Sl6AO34jKNoyWooP2xk_cJybckuvAE',

  // Nome scheda (lascia vuoto per leggere automaticamente la prima scheda)
  sheetName: '',

  // Abilita la lettura remota (se false o se l'ID è vuoto, usa il catalogo locale di backup)
  enableLiveSync: true,

  // Tempo limite di attesa per la risposta da Google (in millisecondi)
  timeoutMs: 4000,

  // Fallback link per il pagamento/richiesta se il pacchetto non ha un link Stripe specifico
  stripeFallbackUrl: 'index.html#contatti'
};

if (typeof window !== 'undefined') {
  window.COURSES_CONFIG = COURSES_CONFIG;
}
if (typeof module !== 'undefined' && module.exports) {
  module.exports = COURSES_CONFIG;
}
