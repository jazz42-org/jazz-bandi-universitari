// Su ogni pagina: dati, menu del telefono, tema, scadenze ricalcolate alla visita. Viene dopo comune.js.
const FONTE_LIVE = 'dati'; // lo serve pubblica/default.conf.template, che chiede i bandi a n8n
const RADICE = document.body.dataset.radice || './'; // dove sta la pagina principale rispetto a questa
const CASA = location.protocol === 'file:' ? RADICE + 'index.html' : RADICE; // con doppio clic serve il nome del file
const $ = s => document.querySelector(s);

async function caricaLive() {
  if (!FONTE_LIVE) throw new Error('nessuna fonte live');
  const r = await fetch(new URL(FONTE_LIVE, new URL(RADICE, location.href)), { signal: AbortSignal.timeout(15000) });
  if (!r.ok) throw new Error(r.status);
  const j = await r.json();
  if (!Array.isArray(j.bandi) || !j.bandi.length) throw new Error('vuoto');
  return j;
}

// Dati sempre aggiornati; se non rispondono, la copia in data/bandi.js, che si scarica solo in quel caso
async function caricaDati() {
  try { return { dati: await caricaLive(), copia: false }; }
  catch {
    await new Promise((si, no) => { const s = document.createElement('script'); s.src = RADICE + 'data/bandi.js'; s.onload = si; s.onerror = no; document.head.append(s); });
    return { dati: window.JAZZBANDO_SNAPSHOT, copia: true };
  }
}

const stretto = matchMedia('(max-width: 900px)');
// Su telefono il menu parte chiuso
if (stretto.matches) $('#menu').open = false;
stretto.addEventListener('change', e => { $('#menu').open = !e.matches; });

// Pagine generate: le scadenze si ricalcolano al momento della visita, gli scaduti spariscono
for (const r of document.querySelectorAll('.riga[data-scade]')) {
  if (r.dataset.scade < oggi) r.parentElement.remove();
  else r.querySelector('.timbro').outerHTML = timbro({ scadenza: r.dataset.scade });
}

// Tema chiaro o scuro: il chiaro è il default, la scelta resta salvata (chiave condivisa dalle app Jazz)
const bottoneTema = document.querySelector('.tema');
function tema(t) {
  document.documentElement.dataset.tema = t;
  const testo = `Passa al tema ${t === 'scuro' ? 'chiaro' : 'scuro'}`;
  bottoneTema.setAttribute('aria-label', testo);
  bottoneTema.title = testo;
}
tema(document.documentElement.dataset.tema || 'chiaro');
bottoneTema.addEventListener('click', () => {
  const t = document.documentElement.dataset.tema === 'scuro' ? 'chiaro' : 'scuro';
  tema(t);
  localStorage.setItem('jazz-tema', t);
});
