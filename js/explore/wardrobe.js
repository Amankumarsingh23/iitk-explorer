// Explorer: who everybody is, and what they wear. Each person is one row of numbers in a small texture: body, face, hair, skin, clothes, bag.
// The copies that draw people (js/explore/people.js) only point to a row, so a person looks the same whichever copy draws them.
// The body and the face come from the person's number alone and never change. The clothes also depend on the season, the hour, the rain and the place
// at the moment the person appears, and then stay as they are. No looks are linked to a hall, a branch or a job. Clothes are plain: no names, no logos.
/* ================= EXPLORER · WHO IS WHO ================= */
const wardrobe=(()=>{ const ROWS=640, COLS=16, data=new Float32Array(ROWS*COLS*4), tex=new THREE.DataTexture(data,COLS,ROWS,THREE.RGBAFormat,THREE.FloatType); tex.magFilter=tex.minFilter=THREE.NearestFilter; tex.generateMipmaps=false; tex.needsUpdate=true;
  const hex=a=>a.map(C), cl=(v,a,b)=>Math.max(a,Math.min(b,v));
  /* ---- colours: everyday, a little faded ---- */
  const SKIN=hex(['#dcae88','#c4916a','#a9744f','#8d5a3b','#744631','#5c3726']);      // light to deep, mixed in between
  const HAIR=hex(['#0c0a09','#100d0b','#17120f','#1d1612','#2a1d15']), GREY=hex(['#8b8a86','#5f5d5a','#a9a7a2']);
  const PLAIN=hex(['#2b3550','#3a3d44','#1c1d21','#e6e3da','#d8d2c2','#8d9097','#6d2a33','#5b6146','#5d7590','#9db4cc','#a34a44','#b8923f','#2f5f62','#c2b08e','#6b4e3b','#8a9a84','#2f4a3a','#7aa3c6','#9a5a3c','#4a5a7a']);
  const SHIRT=hex(['#d9dee6','#e6e3da','#9db4cc','#c9d3e0','#d8c9a0','#8fa3b8','#e3d6d0','#b9c6b4']);
  const CHECK=[['#d9dee6','#3d5a8a'],['#a8383e','#1d1e22'],['#e8e4d8','#7a2c34'],['#3a5a48','#1f2a3f'],['#c9d3e0','#6d7f99'],['#d8c9a0','#5a4630'],['#34507a','#d9dee6'],['#6d7480','#23262c']].map(hex);
  const WARM=hex(['#2b3550','#3a3d44','#1c1d21','#6d2a33','#5b6146','#8d9097','#4a5a7a','#2f4a3a','#6b4e3b','#a89a7a','#7a3a2a','#55606e','#c2b08e']);
  const KURTA=hex(['#d8cfb8','#e6e3da','#b8c4c8','#7a8c6a','#a85a4a','#34507a','#c9a24a','#8a6a4a','#5a6a7a']), KURTI=hex(['#b5465a','#2f7a78','#d48a3a','#4a3a7a','#c0688a','#d9b84a','#7a2c4a','#3d6a4a','#e0d8c8','#34507a','#a34a44']);
  const JEANS=hex(['#2c3a55','#3d4f70','#1e2533','#55678a','#1b1c20','#4c4f56']), CHINO=hex(['#8c8068','#3b3f4a','#5a4a3a','#2a3144','#6e6a5e','#a39a84']), TRACK=hex(['#1d1f25','#2a3148','#3b3d42','#1f3a35','#4a4d52']), SHORT=hex(['#2a3148','#4a4d52','#1d1f25','#6b6f5a','#5a3034']);
  const LEGG=hex(['#1b1c20','#2a2f45','#5a2a3a','#e0d8c8','#d9cdb0','#3a3d44']), RAIN=hex(['#c8b23a','#2f4f8a','#2f5a44','#8a2f35','#3a3d44']), PYJAMA=hex(['#e0d8c8','#d9cdb0','#e6e3da']), SHAWL=hex(['#8a7a62','#6d2a33','#4a4d52','#a89a7a','#5b6146']);
  const SNEAK=hex(['#dcd9d0','#8d9097','#1c1d21','#2b3550','#b8b2a4','#6d2a33']), STRAP=hex(['#3a2a20','#1c1d21','#5a4030','#2f4f8a']);
  const BAG=hex(['#1f2c4f','#24345e','#1b2440','#2a3a66','#1c1d21','#3a3d44','#7a2229','#2f4a3a','#55606e']);      // mostly dark blue, some black, grey, red and green
  const CAPS=hex(['#1c1d21','#2b3550','#8d9097','#6d2a33','#d8d2c2']), WOOL=hex(['#3a3d44','#6d2a33','#2b3550','#8a7a62','#5b6146','#a34a44']), TURBAN=hex(['#2b3550','#6d2a33','#1c1d21','#b8923f','#4a5a7a','#7a3a2a','#8d9097']);
  const EXTRA=hex(['#7a2c34','#2b3550','#8d9097','#5b6146','#b8923f','#8a7a62']), BROLLY=hex(['#15161a','#15161a','#1a2340','#5a1f25','#1f3a2c','#8a2f35']), INNER=hex(['#e6e3da','#8d9097','#1c1d21','#d8d2c2','#2b3550']);
  const HAIRS={short:1,side:2,curly:3,longer:4,pony:5,bun:6,plait:7,open:8,crop:10};
  const tools=seed=>{ const r=rng(seed); r(); return {r,f:(a,b)=>a+(b-a)*r(),pick:a=>a[(r()*a.length)|0],ch:p=>r()<p,bell:()=>(r()+r()+r()+r()-2)/.577,of:(...w)=>{ let t=r()*w.reduce((s,q)=>s+q[1],0); for(const q of w){ t-=q[1]; if(t<=0) return q[0]; } return w[0][0]; }}; };
  /* ---- the body and the face: from the person's number alone ---- */
  function bodyOf(seed,sex){ const {r,f,pick,bell,of}=tools(seed), P={seed,fem:r()<.24?1:0,old:r()<.07?1:0}; if(sex!=null) P.fem=sex;      // sex: only where a place decides it (the girls' halls)
    P.H=P.fem?cl(1.585+.052*bell(),1.50,1.72):cl(1.715+.062*bell(),1.56,1.88);
    P.build=of(['slim',.30],['avg',.40],['fit',.15],['heavy',P.old?.35:.15]);
    const j=f(-.035,.035), hk=Math.pow(P.H/1.72,.35)*f(.98,1.02), s=(P.H-.285*hk)/1.46; P.legK=s*(1+j); P.torK=(1.46*s-.90*P.legK)/.56; P.headK=hk;      // height = legs + body + head, with longer or shorter legs
    const B={slim:[f(.86,.94),f(.87,.95),-.03],avg:[f(.95,1.05),f(.96,1.04),0],fit:[f(1.02,1.09),f(1.08,1.16),.06],heavy:[f(1.18,1.36),f(1.10,1.2),.03]}[P.build];
    P.girth=B[0]; P.limb=B[1]*(P.fem?.93:1); P.shW=(P.fem?f(.84,.92):f(.95,1.06))+B[2]; P.hipW=(P.fem?f(1.03,1.13):f(.94,1.04))+(P.build==='heavy'?.08:0);
    const t=cl(.42+.24*bell(),0,1)*(SKIN.length-1), i=Math.min(SKIN.length-2,t|0); P.skin=SKIN[i].clone().lerp(SKIN[i+1],t-i);
    P.hairC=P.old?pick(GREY):pick(HAIR);
    P.turban=!P.fem&&r()<.04?pick(TURBAN):null;
    P.hair=P.fem?of(['open',.30],['pony',.28],['plait',.18],['bun',.12],['longer',.12]):P.old&&r()<.3?'crop':of(['short',.45],['side',.25],['curly',.13],['longer',.08],['crop',.09]);
    P.beard=P.fem?0:P.turban?3:of([0,.45],[1,.26],[2,.09],[3,.20]); P.glasses=r()<.30?1:0;
    P.faceW=f(.94,1.06)*(P.build==='heavy'?1.04:1); P.jaw=(P.fem?f(.86,.96):f(.93,1.05))*(P.build==='heavy'?1.06:1); P.face=r();
    P.gait=[f(.9,1.1),f(.75,1.25),f(-1,1),f(.7,1.3)];      // step, arm swing, posture, sway
    return P; }
  /* ---- the clothes: for the season, the hour, the weather and the place where the person appears ---- */
  function dress(P,seed,ctx={}){ const {r,f,pick,ch,of}=tools(seed^0x5bd1e995), se=ctx.season||'winter', h=ctx.hour??10, wet=(ctx.rain||0)>.3, fem=P.fem;
    const cold=se==='winter'?(h<9.5||h>18?.93:.55):se==='autumn'&&(h<7.5||h>20)?.25:0, hot=se==='summer'||se==='monsoon';
    const sport=!P.old&&h>16.3&&h<19.6&&ch(.16), homey=!sport&&(ctx.home?ch(.6):ch(.1));
    const O=P.o={top:PLAIN[0],bottom:JEANS[0],acc:INNER[0],shoe:SNEAK[0],bag:BAG[0],hat:CAPS[0],extra:EXTRA[0],pat:0,legPat:0,sleeve:1.18,topHem:.84,legHem:.09,topLoose:.07,botLoose:.06,skirt:0,neck:0,headwear:0,foot:0,bagMode:0,carry:0,umbrella:0,bagSize:1};
    let kind;
    if(sport) kind='tee'; else if(wet&&ch(ctx.ride?.25:.12)) kind='raincoat';
    else if(ch(cold)) kind=of(['hoodie',.36],['jacket',.18],['open',.16],['sweater',.22],['shawl',.08]);
    else if(fem) kind=of(['kurti',.42],['tee',.30],['shirt',.14],['half',.08],['kurta',.06]);
    else kind=of(['tee',homey?.65:.40],['polo',.09],['half',.17],['shirt',P.old?.5:cold?.26:.15],['kurta',.07]);
    O.kind=kind;
    const shirtLook=()=>{ if(ch(.42)){ const c=pick(CHECK); O.top=c[0]; O.acc=c[1]; O.pat=1; } else { O.top=pick(SHIRT); O.pat=6; } O.neck=1; O.topLoose=.08; if(ch(P.old?.7:.3)){ O.topHem=.94; O.topLoose=.05; } else O.topHem=.82; };
    if(kind==='tee'){ O.top=pick(PLAIN); O.sleeve=1.21; O.topLoose=P.build==='fit'?.04:f(.06,.12); if(sport){ O.pat=5; O.acc=pick(TRACK); } else if(ch(.09)){ O.pat=2; O.acc=pick(PLAIN); } }
    else if(kind==='polo'){ O.top=pick(PLAIN); O.sleeve=1.19; O.pat=6; O.neck=1; O.topLoose=.06; }
    else if(kind==='half'){ shirtLook(); O.sleeve=1.17; if(ch(.12)){ O.pat=3; O.acc=pick(INNER); O.topHem=.82; } }
    else if(kind==='shirt'){ shirtLook(); O.sleeve=ch(.25)?1.02:.88; }
    else if(kind==='hoodie'){ O.top=pick(WARM); O.sleeve=.88; O.topLoose=.17; O.topHem=.80; O.neck=2; if(ch(.45)) O.pat=4; if(wet||cold>.9&&ch(.18)){ O.headwear=4; O.neck=0; } }
    else if(kind==='sweater'){ O.top=pick(WARM); O.sleeve=.88; O.topLoose=.11; O.topHem=.83; if(ch(.12)){ O.pat=2; O.acc=pick(WARM); } if(ch(.35)) O.neck=1; }
    else if(kind==='jacket'){ O.top=pick(WARM); O.sleeve=.88; O.topLoose=.15; O.topHem=.80; O.pat=4; O.neck=1; }
    else if(kind==='open'){ O.top=pick(WARM); O.sleeve=.88; O.topLoose=.15; O.topHem=.80; O.pat=3; O.acc=pick(INNER); O.neck=1; }
    else if(kind==='kurta'||kind==='shawl'){ O.top=pick(KURTA); O.sleeve=ch(.7)?.88:1.0; O.topLoose=.09; O.topHem=.80; O.skirt=f(.78,1); O.pat=6; O.neck=kind==='shawl'?4:1; if(kind==='shawl') O.extra=pick(SHAWL); }
    else if(kind==='kurti'){ O.top=pick(KURTI); O.sleeve=of([1.02,.5],[1.18,.3],[.88,.2]); O.topLoose=.07; O.topHem=.80; O.skirt=f(.5,.95); O.pat=ch(.4)?6:0; }
    else if(kind==='raincoat'){ O.top=pick(RAIN); O.sleeve=.88; O.topLoose=.22; O.topHem=.80; O.skirt=.85; O.pat=4; O.headwear=4; }
    // legs
    let leg;
    if(sport) leg='shorts'; else if(kind==='kurti') leg=of(['leggings',.55],['salwar',.25],['jeans',.20]); else if(kind==='kurta'||kind==='shawl') leg=fem?of(['leggings',.5],['salwar',.5]):of(['jeans',.45],['pyjama',.55]);
    else if(homey) leg=of(['track',.6],['shorts',hot?.3:.04],['jeans',.2]); else leg=of(['jeans',.55],['chino',P.old?.8:.22],['track',.12],['shorts',hot&&!fem?.09:0]);
    O.leg=leg;
    if(leg==='jeans'){ O.bottom=pick(JEANS); O.botLoose=f(.03,.08); O.legPat=2; } else if(leg==='chino'){ O.bottom=pick(CHINO); O.botLoose=.09; }
    else if(leg==='track'){ O.bottom=pick(TRACK); O.botLoose=.17; O.legHem=.10; if(ch(.5)) O.legPat=1; } else if(leg==='shorts'){ O.bottom=pick(SHORT); O.botLoose=.2; O.legHem=f(.50,.57); }
    else if(leg==='leggings'){ O.bottom=pick(LEGG); O.botLoose=0; O.legHem=.11; } else if(leg==='salwar'){ O.bottom=ch(.5)?pick(LEGG):O.top.clone().multiplyScalar(.8); O.botLoose=.42; O.legHem=.10; } else { O.bottom=pick(PYJAMA); O.botLoose=.22; O.legHem=.10; }
    // feet
    O.foot=sport?0:homey?of([2,.7],[1,.15],[0,.15]):cold>.5?of([0,.8],[1,.12],[2,.08]):wet?of([1,.4],[2,.25],[0,.35]):O.skirt&&kind!=='raincoat'?of([1,.5],[0,.3],[2,.2]):of([0,.58],[1,.22],[2,.20]);
    O.shoe=O.foot?pick(STRAP):pick(SNEAK);
    // head and neck
    if(P.turban){ O.headwear=2; O.hat=P.turban; } else if(O.headwear===4) O.hat=O.top; else if(cold>.9&&ch(.2)){ O.headwear=3; O.hat=pick(WOOL); } else if(hot&&h>9&&h<17&&!fem&&ch(.07)){ O.headwear=1; O.hat=pick(CAPS); }
    if(cold&&O.neck!==4&&O.headwear!==4&&ch(cold*.24)){ O.neck=3; O.extra=pick(EXTRA); }
    // in the hands and on the back
    if(!homey&&!sport&&!P.old) O.bagMode=of([1,.60],[2,.13],[0,.27]); else if(ch(.12)) O.bagMode=1; if(O.neck===4) O.bagMode=0; O.bag=pick(BAG); O.bagSize=f(.86,1.08);
    O.carry=of([0,.62],[1,.13],[2,hot?.08:.03],[3,.06],[4,.14]);
    if(!ctx.ride&&kind!=='raincoat'&&ch(se==='monsoon'?.5:wet?.25:0)){ O.umbrella=1; O.extra2=pick(BROLLY); if(O.carry===1) O.carry=0; }
    P.hairNow=O.headwear&&O.headwear!==4?(['pony','plait','open','longer'].includes(P.hair)?P.hair:'crop'):O.headwear===4?(fem?'pony':'crop'):P.hair;      // no hair through caps and hoods
    return P; }
  function person(seed,ctx){ return dress(bodyOf(seed),seed,ctx); }
  // you: always the maroon top and the backpack; a hoodie in the cold months
  function you(ctx={}){ const P=bodyOf(20270106); Object.assign(P,{fem:0,old:0,H:1.74,build:'avg',legK:1.013,torK:1.013,headK:1,girth:1,limb:1,shW:1.01,hipW:1,skin:SKIN[3].clone(),hairC:HAIR[1],turban:null,hair:'short',beard:0,glasses:0,faceW:1,jaw:1,face:.5,gait:[1,1,0,1]});
    const cold=ctx.season==='winter'; P.o={kind:cold?'hoodie':'tee',leg:'jeans',top:C('#7a1420'),bottom:C('#26324a'),acc:INNER[0],shoe:SNEAK[0],bag:C('#1b2440'),hat:C('#7a1420'),extra:EXTRA[0],pat:0,legPat:2,sleeve:cold?.88:1.21,topHem:cold?.80:.84,legHem:.09,topLoose:cold?.16:.07,botLoose:.06,skirt:0,neck:cold?2:0,headwear:0,foot:0,bagMode:1,carry:0,umbrella:0,bagSize:1.05}; P.hairNow=P.hair; return P; }
  // a guard at a gate: plain shirt, plain dark trousers, cap or beret, a dark jacket in winter, an umbrella beside the gateway. A guess, with no badge and no name
  function guard(seed,ctx={}){ const P=bodyOf(seed), {pick,ch}=tools(seed^0x2545f491), cold=ctx.season==='winter', navy=C('#1f2533'); P.old=0; P.glasses=ch(.15)?1:0; if(P.H<1.56){ P.legK*=1.04; P.torK*=1.04; }
    P.o={kind:cold?'jacket':'shirt',leg:'chino',top:cold?C('#3a424c'):C('#9fa9b3'),bottom:navy,acc:INNER[0],shoe:C('#17181b'),bag:BAG[0],hat:P.turban||navy,extra:EXTRA[0],extra2:BROLLY[0],pat:cold?4:6,legPat:0,sleeve:cold||ctx.season==='autumn'?.88:1.17,topHem:cold?.80:.94,legHem:.09,topLoose:cold?.14:.05,botLoose:.08,skirt:0,neck:1,headwear:P.turban?2:ch(.5)?1:3,foot:0,bagMode:0,carry:0,umbrella:ctx.gate?1:0,bagSize:1};
    P.hairNow=P.turban?'crop':['pony','plait','open','longer'].includes(P.hair)?(P.fem?'bun':'crop'):'crop'; P.gait=[1,1,-.3,1]; return P; }
  /* ---- sport ----
     One plain jersey colour per hall, worn by about half the players of a hall game, with a number on the back. THE COLOURS ARE GUESSES: correct them here.
     No hall names, no crests. At the stadium nobody wears a hall jersey: they wear the clothes of their sport. */
  const HALL_JERSEY={'Hall 1':'#7a2229','Hall 2':'#1f4f8a','Hall 3':'#2f6a3f','Hall 4':'#c9a227','Hall 5':'#5a2a7a','Hall 7':'#c8602c','Hall 8':'#1f6a6a','Hall 9':'#8a1f4a','Hall 10':'#34507a','Hall 11':'#3a3d44','Hall 12':'#2f7a78','Hall 13':'#a83a2e','Girls Hall 1':'#b5465a','Girls Hall 6':'#4a3a7a'};
  const TEAM=hex(['#1f4f8a','#c8a227','#2f6a3f','#a83a2e','#d8d2c2','#3a3d44','#5a2a7a','#c8602c']), RUN=hex(['#c8402c','#2f5fb8','#e6e3da','#1c1d21','#c9a227','#2f7a78','#8d9097']);
  // what: hall (o.hall, o.jersey true or false) · cricket (o.team 0 or 1, o.role bat, keep or field) · umpire · bball (o.team) · runner · football (o.team, o.role keep) · hockey (o.team) · tennis · badminton · volley (o.hall)
  function sport(seed,what,o={}){ const P=bodyOf(seed,o.fem), {f,pick,ch,of}=tools(seed^0x1b873593), white=C('#e6e3da'), black=C('#1c1d21'); P.old=0; P.turban=null; if(P.build==='heavy'&&ch(.6)){ P.build='avg'; P.girth=f(.98,1.08); P.limb=1; }
    const num=1+((seed>>>2)%98), O=P.o={kind:'tee',leg:'shorts',top:white,bottom:black,acc:white,shoe:pick(SNEAK),bag:BAG[0],hat:black,extra:EXTRA[0],pat:0,legPat:0,sleeve:1.21,topHem:.84,legHem:.50,topLoose:.07,botLoose:.18,skirt:0,neck:0,headwear:0,foot:0,bagMode:0,carry:0,umbrella:0,bagSize:1};
    const jersey=(c,ink=white)=>{ O.top=c; O.acc=ink; O.pat=7+num*.004; }, shorts=c=>{ O.bottom=c; O.legHem=f(.50,.56); O.botLoose=.2; }, track=c=>{ O.bottom=c; O.legHem=.10; O.botLoose=.16; if(ch(.5)) O.legPat=1; };
    if(what==='hall'||what==='volley'){ const hc=HALL_JERSEY[o.hall]; if(hc&&o.jersey) jersey(C(hc)); else { O.top=pick(PLAIN); if(ch(.1)){ O.pat=2; O.acc=pick(PLAIN); } } ch(.55)?shorts(pick(SHORT)):track(pick(TRACK)); O.foot=what==='volley'?0:of([0,.6],[2,.4]); if(O.foot) O.shoe=pick(STRAP); }      // students after class, not a team
    else if(what==='cricket'){ const c=TEAM[o.team?1:0]; jersey(c,o.team?black:white); O.bottom=c.clone().multiplyScalar(.82); O.legHem=.09; O.botLoose=.1; O.leg='chino'; O.neck=1; O.headwear=1; O.hat=c.clone().multiplyScalar(.7); O.shoe=white; if(o.role==='bat'||o.role==='keep'){ O.legPat=3; if(o.role==='bat'){ O.headwear=5; O.carry=5; } } }
    else if(what==='umpire'){ O.top=white; O.pat=6; O.neck=1; O.sleeve=1.17; O.bottom=black; O.legHem=.09; O.botLoose=.09; O.leg='chino'; O.headwear=1; O.hat=white; O.topHem=.94; O.topLoose=.05; }
    else if(what==='bball'){ jersey(TEAM[o.team?3:4],o.team?white:black); O.sleeve=1.45; O.topLoose=.09; shorts(O.top.clone().multiplyScalar(.85)); O.legHem=.50; }
    else if(what==='runner'){ O.top=pick(RUN); O.sleeve=ch(.3)?1.45:1.21; O.topLoose=.05; ch(.6)?shorts(pick(SHORT)):track(pick(TRACK)); }
    else if(what==='football'||what==='hockey'){ const c=o.role==='keep'?C('#c9d227'):TEAM[o.team?(what==='football'?7:2):(what==='football'?0:5)]; jersey(c,o.role==='keep'?black:white); if(o.role==='keep') O.sleeve=.88; shorts(o.team?white:black); O.legPat=4; if(what==='hockey') O.carry=7; }
    else if(what==='tennis'){ O.top=pick(hex(['#e6e3da','#9db4cc','#d8d2c2'])); O.pat=6; O.neck=1; O.sleeve=1.19; shorts(pick(hex(['#e6e3da','#2a3148','#1d1f25']))); O.carry=6; }
    else if(what==='badminton'){ O.top=pick(RUN); shorts(pick(SHORT)); O.carry=6; }
    if(P.fem&&!O.legPat&&O.legHem>.3&&ch(.6)) track(pick(TRACK));      // fewer shorts among the women (a guess)
    P.glasses=P.glasses&&ch(.4)?1:0; P.hairNow=O.headwear?(['pony','plait'].includes(P.hair)?P.hair:P.fem?'pony':'crop'):P.fem?(P.hair==='open'||P.hair==='longer'?'pony':P.hair):P.hair; P.num=num; return P; }
  /* ---- one row of the texture ----
     0 skin · woman's shape    1 top · pattern          2 legs · where they end     3 hair · style
     4 shoes · kind            5 bag · how it is worn   6 second colour · sleeve end 7 headwear · which
     8 leg length, body length, shoulder width, hip width     9 girth, limb thickness, head size, beard
     10 top looseness, leg looseness, skirt length, hem of the top     11 glasses, at the neck, in the hand, umbrella
     12 way of walking     13 face width, jaw, face number, bag size     14 scarf, shawl or umbrella colour · leg pattern */
  function write(row,P){ const O=P.o, o=row*COLS*4, S=(k,c,a=0)=>{ const q=o+k*4; data[q]=c.r; data[q+1]=c.g; data[q+2]=c.b; data[q+3]=a; }, V=(k,a,b,c,d)=>{ const q=o+k*4; data[q]=a; data[q+1]=b; data[q+2]=c; data[q+3]=d; };
    S(0,P.skin,P.fem); S(1,O.top,O.pat); S(2,O.bottom,O.legHem); S(3,P.hairC,HAIRS[P.hairNow]||0); S(4,O.shoe,O.foot); S(5,O.bag,O.bagMode); S(6,O.acc,O.sleeve); S(7,O.hat,O.headwear);
    V(8,P.legK,P.torK,P.shW,P.hipW); V(9,P.girth,P.limb,P.headK,P.beard); V(10,O.topLoose,O.botLoose,O.skirt,O.topHem); V(11,P.glasses,O.neck,O.carry,O.umbrella); V(12,...P.gait); V(13,P.faceW,P.jaw,P.face,O.bagSize); S(14,O.umbrella?O.extra2:O.extra,O.legPat); V(15,0,0,0,0);
    tex.needsUpdate=true; return sig(row); }
  const sig=row=>{ let h=0; for(let i=row*COLS*4;i<(row+1)*COLS*4;i++) h=(Math.imul(h,31)+Math.round(data[i]*4096))|0; return h; };      // a number that stands for the whole look
  // hip height on a cycle: the saddle comes down for short legs, so that every rider reaches the pedals (the same sum as in the shader)
  const rideHip=legK=>Math.min(.98,.21+Math.sqrt(Math.max(.01,(.79*legK)**2-.029)));
  return {tex,ROWS,COLS,person,you,guard,sport,HALL_JERSEY,write,sig,rideHip,bodyOf,dress};
})();
