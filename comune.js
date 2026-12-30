// Funzioni senza pagina: le usano app.js e inizia.js nel browser, genera.js in Node. Nessuna dipendenza.
const ENTI = 'Enti di ricerca e AFAM';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const linkSicuro = u => /^https?:\/\//i.test(u || '') ? u : null;
const oggi = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Rome' }).format(new Date());
const giorni = d => Math.round((Date.parse(d) - Date.parse(oggi)) / 86400000);
const dataIt = d => d ? d.split('-').reverse().join('/') : '';
const numero = n => n.toLocaleString('it-IT', { useGrouping: 'always' });
const ICONE = {
  esterno: '<svg class="icona" viewBox="0 0 24 24" aria-hidden="true"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>',
  chiudi: '<svg class="icona" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  x: '<svg class="icona" viewBox="0 0 24 24" aria-hidden="true" style="width:.9em;height:.9em"><path d="M6 6l12 12M18 6L6 18"/></svg>',
};

// Elenchi ufficiali (data/riferimenti.js): settori 2024 dal MUR, dipartimenti degli atenei statali da IndicePA.
const RIF = globalThis.JAZZBANDO_RIF || { aree: {}, gsd: {}, ssd: {}, vecchi: {}, dipartimenti: {} };
const GSD_DA_SSD = Object.fromEntries(Object.keys(RIF.gsd).map(g => [g.slice(3), g])); // "IINF-05" → "09/IINF-05"
const areaDiGsd = g => RIF.aree[+g.slice(0, 2)] || '';
const VUOTE = ['di', 'del', 'della', 'dell', 'delle', 'dei', 'degli', 'ed', 'per', 'con', 'dipartimento'];
const paroleDip = s => norm(s).split(/[^a-z0-9]+/).filter(w => w.length > 1 && !VUOTE.includes(w));

// ---------- Dati ----------
function prepara(lista) {
  return lista
    .filter(b => typeof b.scadenza === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(b.scadenza) && b.scadenza >= oggi) // gli scaduti non si mostrano mai; la data dev'essere una data
    .map(b => {
      const gsd = new Set((`${b.titolo} ${b.descrizione || ''}`.match(/\b\d{2}\/[A-Z]{4}-\d{2}\b/g) || []).filter(g => RIF.gsd[g]));
      // settori vecchi (es. SECS-P/01) tradotti nei nuovi: così il bando compare nei filtri GSD e SSD
      const _ssd = [...new Set((b.ssd || []).flatMap(x => RIF.vecchi?.[x] || [x]))];
      for (const x of _ssd) if (GSD_DA_SSD[x.slice(0, 7)]) gsd.add(GSD_DA_SSD[x.slice(0, 7)]);
      const _gsd = [...gsd];
      const area = b.area || (_gsd.length ? areaDiGsd(_gsd[0]) : null);
      const nomi = [..._gsd.map(g => RIF.gsd[g]), ..._ssd.map(x => RIF.ssd[x] || '')];
      return { ...b, regione: b.regione || ENTI, area, _gsd, _ssd, _dipP: new Set(paroleDip(b.dipartimento)),
        _t: norm([b.titolo, b.ateneo, b.dipartimento, area, b.tipo, b.referente, (b.ssd || []).join(' '), _ssd.join(' '), _gsd.join(' '), nomi.join(' '), b.descrizione].join(' ')) };
    });
}

function timbro(b) {
  const g = giorni(b.scadenza);
  const testo = g === 0 ? '<b>oggi</b>' : g === 1 ? '<b>1</b><small>giorno</small>' : `<b>${g}</b><small>giorni</small>`;
  return `<span class="timbro${g <= 7 ? ' urgente' : ''}" aria-hidden="true">${testo}<small class="data">${esc(dataIt(b.scadenza))}</small></span>`;
}

// Una riga che porta al dettaglio nella ricerca: la usano il quiz e le pagine generate
const rigaLink = (b, casa, motivo = '') => `<li>${motivo ? `<span class="motivo">${esc(motivo)}</span>` : ''}<a class="riga" href="${casa}#bando=${encodeURIComponent(b.id)}" data-id="${esc(b.id)}" data-scade="${esc(b.scadenza)}">
  ${timbro(b)}
  <span class="riga-testo"><span class="titolo">${esc(b.titolo)}<span class="vh">, scade il ${esc(dataIt(b.scadenza))}</span></span>
  <span class="dove">${esc(b.ateneo)}${b.dipartimento ? ', ' + esc(b.dipartimento) : ''}</span>
  <span class="etichette"><span class="etichetta tipo">${esc(b.tipo)}</span>${b.regione !== ENTI ? `<span class="etichetta regione">${esc(b.regione)}</span>` : ''}</span></span></a></li>`;

if (typeof module !== 'undefined') module.exports = { ENTI, RIF, esc, norm, oggi, dataIt, numero, prepara, rigaLink };
