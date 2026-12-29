// EconJobMarket (econjobmarket.org): il portale internazionale delle posizioni accademiche in economia e management.
// Feed pubblico JSON di tutte le inserzioni aperte: https://backend.econjobmarket.org/data/zz_public/json/Ads
// Tengo solo le posizioni con sede in Italia e di tipo accademico (post-doc, RTT, professore).
registraAlbo({
  slug: 'ejm',
  ente: 'EconJobMarket',
  // Tipo di posizione EJM → tipo Jazz. "Assistant Professor" in un ateneo italiano è il ricercatore in tenure track.
  TIPO: [
    [/postdoc|post-doc|research fellow/i, 'Post-doc'],
    [/assistant professor|tenure.?track|\bRTT\b|\bRTD/i, 'Ricercatore (RTT/RTD)'],
    [/associate professor|full professor|professor/i, 'Professore'],
    [/lecturer|teaching/i, 'Docenza a contratto'],
  ],
  tipoDi(r) {
    const t = `${(r.position_types || []).map(p => p.name).join(' ')} ${r.adtitle || ''}`;
    for (const [re, tipo] of this.TIPO) if (re.test(t)) return tipo;
    return null;
  },
  async raccogli(get, oggi) {
    const urlFonte = 'https://backend.econjobmarket.org/data/zz_public/json/Ads';
    const ads = await get(urlFonte, { headers: { Accept: 'application/json' } });
    if (!Array.isArray(ads) || ads.length < 20) throw new Error('EJM: feed vuoto o struttura cambiata');
    const out = [];
    for (const r of ads) {
      if (!(r.locations || []).some(l => l.country_code === 'IT')) continue;
      const scadenza = String(r.deadline_date || r.enddate || '').slice(0, 10);
      const id = (String(r.url).match(/positions\/(\d+)/) || [])[1];
      const tipo = this.tipoDi(r);
      if (!id || !tipo || !/^\d{4}-\d\d-\d\d$/.test(scadenza) || scadenza < oggi) continue;
      out.push({
        id: 'albo-ejm-' + id, fonte: 'EconJobMarket', ente: r.name,
        titolo: String(r.adtitle).replace(/\s+/g, ' ').trim(), tipoCerto: tipo, scadenza,
        pubblicato: r.startdate || undefined, dipartimento: r.department || undefined,
        area: 'Scienze economiche e statistiche', // EJM è il mercato del lavoro degli economisti e dei manager
        extra: (r.categories || []).map(c => c.name).join(', '), // aiuta settori e classificatore
        url: r.url, urlFonte,
      });
    }
    return out;
  },
});
