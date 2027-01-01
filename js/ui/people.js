// Professors directory: left out of the explorer on purpose. These names stay because the cards, links and search code use them.
const PEOPLE_AT=new Map(); let peopleMeta=null, peopleReady=true;
function lblByName(n){ if(!n) return null; const k=nrm(n); return cardLabels.find(l=>nrm(l.name)===k)||cardLabels.find(l=>(l.alt||[]).some(a=>nrm(a)===k))||null; }
function pickPerson(it){ const p=it.person; sq.value=p.n; closeResults(); sq.blur(); sclear.style.display='block';
  if(wk.on) exitWalk(true); if(p.bl){ setFocus(p.bl); flyToPl(p.bl); } showPersonCard(p); setURL({place:p.n}); }
