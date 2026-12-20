// Logica del quiz, senza pagina: la usano inizia.js nel browser e prova-sito.js in Node.
// I dati non dicono quale titolo di studio serve: si ricava dal tipo di bando. Le regole certe vengono dalla
// legge 240/2010 (art. 22, 22-bis, 22-ter, 24) e dal DM 226/2021 (art. 8). Il resto è "da controllare".
(function (fuori) {
  const TITOLI = ['Non so, o preferisco non dirlo', 'Diploma', 'Sto facendo l’università', 'Laurea triennale', 'Laurea magistrale o a ciclo unico, da non più di 6 anni', 'Laurea magistrale o a ciclo unico, da più di 6 anni', 'Dottorato di ricerca'];
  const OBIETTIVI = {
    dottorato: ['Fare un dottorato', ['Dottorato']],
    ricerca: ['Fare ricerca', ['Borsa di ricerca', 'Incarico di ricerca', 'Contratto di ricerca', 'Post-doc', 'Assegno di ricerca']],
    insegnare: ['Insegnare o fare tutorato', ['Docenza a contratto', 'Didattica integrativa', 'Tutorato']],
    carriera: ['Diventare ricercatore o professore', ['Ricercatore (RTT/RTD)', 'Professore']],
    lavoro: ['Lavorare negli uffici, nei laboratori o nei progetti', ['Personale tecnico-amministrativo', 'Tecnologo', 'Collaborazione']],
    corsi: ['Iscrivermi a un master o a un corso', ['Ammissione a corsi']],
    studenti: ['Borse, premi e scambi per studenti', ['Premi e mobilità per studenti', 'Tirocinio']],
  };
  const TEMPI = { 0: 'Anche pochi giorni', 7: 'Almeno una settimana', 14: 'Almeno due settimane', 30: 'Almeno un mese' };

  // Per ogni tipo: diploma, studente, triennale, magistrale entro 6 anni, magistrale da più tempo, dottorato. true = adatto, false = fuori, testo = da controllare
  const STUDIO = 'titolo di studio richiesto', DOTT = 'di regola serve il dottorato o la specializzazione medica';
  const ISCRITTI = 'di solito serve essere iscritti a quell’ateneo', MAG = 'spesso serve la laurea magistrale', CORSO = 'requisiti di accesso al corso';
  const CONTRATTO = 'serve il dottorato, o l’ultimo anno di dottorato', ASN = 'di regola serve l’abilitazione scientifica nazionale', LAUREA = 'di solito serve già la laurea';
  const REGOLE = {
    'Dottorato': [false, 'serve la laurea magistrale entro l’iscrizione', false, true, true, true],
    'Borsa di ricerca': [false, LAUREA, MAG, true, true, true],
    'Incarico di ricerca': [false, false, false, true, false, 'laurea magistrale da non più di 6 anni'],
    'Contratto di ricerca': [false, false, false, CONTRATTO, CONTRATTO, true],
    'Post-doc': [false, false, false, DOTT, DOTT, true],
    'Assegno di ricerca': [false, false, false, true, true, true],
    'Ricercatore (RTT/RTD)': [false, false, false, DOTT, DOTT, true],
    'Professore': [false, false, false, ASN, ASN, ASN],
    'Tecnologo': [false, false, STUDIO, true, true, true],
    'Docenza a contratto': [false, false, MAG, true, true, true],
    'Didattica integrativa': [false, STUDIO, STUDIO, true, true, true],
    'Tutorato': [false, ISCRITTI, ISCRITTI, ISCRITTI, ISCRITTI, ISCRITTI],
    'Collaborazione': [STUDIO, STUDIO, STUDIO, true, true, true],
    'Personale tecnico-amministrativo': [STUDIO, STUDIO, STUDIO, true, true, true],
    'Ammissione a corsi': [CORSO, CORSO, true, true, true, true],
    'Premi e mobilità per studenti': [ISCRITTI, true, ISCRITTI, ISCRITTI, ISCRITTI, ISCRITTI],
    'Tirocinio': [STUDIO, true, true, true, true, true],
  };

  // Area ricavata dalle parole di titolo e dipartimento: è una stima, quindi non basta mai per dire "adatto"
  const PAROLE = { 1: /matemat|informatic|computer science|intelligenza artificiale|machine learning/, 2: /\bfisic[ah]e?\b|astronom|astrofis|\bphysics/, 3: /chimic|farmac|chemistry/, 4: /scienze della terra|geolog|geofisic|geomorf/, 5: /biolog|biotecnolog|scienze della vita|neuroscien|biomolecol|genetic/, 6: /medic|chirurg|clinic|sanitar|infermier|oncolog|odontoiatr|fisioterap|ostetric|pediatr/, 7: /agrar|agroaliment|veterinar|forestal|zootecn|aliment/, 8: /architett|ingegneria civile|edil|urbanistic|costruzion|design/, 9: /ingegneria (?!civile)|elettronic|meccanic|automazione|telecomunic|aerospazial|energetic|robotic/, 10: /letter|filolog|linguist|lingue|beni culturali|archeolog|storia dell.arte|musicolog/, 11: /filosof|pedagog|psicolog|formazione primaria|scienze della formazione|scienze dell.educazione|storic|scienze motorie/, 12: /giuri|\bdiritto\b/, 13: /econom|aziendal|management|statistic|finanz|marketing/, 14: /politic|sociolog|scienze sociali|relazioni internazionali/ };
  const semplice = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const stima = (b, aree) => { const t = semplice(`${b.dipartimento || ''} ${b.titolo}`); return Object.keys(PAROLE).filter(k => PAROLE[k].test(t)).map(k => aree[k]); };

  // null se il bando è fuori, altrimenti i motivi per controllarlo (nessuno: è adatto).
  // r: { titolo: 0-6, obiettivi: [], aree: [], regioni: [], tempo: giorni }; b.giorni = giorni alla scadenza
  function adatto(b, r) {
    if (b.giorni < r.tempo) return null;
    if (r.obiettivi.length && b.tipo !== 'Altro' && !r.obiettivi.some(o => OBIETTIVI[o][1].includes(b.tipo))) return null;
    const motivi = [], regola = r.titolo ? (REGOLE[b.tipo] || [])[r.titolo - 1] ?? STUDIO : true;
    if (regola === false) return null;
    if (regola !== true) motivi.push(regola);
    if (b.tipo === 'Altro') motivi.push('tipo di bando');
    if (/\bintern[oi]\b|interpello/i.test(b.titolo)) motivi.push('può essere riservato al personale dell’ateneo');
    if (r.aree.length) {
      if (b.area) { if (!r.aree.includes(b.area)) return null; }
      else { const s = (b.stimate || []).filter(x => r.aree.includes(x)); motivi.push(s.length ? `area ricavata dal nome: ${s.join(', ')}` : 'area non indicata'); }
    }
    if (r.regioni.length && !r.regioni.includes(b.regione)) { if (b.regioneNota) return null; motivi.push('sede'); }
    return motivi;
  }
  const api = { TITOLI, OBIETTIVI, TEMPI, REGOLE, stima, adatto };
  if (typeof module !== 'undefined') module.exports = api; else fuori.Domande = api;
})(globalThis);
