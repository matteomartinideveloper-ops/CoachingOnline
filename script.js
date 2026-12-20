const menuToggle = document.querySelector('.menu-toggle');
const mainNav = document.querySelector('.main-nav');

if (menuToggle && mainNav) {
  menuToggle.addEventListener('click', () => {
    const isOpen = mainNav.classList.toggle('open');
    menuToggle.setAttribute('aria-expanded', String(isOpen));
    menuToggle.textContent = isOpen ? '×' : '☰';
  });
  mainNav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
    mainNav.classList.remove('open');
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.textContent = '☰';
  }));
}

document.getElementById('year').textContent = new Date().getFullYear();

// Pulsanti Stripe nei percorsi mensili (predisposti per link Stripe, per ora non fanno nulla)
document.querySelectorAll('[data-stripe-package]').forEach(btn => {
  btn.addEventListener('click', (event) => {
    event.preventDefault();
    // TODO: Inserire qui il redirect al link di pagamento Stripe corrispondente a btn.dataset.stripePackage
  });
});

// Dati e grafici per la modale "02 / AREE DI LAVORO"
const serviceModalData = {
  coaching: {
    badge: '01 / CYCLING',
    kicker: '01 / PROGRAMMAZIONE PERSONALIZZATA',
    title: 'COACHING CICLISMO',
    image: 'image/service-coaching.png',
    imageAlt: 'Ciclista su strada con grafico della tabella di allenamento',
    quote: '“Non conta solo quanto pedali, ma la direzione che dai a ogni singolo colpo di pedale.”',
    desc: 'Trasformiamo le tue ore in sella in un percorso strutturato, cucito sui tuoi impegni lavorativi e familiari. Ogni settimana hai una tabella chiara: sai esattamente quando spingere, su quali zone lavorare e quando recuperare per supercompensare ed esprimere il tuo vero potenziale.',
    chartTitle: 'ESEMPIO TABELLA SETTIMANALE · MICRO-CICLO DI CARICO',
    chartTag: 'TRAINING PLAN',
    chartHtml: `
      <table class="chart-table" aria-label="Esempio tabella di allenamento settimanale">
        <thead>
          <tr>
            <th>GIORNO</th>
            <th>OBIETTIVO SEDUTA</th>
            <th>ZONA TARGET</th>
            <th>CARICO / INTENSITÀ</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>MAR</strong></td>
            <td>Intervalli Soglia (4×8' rec 4')</td>
            <td><span class="chart-zone-pill">Z4 · 98-102% FTP</span></td>
            <td><div class="chart-bar-wrap"><div class="chart-bar-fill" style="width: 82%"></div></div></td>
          </tr>
          <tr>
            <td><strong>GIO</strong></td>
            <td>Richiamo Neuromuscolare + Tempo</td>
            <td><span class="chart-zone-pill">Z3 / Z6 SPRINT</span></td>
            <td><div class="chart-bar-wrap"><div class="chart-bar-fill" style="width: 70%"></div></div></td>
          </tr>
          <tr>
            <td><strong>SAB</strong></td>
            <td>Lungo Specifico Salita (SweetSpot)</td>
            <td><span class="chart-zone-pill">Z3-Z4 · 90% FTP</span></td>
            <td><div class="chart-bar-wrap"><div class="chart-bar-fill" style="width: 94%"></div></div></td>
          </tr>
          <tr>
            <td><strong>DOM</strong></td>
            <td>Endurance Aerobico & Agilità</td>
            <td><span class="chart-zone-pill">Z2 · 65-75% FTP</span></td>
            <td><div class="chart-bar-wrap"><div class="chart-bar-fill" style="width: 60%"></div></div></td>
          </tr>
        </tbody>
      </table>
    `,
    metrics: [
      { value: '100%', label: 'PIANO SU MISURA' },
      { value: '+18%', label: 'TENUTA SULLA DISTANZA' },
      { value: '7/7', label: 'CONTROLLO DEI CARICHI' }
    ]
  },
  ftp: {
    badge: '02 / POWER',
    kicker: '02 / VALUTAZIONE FUNZIONALE E ZONE',
    title: 'TEST FTP & ANALISI',
    image: 'image/service-ftp.png',
    imageAlt: 'Test FTP sui rulli con grafico di crescita della potenza',
    quote: '“Ciò che non viene misurato non può essere migliorato. I tuoi numeri sono la mappa del tuo prossimo record.”',
    desc: 'Attraverso protocolli di test specifici e l’analisi della tua curva di potenza, individuiamo la tua Functional Threshold Power (FTP) e il tuo profilo metabolico. Niente più uscite a sensazione o zone imprecise: impari a conoscere il tuo motore e a vedere i watt salire mese dopo mese.',
    chartTitle: 'PROGRESSIONE CURVA FTP & RAPPORTO WATT/KG',
    chartTag: 'POWER ANALYTICS',
    chartHtml: `
      <div class="chart-svg-wrap">
        <svg viewBox="0 0 520 150" role="img" aria-label="Grafico miglioramento FTP in 12 settimane">
          <defs>
            <linearGradient id="ftpGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#ff5b24" stop-opacity="0.45"/>
              <stop offset="100%" stop-color="#ff5b24" stop-opacity="0.0"/>
            </linearGradient>
          </defs>
          <!-- Griglia -->
          <line x1="40" y1="25" x2="500" y2="25" stroke="rgba(255,255,255,0.08)" stroke-dasharray="3 3"/>
          <line x1="40" y1="65" x2="500" y2="65" stroke="rgba(255,255,255,0.08)" stroke-dasharray="3 3"/>
          <line x1="40" y1="105" x2="500" y2="105" stroke="rgba(255,255,255,0.08)" stroke-dasharray="3 3"/>
          <!-- Etichette Y -->
          <text x="6" y="29" fill="#8a8a90" font-size="9" font-family="Inter">310W</text>
          <text x="6" y="69" fill="#8a8a90" font-size="9" font-family="Inter">280W</text>
          <text x="6" y="109" fill="#8a8a90" font-size="9" font-family="Inter">250W</text>
          <!-- Linea Baseline -->
          <polyline fill="none" stroke="#52535a" stroke-width="2" stroke-dasharray="5 4" points="50,112 160,106 270,102 380,98 485,95"/>
          <!-- Area e Linea Miglioramento FTP -->
          <polygon fill="url(#ftpGrad)" points="50,112 160,90 270,68 380,46 485,24 485,125 50,125"/>
          <polyline fill="none" stroke="#ff5b24" stroke-width="3" points="50,112 160,90 270,68 380,46 485,24"/>
          <!-- Punti dati -->
          <circle cx="50" cy="112" r="4" fill="#ff5b24"/>
          <circle cx="160" cy="90" r="4" fill="#ff5b24"/>
          <circle cx="270" cy="68" r="4" fill="#ff5b24"/>
          <circle cx="380" cy="46" r="4" fill="#ff5b24"/>
          <circle cx="485" cy="24" r="5" fill="#fff" stroke="#ff5b24" stroke-width="3"/>
          <!-- Etichette X -->
          <text x="38" y="142" fill="#9e9ea4" font-size="9" font-weight="700" font-family="Inter">TEST 01</text>
          <text x="145" y="142" fill="#9e9ea4" font-size="9" font-weight="700" font-family="Inter">MESE 1</text>
          <text x="255" y="142" fill="#9e9ea4" font-size="9" font-weight="700" font-family="Inter">MESE 2</text>
          <text x="365" y="142" fill="#9e9ea4" font-size="9" font-weight="700" font-family="Inter">MESE 3</text>
          <text x="455" y="142" fill="#ff5b24" font-size="9" font-weight="800" font-family="Inter">PEAK +24%</text>
        </svg>
      </div>
      <div class="chart-legend">
        <span><i class="legend-dot"></i> EVOLUZIONE FTP CON METODO COACHING ONLINE CICLISMO</span>
        <span><i class="legend-dot muted"></i> ANDAMENTO SENZA PERIODIZZAZIONE</span>
      </div>
    `,
    metrics: [
      { value: '+28 W', label: 'INCREMENTO MEDIO FTP' },
      { value: '7 ZONE', label: 'CALIBRAZIONE PRECISA' },
      { value: 'W / KG', label: 'OTTIMIZZAZIONE RAPPORTO' }
    ]
  },
  'indoor-outdoor': {
    badge: '03 / INDOOR & OUTDOOR',
    kicker: '03 / EFFICIENZA DENTRO E FUORI CASA',
    title: 'RULLI E ALLENAMENTI OUTDOOR',
    image: 'image/service-indoor-outdoor.png',
    imageAlt: 'Ciclista su rulli con grafico delle zone di potenza',
    quote: '“Anche 60 minuti sui rulli, se costruiti al watt, valgono più di tre ore pedalate senza un obiettivo.”',
    desc: 'Poco tempo durante la settimana? Trasformiamo le sedute indoor sui rulli in allenamenti chirurgici ad altissima resa e riserviamo il weekend alle uscite su strada per affinare fondo, ritmo gara e gestione dello sforzo sulle lunghe distanze.',
    chartTitle: 'STRUTTURA WORKOUT INDOOR · 60 MINUTI ALTA RESA',
    chartTag: 'SMART TRAINER / ROAD',
    chartHtml: `
      <div class="chart-svg-wrap">
        <svg viewBox="0 0 520 135" role="img" aria-label="Blocchi di un allenamento strutturato sui rulli">
          <!-- Blocchi intervalli -->
          <rect x="15" y="80" width="55" height="35" fill="#29b37a" opacity="0.85"/>
          <rect x="75" y="60" width="45" height="55" fill="#3b82f6" opacity="0.85"/>
          <rect x="125" y="25" width="38" height="90" fill="#ff5b24"/>
          <rect x="168" y="75" width="25" height="40" fill="#29b37a" opacity="0.7"/>
          <rect x="198" y="22" width="38" height="93" fill="#ff5b24"/>
          <rect x="241" y="75" width="25" height="40" fill="#29b37a" opacity="0.7"/>
          <rect x="271" y="18" width="38" height="97" fill="#ff5b24"/>
          <rect x="314" y="75" width="25" height="40" fill="#29b37a" opacity="0.7"/>
          <rect x="344" y="15" width="38" height="100" fill="#ff5b24"/>
          <rect x="387" y="55" width="60" height="60" fill="#f59e0b" opacity="0.9"/>
          <rect x="452" y="85" width="53" height="30" fill="#29b37a" opacity="0.75"/>
          <!-- Linea Soglia FTP -->
          <line x1="10" y1="32" x2="510" y2="32" stroke="#ffffff" stroke-width="1" stroke-dasharray="4 3" opacity="0.6"/>
          <text x="435" y="27" fill="#ffffff" font-size="8" font-weight="700" font-family="Inter">100% FTP LINE</text>
          <!-- Etichette tempo -->
          <text x="15" y="130" fill="#9e9ea4" font-size="9" font-family="Inter">WARM-UP 10'</text>
          <text x="165" y="130" fill="#ff5b24" font-size="9" font-weight="800" font-family="Inter">4 × OVER-UNDER SOGLIA</text>
          <text x="385" y="130" fill="#9e9ea4" font-size="9" font-family="Inter">TEMPO Z3</text>
          <text x="455" y="130" fill="#9e9ea4" font-size="9" font-family="Inter">COOL</text>
        </svg>
      </div>
      <div class="chart-legend">
        <span><i class="legend-dot"></i> PICCHI Z4/Z5 SOGLIA & VO2MAX</span>
        <span><i class="legend-dot green"></i> RECUPERO ATTIVO Z1/Z2 CALIBRATO</span>
      </div>
    `,
    metrics: [
      { value: '45-60’', label: 'SESSIONI INDOOR MIRATE' },
      { value: '100%', label: 'QUALITÀ DEL TEMPO' },
      { value: 'IN / OUT', label: 'INTEGRAZIONE PERFETTA' }
    ]
  },
  functional: {
    badge: '04 / STRENGTH',
    kicker: '04 / FORZA E STABILITÀ PER IL CICLISTA',
    title: 'FUNCTIONAL & CORE TRAINING',
    image: 'image/service-functional.png',
    imageAlt: 'Atleti in palestra impegnati in esercizi di functional e core training',
    quote: '“Un core solido è il telaio invisibile che trasforma ogni briciola di forza in spinta pura sui pedali.”',
    desc: 'Quando la stanchezza si fa sentire dopo ore di sella, è la tenuta del tuo corpo a fare la differenza. Con il Functional & Core Training eliminiamo le dispersioni di energia, proteggiamo la zona lombare e costruiamo una stabilità superiore in salita e in fuorisella.',
    chartTitle: 'IMPATTO SULLA STABILITÀ E TENUTA NELL’ULTIMA ORA DI GARA',
    chartTag: 'CORE & STRENGTH INDEX',
    chartHtml: `
      <table class="chart-table" aria-label="Indicatori di miglioramento Functional e Core Training">
        <thead>
          <tr>
            <th>AREA DI LAVORO</th>
            <th>BENEFICIO IN BICI</th>
            <th>INDICE DI EFFICACIA</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>Core Stability & Plank</strong></td>
            <td>Zero oscillazioni bacino e addio mal di schiena</td>
            <td><div class="chart-bar-wrap"><div class="chart-bar-fill" style="width: 95%"></div></div></td>
          </tr>
          <tr>
            <td><strong>Forza Catena Posteriore</strong></td>
            <td>Maggiore reclutamento glutei/femorali in salita</td>
            <td><div class="chart-bar-wrap"><div class="chart-bar-fill" style="width: 88%"></div></div></td>
          </tr>
          <tr>
            <td><strong>Controllo Neuromuscolare</strong></td>
            <td>Stabilità in discesa e reattività nei rilanci</td>
            <td><div class="chart-bar-wrap"><div class="chart-bar-fill" style="width: 84%"></div></div></td>
          </tr>
          <tr>
            <td><strong>Prevenzione Infortuni</strong></td>
            <td>Riequilibrio muscolare e continuità stagionale</td>
            <td><div class="chart-bar-wrap"><div class="chart-bar-fill" style="width: 92%"></div></div></td>
          </tr>
        </tbody>
      </table>
    `,
    metrics: [
      { value: '-35%', label: 'AFFATICAMENTO LOMBARE' },
      { value: '+14%', label: 'TORQUE IN SALITA' },
      { value: '2× / SET', label: 'RICHIAMI SOSTENIBILI' }
    ]
  },
  biomeccanica: {
    badge: '05 / POSITION',
    kicker: '05 / ERGONOMIA, COMFORT ED EFFICIENZA',
    title: 'CONSULENZA BIOMECCANICA',
    image: 'image/service-biomeccanica.png',
    imageAlt: 'Sessione di bike fitting e analisi biomeccanica del ciclista',
    quote: '“La potenza non serve a nulla se la tua posizione ti consuma prima del traguardo. Comfort e velocità viaggiano insieme.”',
    desc: 'Analizziamo gli angoli di lavoro, l’appoggio in sella, il posizionamento delle tacchette e l’assetto sul manubrio per cucire la bicicletta sulle tue caratteristiche articolari e muscolari. Più comfort sulle lunghe distanze, spinta simmetrica e massima resa aerodinamica.',
    chartTitle: 'ANALISI ANGOLI BIOMECCANICI & SIMMETRIA DI SPINTA',
    chartTag: 'BIKE FITTING DATA',
    chartHtml: `
      <div class="chart-svg-wrap">
        <svg viewBox="0 0 520 135" role="img" aria-label="Grafico angoli biomeccanici e simmetria di pedalata">
          <!-- Riquadro 1: Angolo Ginocchio -->
          <rect x="10" y="12" width="155" height="92" fill="#18191d" stroke="rgba(255,255,255,0.08)"/>
          <text x="24" y="34" fill="#8a8a90" font-size="8" font-weight="700" font-family="Inter">ESTENSIONE GINOCCHIO</text>
          <text x="24" y="68" fill="#ff5b24" font-size="28" font-weight="800" font-family="Barlow Condensed">142° <tspan fill="#29b37a" font-size="12">OPTIMAL</tspan></text>
          <text x="24" y="88" fill="#b8b8bc" font-size="9" font-family="Inter">Range target: 140° – 145°</text>

          <!-- Riquadro 2: Angolo Tronco -->
          <rect x="182" y="12" width="155" height="92" fill="#18191d" stroke="rgba(255,255,255,0.08)"/>
          <text x="196" y="34" fill="#8a8a90" font-size="8" font-weight="700" font-family="Inter">ANGOLO BUSTO / ANCA</text>
          <text x="196" y="68" fill="#ffffff" font-size="28" font-weight="800" font-family="Barlow Condensed">44° <tspan fill="#ff5b24" font-size="12">AERO-COMFORT</tspan></text>
          <text x="196" y="88" fill="#b8b8bc" font-size="9" font-family="Inter">Respirazione libera e zero tensioni</text>

          <!-- Riquadro 3: Bilanciamento SX/DX -->
          <rect x="354" y="12" width="156" height="92" fill="#18191d" stroke="rgba(255,255,255,0.08)"/>
          <text x="368" y="34" fill="#8a8a90" font-size="8" font-weight="700" font-family="Inter">SIMMETRIA SPINTA SX / DX</text>
          <text x="368" y="68" fill="#ff5b24" font-size="28" font-weight="800" font-family="Barlow Condensed">50% / 50%</text>
          <text x="368" y="88" fill="#b8b8bc" font-size="9" font-family="Inter">Allineamento tacchette e sella</text>

          <!-- Barra inferiore di efficienza -->
          <text x="10" y="126" fill="#9e9ea4" font-size="9" font-weight="700" font-family="Inter">INDICE EFFICIENZA BIOMECCANICA GLOBALE: 98/100</text>
          <rect x="275" y="118" width="235" height="7" fill="#232429"/>
          <rect x="275" y="118" width="228" height="7" fill="#ff5b24"/>
        </svg>
      </div>
    `,
    metrics: [
      { value: '142°', label: 'ANGOLO SPINTA OTTIMALE' },
      { value: '50 / 50', label: 'EQUILIBRIO SX / DX' },
      { value: 'ZERO', label: 'SOVRACCARICHI ARTICOLARI' }
    ]
  }
};

const modal = document.getElementById('service-modal');
const modalClose = document.getElementById('modal-close');
const modalImage = document.getElementById('modal-image');
const modalBadge = document.getElementById('modal-badge');
const modalKicker = document.getElementById('modal-kicker');
const modalTitle = document.getElementById('modal-title');
const modalQuote = document.getElementById('modal-quote');
const modalDesc = document.getElementById('modal-desc');
const modalChartTitle = document.getElementById('modal-chart-title');
const modalChartTag = document.getElementById('modal-chart-tag');
const modalChartContent = document.getElementById('modal-chart-content');
const modalMetrics = document.getElementById('modal-metrics');

let lastFocusedCard = null;

function openServiceModal(serviceKey, triggerEl) {
  const data = serviceModalData[serviceKey];
  if (!data || !modal) return;

  const currentLang = window.I18n ? window.I18n.getCurrentLang() : 'it';
  const i18nData = (window.MODAL_AREAS_I18N && window.MODAL_AREAS_I18N[serviceKey] && window.MODAL_AREAS_I18N[serviceKey][currentLang]) 
    ? window.MODAL_AREAS_I18N[serviceKey][currentLang] 
    : data;

  lastFocusedCard = triggerEl || null;
  modalImage.src = data.image;
  modalImage.alt = data.imageAlt;
  modalBadge.textContent = i18nData.badge || data.badge;
  modalKicker.textContent = i18nData.kicker || data.kicker;
  modalTitle.textContent = i18nData.title || data.title;
  modalQuote.textContent = i18nData.quote || data.quote;
  modalDesc.textContent = i18nData.desc || data.desc;
  modalChartTitle.textContent = i18nData.chartTitle || data.chartTitle;
  modalChartTag.textContent = i18nData.chartTag || data.chartTag;
  modalChartContent.innerHTML = data.chartHtml;

  const metrics = i18nData.metrics || data.metrics;
  modalMetrics.innerHTML = metrics.map(m => `
    <div class="metric-item">
      <strong>${m.value}</strong>
      <span>${m.label}</span>
    </div>
  `).join('');

  modal.classList.add('open');
  modal.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
  modalClose.focus();
}

function closeServiceModal() {
  if (!modal || !modal.classList.contains('open')) return;
  modal.classList.remove('open');
  modal.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
  if (lastFocusedCard) {
    lastFocusedCard.focus();
  }
}

document.querySelectorAll('[data-modal-service]').forEach(card => {
  card.addEventListener('click', () => {
    openServiceModal(card.dataset.modalService, card);
  });
  card.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      openServiceModal(card.dataset.modalService, card);
    }
  });
});

if (modalClose) {
  modalClose.addEventListener('click', closeServiceModal);
}

if (modal) {
  modal.addEventListener('click', (event) => {
    if (event.target === modal) {
      closeServiceModal();
    }
  });
}

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    closeServiceModal();
  }
});

// Carosello Ruota Orbitale 45° nella Hero (scorrimento automatico ogni 2 secondi)
const heroCarousel = document.getElementById('hero-wheel-carousel');
const wheelRotor = document.getElementById('hero-wheel-rotor');
const wheelCards = [...document.querySelectorAll('.wheel-card')];
const wheelDots = [...document.querySelectorAll('[data-wheel-dot]')];
const heroSlideNumber = document.getElementById('hero-slide-number');
const heroSlideLabel = document.getElementById('hero-slide-label');

const heroSlideMeta = [
  { num: '01', label: 'TEST FTP &<br>CURVA POTENZA' },
  { num: '02', label: 'TABELLA<br>COACHING CICLISMO' },
  { num: '03', label: 'SCHEDA<br>FUNCTIONAL & CORE' }
];

let currentWheelIndex = 0;
let wheelRotationDeg = -45;
let wheelInterval = null;

function updateWheelCarousel(nextIndex, stepForward = true) {
  const total = wheelCards.length;
  if (!total) return;

  currentWheelIndex = ((nextIndex % total) + total) % total;
  wheelRotationDeg += stepForward ? 120 : -120;

  if (wheelRotor) {
    wheelRotor.style.transform = `rotate(${wheelRotationDeg}deg)`;
  }

  wheelCards.forEach((card, idx) => {
    card.classList.remove('is-active', 'is-next', 'is-prev');
    if (idx === currentWheelIndex) {
      card.classList.add('is-active');
    } else if (idx === (currentWheelIndex + 1) % total) {
      card.classList.add('is-next');
    } else {
      card.classList.add('is-prev');
    }
  });

  wheelDots.forEach((dot, idx) => {
    dot.classList.toggle('active', idx === currentWheelIndex);
  });

  if (heroSlideNumber && heroSlideMeta[currentWheelIndex]) {
    heroSlideNumber.textContent = heroSlideMeta[currentWheelIndex].num;
  }
  if (heroSlideLabel && heroSlideMeta[currentWheelIndex]) {
    heroSlideLabel.innerHTML = heroSlideMeta[currentWheelIndex].label;
  }
}

function startWheelAutoplay() {
  stopWheelAutoplay();
  wheelInterval = setInterval(() => {
    if (modal && modal.classList.contains('open')) return;
    updateWheelCarousel(currentWheelIndex + 1, true);
  }, 2000);
}

function stopWheelAutoplay() {
  if (wheelInterval) {
    clearInterval(wheelInterval);
    wheelInterval = null;
  }
}

if (heroCarousel && wheelCards.length) {
  startWheelAutoplay();

  heroCarousel.addEventListener('mouseenter', stopWheelAutoplay);
  heroCarousel.addEventListener('mouseleave', startWheelAutoplay);
  heroCarousel.addEventListener('focusin', stopWheelAutoplay);
  heroCarousel.addEventListener('focusout', startWheelAutoplay);

  wheelCards.forEach((card, idx) => {
    card.addEventListener('click', () => {
      if (idx === currentWheelIndex) {
        const targetModal = card.dataset.targetModal;
        if (targetModal) openServiceModal(targetModal, card);
      } else {
        updateWheelCarousel(idx, true);
      }
    });
    card.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        card.click();
      }
    });
  });

  wheelDots.forEach((dot) => {
    dot.addEventListener('click', () => {
      const targetIdx = Number(dot.dataset.wheelDot);
      if (targetIdx !== currentWheelIndex) {
        updateWheelCarousel(targetIdx, true);
      }
    });
  });
}

document.getElementById('contact-form').addEventListener('submit', (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  if (!form.reportValidity()) return;

  const data = new FormData(form);
  const subject = encodeURIComponent(`Richiesta Coaching Online Ciclismo - ${data.get('goal')}`);
  const body = encodeURIComponent(
    `Ciao Daniel,\n\nmi chiamo ${data.get('name')}.\nEmail: ${data.get('email')}\nArea di interesse: ${data.get('goal')}\n\nObiettivo:\n${data.get('message') || 'Non specificato'}\n\nGrazie.`
  );
  document.getElementById('form-status').textContent = 'Si sta aprendo il programma email. Controlla la bozza prima di inviarla.';
  window.location.href = `mailto:info@coachingonlineciclismo.it?subject=${subject}&body=${body}`;
});

// ============================================================================
// CALCOLATORE ZONE FTP & W/KG + LEAD MAGNET (CATTURA CONTATTI PER ADS)
// ============================================================================
const calcModeBtns = [...document.querySelectorAll('[data-calc-mode]')];
const calcWattsRange = document.getElementById('calc-watts-range');
const calcWattsInput = document.getElementById('calc-watts');
const calcWattsLabel = document.getElementById('calc-watts-label');
const calcWeightRange = document.getElementById('calc-weight-range');
const calcWeightInput = document.getElementById('calc-weight');
const calcHoursSelect = document.getElementById('calc-hours');

const kpiFtp = document.getElementById('kpi-ftp');
const kpiWkg = document.getElementById('kpi-wkg');
const kpiLevel = document.getElementById('kpi-level');
const kpiSweetspot = document.getElementById('kpi-sweetspot');
const zonesTbody = document.getElementById('zones-tbody');
const leadSummaryInline = document.getElementById('lead-summary-inline');
const leadMagnetForm = document.getElementById('lead-magnet-form');
const leadSuccessBanner = document.getElementById('lead-success-banner');

let currentCalcMode = 'ftp'; // 'ftp' oppure 'test20' (moltiplica × 0.95)

const cogganZones = [
  { code: 'Z1', cls: 'zone-z1', name: 'Recupero Attivo', pctLabel: '< 55%', minPct: 0, maxPct: 0.55 },
  { code: 'Z2', cls: 'zone-z2', name: 'Endurance / Fondo Aerobico', pctLabel: '56% – 75%', minPct: 0.56, maxPct: 0.75 },
  { code: 'Z3', cls: 'zone-z3', name: 'Tempo / Medio (SweetSpot 88-94%)', pctLabel: '76% – 90%', minPct: 0.76, maxPct: 0.90 },
  { code: 'Z4', cls: 'zone-z4', name: 'Soglia Lattacida (FTP)', pctLabel: '91% – 105%', minPct: 0.91, maxPct: 1.05 },
  { code: 'Z5', cls: 'zone-z5', name: 'VO2max (Potenza Aerobica)', pctLabel: '106% – 120%', minPct: 1.06, maxPct: 1.20 },
  { code: 'Z6', cls: 'zone-z6', name: 'Capacità Anaerobica', pctLabel: '121% – 150%', minPct: 1.21, maxPct: 1.50 },
  { code: 'Z7', cls: 'zone-z7', name: 'Potenza Neuromuscolare (Sprint)', pctLabel: '> 150%', minPct: 1.51, maxPct: null }
];

function getWkgLevelLabel(wkg) {
  if (window.I18n && typeof window.I18n.t === 'function') {
    if (wkg >= 4.5) return window.I18n.t('calc_lvl_elite');
    if (wkg >= 3.9) return window.I18n.t('calc_lvl_racer');
    if (wkg >= 3.3) return window.I18n.t('calc_lvl_advanced');
    if (wkg >= 2.7) return window.I18n.t('calc_lvl_intermediate');
    return window.I18n.t('calc_lvl_base');
  }
  if (wkg >= 4.5) return 'LIVELLO: TOP AMATORE / ÉLITE';
  if (wkg >= 3.9) return 'LIVELLO: AGONISTA GRANFONDO';
  if (wkg >= 3.3) return 'LIVELLO: AMATORE EVOLUTO';
  if (wkg >= 2.7) return 'LIVELLO: AMATORE INTERMEDIO';
  return 'LIVELLO: BASE / IN COSTRUZIONE';
}

function renderFtpZones() {
  if (!calcWattsInput || !calcWeightInput || !zonesTbody) return;

  const rawWatts = Math.max(80, Math.min(600, Number(calcWattsInput.value) || 250));
  const weightKg = Math.max(38, Math.min(160, Number(calcWeightInput.value) || 72));
  const ftp = currentCalcMode === 'test20' ? Math.round(rawWatts * 0.95) : Math.round(rawWatts);
  const wkg = (ftp / weightKg).toFixed(2);
  const ssMin = Math.round(ftp * 0.88);
  const ssMax = Math.round(ftp * 0.95);

  if (kpiFtp) kpiFtp.textContent = `${ftp} W`;
  if (kpiWkg) kpiWkg.textContent = `${wkg} W/kg`;
  if (kpiLevel) kpiLevel.textContent = getWkgLevelLabel(Number(wkg));
  if (kpiSweetspot) kpiSweetspot.textContent = `${ssMin}–${ssMax} W`;
  if (leadSummaryInline) leadSummaryInline.textContent = `${ftp}W · ${wkg} W/kg`;

  zonesTbody.innerHTML = cogganZones.map(z => {
    const minW = z.minPct === 0 ? 0 : Math.round(ftp * z.minPct);
    const maxW = z.maxPct ? Math.round(ftp * z.maxPct) : null;
    const rangeText = z.minPct === 0
      ? `< ${maxW} W`
      : maxW
        ? `${minW} – ${maxW} W`
        : `> ${minW} W`;

    const num = z.code.replace('Z', '');
    const zoneName = (window.I18n && (window.I18n.t('calc_z' + num + '_name') || window.I18n.t('zone' + num + '_name'))) || z.name;

    return `
      <tr>
        <td><span class="zone-pill ${z.cls}">${z.code}</span></td>
        <td><strong>${zoneName}</strong></td>
        <td>${z.pctLabel}</td>
        <td><strong>${rangeText}</strong></td>
      </tr>
    `;
  }).join('');
}

window.addEventListener('coc:languageChanged', () => {
  renderFtpZones();
});

if (calcWattsRange && calcWattsInput && calcWeightRange && calcWeightInput) {
  calcWattsRange.addEventListener('input', () => {
    calcWattsInput.value = calcWattsRange.value;
    renderFtpZones();
  });
  calcWattsInput.addEventListener('input', () => {
    calcWattsRange.value = Math.min(420, Math.max(120, Number(calcWattsInput.value) || 250));
    renderFtpZones();
  });
  calcWeightRange.addEventListener('input', () => {
    calcWeightInput.value = calcWeightRange.value;
    renderFtpZones();
  });
  calcWeightInput.addEventListener('input', () => {
    calcWeightRange.value = Math.min(115, Math.max(45, Number(calcWeightInput.value) || 72));
    renderFtpZones();
  });

  calcModeBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      currentCalcMode = btn.dataset.calcMode;
      calcModeBtns.forEach(b => b.classList.toggle('active', b === btn));
      if (calcWattsLabel) {
        calcWattsLabel.textContent = currentCalcMode === 'test20'
          ? 'POTENZA MEDIA SUI 20 MINUTI (CALCOLIAMO NOI IL 95%)'
          : 'LA TUA SOGLIA FTP ATTUALE (WATT)';
      }
      renderFtpZones();
    });
  });

  renderFtpZones();
}

if (leadMagnetForm) {
  leadMagnetForm.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!leadMagnetForm.reportValidity()) return;

    const name = document.getElementById('lead-name').value.trim();
    const email = document.getElementById('lead-email').value.trim();
    const hours = calcHoursSelect ? calcHoursSelect.value : '6-8h';
    const ftpText = kpiFtp ? kpiFtp.textContent : '250 W';
    const wkgText = kpiWkg ? kpiWkg.textContent : '3.47 W/kg';

    // Se è presente il Meta Pixel (fbq), traccia automaticamente l'evento Lead per ottimizzare le campagne Ads
    if (typeof window.fbq === 'function') {
      window.fbq('track', 'Lead', {
        content_name: 'Calcolatore FTP + 7 Giorni Tabella Gratis',
        ftp_estimate: ftpText,
        wkg_ratio: wkgText,
        weekly_hours: hours
      });
    }

    if (leadSuccessBanner) {
      leadSuccessBanner.hidden = false;
      leadSuccessBanner.innerHTML = `
        <strong>Perfetto ${name}!</strong> Le tue zone (<strong>${ftpText} · ${wkgText}</strong>) e la <strong>Settimana di Tabella Time-Crunched (${hours}/sett)</strong> sono pronte per <strong>${email}</strong>.<br>
        <span>👉 Vuoi sbloccare subito il mese completo senza aspettare? <a href="#percorsi" style="color:var(--orange);font-weight:800;text-decoration:underline;">Guarda i 3 Percorsi Mensili qui sotto ↓</a></span>
      `;
    }
  });
}

// ==========================================================================
// CONTATORI ANIMATI SEZIONE "04 / IL COACH - DANIEL ROCCHI"
// ==========================================================================
const coachCounters = document.querySelectorAll('.coach-counter');
let countersAnimated = false;

function animateCoachCounters() {
  if (countersAnimated) return;
  countersAnimated = true;

  coachCounters.forEach(counter => {
    const target = parseInt(counter.dataset.target, 10);
    if (isNaN(target)) return;

    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      counter.textContent = target;
      return;
    }

    const duration = 1800; // 1.8s
    const startTime = performance.now();

    function update(now) {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const ease = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
      const current = Math.floor(ease * target);
      counter.textContent = current;

      if (progress < 1) {
        requestAnimationFrame(update);
      } else {
        counter.textContent = target;
      }
    }

    requestAnimationFrame(update);
  });
}

const coachSectionEl = document.getElementById('coach');
if (coachSectionEl && coachCounters.length > 0) {
  if ('IntersectionObserver' in window) {
    const coachObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          animateCoachCounters();
          coachObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.25 });

    coachObserver.observe(coachSectionEl);
  } else {
    animateCoachCounters();
  }
}

