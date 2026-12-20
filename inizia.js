// Domande guidate: si sceglie sempre, non si scrive mai. Le risposte restano nel browser e nell'indirizzo dopo "#".
(async () => {
  const { TITOLI, OBIETTIVI, TEMPI, adatto, stima } = Domande;
  const box = $('#passo'), PASSO = 50, TITOLO = 1, CERCO = 2, AREA = 3, DOVE = 4, TEMPO = 5, FINE = 6;
  let B;
  try {
    B = prepara((await caricaDati()).dati.bandi).map(b => ({ ...b, giorni: giorni(b.scadenza), regioneNota: b.regione !== ENTI, stimate: stima(b, RIF.aree) }))
      .sort((a, b) => a.scadenza.localeCompare(b.scadenza));
  } catch { box.classList.add('pronto'); return; } // resta il testo già nella pagina

  const AREE = Object.values(RIF.aree), REGIONI = [...new Set(B.filter(b => b.regioneNota).map(b => b.regione))].sort((a, b) => a.localeCompare(b, 'it'));
  const vuoto = () => ({ passo: 0, titolo: 0, obiettivi: [], aree: [], regioni: [], tempo: 0 });
  let r = vuoto(), mostra = PASSO, mostraForse = PASSO;
  function leggi() {
    const p = new URLSearchParams(location.hash.slice(1)), intero = (k, max) => { const n = +p.get(k); return Number.isInteger(n) && n >= 0 && n <= max ? n : 0; };
    r = {
      passo: intero('passo', FINE), titolo: intero('titolo', TITOLI.length - 1), obiettivi: p.getAll('cerco').filter(x => Object.hasOwn(OBIETTIVI, x)),
      aree: p.getAll('area').filter(x => AREE.includes(x)), regioni: p.getAll('regione').filter(x => REGIONI.includes(x)), tempo: Object.hasOwn(TEMPI, p.get('tempo')) ? +p.get('tempo') : 0,
    };
  }
  function vai(passo) {
    r.passo = passo; mostra = mostraForse = PASSO;
    const p = new URLSearchParams({ passo, titolo: r.titolo, tempo: r.tempo });
    for (const [k, campo] of [['cerco', 'obiettivi'], ['area', 'aree'], ['regione', 'regioni']]) for (const x of r[campo]) p.append(k, x);
    history.pushState(null, '', '#' + p);
    disegna();
  }

  // Ogni risultato è [bando, motivi per controllarlo]; senza motivi è adatto
  const cerca = x => B.map(b => [b, adatto(b, { ...r, ...x })]).filter(([, m]) => m);
  // Quanti restano con una risposta, contando solo le domande già fatte
  const quanti = x => cerca({ ...(r.passo <= AREA ? { regioni: [] } : {}), ...(r.passo <= CERCO ? { aree: [] } : {}), tempo: 0, ...x }).length;
  const voce = (testo, dati, n, premuta, larga) => `<button type="button" class="scelta-voce${larga ? ' larga' : ''}" ${dati}${premuta === undefined ? '' : ` aria-pressed="${premuta}"`}><span>${esc(testo)}</span>${n === undefined ? '' : `<span class="n">${numero(n)}<span class="vh"> ${n === 1 ? 'bando' : 'bandi'}</span></span>`}</button>`;
  const testa = () => `<div class="guida-testa"><button type="button" class="guida-indietro" data-fai="indietro">← Indietro</button><div class="avanza" role="progressbar" aria-label="Domande" aria-valuemin="0" aria-valuemax="5" aria-valuenow="${Math.min(r.passo, 5)}">${[1, 2, 3, 4, 5].map(i => `<i${i <= r.passo ? ' class="fatto"' : ''}></i>`).join('')}</div></div>`;
  const domanda = (titolo, sotto, voci) => `${testa()}<h1 tabindex="-1">${esc(titolo)}</h1><p class="guida-sotto">${esc(sotto)}</p><div class="scelte" role="group" aria-label="${esc(titolo)}">${voci}</div>`;
  const multipla = (campo, voci, titolo, sotto, tutte) => domanda(titolo, sotto, voce(tutte, `data-tutte="${campo}"`, undefined, undefined, true)
    + voci.map(([v, testo]) => voce(testo, `data-campo="${campo}" data-valore="${esc(v)}"`, quanti({ [campo]: [v] }), r[campo].includes(v))).join(''))
    + `<div class="guida-avanti"><button type="button" class="primario" id="avanti" data-fai="avanti"${r[campo].length ? '' : ' disabled'}>Continua</button></div>`;
  const stesse = lista => lista.map(x => [x, x]);

  const PASSI = [
    () => `<h1 tabindex="-1">Trova i bandi per te</h1>
      <p class="guida-sotto"><strong>${numero(B.length)} bandi universitari aperti</strong> adesso. Rispondi a 5 domande e vedi quali guardare per primi.</p>
      <div class="guida-avanti"><button type="button" class="primario" data-fai="avanti">Comincia</button></div>
      <p class="nota">Non devi scrivere niente, solo scegliere. È gratis e senza account: le risposte non lasciano il tuo browser.</p>
      <p><a href="${CASA}">So già cosa cerco: vai alla ricerca</a></p>`,
    () => domanda('Che titolo di studio hai?', 'Scegli il più alto. Se stai ancora studiando, scegli «Sto facendo l’università».', [1, 2, 3, 4, 5, 6, 0].map(i => voce(TITOLI[i], `data-titolo="${i}"`, quanti({ titolo: i, obiettivi: [] }), undefined, true)).join('')),
    () => multipla('obiettivi', Object.entries(OBIETTIVI).map(([k, [t]]) => [k, t]), 'Che cosa cerchi?', 'Puoi scegliere più risposte.', 'Va bene tutto, o non so'),
    () => multipla('aree', stesse(AREE), 'In quale area?', 'Puoi sceglierne più di una. Molti bandi non la indicano: li trovi tra quelli da controllare.', 'Qualsiasi area, o non so'),
    () => multipla('regioni', stesse(REGIONI), 'Dove?', 'Puoi scegliere più regioni.', 'Tutta Italia'),
    () => domanda('Quanto tempo ti serve per la domanda?', 'Togliamo i bandi che scadono prima.', Object.entries(TEMPI).map(([k, t]) => voce(t, `data-tempo="${k}"`, quanti({ tempo: +k }), undefined, true)).join('')),
    risultati,
  ];

  function risultati() {
    const tutti = cerca({}), si = tutti.filter(([, m]) => !m.length).map(([b]) => b);
    // prima quelli con l'area riconosciuta dal nome, poi quelli con meno cose da controllare
    const peso = ([b, m]) => m.length - (r.aree.length && !b.area && b.stimate.some(x => r.aree.includes(x)) ? 1.5 : 0);
    const forse = tutti.filter(([, m]) => m.length).sort((x, y) => peso(x) - peso(y));
    const altri = (lista, n, quale) => lista.length > n ? `<button type="button" class="altri" data-altri="${quale}">Mostra altri ${numero(Math.min(PASSO, lista.length - n))} (ne restano ${numero(lista.length - n)})</button>` : '';
    const risposta = (testo, passo) => `<button type="button" class="attivo" data-vai="${passo}" aria-label="Cambia risposta: ${esc(testo)}">${esc(testo)}</button>`;
    const breve = (lista, nessuna, nome) => lista.length > 1 ? `${lista.length} ${nome}` : lista[0] || nessuna;
    return `${testa()}<h1 tabindex="-1"><span class="guida-numero">${numero(si.length)}</span> ${si.length === 1 ? 'bando aperto' : 'bandi aperti'} per te</h1>
      <p class="guida-sotto">${forse.length ? `Più ${numero(forse.length)} da controllare, in fondo. ` : ''}Tocca una risposta per cambiarla.</p>
      <div class="risposte">${risposta(r.titolo ? TITOLI[r.titolo] : 'Titolo non indicato', TITOLO)}${risposta(breve(r.obiettivi.map(o => OBIETTIVI[o][0]), 'Cerco di tutto', 'obiettivi'), CERCO)}${risposta(breve(r.aree, 'Qualsiasi area', 'aree'), AREA)}${risposta(breve(r.regioni, 'Tutta Italia', 'regioni'), DOVE)}${risposta(TEMPI[r.tempo], TEMPO)}</div>
      <p class="nota">È una prima selezione, non una verifica dei requisiti: li ricaviamo dal tipo di bando, e abbiamo tolto i tipi che di regola chiedono un altro titolo. Fa fede il bando ufficiale.</p>
      ${si.length ? `<h2>I tuoi bandi, dal più vicino alla scadenza</h2><ul class="elenco" id="l-si">${si.slice(0, mostra).map(b => rigaLink(b, CASA)).join('')}</ul>${altri(si, mostra, 'si')}` : `<p class="vuoto"><strong>Nessun bando sicuro con queste risposte</strong>${forse.length ? 'Guarda quelli da controllare qui sotto, oppure cambia' : 'Cambia'} una risposta qui sopra.</p>`}
      ${forse.length ? `<h2>${numero(forse.length)} da controllare</h2><p class="guida-sotto">Potrebbero andare bene, ma c’è qualcosa da verificare sul bando.</p><ul class="elenco" id="l-forse">${forse.slice(0, mostraForse).map(([b, m]) => rigaLink(b, CASA, `Da verificare: ${m.join('; ')}`)).join('')}</ul>${altri(forse, mostraForse, 'forse')}` : ''}
      <p><button type="button" class="azzera" data-fai="ricomincia">Ricomincia da capo</button></p>`;
  }

  function disegna(fuoco = true) {
    box.innerHTML = PASSI[r.passo]();
    box.classList.add('pronto');
    if (fuoco) { scrollTo(0, 0); box.querySelector('h1').focus({ preventScroll: true }); }
  }
  box.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    const d = b.dataset;
    if (d.fai === 'avanti') vai(r.passo + 1);
    else if (d.fai === 'indietro') vai(r.passo - 1);
    else if (d.fai === 'ricomincia') { r = vuoto(); vai(0); }
    else if (d.vai) vai(+d.vai);
    else if (d.titolo) { r.titolo = +d.titolo; vai(CERCO); }
    else if (d.tempo) { r.tempo = +d.tempo; vai(FINE); }
    else if (d.tutte) { r[d.tutte] = []; vai(r.passo + 1); }
    else if (d.campo) {
      const premuta = !r[d.campo].includes(d.valore);
      r[d.campo] = premuta ? [...r[d.campo], d.valore] : r[d.campo].filter(x => x !== d.valore);
      b.setAttribute('aria-pressed', premuta);
      $('#avanti').disabled = !r[d.campo].length;
    } else if (d.altri) {
      const da = d.altri === 'si' ? mostra : mostraForse;
      if (d.altri === 'si') mostra += PASSO; else mostraForse += PASSO;
      disegna(false);
      document.querySelectorAll(`#l-${d.altri} .riga`)[da]?.focus();
    }
  });
  addEventListener('popstate', () => { leggi(); disegna(); });
  leggi();
  disegna(false);
})();
