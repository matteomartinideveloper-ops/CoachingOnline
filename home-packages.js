/**
 * Coaching Online Ciclismo — Sincronizzazione Dinamica Pacchetti Home (Sezione 03)
 * Carica in sequenza da Google Fogli (o backup locale):
 * 1. SUB-FTP-1 (FTP & Power)
 * 2. SUB-CYC-ELITE (Cycling Coaching)
 * 3. SUB-STR-CORE (Strength & Core)
 */

(function () {
  'use strict';

  // Configurazione dei 3 pacchetti target e loro backup locale
  const TARGET_PACKAGE_SPECS = [
    {
      slotIndex: 0,
      targetId: 'SUB-FTP-1',
      matchIds: ['sub-ftp-1', 'sub-ftp'],
      fallback: {
        id: 'SUB-FTP-1',
        title: 'FTP & Power Monitoring',
        subtitle: 'Per chi vuole pedalare in autonomia ma avere la certezza scientifica delle proprie zone di potenza calibrate.',
        image: 'image/card-ftp.png',
        imageBadge: '⚡ INDOOR & SMART TRAINER',
        step: '01 / START',
        pill: 'TEST & ZONE',
        tags: ['📊 Test & Analisi', 'Autogestito', 'MONITORAGGIO POTENZA'],
        features: [
          'Protocollo ufficiale per il test FTP indoor o all’aperto',
          'Calibrazione precisa delle 7 zone di allenamento Z1-Z7',
          'Analisi della curva di potenza e stima del VO2max',
          'Check mensile e consigli di progressione via email'
        ],
        price: '29.9',
        priceUnit: '/ mese',
        priceNote: 'Nessun vincolo annuale',
        stripeUrl: 'https://stripe.com/it'
      }
    },
    {
      slotIndex: 1,
      targetId: 'SUB-CYC-ELITE',
      matchIds: ['sub-cyc-elite', 'sub-cyc-pro'],
      fallback: {
        id: 'SUB-CYC-ELITE',
        title: 'Elite 1:1 VIP Coaching',
        subtitle: 'Il massimo del supporto professionale: contatto prioritario via email illimitato, feedback continuo e adattamenti quotidiani.',
        image: 'image/card-biomeccanica.png',
        imageBadge: '🚴 STRADA, GRAVEL & MTB',
        step: '02 / PERFORMANCE',
        pill: 'FULL COACHING 1:1',
        tags: ['⚡ 1:1 Illimitato', 'Agonista / Elite', 'ALTA PERFORMANCE VIP'],
        features: [
          'Programmazione dinamica e flessibile giorno per giorno',
          'Contatto diretto quotidiano con Daniel Rocchi via email',
          'Analisi approfondita telemetria (W/kg, VAM, TSS, Fatica cronica)',
          'Consulenza biomeccanica video e test FTP illimitati'
        ],
        price: '99.9',
        priceUnit: '/ mese',
        priceNote: 'Supporto completo 360°',
        stripeUrl: 'https://stripe.com/it'
      }
    },
    {
      slotIndex: 2,
      targetId: 'SUB-STR-CORE',
      matchIds: ['sub-str-core'],
      fallback: {
        id: 'SUB-STR-CORE',
        title: 'Strength & Core Conditioning',
        subtitle: 'Costruisci un telaio solido: due schede di forza e stabilità specifiche per eliminare il mal di schiena in sella.',
        image: 'image/card-functional.png',
        imageBadge: '🏋️ PALESTRA & CORE',
        step: '03 / COMPLEMENTARE',
        pill: 'CORE & FORZA',
        tags: ['🏋️ Palestra / Home Gym', 'Tutti i ciclisti', 'FORZA & STABILITÀ SELLA'],
        features: [
          'Schede di Functional Training da fare a casa o in palestra (30 min)',
          'Video-tutorial per ogni esercizio (kettlebell, plank, squat bulgaro)',
          'Focus su catena posteriore, stabilità bacino e anti-rotazione',
          'Integrazione perfetta senza imballare le gambe per la bici'
        ],
        price: '19.9',
        priceUnit: '/ mese',
        priceNote: 'Ideale come integrazione',
        stripeUrl: 'https://stripe.com/it'
      }
    }
  ];

  // Memoria dei 3 pacchetti attivi
  let activeHomePackages = TARGET_PACKAGE_SPECS.map(s => ({ ...s.fallback }));

  // Parser Google Sheets GViz table
  function parseGoogleSheetTable(table) {
    if (!table || !table.cols || !table.rows) return [];

    const findColIdx = (...keywords) => {
      for (const kw of keywords) {
        const cleanKw = kw.toLowerCase().trim();
        for (let i = 0; i < table.cols.length; i++) {
          const l = (table.cols[i].label || '').toLowerCase().trim();
          if (l === cleanKw) return i;
        }
      }
      for (const kw of keywords) {
        const cleanKw = kw.toLowerCase().trim();
        for (let i = 0; i < table.cols.length; i++) {
          const l = (table.cols[i].label || '').toLowerCase().trim();
          if (l.includes(cleanKw)) return i;
        }
      }
      return -1;
    };

    const idIdx = findColIdx('codice id', 'id', 'codice');
    const titleIdx = findColIdx('nome pacchetto', 'titolo', 'nome', 'title');
    const subIdx = findColIdx('descrizione', 'sottotitolo', 'subtitle');
    const featsIdx = findColIdx('caratteristiche', 'cosa include', 'punti di forza', 'features');
    const pricePromoIdx = findColIdx('prezzo (€)', 'prezzo promo', 'prezzo', 'price');
    const priceListIdx = findColIdx('listino originale', 'prezzo listino', 'listino', 'pricelist');
    const priceUnitIdx = findColIdx('tipo prezzo', 'tipo / frequenza', 'frequenza', 'unita', 'priceunit');
    const envIdx = findColIdx('ambiente', 'indoor / outdoor', 'env');
    const lvlIdx = findColIdx('livello atleta', 'livello', 'level');
    const eventIdx = findColIdx('evento / focus', 'evento', 'obiettivo', 'gara', 'event');
    const imgIdx = findColIdx('immagine', 'image', 'img');
    const stripeIdx = findColIdx('link stripe', 'stripe', 'checkout');

    // Colonne traduzioni per lingua (EN, DE, FR) da Google Fogli
    const transCols = {
      en: {
        title: findColIdx('titolo_en', 'title_en', 'titolo en', 'title en'),
        sub: findColIdx('sottotitolo_en', 'subtitle_en', 'sottotitolo en', 'subtitle en', 'descrizione_en'),
        feats: findColIdx('cosa_include_en', 'caratteristiche_en', 'features_en', 'cosa include en', 'features en')
      },
      de: {
        title: findColIdx('titolo_de', 'title_de', 'titolo de', 'title de'),
        sub: findColIdx('sottotitolo_de', 'subtitle_de', 'sottotitolo de', 'subtitle de', 'descrizione_de'),
        feats: findColIdx('cosa_include_de', 'caratteristiche_de', 'features_de', 'cosa include de', 'features de')
      },
      fr: {
        title: findColIdx('titolo_fr', 'title_fr', 'titolo fr', 'title fr'),
        sub: findColIdx('sottotitolo_fr', 'subtitle_fr', 'sottotitolo fr', 'subtitle fr', 'descrizione_fr'),
        feats: findColIdx('cosa_include_fr', 'caratteristiche_fr', 'features_fr', 'cosa include fr', 'features fr')
      }
    };

    const getVal = (row, idx) => {
      if (idx === -1 || !row.c || !row.c[idx]) return '';
      const cell = row.c[idx];
      if (cell.v === null || cell.v === undefined) return '';
      return cell.f !== undefined ? cell.f : cell.v;
    };

    const items = [];
    table.rows.forEach(r => {
      const id = String(getVal(r, idIdx)).trim();
      const title = String(getVal(r, titleIdx)).trim();
      if (!id || !title) return;

      const pricePromoStr = String(getVal(r, pricePromoIdx)).replace(/[^0-9.,]/g, '').replace(',', '.').trim();
      const priceListStr = String(getVal(r, priceListIdx)).replace(/[^0-9.,]/g, '').replace(',', '.').trim();
      const priceVal = parseFloat(pricePromoStr) || parseFloat(priceListStr) || 0;

      const featsRaw = String(getVal(r, featsIdx)).trim();
      const features = featsRaw ? featsRaw.split(/[\n;•]+/).map(f => f.trim().replace(/^[-•*]\s*/, '')).filter(Boolean) : [];

      const translations = {};
      for (const lang of ['en', 'de', 'fr']) {
        const tCols = transCols[lang];
        const tTitle = tCols.title !== -1 ? String(getVal(r, tCols.title)).trim() : '';
        const tSub = tCols.sub !== -1 ? String(getVal(r, tCols.sub)).trim() : '';
        const tFeatsRaw = tCols.feats !== -1 ? String(getVal(r, tCols.feats)).trim() : '';
        const tFeats = tFeatsRaw ? tFeatsRaw.split(/[\n;•]+/).map(f => f.trim().replace(/^[-•*]\s*/, '')).filter(Boolean) : [];
        if (tTitle || tSub || tFeats.length > 0) {
          translations[lang] = {
            title: tTitle || '',
            subtitle: tSub || '',
            features: tFeats
          };
        }
      }

      items.push({
        id,
        title,
        subtitle: String(getVal(r, subIdx)).trim(),
        features,
        price: priceVal ? (Number.isInteger(priceVal) ? String(priceVal) : priceVal.toFixed(1)) : '',
        priceUnit: String(getVal(r, priceUnitIdx)).trim() || '/ mese',
        envLabel: String(getVal(r, envIdx)).trim(),
        levelLabel: String(getVal(r, lvlIdx)).trim(),
        event: String(getVal(r, eventIdx)).trim(),
        image: String(getVal(r, imgIdx)).trim(),
        stripeUrl: String(getVal(r, stripeIdx)).trim(),
        translations
      });
    });

    return items;
  }

  // Renderizza i 3 pacchetti nelle card della Home
  function renderHomePackages() {
    const cards = document.querySelectorAll('#percorsi .packages-grid .package-card');
    if (!cards || cards.length < 3) return;

    const curLang = (window.I18n && window.I18n.getCurrentLang) ? window.I18n.getCurrentLang() : 'it';
    const cI18n = window.COURSES_I18N;
    const labels = cI18n ? (cI18n.labels[curLang] || cI18n.labels.it) : null;

    TARGET_PACKAGE_SPECS.forEach((spec, idx) => {
      const card = cards[idx];
      const pkg = activeHomePackages[idx] || spec.fallback;
      if (!card || !pkg) return;

      // Traduzioni: priorità Google Fogli -> courses-i18n.js -> default italiano
      const itemTrans = (cI18n && cI18n.items && cI18n.items[pkg.id]) ? (cI18n.items[pkg.id][curLang] || null) : null;
      const sheetTrans = (pkg.translations && pkg.translations[curLang]) ? pkg.translations[curLang] : null;

      const titleText = (sheetTrans && sheetTrans.title) || (itemTrans && itemTrans.title) || pkg.title;
      const subtitleText = (sheetTrans && sheetTrans.subtitle) || (itemTrans && itemTrans.subtitle) || pkg.subtitle;
      const featsList = (sheetTrans && sheetTrans.features && sheetTrans.features.length) ? sheetTrans.features : ((itemTrans && itemTrans.features && itemTrans.features.length) ? itemTrans.features : pkg.features);

      // 1. Immagine di testata e badge
      const imgEl = card.querySelector('.package-card-img img');
      if (imgEl && pkg.image) {
        imgEl.src = pkg.image;
        imgEl.alt = titleText;
      }
      const imgBadgeEl = card.querySelector('.package-card-img-badge');
      if (imgBadgeEl && (pkg.imageBadge || pkg.envLabel)) {
        imgBadgeEl.textContent = pkg.imageBadge || pkg.envLabel;
      }

      // 2. Step e Pill
      const stepEl = card.querySelector('.package-step');
      if (stepEl && spec.fallback.step) {
        stepEl.textContent = spec.fallback.step;
      }
      const pillEl = card.querySelector('.package-badge-pill');
      if (pillEl) {
        pillEl.textContent = pkg.event || spec.fallback.pill;
      }

      // 3. Titolo h3 (classe aggiunta per stabilità)
      const titleEl = card.querySelector('h3');
      if (titleEl) {
        titleEl.textContent = titleText;
      }

      // 4. Sottotitolo
      const subEl = card.querySelector('.package-subtitle');
      if (subEl) {
        subEl.textContent = subtitleText || '';
      }

      // 5. Tags pill (Ambiente, Livello, Evento con fallback)
      const tagsContainer = card.querySelector('.package-tags');
      if (tagsContainer) {
        const dynamicTags = [pkg.envLabel, pkg.levelLabel, pkg.event].filter(t => t && String(t).trim().length > 0);
        const tagsToRender = dynamicTags.length ? dynamicTags : (pkg.tags || spec.fallback.tags || []);
        tagsContainer.innerHTML = tagsToRender.map(t => `<span>${t}</span>`).join('');
      }

      // 6. Features bullet points
      const featsContainer = card.querySelector('.package-features');
      if (featsContainer && Array.isArray(featsList) && featsList.length) {
        featsContainer.innerHTML = featsList.map(f => `<li>${f}</li>`).join('');
      }

      // 7. Box Prezzo
      const priceStrongEl = card.querySelector('.price-value strong');
      if (priceStrongEl) {
        priceStrongEl.textContent = pkg.price || spec.fallback.price;
      }
      const priceUnitSmall = card.querySelector('.price-value .price-currency small');
      if (priceUnitSmall) {
        const unitTranslated = (cI18n && cI18n.priceUnits && cI18n.priceUnits[pkg.priceUnit])
          ? (cI18n.priceUnits[pkg.priceUnit][curLang] || pkg.priceUnit)
          : (pkg.priceUnit || '/mese');
        priceUnitSmall.textContent = unitTranslated;
      }
      const priceNoteEl = card.querySelector('.price-meta .price-note');
      if (priceNoteEl && (pkg.priceNote || spec.fallback.priceNote)) {
        priceNoteEl.textContent = pkg.priceNote || spec.fallback.priceNote;
      }

      // 8. Pulsante CTA con redirect diretto a Stripe / fallback
      const btnEl = card.querySelector('button.button');
      if (btnEl) {
        const cfg = window.COURSES_CONFIG;
        const targetUrl = (pkg.stripeUrl && pkg.stripeUrl.trim().length > 0 && !pkg.stripeUrl.includes('placeholder'))
          ? pkg.stripeUrl.trim()
          : ((cfg && cfg.stripeFallbackUrl) ? cfg.stripeFallbackUrl : '#contatti');

        // Rimuove eventuali listener precedenti clonando il nodo
        const newBtn = btnEl.cloneNode(true);
        newBtn.addEventListener('click', function (e) {
          e.preventDefault();
          if (targetUrl.startsWith('#') || targetUrl.includes('html#')) {
            window.location.href = targetUrl;
          } else {
            window.open(targetUrl, '_blank', 'noopener,noreferrer');
          }
        });
        btnEl.parentNode.replaceChild(newBtn, btnEl);
      }
    });
  }

  // Caricamento da Google Fogli con JSONP
  function loadHomePackagesFromGoogleSheet() {
    const cfg = window.COURSES_CONFIG;
    if (!cfg || !cfg.enableLiveSync || !cfg.googleSheetId) {
      console.log('[CoachingOnline Home] Utilizzo dati di backup locali per i 3 pacchetti.');
      renderHomePackages();
      return;
    }

    const sheetId = cfg.googleSheetId.trim();
    const sheetNameParam = cfg.sheetName ? '&sheet=' + encodeURIComponent(cfg.sheetName.trim()) : '';
    const callbackName = 'coc_home_gviz_callback_' + Math.floor(Math.random() * 1000000);

    let isDone = false;
    const timeoutMs = cfg.timeoutMs || 4000;
    const timeoutId = setTimeout(() => {
      if (!isDone) {
        isDone = true;
        console.warn('[CoachingOnline Home] Timeout Google Fogli (' + timeoutMs + 'ms). Mantengo backup locale.');
        try { delete window[callbackName]; } catch (e) {}
        const oldScript = document.getElementById(callbackName);
        if (oldScript) oldScript.remove();
        renderHomePackages();
      }
    }, timeoutMs);

    window[callbackName] = function (json) {
      if (isDone) return;
      isDone = true;
      clearTimeout(timeoutId);

      try {
        if (json && json.table) {
          const remoteCourses = parseGoogleSheetTable(json.table);
          if (Array.isArray(remoteCourses) && remoteCourses.length > 0) {
            TARGET_PACKAGE_SPECS.forEach((spec, idx) => {
              // Cerca prima il targetId esatto (es. SUB-CYC-ELITE), poi eventuali alias di fallback
              let matched = remoteCourses.find(c => (c.id || '').toLowerCase().trim() === spec.targetId.toLowerCase().trim());
              if (!matched && spec.matchIds) {
                for (const altId of spec.matchIds) {
                  matched = remoteCourses.find(c => (c.id || '').toLowerCase().trim() === altId.toLowerCase().trim());
                  if (matched) break;
                }
              }
              if (matched) {
                activeHomePackages[idx] = {
                  ...spec.fallback,
                  ...matched,
                  price: matched.price || spec.fallback.price,
                  stripeUrl: matched.stripeUrl || spec.fallback.stripeUrl
                };
              }
            });
            console.log('✓ [CoachingOnline Home] Sincronizzati 3 pacchetti in tempo reale da Google Fogli.');
            renderHomePackages();
          }
        }
      } catch (err) {
        console.error('[CoachingOnline Home] Errore parsing pacchetti:', err);
        renderHomePackages();
      } finally {
        try { delete window[callbackName]; } catch (e) {}
        const scriptEl = document.getElementById(callbackName);
        if (scriptEl) scriptEl.remove();
      }
    };

    const script = document.createElement('script');
    script.id = callbackName;
    script.src = 'https://docs.google.com/spreadsheets/d/' + sheetId + '/gviz/tq?tqx=out:json;responseHandler:' + callbackName + sheetNameParam + '&nocache=' + Date.now();
    script.onerror = function () {
      if (isDone) return;
      isDone = true;
      clearTimeout(timeoutId);
      console.warn('[CoachingOnline Home] Impossibile contattare Google Fogli. Mantengo backup.');
      try { delete window[callbackName]; } catch (e) {}
      if (script.parentNode) script.remove();
      renderHomePackages();
    };

    document.head.appendChild(script);
  }

  // Hook cambio lingua reattivo
  window.addEventListener('coc:languageChanged', function () {
    renderHomePackages();
  });

  // Avvio al caricamento del DOM
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      renderHomePackages();
      loadHomePackagesFromGoogleSheet();
    });
  } else {
    renderHomePackages();
    loadHomePackagesFromGoogleSheet();
  }

  // Esporta helper globale per ispezione
  window.COC_HOME_PACKAGES = {
    getActive: () => activeHomePackages,
    reload: loadHomePackagesFromGoogleSheet,
    render: renderHomePackages
  };
})();
