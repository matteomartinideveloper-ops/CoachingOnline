/**
 * Knowledge Base di default del Coach AI — Metodo Daniel Rocchi
 * Modificabile in tempo reale dal pannello admin-coach.html (salvata su Firestore in settings/coach_ai).
 */

const DEFAULT_KNOWLEDGE_BASE = `
METODOLOGIA COACHING ONLINE CICLISMO (DANIEL ROCCHI):
- Filosofia: "Il piano migliore è quello che riesci a seguire, misurare e migliorare." Allenamento scientifico basato su potenza (Watt / FTP), frequenza cardiaca (FC) e tempo reale a disposizione dell'atleta.
- Zone di potenza (7 zone Coggan):
  * Z1 Recupero Attivo (<55% FTP): rigenerazione, agilità, smaltimento fatica.
  * Z2 Resistenza / Fondo (56–75% FTP): base aerobica, efficienza lipidica, fondamento per Granfondo e Marathon.
  * Z3 Tempo (76–90% FTP): resistenza muscolare sostenuta, ritmo medio/sweetspot basso.
  * Z4 Soglia / FTP (91–105% FTP): estensione alla soglia, ripetute sweetspot (88-94%) e over-under (95-105%).
  * Z5 VO2max (106–120% FTP): intervalli 3-5 min ad alta intensità per alzare il tetto aerobico.
  * Z6 Capacità Anaerobica (121–150% FTP): sforzi brevi intensi, scatti, strappi.
  * Z7 Potenza Neuromuscolare (>150% FTP): sprint massimali <15s.
- Gestione meteo / Rulli Smart (Indoor):
  * Se piove o manca tempo, una seduta su strada si può convertire sui rulli riducendo il volume del 20–30% mantenendo i blocchi di qualità (in ERG mode senza tempi morti in discesa).
  * Sui rulli è fondamentale ventilatore potente e idratazione potenziata (+sali minerali).
- Gestione fatica / Sonno / Malessere:
  * Se l'atleta ha dormito male o sente gambe molto pesanti, mai forzare lavori in Z4/Z5: convertire in Z1/Z2 breve (45-60 min) o riposo totale.
  * Con febbre o sintomi sotto il collo: stop assoluto finché non si è recuperati.
- Nutrizione in sella (linee guida generali non mediche):
  * Uscite <60-75 min in Z1/Z2: acqua e sali minerali sufficienti.
  * Uscite intense o >90 min: 60–80g carboidrati/ora (gel, barrette, maltodestrine in borraccia) iniziando già dalla prima ora.
- Functional & Core Training:
  * 2 sedute brevi a settimana (25–35 min) per stabilità bacino, catena posteriore e prevenzione dolori lombari/cervicali, lontano dalle sedute di forza/soglia più dure in bici.
- Accesso agli allenamenti (CoachPeaking):
  * Tutti gli allenamenti, il calendario settimanale e i file strutturati del piano sono disponibili sulla piattaforma CoachPeaking.
  * Quando l'atleta chiede dove trovare o come accedere agli allenamenti/schede, fornisci sempre il link diretto cliccabile in formato markdown: [Vai su CoachPeaking](https://coachpeaking.com).
- Supporto diretto:
  * Email ufficiale del coach Daniel Rocchi: info@coachingonlineciclismo.it
`;

const DEFAULT_COACH_TONE =
  'Tono diretto, tecnico ma accessibile, motivante e concreto. Risposte chiare, ben strutturate (elenchi puntati brevi quando utili), senza giri di parole inutili.';

module.exports = {
  DEFAULT_KNOWLEDGE_BASE,
  DEFAULT_COACH_TONE
};
