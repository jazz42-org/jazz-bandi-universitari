// Controlli del quiz e delle pagine generate. Uso: node prova-sito.js
const assert = require('assert'), fs = require('fs'), os = require('os'), path = require('path'), { execFileSync } = require('child_process'), { createHash } = require('crypto');
const D = require('./domande.js'), eq = assert.deepStrictEqual;
const R = x => ({ titolo: 0, obiettivi: [], aree: [], regioni: [], tempo: 0, ...x }), B = x => ({ tipo: 'Dottorato', titolo: 'Bando', giorni: 20, regione: 'Lazio', regioneNota: true, area: null, stimate: [], ...x });
const q = (b, r) => D.adatto(B(b), R(r)), tipi = Object.keys(D.REGOLE);
for (const t of tipi) { eq(D.REGOLE[t].length, D.TITOLI.length - 1, t); eq(Object.values(D.OBIETTIVI).filter(([, l]) => l.includes(t)).length, 1, t); }
eq(q({}, {}), []); eq(q({}, { titolo: 1 }), null); eq(q({}, { titolo: 4 }), []); eq(q({}, { titolo: 2 }).length, 1);
eq(q({ tipo: 'Incarico di ricerca' }, { titolo: 4 }), []); eq(q({ tipo: 'Incarico di ricerca' }, { titolo: 5 }), null);
eq(q({ tipo: 'Post-doc' }, { titolo: 6 }), []); eq(q({ tipo: 'Post-doc' }, { titolo: 3 }), null);
eq(q({}, { obiettivi: ['ricerca'] }), null); eq(q({}, { obiettivi: ['ricerca', 'dottorato'] }), []); eq(q({ tipo: 'Altro' }, { obiettivi: ['ricerca'] }), ['tipo di bando']);
eq(q({ giorni: 5 }, { tempo: 7 }), null); eq(q({ giorni: 7 }, { tempo: 7 }), []);
eq(q({ area: 'A' }, { aree: ['B'] }), null); eq(q({ area: 'A' }, { aree: ['A', 'B'] }), []); eq(q({}, { aree: ['A'] }), ['area non indicata']); eq(q({ stimate: ['B'] }, { aree: ['A'] }), ['area non indicata']);
eq(q({}, { regioni: ['Veneto'] }), null); eq(q({ regioneNota: false }, { regioni: ['Veneto'] }), ['sede']); eq(q({}, { regioni: ['Veneto', 'Lazio'] }), []);

// Scadenza: passa solo una data AAAA-MM-GG, e nella pagina si scrive come testo
const C = require('./comune.js');
eq(C.prepara([{ id: 'a', titolo: 'A', scadenza: '<b>x</b>' }, { id: 'b', titolo: 'B', scadenza: ['2099-01-01'] }, { id: 'c', titolo: 'C', scadenza: '2099-01-01' }]).map(b => b.id), ['c']);
assert(!C.rigaLink({ id: 'a', titolo: 'A', scadenza: '<b>x' }, './').includes('<b>x'));

// Pagine generate: niente referenti né contatti, link interni che esistono, niente codice dai titoli
const cartella = fs.mkdtempSync(path.join(os.tmpdir(), 'bandi-')), file = path.join(cartella, 'dati.json'), sito = path.join(cartella, 'sito');
const uno = i => ({ id: 'x-' + i, titolo: `Bando ${i} <script>alert(1)</script>, resp. scientifico Prof.ssa M. NOMEDOCENTE`, ateneo: 'Università di Prova', tipo: tipi[i % tipi.length], regione: i % 9 ? 'Lazio' : null, scadenza: '2099-01-01', referente: 'NOMESEGRETO', contatto: 'segreto@prova.it', descrizione: 'DESCRIZIONESEGRETA', fonte: 'MUR' });
const genera = bandi => { fs.writeFileSync(file, JSON.stringify({ aggiornato: '2026-12-20T09:00:00Z', bandi })); execFileSync(process.execPath, [path.join(__dirname, 'genera.js'), file, sito], { stdio: 'pipe' }); };
genera(Array.from({ length: 300 }, (_, i) => uno(i)));
const csp = fs.readFileSync(path.join(__dirname, 'pubblica/default.conf.template'), 'utf8').match(/Content-Security-Policy "([^"]+)"/)[1];
// nginx: ogni blocco che risponde ha le sue intestazioni (add_header non si eredita)
for (const blocco of fs.readFileSync(path.join(__dirname, 'pubblica/default.conf.template'), 'utf8').split(/\n  location /).filter(b => /proxy_pass |alias /.test(b))) for (const riga of ['X-Content-Type-Options nosniff', 'Referrer-Policy strict-origin-when-cross-origin']) assert(blocco.includes('add_header ' + riga + ';'), blocco.slice(0, 20) + ': manca ' + riga);
const pagine = fs.readdirSync(sito, { recursive: true }).map(String).filter(f => f.endsWith('index.html')), titoli = new Set();
for (const p of pagine) {
  const h = fs.readFileSync(path.join(sito, p), 'utf8');
  assert(!/NOMESEGRETO|NOMEDOCENTE|segreto@|DESCRIZIONESEGRETA|<script>alert/.test(h), p);
  for (const [, s] of h.matchAll(/<script>([\s\S]*?)<\/script>/g)) { const hash = `'sha256-${createHash('sha256').update(s).digest('base64')}'`; assert(csp.includes(hash), `${p}: manca ${hash} nella Content-Security-Policy`); }
  const t = h.match(/<title>(.*?)<\/title>/)[1]; assert(!titoli.has(t), 'titolo ripetuto: ' + t); titoli.add(t);
  for (const [, l] of h.matchAll(/(?:href|src)="([^"#:]+)(?:#[^"]*)?"/g)) assert(fs.existsSync(path.join(sito, path.dirname(p), decodeURIComponent(l))), `${p}: ${l}`);
}
assert.throws(() => genera([uno(1)])); // dati crollati: il sito resta
assert(fs.existsSync(path.join(sito, 'index.html')));
fs.rmSync(cartella, { recursive: true });
console.log(`ok: ${pagine.length} pagine controllate`);
