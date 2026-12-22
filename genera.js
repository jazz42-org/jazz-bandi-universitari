// Crea il sito da pubblicare: i file della app più le pagine per tipo, regione, area e ateneo, le guide e la sitemap.
// Uso: node genera.js <dati.json> [cartella]. Nelle pagine non entrano mai referenti e contatti.
// In locale non serve: la app funziona aprendo index.html.
const fs = require('fs'), path = require('path');
const [, , FILE, USCITA = 'sito'] = process.argv;
globalThis.window = globalThis;
require('./data/riferimenti.js');
const { ENTI, RIF, esc, norm, oggi, dataIt, numero, prepara, rigaLink } = require('./comune.js');
const taglia = (s, n) => s.length <= n ? s : s.slice(0, n + 1).replace(/[\s,;:(–-]+\S*$/, '') + '…'; // come in jazz-concorsi/lib.js
const guide = require('./guide.js');
const BASE = 'https://jazz42.org/bandi/', PER_PAGINA = 100;
const dati = JSON.parse(fs.readFileSync(FILE, 'utf8'));
// Molti titoli citano il docente responsabile: nelle pagine che i motori di ricerca conservano il nome non entra.
// shortcut: si riconosce solo un nome preceduto da prof., dott. o dr.; uno scritto senza titolo può sfuggire.
const senzaNomi = t => t.replace(/[\s,;(–-]*(?:(?:resp|responsabile|referente|tutor|supervisore|titolare|docente)\.?\s+(?:scientific[oa]\s+)?:?\s*)?(?<![\p{L}])(?:prof|dott|dr)(?:\.?\s?(?:ssa|ri)\b)?(?:\.\s*|\s+)(?:\p{L}\.\s*)*[\p{L}'’]+(?:\s+[\p{L}'’]+){0,3}\)?/giu, ' ').replace(/\s+/g, ' ').trim();
const bandi = prepara(dati.bandi || []).map(b => ({ ...b, titolo: senzaNomi(b.titolo) || b.tipo })).sort((a, b) => a.scadenza.localeCompare(b.scadenza));
if (bandi.length < 200) throw Error(`Solo ${bandi.length} bandi aperti: il sito non si tocca`);

const slug = s => norm(s).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const quanti = n => `${numero(n)} ${n === 1 ? 'bando aperto' : 'bandi aperti'}`;
const TIPI = {
  'Dottorato': 'Bandi di dottorato di ricerca', 'Post-doc': 'Bandi per incarichi post-doc', 'Contratto di ricerca': 'Bandi per contratti di ricerca', 'Incarico di ricerca': 'Bandi per incarichi di ricerca',
  'Assegno di ricerca': 'Bandi per assegni di ricerca', 'Borsa di ricerca': 'Bandi per borse di ricerca', 'Ricercatore (RTT/RTD)': 'Concorsi per ricercatore universitario (RTT e RTD)', 'Professore': 'Concorsi per professore universitario',
  'Tecnologo': 'Concorsi per tecnologo all’università', 'Docenza a contratto': 'Bandi di docenza a contratto', 'Didattica integrativa': 'Bandi di didattica integrativa', 'Tutorato': 'Bandi di tutorato universitario',
  'Collaborazione': 'Bandi di collaborazione con l’università', 'Personale tecnico-amministrativo': 'Concorsi per personale tecnico-amministrativo all’università', 'Tirocinio': 'Bandi di tirocinio all’università',
  'Ammissione a corsi': 'Bandi di ammissione a master e corsi universitari', 'Premi e mobilità per studenti': 'Premi, borse e mobilità per studenti universitari',
};
const gruppo = (campo, nomi, titolo) => nomi.map(nome => ({ nome, titolo: titolo(nome), slug: slug(nome), lista: bandi.filter(b => b[campo] === nome) }));
const presenti = campo => [...new Set(bandi.map(b => b[campo]).filter(Boolean))];
const alfabetico = (a, b) => a.localeCompare(b, 'it');
const GRUPPI = {
  tipo: ['Per tipo', gruppo('tipo', Object.keys(TIPI), n => TIPI[n])],
  regione: ['Per regione', gruppo('regione', presenti('regione').filter(r => r !== ENTI).sort(alfabetico), n => `Bandi universitari ${{ Lazio: 'nel Lazio', Marche: 'nelle Marche' }[n] || 'in ' + n}`)],
  area: ['Per area', gruppo('area', Object.values(RIF.aree), n => `Bandi universitari, area ${n}`)],
  // anche gli atenei senza bandi: la pagina resta, così l'indirizzo non va e viene
  ateneo: ['Per ateneo', gruppo('ateneo', [...new Set([...Object.keys(RIF.dipartimenti), ...presenti('ateneo')])].sort(alfabetico), n => `Bandi e concorsi aperti: ${n}`)],
};

const leggi = f => fs.readFileSync(path.join(__dirname, f), 'utf8').replace(/\r\n/g, '\n');
const unaVolta = (h, da, a) => { if (h.split(da).length !== 2) throw Error('Modello cambiato: ' + da); return h.replace(da, () => a); };
const pulisci = h => h.replace(/(href=")([^":]*?)index\.html(?=["#])/g, (_, a, c) => a + (c || './')); // online l'indirizzo è la cartella
const modello = leggi('inizia/index.html'), PIEDE = '<a href="#piede">Fonti e licenze</a>';
const conGuide = (h, su) => unaVolta(h, PIEDE, `<a href="${su}guide/">Guide</a>\n      ${PIEDE}`);
const pagine = new Map(), sitemap = [];
function metti(percorso, html, indice = true) {
  if (pagine.has(percorso)) throw Error('Due pagine con lo stesso indirizzo: ' + percorso);
  pagine.set(percorso, pulisci(html).replace(/<!--[\s\S]*?-->\n?/g, ''));
  if (indice) sitemap.push(BASE + percorso);
}

function pagina(percorso, { titolo, descrizione, genitore = [], corpo, indice = true }) {
  const su = '../'.repeat(percorso.split('/').length - 1), passi = [['Bandi', ''], ...genitore, [titolo, percorso]];
  const json = { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: passi.map(([name, p], i) => ({ '@type': 'ListItem', position: i + 1, name, item: BASE + p })) };
  const briciole = `<nav class="briciole" aria-label="Percorso">${passi.slice(0, -1).map(([t, p]) => `<a href="${su}${p}">${esc(t)}</a> <span aria-hidden="true">/</span> `).join('')}<span aria-current="page">${esc(titolo)}</span></nav>`;
  let h = unaVolta(modello, '<a href="index.html" aria-current="page">Trova quelli per te</a>', '<a href="../inizia/">Trova quelli per te</a>');
  h = unaVolta(h, '\n<script src="../domande.js"></script>\n<script src="../inizia.js"></script>', '');
  h = h.replace(/(href|src|data-radice)="\.\.\//g, `$1="${su}`)
    .replace(/<title>.*<\/title>/, () => `<title>${esc(titolo)} | Jazz42</title>`)
    .replace(/(<meta (?:name="description"|property="og:description") content=")[^"]*/g, (_, a) => a + esc(taglia(descrizione, 155)))
    .replace(/(<meta property="og:title" content=")[^"]*/, (_, a) => a + esc(titolo))
    .replace(/((?:rel="canonical" href|property="og:url" content)=")[^"]*/g, (_, a) => a + BASE + percorso);
  h = unaVolta(h, '</head>', `${indice ? '' : '<meta name="robots" content="noindex">\n'}<script type="application/ld+json">${JSON.stringify(json).replace(/</g, '\\u003c')}</script>\n</head>`);
  metti(percorso, conGuide(h, su).replace(/<main[\s\S]*<\/main>/, () => corpo(su, briciole)), indice);
}

const elencoLink = (k, su, tranne) => `<ul class="voci">${GRUPPI[k][1].filter(g => g.lista.length && g.nome !== tranne).map(g => `<li><a href="${su}${k}/${g.slug}/">${esc(g.nome)}</a> <span class="n">${numero(g.lista.length)}</span></li>`).join('')}</ul>`;
for (const [k, [, lista]] of Object.entries(GRUPPI)) for (const g of lista) {
  const n = g.lista.length, altro = k === 'tipo' ? 'regione' : 'tipo', conta = new Map();
  for (const b of g.lista) if (b[altro] !== ENTI) conta.set(b[altro], (conta.get(b[altro]) || 0) + 1);
  const primi = [...conta].sort((a, b) => b[1] - a[1]).slice(0, 4).map(([t, c]) => `${t} (${numero(c)})`).join(', ');
  pagina(`${k}/${g.slug}/`, {
    titolo: g.titolo, indice: n > 0,
    descrizione: n ? `${g.titolo}: ${quanti(n)} con scadenza, ateneo e link al bando ufficiale.${primi ? ` I più numerosi: ${primi}.` : ''}` : `${g.titolo}: adesso non ci sono bandi aperti. La pagina si aggiorna ogni giorno.`,
    corpo: (su, briciole) => `<main id="contenuto">
<header class="testata"><div class="testata-dentro una"><div>
  ${briciole}
  <h1 class="titolo-vista">${esc(g.titolo)}</h1>
  <p class="stato-dati"><strong>${n ? quanti(n) : 'Nessun bando aperto adesso'}</strong>${n > 1 ? ', dal più vicino alla scadenza' : ''}. Aggiornato il ${dataIt(dati.aggiornato.slice(0, 10))}.${primi ? ` I più numerosi: ${esc(primi)}.` : ''}${k === 'area' ? ' Molti bandi non indicano l’area e qui non ci sono.' : ''}</p>
  <a class="primario invito" href="${su}inizia/">Trova quelli per te</a>
</div></div></header>
<div class="corpo una">
  <section aria-label="Bandi"><ul class="elenco">${g.lista.slice(0, PER_PAGINA).map(b => rigaLink(b, su)).join('\n')}</ul>
  <a class="altri" href="${su}${n ? `#${k}=${encodeURIComponent(g.nome)}` : ''}">${n > PER_PAGINA ? `Vedi tutti i ${numero(n)} e filtra` : n ? 'Aggiungi altri filtri' : 'Vedi tutti i bandi aperti'}</a></section>
  <section class="altre"><h2>${{ tipo: 'Altri tipi di bando', regione: 'Altre regioni', area: 'Altre aree', ateneo: 'Bandi per regione' }[k]}</h2>${elencoLink(k === 'ateneo' ? 'regione' : k, su, g.nome)}</section>
</div></main>`,
  });
}

pagina('guide/', {
  titolo: 'Guide ai bandi universitari', descrizione: 'Guide brevi e gratuite ai bandi universitari: che titolo serve, quanto durano i contratti, come si fa domanda. Con le fonti ufficiali.',
  corpo: (su, briciole) => `<main id="contenuto" class="guida">${briciole}<h1>Guide ai bandi universitari</h1><p class="guida-sotto">Brevi, con le fonti ufficiali.</p>${guide.map(g => `<h2><a href="${su}guide/${g.slug}/">${esc(g.titolo)}</a></h2><p class="guida-sotto">${esc(g.descrizione)}</p>`).join('')}</main>`,
});
for (const g of guide) pagina(`guide/${g.slug}/`, {
  titolo: g.titolo, descrizione: g.descrizione, genitore: [['Guide', 'guide/']],
  corpo: (su, briciole) => `<main id="contenuto" class="guida guida-testo">${briciole}<h1>${esc(g.titolo)}</h1>${g.testo(su)}
<h2>Trova i bandi per te</h2><p>Cinque domande, sempre da scegliere.</p><a class="primario" href="${su}inizia/">Comincia</a>
<h2>Fonti</h2><ul>${g.fonti.map(([t, u]) => `<li><a href="${esc(u)}" rel="noopener">${esc(t)}</a></li>`).join('')}</ul>
<p class="nota">Controllata il ${dataIt(g.controllata)}. Fa fede il bando ufficiale, che può chiedere altro.</p></main>`,
});

// Pagina principale: i primi bandi e i link ci sono anche prima che partano gli script
let casa = conGuide(leggi('index.html'), '');
casa = unaVolta(casa, '<li class="caricamento">Carico i bandi…</li>', bandi.slice(0, 30).map(b => rigaLink(b, './')).join('\n'));
casa = unaVolta(casa, 'Carico i bandi aperti…', `<strong>${quanti(bandi.length)}</strong> in tutta Italia`);
casa = unaVolta(casa, '<section class="fascia"', `<nav class="sfoglia" aria-labelledby="sfoglia-t"><h2 id="sfoglia-t">Sfoglia i bandi</h2>${Object.entries(GRUPPI).map(([k, [t]]) => `<details><summary>${t}</summary>${elencoLink(k, '')}</details>`).join('')}<details><summary>Guide</summary><ul class="voci">${guide.map(g => `<li><a href="guide/${g.slug}/">${esc(g.titolo)}</a></li>`).join('')}</ul></details></nav>\n<section class="fascia"`);
metti('', casa);
metti('inizia/', conGuide(modello, '../').replace('href="index.html" aria-current', 'href="./" aria-current'));

fs.rmSync(USCITA, { recursive: true, force: true });
for (const f of ['app.js', 'comune.js', 'pagina.js', 'domande.js', 'inizia.js', 'style.css', 'assets', 'data/bandi.js', 'data/riferimenti.js']) fs.cpSync(path.join(__dirname, f), path.join(USCITA, f), { recursive: true, filter: x => !/copertine.*\.png$/.test(x) });
for (const [p, h] of pagine) { const d = path.join(USCITA, p); fs.mkdirSync(d, { recursive: true }); fs.writeFileSync(path.join(d, 'index.html'), h); }
fs.writeFileSync(path.join(USCITA, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemap.map(u => `<url><loc>${esc(u)}</loc>${/\/(guide|inizia)\//.test(u) ? '' : `<lastmod>${oggi}</lastmod>`}</url>`).join('\n')}\n</urlset>\n`);
console.log(`Pagine: ${pagine.size}, in sitemap ${sitemap.length}, bandi aperti ${bandi.length}`);
