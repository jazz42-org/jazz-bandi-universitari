// Controlli dei parser: node scraper/test.js
const assert = require('assert');
const fs = require('fs');
const c = require('./core');

assert.deepStrictEqual(c.ateneo('Univ. MILANO-BICOCCA'), { ateneo: 'Università di Milano-Bicocca', regione: 'Lombardia' });
assert.strictEqual(c.ateneo('PIEMONTE ORIENTALE').regione, 'Piemonte');
assert.strictEqual(c.ateneo('Politecnico MILANO').ateneo, 'Politecnico di Milano');
assert.strictEqual(c.ateneo('ROMA &quot;La Sapienza&quot;').ateneo, 'Sapienza Università di Roma');
assert.strictEqual(c.ateneo('Univ. CAMPANIA - “L. VANVITELLI”').regione, 'Campania');
assert.strictEqual(c.ateneo('Univ.Stran.REGGIO C.').regione, 'Calabria');
assert.strictEqual(c.ateneo('unibo').ateneo, 'Università di Bologna');
assert.strictEqual(c.ateneo('CNR - Istituto Nanoscienze').regione, null);

assert.strictEqual(c.tipo('Incarico di tutor d’aula per il corso di perfezionamento'), 'Tutorato');
assert.strictEqual(c.tipo('Affidamento di insegnamento a contratto art. 23'), 'Docenza a contratto');
assert.strictEqual(c.tipo('INCARICO POST-DOC EX ART. 22-BIS L. 240/10'), 'Post-doc');
assert.strictEqual(c.tipo('1 posto da ricercatore a tempo determinato in Tenure Track'), 'Ricercatore (RTT/RTD)');
assert.strictEqual(c.tipo('Progetto qualsiasi', 'Dottorato'), 'Dottorato');

assert.deepStrictEqual(c.settori('SSD IINF-05/A - GSD 09/IINF-05 e FIS/06 e SECS-P/01'), ['IINF-05/A', 'FIS/06', 'SECS-P/01']);
assert.strictEqual(c.area('GSD 09/IINF-05', ['IINF-05/A']), "Ingegneria industriale e dell'informazione");
assert.strictEqual(c.area('', ['M-PED/01']), 'Scienze storiche, filosofiche, pedagogiche e psicologiche');
assert.strictEqual(c.dipartimento('INCARICO POST-DOC – Dipartimento Informatica - Scienza e Ingegneria - SSD IINF-05/A'), 'Dipartimento Informatica');
assert.strictEqual(c.dipartimento('CONTRATTO DI RICERCA - DIPARTIMENTO DI FILOLOGIA CLASSICA E ITALIANISTICA - SSD INFO-01/A'), 'DIPARTIMENTO DI FILOLOGIA CLASSICA E ITALIANISTICA');

const lista = '<em class="aperto"> scade il 02/02/2027 - alle ore 12:00</em><br /><strong>Univ. BOLZANO</strong><br />Titolo: <a href="/incarichipostdoc.php/public/fellowship/id_fellow/318150">Processi agentici</a><br /><strong>S.S.D. Informatica INFO-01/A</strong><br />Numero posti: 1 </p>';
const [m] = c.parseListaMUR(lista, 'incarichipostdoc.php/public/cercaFellowship', 'Post-doc');
assert.strictEqual(m.id, 'mur-incarichipostdoc-318150');
assert.strictEqual(m.scadenza, '2027-02-02');
assert.strictEqual(m.posti, 1);
assert.deepStrictEqual(m.ssd, ['INFO-01/A']);

const pica = '<a href="/unibo/incarichipd2026-94/" class="card"><div class="card_info"><h1 class="search_title">POST-DOC – Dipartimento di Architettura - SSD CEAR-08/D</h1><div class="default_call-data"><span><i class="glyphicon glyphicon-time"></i> 15-12-2026 10:00</span><span><i class="glyphicon glyphicon-time"></i> 29-12-2026 12:00</span><span><i class="glyphicon glyphicon-th" aria-hidden="true"></i> Incarichi post-doc</span></div></div></a><a href="/unibo/x/" class="card scaduto"><h1 class="search_title">vecchio</h1></a>';
const p = c.parsePICA(pica, 'unibo');
assert.strictEqual(p.length, 1);
assert.strictEqual(p[0].scadenza, '2026-12-29');
assert.strictEqual(p[0].pubblicato, '2026-12-15');
assert.strictEqual(p[0].tipo, 'Post-doc');

// Scaduti fuori: il 14 dicembre sparisce il 15.
assert.deepStrictEqual(c.soloAttivi([{ scadenza: '2026-12-14' }, { scadenza: '2026-12-15' }], '2026-12-15'), [{ scadenza: '2026-12-15' }]);
// la scadenza dev'essere una data AAAA-MM-GG: tutto il resto si scarta, anche se "viene dopo" oggi nel confronto tra testi
assert.deepStrictEqual(c.soloAttivi([{ scadenza: '<b>x</b>' }, { scadenza: ['2099-01-01'] }, { scadenza: '2099-01-01x' }, { scadenza: '2099-01-01' }], '2026-12-15'), [{ scadenza: '2099-01-01' }]);
(async () => {
  const post = scad => ({ acf: { data_scadenza: scad }, title: { rendered: 'Bando di prova' }, link: 'https://www.bandiuniversita.it/prova/', id: 1 });
  const get = async u => u.includes('bandiuniversita') && u.includes('page=1') ? [post(['<i>', '', '', '', '', '', '', '']), post('<i>xxxxx')] : [];
  const r = await c.raccogli(get, { fonti: ['bandiuniversita.it'] });
  assert.ok(r.bandi.every(b => /^\d{4}-\d{2}-\d{2}$/.test(b.scadenza)), 'una scadenza che non è una data non entra nei bandi');
})().catch(e => { console.error(e); process.exit(1); });

assert.strictEqual(c.bando({titolo:'x', ente:'unibo', dipartimento:'DIPARTIMENTO DI CHIMICA E BIOLOGIA', scadenza:'2027-01-01'}).dipartimento, 'Dipartimento di Chimica e Biologia');
assert.strictEqual(c.bando({titolo:'CONCORSO A N. 1 CONTRATTO DI RICERCA, SSD IINF-05/A, UNIVERSITÀ "LUIGI BOCCONI" DI MILANO', ente:'unibo', scadenza:'2027-01-01'}).titolo, 'Concorso a n. 1 contratto di ricerca, SSD IINF-05/A, università "Luigi Bocconi" di Milano');
assert.strictEqual(c.tipo('Incarichi di insegnamento nei percorsi di formazione iniziale degli insegnanti'), 'Docenza a contratto');
assert.strictEqual(c.tipo('Ammissione ai percorsi di formazione iniziale 60 CFU'), 'Ammissione a corsi');
assert.strictEqual(c.tipo('Percorsi abilitanti 30 CFU: bando'), 'Ammissione a corsi');
assert.strictEqual(c.tipo('Bando borse di collaborazione studenti 150 ore'), 'Collaborazione');
// albi compatibili col nodo Code di n8n: niente require, URL, Buffer, TextDecoder, process
for (const f of fs.readdirSync(__dirname + '/albi').filter(f => f.endsWith('.js') && f !== 'index.js')) {
  const s = fs.readFileSync(__dirname + '/albi/' + f, 'utf8');
  assert.ok(!/\brequire\(|new URL\(|\bBuffer\.|TextDecoder|\bprocess\./.test(s), 'albo non compatibile con n8n: ' + f);
}
assert.deepStrictEqual(c.settori('Bando BR/08 e BORSA/42, SSD SECS-P/01 e IINF-05/A'), ['IINF-05/A', 'SECS-P/01']);
assert.strictEqual(c.tipo("Bando di concorso per l'assegnazione del premio di laurea in memoria"), 'Premi e mobilità per studenti');
assert.strictEqual(c.tipo('Bando Erasmus+ BIP di Ateneo'), 'Premi e mobilità per studenti');
assert.strictEqual(c.tipo('Bando per n. 1 incarico professionale - responsabile prof.ssa'), 'Collaborazione');
assert.strictEqual(c.tipo('Avviso pubblico per la selezione di 2 operatori teatrali'), 'Collaborazione');
assert.strictEqual(c.tipo('Bando per 3 assegni di ricerca'), 'Assegno di ricerca');
// Il codice dei nodi n8n deve compilare (gli escape si perdono facilmente nei template string)
const wf = require('path').join(__dirname, '..', 'n8n', 'workflow.json');
if (fs.existsSync(wf)) for (const n of JSON.parse(fs.readFileSync(wf, 'utf8')).nodes) {
  if (n.parameters && n.parameters.jsCode) new (require('vm').Script)('(async function(){' + n.parameters.jsCode + '\n})', { filename: n.name });
}
assert.strictEqual(c.tipo('Incarico di ricerca su machine learning - Tutor: Prof. Rossi'), 'Incarico di ricerca');
assert.strictEqual(c.tipo('Bando per attività di tutorato didattico'), 'Tutorato');
assert.strictEqual(c.tipo('Incarico di lavoro autonomo occasionale per il master in ingegneria della ricerca'), 'Collaborazione');
assert.strictEqual(c.tipo('Incarichi di lavoro autonomo per attività di tutorato'), 'Tutorato');
// deduplica: senza SSD restano entrambi, salvo conferma di doppioni.js (uno a uno)
{
  const B = (id, fonte, ssd = [], tipo = 'Contratto di ricerca') => ({ id, ateneo: 'Università Bocconi', scadenza: '2026-12-30', tipo, ssd, fonte, url: id });
  const lista = () => [B('m1', 'MUR', ['ECON-01/A']), B('m2', 'MUR', ['ECON-04/A']), B('a1', 'Albo Bocconi'), B('a2', 'Albo Bocconi')];
  assert.strictEqual(c.deduplica(lista()).length, 4);
  assert.strictEqual(c.deduplica(lista(), { a1: 'm2', m2: 'a1' }).length, 3);
  assert.strictEqual(c.deduplica([B('m1', 'MUR', ['ECON-01/A']), B('p1', 'PICA', ['ECON-04/A'])]).length, 2);
  assert.strictEqual(c.deduplica([B('m1', 'MUR', ['ECON-01/A']), B('p1', 'PICA', ['ECON-01/A'])]).length, 1);
  assert.strictEqual(c.candidati(lista()).length, 4);
  assert.strictEqual(c.candidati([B('m1', 'MUR', ['X']), B('p1', 'PICA', ['Y'])]).length, 0);
}
// doppioni: stesso link specifico = uguali; link da una pagina elenco o nessuna prova = restano entrambi
{
  const { confronta } = require('./doppioni');
  const a = { url: 'https://x.it/bando?id=1', titolo: 'Contratto di ricerca A' }, b = { url: 'https://y.it/b/7', titolo: 'Incarico B' };
  const conta = new Map([['x.it/bando?id=1', 1], ['y.it/b/7', 1], ['x.it/bando?id=2', 1]]);
  assert.strictEqual(confronta(a, { testo: '', link: ['x.it/bando?id=1', 'y.it/b/7'] }, b, { testo: '', link: [] }, conta).esito, 'uguali');
  assert.strictEqual(confronta(a, { testo: '', link: ['x.it/bando?id=1', 'y.it/b/7', 'x.it/bando?id=2'] }, b, { testo: '', link: [] }, conta).esito, 'incerto');
  assert.strictEqual(confronta(a, { testo: '', link: [] }, b, { testo: '', link: [] }, conta).esito, 'incerto');
  assert.strictEqual(confronta(a, { testo: '', link: [] }, { ...b, url: a.url }, { testo: '', link: [] }, new Map([['x.it/bando?id=1', 2]])).esito, 'uguali');
  // nel dettaglio ogni allegato conta a sé: lo stesso codice in testa a un allegato basta
  const { confrontaTutto } = require('./doppioni');
  assert.strictEqual(confrontaTutto(a, { docs: ['pagina', 'Bando codice concorso RTT2026X'], link: [] }, b, { docs: ['codice concorso RTT2026X'], link: [] }, conta).esito, 'uguali');
  assert.strictEqual(confrontaTutto(a, { docs: ['pagina'], link: [] }, b, { docs: ['altro'], link: [] }, conta).esito, 'incerto');
}
// 'affidamento di una borsa' è una borsa, non una docenza
assert.strictEqual(c.tipo("decreto-bando per l'affidamento di 1 borsa di studio"), 'Borsa di ricerca');
assert.strictEqual(c.tipo('affidamento incarico di insegnamento'), 'Docenza a contratto');
// n8n riconosce gli albi dal prefisso 'albo-<slug>-': nessuno slug può iniziare con un altro slug + '-'
{
  const py = require('fs').readdirSync(require('path').join(__dirname, 'albi-py')).filter(f => /^[a-z0-9-]+\.py$/.test(f) && f !== 'run.py').map(f => f.slice(0, -3));
  const tutti = [...require('./albi').ALBI.map(a => a.slug), ...py];
  for (const a of tutti) for (const b of tutti) assert.ok(a === b || !b.startsWith(a + '-'), 'slug in conflitto: ' + a + ' / ' + b);
}
// nomi dei docenti: via dalla copia pubblica; restano premi intitolati, decreti rettorali (DR) e il resto del titolo
{
  const { senzaNomi, bandoSenzaNomi } = require('./senza-nomi');
  for (const [prima, dopo] of [
    ['Borsa n. 23/2026 - resp. prof. Rossi', 'Borsa n. 23/2026'],
    ['Incarico - Responsabile Scientifico Andrea Verdi', 'Incarico'],
    ['Bando (Resp. Prof.ssa A. Bianchi e Prof.ssa L. De Rossi) 2026', 'Bando 2026'],
    ['Prof. Mario ROSSI Borsa di Ricerca', 'Borsa di Ricerca'],
    ['Resp.: Proff. Mario Rossi, Luca Verdi e Anna Bianchi (Bari)', 'Resp.: (Bari)'],
    ['Premio di laurea prof. mario rossi 2026-27', 'Premio di laurea prof. mario rossi 2026-27'],
    ['Borsa in memoria della dott.ssa Anna Bianchi', 'Borsa in memoria della dott.ssa Anna Bianchi'],
    ['DR indizione procedura selezione', 'DR indizione procedura selezione'],
    ['Responsabile scientifico del Dipartimento "Enzo Ferrari" di Modena', 'Responsabile scientifico del Dipartimento "Enzo Ferrari" di Modena'],
  ]) assert.strictEqual(senzaNomi(prima), dopo);
  assert.deepStrictEqual(bandoSenzaNomi({ id: 'a', url: 'u', titolo: 'Prof. Rossi', tipo: 'Altro', dipartimento: null }), { id: 'a', url: 'u', titolo: 'Altro', tipo: 'Altro', dipartimento: null });
  // la copia nel repo è già pulita
  for (const b of require('../data/bandi.json').bandi) assert.deepStrictEqual(bandoSenzaNomi(b), b, b.id);
}
// pacchetti Python: ognuno con versione e hash, e uv che si ferma se il lock non coincide
{
  const lock = fs.readFileSync(__dirname + '/uv.lock', 'utf8').split('[[package]]').slice(1).filter(p => !/source = \{ virtual/.test(p));
  assert.ok(lock.length > 40 && lock.every(p => /hash = "sha256:[0-9a-f]{64}"/.test(p) && (p.match(/url = /g) || []).length === (p.match(/hash = /g) || []).length));
  assert.ok(require('./albi-python').UV.includes('--locked'));
}
// EconJobMarket: un annuncio già presente da altra fonte diventa un link del gemello; uno nuovo resta
{
  const { assorbiEJM } = require('./core');
  const b = (id, titolo, tipo, scadenza, fonte = 'Albo') => ({ id, titolo, tipo, scadenza, fonte, ateneo: 'Università Bocconi', ssd: [], url: 'https://x/' + id });
  const r = assorbiEJM([
    b('albo-bocconi-1', 'Ricercatore post-doc – IGIER 1 Position available', 'Contratto di ricerca', '2027-01-30'),
    b('albo-ejm-1', '1 Post-Doc Researcher - Bocconi University - IGIER Research Center', 'Post-doc', '2027-01-30', 'EconJobMarket'),
    b('albo-ejm-2', 'Post-Doc Researcher in Environmental & Behavioral Economics', 'Post-doc', '2027-01-30', 'EconJobMarket'),
    b('albo-ejm-3', 'Assistant Professor - IGIER', 'Ricercatore (RTT/RTD)', '2027-01-30', 'EconJobMarket'),
  ]);
  assert.deepStrictEqual(r.map(x => x.id), ['albo-bocconi-1', 'albo-ejm-2', 'albo-ejm-3']);
  assert.strictEqual(r[0].altriLink[0].url, 'https://x/albo-ejm-1');
}
// lo scraper scarica solo indirizzi pubblici http(s)
(async () => {
  const { indirizzoPermesso } = require('./arricchisci');
  const dns = ip => async () => [{ address: ip }];
  for (const u of ['file:///etc/passwd', 'javascript:alert(1)', 'ftp://esempio.it/a', 'http://localhost/a', 'http://127.0.0.1/a', 'http://10.1.2.3/a', 'http://169.254.169.254/a', 'http://192.168.1.1/a', 'http://[::1]/a', 'http://[::ffff:127.0.0.1]/a', 'https://u:p@esempio.it/a', 'non un indirizzo'])
    assert.strictEqual(await indirizzoPermesso(u, dns('93.184.216.34')), false, u);
  assert.strictEqual(await indirizzoPermesso('https://esempio.it/bando.pdf', dns('10.0.0.5')), false, 'nome che porta a un indirizzo interno');
  assert.strictEqual(await indirizzoPermesso('https://esempio.it/bando.pdf', dns('93.184.216.34')), true);
  assert.strictEqual(await indirizzoPermesso('http://93.184.216.34/bando.pdf'), true);
})().catch(e => { console.error(e); process.exit(1); });
// ...nemmeno seguendo un rimando, e mai un file enorme
(async () => {
  const { scarica } = require('./arricchisci'), vera = globalThis.fetch, viste = [];
  const con = risposta => { globalThis.fetch = async u => { viste.push(u); return risposta(u); }; };
  try {
    con(() => new Response(null, { status: 302, headers: { location: 'http://127.0.0.1/a' } }));
    await assert.rejects(scarica('http://93.184.216.34/a', {}), /non ammesso/);
    assert.deepStrictEqual(viste, ['http://93.184.216.34/a']);
    con(() => new Response('x', { headers: { 'content-length': '999999999' } }));
    await assert.rejects(scarica('http://93.184.216.34/a', {}), /troppo grande/);
    const mega = new Uint8Array(1 << 20);
    con(() => new Response(new ReadableStream({ pull(c) { c.enqueue(mega); } })));
    await assert.rejects(scarica('http://93.184.216.34/a', {}), /troppo grande/, 'anche senza misura dichiarata');
    con(u => u.endsWith('/b') ? new Response('%PDF-1') : new Response(null, { status: 301, headers: { location: '/b' } }));
    assert.strictEqual((await scarica('http://93.184.216.34/a', {})).pdf, true);
  } finally { globalThis.fetch = vera; }
})().catch(e => { console.error(e); process.exit(1); });
// n8n: i webhook che scrivono chiedono il token anche quando il flusso si genera senza l'id della credenziale
{
  const scrivi = fs.writeFileSync, id = process.env.JAZZBANDO_CRED_ID;
  let flusso;
  delete process.env.JAZZBANDO_CRED_ID;
  fs.writeFileSync = (_, testo) => { flusso = JSON.parse(testo); }; // il file nel repo non si tocca
  try { require('../n8n/build-workflow'); } finally { fs.writeFileSync = scrivi; if (id) process.env.JAZZBANDO_CRED_ID = id; }
  for (const w of [flusso, require('../n8n/workflow.json')]) {
    const aperti = w.nodes.filter(n => n.type.endsWith('.webhook') && n.parameters.authentication !== 'headerAuth').map(n => n.name);
    assert.deepStrictEqual(aperti, ['Webhook bandi']);
  }
  for (const n of flusso.nodes.filter(n => n.parameters.jsCode)) new Function('return async () => {' + n.parameters.jsCode + '\n}'); // il codice si legge senza errori
}
console.log('ok: tutti i controlli passati');
