// Testi delle guide: ogni regola viene dalla legge o dal regolamento citato in fondo. Se cambia la legge si cambia qui, con la data.
const CONTROLLATA = '2026-12-20';
module.exports = [
  {
    slug: 'contratto-di-ricerca-post-doc-incarico-di-ricerca', controllata: CONTROLLATA,
    titolo: 'Contratto di ricerca, incarico post-doc, incarico di ricerca: le differenze',
    descrizione: 'Chi può partecipare, quanto dura e che contratto è: le tre forme per fare ricerca all’università spiegate con la legge 240/2010.',
    testo: casa => `
<p>Sono tre modi diversi di lavorare nella ricerca universitaria. La differenza che conta di più è il titolo: per i primi due di regola serve il dottorato, per il terzo basta una laurea magistrale recente.</p>
<div class="tabella" tabindex="0" role="region" aria-label="Confronto"><table>
<thead><tr><td></td><th scope="col">Contratto di ricerca</th><th scope="col">Incarico post-doc</th><th scope="col">Incarico di ricerca</th></tr></thead>
<tbody>
<tr><th scope="row">Chi può partecipare</th><td>Chi ha il dottorato o, nei settori interessati, la specializzazione medica. Anche chi è all’ultimo anno, se ottiene il titolo entro sei mesi dalla pubblicazione del bando</td><td>Chi ha il dottorato o, nei settori interessati, la specializzazione medica</td><td>Chi ha una laurea magistrale o a ciclo unico da non più di sei anni e un curriculum adatto</td></tr>
<tr><th scope="row">Durata</th><td>Due anni, rinnovabili una volta per altri due</td><td>Almeno un anno, prorogabile</td><td>Almeno un anno, prorogabile e rinnovabile</td></tr>
<tr><th scope="row">Massimo in tutto</th><td>Cinque anni</td><td>Tre anni</td><td>Tre anni</td></tr>
<tr><th scope="row">Che rapporto è</th><td>Lavoro subordinato a tempo determinato</td><td>Lavoro subordinato a tempo determinato</td><td>Contratto individuale simile a una collaborazione, con un tutor</td></tr>
<tr><th scope="row">Che cosa si fa</th><td>Solo un progetto di ricerca</td><td>Ricerca, più collaborazione alla didattica e alla terza missione</td><td>Introduzione alla ricerca</td></tr>
</tbody></table></div>
<h2>Quale guardare</h2>
<ul>
<li><strong>Hai la magistrale da poco e non hai il dottorato:</strong> <a href="${casa}tipo/incarico-di-ricerca/">incarichi di ricerca</a>, <a href="${casa}tipo/borsa-di-ricerca/">borse di ricerca</a> e <a href="${casa}tipo/dottorato/">dottorati</a>.</li>
<li><strong>Hai il dottorato:</strong> <a href="${casa}tipo/contratto-di-ricerca/">contratti di ricerca</a> e <a href="${casa}tipo/post-doc/">incarichi post-doc</a>.</li>
<li><strong>Finisci il dottorato a breve:</strong> i contratti di ricerca, controllando la data del bando.</li>
</ul>
<h2>Attenzione</h2>
<p>Di regola non può partecipare chi è già di ruolo a tempo indeterminato, e ci sono esclusioni per chi ha già avuto contratti da ricercatore. L’incarico post-doc non si può sommare a un altro lavoro dipendente. Il bando dice che cosa vale nel tuo caso.</p>`,
    fonti: [
      ['Legge 240/2010, art. 22-bis (incarichi post-doc)', 'https://www.unipg.it/files/pagine/2126/art.-22-bis-della-legge-240_2010.pdf'],
      ['Legge 240/2010, art. 22-ter (incarichi di ricerca)', 'https://www.unipg.it/files/pagine/2127/art.-22-ter-240_2010.pdf'],
      ['Sapienza, confronto tra le tre figure', 'https://www.uniroma1.it/sites/default/files/field_file_allegati/slide-12-06-26_contratti_incarichi_post_doc_e_di_ricerca.pdf'],
      ['Università di Milano, regolamento sui contratti di ricerca', 'https://unimi.it/sites/default/files/regolamenti/Reg_contratti_di_ricerca_def.pdf'],
    ],
  },
  {
    slug: 'come-candidarsi-a-un-dottorato', controllata: CONTROLLATA,
    titolo: 'Come candidarsi a un dottorato di ricerca',
    descrizione: 'Che laurea serve, se puoi fare domanda prima di laurearti e che cosa leggere nel bando di dottorato. Con le regole del DM 226/2021.',
    testo: casa => `
<p>Si entra con una selezione pubblica, indetta almeno una volta l’anno. La domanda si fa come dice il bando.</p>
<h2>Che titolo serve</h2>
<p>Una laurea magistrale, o un titolo estero idoneo: lo valuta la commissione. <strong>Puoi fare domanda anche prima di laurearti</strong>, se ottieni il titolo entro la data di iscrizione al corso. Se non ci riesci, perdi l’ammissione.</p>
<h2>Che cosa leggere nel bando</h2>
<ol>
<li><strong>Scadenza.</strong> Il bando resta pubblicato almeno trenta giorni. Controlla anche l’ora di chiusura.</li>
<li><strong>Borse.</strong> Il bando dice quante borse ci sono e quali altri sostegni.</li>
<li><strong>Prove.</strong> Oltre ai titoli possono esserci prove scritte e un colloquio, anche con la discussione di un progetto di ricerca.</li>
<li><strong>Posti riservati.</strong> Alcuni possono essere per chi si è laureato all’estero o per programmi internazionali.</li>
</ol>
<h2>Dove si trovano i bandi</h2>
<p>Sul sito dell’ateneo, su Euraxess e sul sito del Ministero. Qui ne raccogliamo molti insieme: <a href="${casa}tipo/dottorato/">bandi di dottorato aperti adesso</a>.</p>`,
    fonti: [
      ['DM 226/2021, art. 8 (accesso ai corsi di dottorato)', 'https://portale.units.it/sites/default/files/2023-11/DM_14_dicembre%20_2021_n_226.pdf'],
      ['Ministero dell’Università, dottorati', 'https://www.mur.gov.it/it/aree-tematiche/universita/offerta-formativa/dottorati'],
    ],
  },
];
