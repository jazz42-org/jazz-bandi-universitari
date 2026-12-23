// Molti titoli citano il docente responsabile: nella copia pubblica dei dati e nelle pagine che i motori di ricerca conservano il nome non entra.
// Restano i nomi di premi e borse intitolati a una persona e "DR" quando vuol dire decreto rettorale.
// shortcut: senza prof., dott. o dr. si riconosce solo un nome scritto dopo "responsabile scientifico" o simili; gli altri possono sfuggire.
const RUOLO = String.raw`(?:resp|responsabile|referente|tutor|supervisore|titolare|docente)\.?\s+(?:scientific[oa]\s+)?:?\s*`;
const INTITOLATO = String.raw`(?<!(?:memoria\s+d\p{L}+|premio(?:\s+di\s+\p{L}+)?|borsa\s+di\s+studio)\s+["“]?)`;
const FINE = String.raw`(?!(?:proff?|dott|dr|resp|responsabile|referente|tutor|bando|borsa|cup|codice|gruppo|all|difarma|da\s+svolgere)(?!\p{L}))`; // qui il nome è finito
const PAROLA = String.raw`[\p{L}'’]+(?:-\p{L}+)*`, RESTO = String.raw`(?:\s+${FINE}${PAROLA}){0,3}`;
const CON_TITOLO = new RegExp(String.raw`[\s,;(–-]*(?:${RUOLO})?(?<!\p{L})${INTITOLATO}(?:proff\.?(?:\s+${PAROLA}${RESTO}?(?:,|\s+e(?=\s)))*|(?:prof|dott|dr)(?:\.?\s?(?:ssa|ri)\b)?)(?:\.?\s*:\s*|\.\s*|\s+)(?:\p{L}\.\s*)*${PAROLA}${RESTO}\)?`, 'giu');
const NOME = String.raw`(?:\p{Lu}[\p{L}'’]+(?:-\p{Lu}\p{L}+)*|\p{Lu}\.|d[eai]l?)`;
const SENZA_TITOLO = new RegExp(String.raw`[\s,;(–-]*(?:(?:[Rr]esp(?:onsabile|\.)?|RESP(?:ONSABILE|\.)?|[Rr]eferente)\s+(?:[Ss]cient\p{Ll}*|SCIENT\p{Lu}*)\.?\s*:?|[Rr]esp\.|Coordinatore:|Proponente)\s+(?!d[ai]\s|del\s)(?:${NOME}(?:\s+${NOME}){1,3}(?!\p{L})\)?|(?<=resp\.\s+)\p{L}+\s+\p{L}+$)`, 'gu');

const senzaNomi = t => t.replace(CON_TITOLO, m => /^[\s,;(–-]*DR\s/.test(m) ? m : ' ').replace(SENZA_TITOLO, ' ').replace(/\s+/g, ' ').trim();
const bandoSenzaNomi = b => ({ ...b, titolo: senzaNomi(b.titolo) || b.tipo, ...(b.dipartimento && { dipartimento: senzaNomi(b.dipartimento) }) });

module.exports = { senzaNomi, bandoSenzaNomi };
