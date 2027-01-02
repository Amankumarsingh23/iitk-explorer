// Explorer: what goes on in the head of a dog. When it barks and when it does not, packs, quarrels, chases after cycles, play, and mothers with puppies. Used by fauna-life.js.
// The rule for barking: every dog has a temper (bold, 0 to 1) and a heat. What it meets makes it hotter: a cycle or a runner coming near, a stranger at night, other dogs barking, a quarrel. Heat fades in a few
// seconds. Above a limit it barks in bouts of a few barks and listens in between. Barking makes it tired, and a dog that has seen you for a while is used to you. So most dogs let you pass, and some never do.
/* ================= EXPLORER · DOGS ================= */
function dogPack(E){ const {A,KIND,f,chance,pick,free,rest,restful,way,roam,halt,act,road,inWood,okNew,born,coat,you_,Z}=E, {clamp,mix,soft,near}=fauna, hyp=Math.hypot, TAU=6.2832;
  let now=0, z=null, night=0, still=0, youV=0, scene=null, sceneT=0, songT=0, chaseT=0, otherT=0, howlT=0, far=[];
  const dogs=(x,z,r,ok)=>A.filter(a=>a.name==='dog'&&!a.pup&&!a.hold&&hyp(a.x-x,a.z-z)<r&&(!ok||ok(a))), here=a=>A.includes(a), down=a=>a.act==='side'||a.act==='curl'||a.act==='lie', go=(a,x,z,v)=>{ a.tx=x; a.tz=z; a.want=v; };
  const turnTo=(a,p)=>{ a.face=p?{x:p.x,z:p.z}:null; };

  /* ---- moving: a dog turns its head first, then walks a bend. It cannot turn on the spot like a wheel, and the faster it is the wider the bend ---- */
  function steer(a,dt){ const K=a.k, up=a.cur[0]>-.16&&a.pose!=='lie'&&a.pose!=='side'&&a.pose!=='curl'&&a.pose!=='sit', s=a.pup?1.5:1; let off=0, goal=0;
    if(a.tx!=null){ const dx=a.tx-a.x, dz=a.tz-a.z, d=hyp(dx,dz); off=angDiff(a.h,Math.atan2(dx,dz)); const o=Math.abs(off); if(d<Math.max(.12,a.size*a.s*.4)+a.v*.08||(d<1.1&&o>1.5&&a.v>.3)) halt(a); else goal=a.want*(1-.74*soft(o,.3,1.5))*Math.min(1,.35+d/(.4+a.want*.5)); }
    if(a.tx==null&&a.face&&a.v<.6){ off=angDiff(a.h,Math.atan2(a.face.x-a.x,a.face.z-a.z)); if(Math.abs(off)<.14) off=0; }
    if(a.tx!=null){ a.goT=a.gx_===a.tx&&a.gz_===a.tz?(a.goT||0)+dt:0; a.gx_=a.tx; a.gz_=a.tz; if(a.goT>3+hyp(a.tx-a.x,a.tz-a.z)*4){ halt(a); a.goT=0; a.next=Math.min(a.next,now+500); } }      // it does not get there: give up
    if(you.ride&&a.v>.3||you.ride&&you.sp>1){ const dx=a.x-you.x, dz=a.z-you.z, d=hyp(dx,dz); if(d<.95&&d>.01){ const k=(.95-d)*Math.min(1,dt*7)/d; if(free(a.x+dx*k,a.z+dz*k,.12,true)){ a.x+=dx*k; a.z+=dz*k; } } }      // never touches the cycle
    if(!up){ goal=0; off=0; } const top=Math.min((K.pivot+a.v*.55)*s,6.2/Math.max(.5,a.v)*s), w=clamp(off*3,-top,top); a.w=(a.w||0)+clamp(w-(a.w||0),-10*s*dt,10*s*dt); if(Math.abs(a.w)<.02&&!w) a.w=0; a.h+=a.w*dt; a.aim=a.tx!=null||a.face?off:0; a.goal=goal; }

  /* ---- voice ---- */
  const pitch=a=>a.pit??(a.pit=a.pup?f(1.6,1.95):clamp(1.98-a.s,.84,1.18)*f(.94,1.06));
  const say=(a,k,v=1)=>{ sound.at?.(k,a.x,a.y+.5*a.s,a.z,v,pitch(a)); if(k!=='growl'&&k!=='whine'&&k!=='howl'){ a.barkT=now; a.barkL=k==='bark'?200:130; } };
  function bark(a,v=1){ say(a,a.pup?'yip':'bark',v*(a.pup?.5:1)); pack.barks++; a.tired=Math.min(1,(a.tired||0)+.085); if(a.pup) return; let loud=0; for(const b of A) if(b.bout) loud++; const join=.060/(1+Math.max(0,loud-1)*.9);      // the others hear it, at night much more
    for(const b of A) if(b.name==='dog'&&b!==a&&!b.hold){ const d=hyp(b.x-a.x,b.z-a.z); if(d<55){ b.heat=(b.heat||0)+join*(.35+b.bold)*(1-d/55)*(.7+night)*(1-(b.tired||0)); if(!b.src||now>b.srcT) { b.src=a; b.srcT=now+2500; } } } }
  const bout=(a,n)=>{ if(!a.bout) a.bout={n,t:now+f(0,250)}; };
  function bouts(a){ const b=a.bout; if(!b||now<b.t) return; if(b.n--<=0){ a.bout=null; a.quiet=now+f(900,4200)/(.6+Math.min(1.4,a.heat||0)); return; } bark(a,f(.8,1.1)); b.t=now+(chance(.22)?f(480,900):f(230,400))*(a.pup?.8:1); }

  /* ---- heat: how upset a dog is ---- */
  function feel(a,d,dt){ a.heat=(a.heat||0)*Math.exp(-dt/5.5); a.tired=(a.tired||0)*Math.exp(-dt/50); const R=you.ride?14:youV>4?10:night?8:4.5, seen=down(a)&&!a.awake&&night<.5?.45:1;
    if(d<17) a.used=Math.min(1,(a.used||0)+dt/(you.ride?45:22)); else a.used=Math.max(0,(a.used||0)-dt/90);
    if(d<R){ const push=(you.ride?Math.min(1,you.sp/4)*.62:youV>4?.5:youV>.4?.16+.34*night:.05+.10*night)*(1-.55*d/R)*(a.pups?1.5:1)*(1+.5*night); a.heat+=push*dt*(.15+1.25*a.bold*a.bold)*(1-.85*a.used)*seen; a.src=you; a.srcT=now+1500; }
    if(a.pups&&d<4.2&&!you.ride){ a.heat=Math.max(a.heat,.42); a.src=you; a.srcT=now+1500; } a.heat=Math.min(1.7,a.heat); }
  // true: the dog is busy with what upsets it
  function upset(a,d){ if(a.heat<.30&&!a.bout) { if(a.hot){ a.hot=false; turnTo(a,null); a.up=0; } return false; } const s=a.src&&now<a.srcT?a.src:null;
    if(a.heat>.42||a.bout){ if(down(a)||a.act==='sit'||a.act==='bow'){ if(a.heat<.55){ a.awake=1; if(chance(.06)) say(a,'growl',.5); if(!a.bout&&a.heat>.48&&now>(a.quiet||0)&&chance(.3)) bout(a,1); return false; } act(a,'stand','stand',2,4); }
      if(!a.hot){ a.hot=true; } a.up=1; a.wag=0; if(a.tx!=null&&a.act!=='away'&&a.act!=='trot'){ halt(a); } if(s&&a.tx==null){ turnTo(a,s); a.look={x:s.x,y:s===you?you.y+1.4:.5,z:s.z}; } a.pose='stand'; a.act=a.act==='away'?'away':'bark';
      if(!a.bout&&now>(a.quiet||0)){ if(a.heat>.52&&chance(.5*(1-a.tired)*(1-a.tired))) bout(a,1+(f(1,3)+a.heat*3.2)|0); else if(s===you&&d<5&&chance(.3)){ say(a,'growl',.7); a.pose='threat'; a.quiet=now+1600; } } a.next=now+f(700,1900); return true; }
    return false; }

  /* ---- scenes: two or more dogs do something together. One scene at a time ---- */
  function begin(name,l,o={}){ scene={name,l,t:0,k:0,k0:0,...o}; for(const a of l){ a.scene=scene; a.bout=null; a.pose='stand'; a.act=name; halt(a); a.awake=1; a.wag=0; } pack.log[name]=(pack.log[name]||0)+1; return scene; }
  function finish(){ for(const a of scene.l){ a.scene=null; a.act='stand'; a.pose='stand'; a.wag=0; a.earBack=0; a.pant=0; turnTo(a,null); a.next=now+f(1500,5000); if(!a.runs) a.tuck=0; } scene=null; }
  const phase=k=>{ scene.k=k; scene.k0=scene.t; }, since=()=>scene.t-scene.k0, push=(a,x,z,dt)=>{ const s=Math.min(1,dt*5), X=mix(a.x,x,s), Q=mix(a.z,z,s); if(free(X,Q,.16,true)){ a.x=X; a.z=Q; } };
  const SCENE={
    // stiff and growling, then a clash of two or three seconds, then one gives up and runs. Nobody is hurt
    quarrel(s,dt){ const [a,b]=s.l, d=hyp(a.x-b.x,a.z-b.z); for(const q of s.l){ const o=q===a?b:a; q.look={x:o.x,y:.5,z:o.z}; q.face={x:o.x,z:o.z}; q.earBack=s.k?.35:0; }
      if(s.k===0){ if(d<2.3||s.t>2&&a.tx==null&&b.tx==null&&d<3){ halt(a); halt(b); phase(1); s.T=f(2.2,4.5); s.g=0; } else if(s.t>11) return true; else if(d>2){ go(b,a.x,a.z,d>7?2.6:1.1); } return; }
      if(s.k===1){ for(const q of s.l){ q.pose='threat'; q.up=1; if(d>1.5&&q.tx==null&&chance(dt*.9)) go(q,mix(q.x,q===a?b.x:a.x,.3),mix(q.z,q===a?b.z:a.z,.3),.45); } if(s.t>s.g){ const q=pick(s.l); say(q,chance(.75)?'growl':'snarl',.9); s.g=s.t+f(.7,1.5); } if(since()>s.T){ if(chance(.25)){ phase(3); return; } phase(2); s.T=f(1.6,3.4); s.g=s.t; s.h=Math.atan2(a.x-b.x,a.z-b.z); s.mx=(a.x+b.x)/2; s.mz=(a.z+b.z)/2; s.w=f(-1,1)>0?1.5:-1.5; for(const q of dogs(a.x,a.z,45)) if(!q.scene){ q.heat=(q.heat||0)+f(.25,.6)*(.4+q.bold)*(.7+night*.6); q.src=a; q.srcT=now+5000; } } return; }
      if(s.k===2){ halt(a); halt(b); s.h+=s.w*dt; const r=.50*(a.s+b.s)/2; push(a,s.mx+Math.sin(s.h)*r,s.mz+Math.cos(s.h)*r,dt); push(b,s.mx-Math.sin(s.h)*r,s.mz-Math.cos(s.h)*r,dt); for(const q of s.l) if(now>(q.flip||0)){ q.pose=q.pose==='rear'?'threat':'rear'; q.poseRate=11; q.flip=now+f(280,620); q.shake=q.pose==='threat'&&chance(.5)?1:0; } if(s.t>s.g){ say(pick(s.l),chance(.62)?'snarl':'bark',1.1); s.g=s.t+f(.16,.42); } if(since()>s.T){ for(const q of s.l){ q.poseRate=null; q.shake=0; } phase(3); } return; }
      if(s.k===3){ for(const q of s.l){ q.pose='stand'; } const win=a.bold*a.s>=b.bold*b.s?a:b, low=win===a?b:a; s.win=win; s.low=low; say(low,'yelp',.9); low.tuck=1; low.earBack=.7; low.runs=1; low.runT=now+9000; low.face=null; low.look=null; low.up=0; const h=Math.atan2(low.x-win.x,low.z-win.z); if(!roam(low,9,18,5.2,{h,fan:1})) roam(low,4,10,4,{h,fan:2}); go(win,win.x+Math.sin(h)*3,win.z+Math.cos(h)*3,3.2); bout(win,3+f(0,4)|0); win.up=1; phase(4); return; }
      s.win.face={x:s.low.x,z:s.low.z}; s.low.face=null; if(s.low.tx==null||since()>5) return since()>2.5; },
    // a bow, then one runs and the other runs after it, and then the other way round
    play(s,dt){ const [a,b]=s.l, run=s.turn?b:a, aft=s.turn?a:b, d=hyp(a.x-b.x,a.z-b.z); a.wag=b.wag=.8; for(const q of s.l){ const o=q===a?b:a; q.look={x:o.x,y:.4*o.s,z:o.z}; }
      if(s.k===0){ if(d<1.5*(a.s+b.s)||s.t>7){ halt(b); aft.pose='bow'; aft.face={x:run.x,z:run.z}; run.face={x:aft.x,z:aft.z}; if(chance(.6)) bark(aft,.6); phase(1); s.T=f(.8,1.5); } else go(b,a.x,a.z,2.2*b.s+.5); return; }
      if(s.k===1){ if(since()<s.T) return; aft.pose='stand'; run.pose='stand'; a.face=b.face=null; roam(run,3*run.s+2,8*run.s+2,run.pup?2.2:4.4,{fan:3}); phase(2); s.T=f(2.5,5); return; }
      if(run.tx==null&&since()<s.T) roam(run,3*run.s+2,7*run.s+2,run.pup?2.2:4.2,{h:run.h+f(-1.4,1.4),fan:1}); if(d>.9*(a.s+b.s)*.6) go(aft,run.x-Math.sin(run.h)*.5,run.z-Math.cos(run.h)*.5,aft.pup?2.3:4.3); else halt(aft); if(since()>s.T||run.tx==null&&aft.tx==null){ halt(a); halt(b); s.turn=!s.turn; s.n=(s.n||0)+1; if(s.n>3) return true; phase(0); } },
    // after a cycle: beside the back wheel and a little behind, never in front and never touching. Stop, and they stop too
    chase(s,dt){ const c=s.c, me=c===you; let sp=me?you.sp:0; if(!me){ const vx=(c.x-s.cx)/Math.max(dt,.004), vz=(c.z-s.cz)/Math.max(dt,.004); sp=Math.min(8,hyp(vx,vz)); if(sp>.3) s.h=Math.atan2(vx,vz); s.cx=c.x; s.cz=c.z; } else s.h=you.h; s.sp=near(s.sp??sp,sp,4,dt); if(hyp(c.x-(s.px??c.x),c.z-(s.pz??c.z))>6) return true; s.px=c.x; s.pz=c.z; const S=Math.sin(s.h), C_=Math.cos(s.h); let all=0;
      s.l.forEach((a,i)=>{ const d=hyp(a.x-c.x,a.z-c.z), home=hyp(a.x-a.hx,a.z-a.hz); a.look={x:c.x,y:1,z:c.z}; a.up=1; a.pant=s.t>4?1:0; if(a.done){ all++; if(a.done===1){ halt(a); a.face={x:c.x,z:c.z}; bout(a,2+f(0,4)|0); a.done=2; a.doneT=now+f(1800,4200); } else if(now>a.doneT&&!a.bout){ a.face=null; a.look=null; } return; }
        const k=i?i%2?-1:1:s.side, off=1.35+.35*i, bk=.9+1.1*i; go(a,c.x-S*bk+C_*k*off+S*s.sp*.35,c.z-C_*bk-S*k*off+C_*s.sp*.35,clamp(s.sp+(d-2.1)*.9,.8,7.4)); if(!a.bout&&!a.tired_&&now>(a.quiet||0)) bout(a,2+f(0,4)|0);
        if(d<1.05){ a.want=Math.min(a.want,Math.max(.3,s.sp*.6)); } if(s.t>s.T*(1-.18*i)||home>s.far||a.stuck>.3||s.t>1.5&&s.sp<1.1&&d<3.4||d>24) a.done=1; });
      if(all===s.l.length){ s.w=s.w||s.t; if(s.l.every(a=>now>a.doneT&&!a.bout)||s.t-s.w>7){ for(const a of s.l){ a.done=0; a.heat=.1; a.used=.5; } const l=s.l; finish(); for(const a of l){ const d=hyp(a.hx-a.x,a.hz-a.z); if(d>3&&way(a,a.hx,a.hz,.22,true)) go(a,a.hx,a.hz,1.5); else roam(a,3,10,1.2,{h:Math.atan2(a.hx-a.x,a.hz-a.z),fan:.8}); a.act='trot'; a.next=now+2500; } return 'done'; } } },
    // one sits down and howls, and one or two more join in
    howl(s,dt){ s.l.forEach((a,i)=>{ if(s.t<i*1.6) return; if(a.q_==null){ a.q_=0; a.pose='sit'; a.hw=s.t+.9; } if(s.t>a.hw&&a.q_<s.n){ a.q_++; a.pose='howl'; say(a,'howl',.9); a.hw=s.t+f(3.6,5.5); a.up_=s.t+2.8; } else if(a.pose==='howl'&&s.t>a.up_) a.pose='sit'; }); if(s.t>s.n*5+3+s.l.length){ for(const a of s.l) a.q_=null; return true; } } };
  const ready_=a=>!a.scene&&!a.pups&&!a.perch&&!a.runs&&a.bold!=null;
  const startQuarrel=()=>{ const l=dogs(you.x,you.z,48,a=>ready_(a)&&a.act!=='greet'&&restful(a)), q=[]; for(const a of l) for(const b of l) if(a!==b&&a.bold>.35){ const d=hyp(a.x-b.x,a.z-b.z); if(d<26&&d>.8&&way(b,a.x,a.z,.2,true)) q.push([a,b]); } return q.length?begin('quarrel',pick(q)):null; };
  const startPlay=()=>{ const l=A.filter(a=>a.name==='dog'&&!a.hold&&ready_(a)&&!down(a)&&a.act!=='greet'&&you_(a.x,a.z)<45&&!road(a.x,a.z)), q=[]; for(const a of l) for(const b of l) if(a!==b&&!a.pup===!b.pup){ const d=hyp(a.x-b.x,a.z-b.z); if(d<14&&way(b,a.x,a.z,.2,true)) q.push([a,b]); } return q.length?begin('play',pick(q)):null; };
  const startHowl=()=>{ const l=dogs(you.x,you.z,55,a=>ready_(a)&&restful(a)&&a.tx==null).sort(()=>f(-1,1)).slice(0,chance(.4)?1:3); return l.length?begin('howl',l,{n:chance(.5)?1:2}):null; };
  const startChase=(c,l,o={})=>{ if(!l.length) return null; for(const a of l){ a.hx=a.x; a.hz=a.z; a.done=0; a.quiet=0; a.stuck=0; } const p=l[0], s=(p.x-c.x)*Math.cos(c.h??0)-(p.z-c.z)*Math.sin(c.h??0)<0?-1:1; chaseT=now+f(45,120)*1000; return begin('chase',l,{c,side:s,cx:c.x,cz:c.z,h:c.h||0,T:f(5,12),far:f(26,48),...o}); };
  const pursuers=(c,r)=>dogs(c.x,c.z,r,a=>!a.scene&&!a.pups&&!a.runs&&a.bold>.42&&!inGate_(a)).sort((a,b)=>b.bold-a.bold).slice(0,chance(.5)?1:chance(.6)?2:3), inGate_=a=>E.inGate(a.x,a.z,1.2);
  // you have just gone past a dog on your cycle: now and then it comes after you. Once you have passed, it does not think again until you come back
  function passing(a,d){ if(!you.ride||you.sp<2.4){ if(d>16) a.rolled=false; return; } if(d>16){ a.rolled=false; return; } const al=(a.x-you.x)*Math.sin(you.h)+(a.z-you.z)*Math.cos(you.h); if(a.rolled||d>8||al>.5) return; a.rolled=true; if(scene||now<chaseT||a.bold<.42||a.pups||a.runs) return; if(chance((.12+.38*a.bold)*(1+.7*night)*(1-.5*(a.used||0))*(z.wet?.3:1))){ const l=[a,...pursuers(you,13).filter(b=>b!==a)].slice(0,chance(.5)?1:3); startChase(you,l); } }

  /* ---- every frame ---- */
  function frame(dt,t,Z_,o){ now=t; z=Z_; still=o.still; youV=o.youV; night=soft(-sunAlt,0,6); const quiet=z.wet?.25:1;
    if(!sceneT){ sceneT=now+f(25,70)*1000; songT=now+f(8,30)*1000; otherT=now+f(20,60)*1000; }
    if(scene){ const s=scene; s.t+=dt; if(s.l.some(a=>!here(a))) { if(s.name==='chase'&&s.l.some(here)){ for(const a of s.l) if(!here(a)) a.scene=null; s.l=s.l.filter(here); } else finish(); } else { const r=SCENE[s.name](s,dt); if(r===true||s.t>40) finish(); } }
    else if(now>sceneT){ const p=night>.5?chance(.72)?startQuarrel:startPlay:chance(.3)?startQuarrel:startPlay; const s=chance(quiet)&&p(); sceneT=now+(s?night>.5?f(70,190):f(90,240):f(15,35))*1000; }
    else if(now>songT){ if(night>.3||chance(.35)) song(); songT=now+(night>.3?f(25,85):f(120,330))*1000/quiet; }
    else if(now>otherT){ otherT=now+3000; const c=(crowd.Y||[]).filter(c=>you_(c.x,c.z)<45&&you_(c.x,c.z)>5); if(c.length&&now>chaseT){ const q=pick(c), l=pursuers(q,8); if(l.length&&chance(.25)&&restful(l[0])) { startChase(q,l); otherT=now+f(60,180)*1000; } } }
    for(let i=far.length-1;i>=0;i--) if(now>far[i].t){ const q=far[i]; sound.at?.(q.k,q.x,1,q.z,q.v,q.p); far.splice(i,1); }
    for(const a of A) if(a.pup&&a.act!=='milk') for(const b of A) if(b!==a&&b.name==='dog'&&b.act!=='side'&&b.act!=='nurse'){ const dx=a.x-b.x, dz=a.z-b.z, d=hyp(dx,dz), r=b.pup?.24:.34; if(d<r){ const k=(r-d)*Math.min(1,dt*6)/Math.max(.02,d), X=a.x+(d<.02?.02:dx)*k, Q=a.z+dz*k; if(free(X,Q,.06,true)){ a.x=X; a.z=Q; } } }      // puppies do not stand inside each other
    for(const a of A) if(a.name==='dog'&&!a.hold){ bouts(a); if(a.runs&&now>a.runT){ a.runs=0; a.tuck=0; a.earBack=0; } } }
  // dogs of another street bark far away, and yours answer, each in its own time
  function song(){ const h=f(0,TAU), d=f(75,130), x=you.x+Math.sin(h)*d, q=you.z+Math.cos(h)*d; if(night>.5&&now>howlT&&chance(.35)&&!scene&&startHowl()){ howlT=now+f(220,520)*1000; return; } for(let j=0,n=chance(.5)?2:1;j<n;j++){ let t=now+f(0,1400)*j; const p=f(.82,1.15); for(let i=0,m=f(3,9)|0;i<m;i++){ far.push({t,k:'bark',x:x+j*9,z:q,v:2.0,p}); t+=chance(.25)?f(600,1300):f(260,460); } }
    for(const a of dogs(you.x,you.z,60)) if(!a.scene){ a.heat=(a.heat||0)+f(.1,.75)*(.3+a.bold)*(.55+.6*night); a.src={x,z:q}; a.srcT=now+7000; } }

  /* ---- a mother and her puppies. Each part of the campus has its own answer for a few weeks: mostly none, in winter more often ---- */
  const dens=new Map(), SE={winter:.42,autumn:.20,summer:.10,monsoon:.07};
  function den(cx,cz){ const k=Math.floor(istParts(simMs).d/16)+istParts(simMs).m*2, id=cx+','+cz+','+k+','+z.se; if(dens.has(id)) return dens.get(id); let p=null; if(hash2(cx*131+k,cz*77+5)<SE[z.se]) for(let i=0;i<24&&!p;i++){ const x=(cx+hash2(cx*9+i,cz*5+k))*120, q=(cz+hash2(cx*3+i*7,cz*11+k))*120; if(!road(x,q)&&rest(x,q,.8,false)&&!inWood(x,q)&&E.solidNear(x,q)) p={x,z:q,id,n:2+(hash2(cx+k,cz+3)*3|0)}; } dens.set(id,p); return p; }
  function litter(x,q,n,sure){ const mom=born('dog',{x,y:gndY(x,q),z:q,coat:coat(),s:f(.90,1)}); if(!mom) return null; mom.den={x,z:q}; mom.pups=[]; mom.bold=Math.max(.5,mom.bold); mom.act='nurse'; mom.pose='side'; mom.cur.set(mom.q.poses.side); fauna.settle(mom); mom.next=now+f(15,40)*1000; const s0=f(.34,.45);
    for(let i=0;i<n;i++){ const h=f(0,TAU), X=x+Math.sin(h)*f(.8,1.5), Q=q+Math.cos(h)*f(.8,1.5), a=free(X,Q,.1,true)&&born('dog',{x:X,y:gndY(X,Q),z:Q,s:s0*f(.94,1.06),soft:1,pup:true,coat:chance(.5)?mom.coat:coat()}); if(!a) continue; a.mom=mom; a.k=KIND.pup; a.nr=mom.pups.length; mom.pups.push(a); } pack.log.litter=(pack.log.litter||0)+1; return mom; }
  function family(first){ z=z||Z(); if(A.some(a=>a.pup)) return; const cx=Math.floor(you.x/120), cz=Math.floor(you.z/120); for(let i=-1;i<2;i++) for(let j=-1;j<2;j++){ const p=den(cx+i,cz+j); if(p&&you_(p.x,p.z)<62&&okNew(p.x,p.z,first,15,2)) return litter(p.x,p.z,p.n); } }
  // where puppy number i lies: in a row at the belly
  const belly=(a)=>{ const M=a.mom, s=Math.sin(M.h), c=Math.cos(M.h), u=-.02-.11*a.nr+.10, v=.33; return {x:M.x+s*u+c*v,z:M.z+c*u-s*v,h:M.h-Math.PI/2}; };
  function pup(a,d){ const M=a.mom; a.awake=1; a.resting=a.act==='nap'; if(!here(M)){ a.leave=true; return; } const m=hyp(a.x-M.x,a.z-M.z), c=you.ride&&d<9&&you.sp>1.5; a.look=d<5?{x:you.x,y:you.y+1.3,z:you.z}:null; a.wag=near(a.wag||0,d<2.5&&!you.ride||a.act==='play'?1:.25,1,.5); turnTo(a,null);
    if(c||now-E.bell()<700&&d<12||(youV>3.5&&d<5)||M.scene){ a.tuck=.5; if(a.act!=='home'){ a.act='home'; a.pose='stand'; if(chance(.5)) say(a,'yelp',.3); } go(a,M.x-Math.sin(M.h)*.3*(a.nr+1),M.z-Math.cos(M.h)*.3*(a.nr+1),2.4); a.next=now+900; return; } a.tuck=0;
    if(M.act==='nurse'&&now>(a.full||0)){ const b=belly(a); if(hyp(a.x-b.x,a.z-b.z)>.16&&a.act!=='milk'){ a.pose='stand'; a.act='come'; go(a,b.x,b.z,m>2?1.8:.7); } else { halt(a); if(a.act!=='milk'){ a.act='milk'; a.milk=now+f(12,30)*1000; } a.face={x:a.x+Math.sin(b.h),z:a.z+Math.cos(b.h)}; if(Math.abs(angDiff(a.h,b.h))<.3) a.pose='lie'; a.look=null; if(now>a.milk) a.full=now+f(50,110)*1000; } return; }
    if(m>5.5){ a.pose='stand'; a.act='come'; go(a,M.x,M.z,2.1); return; } if(d<4.5&&still>1&&!you.ride&&M.heat<.5&&a.act!=='nap'){ a.pose='stand'; a.act='greet'; if(d>1) go(a,a.x+(you.x-a.x)*(1-.8/d),a.z+(you.z-a.z)*(1-.8/d),1.1); else { halt(a); turnTo(a,you); if(chance(.05)) say(a,'yip',.35); } a.next=now+500; return; }
    if(a.tx!=null||now<a.next) return; const p=r_(), sib=M.pups.filter(b=>b!==a&&here(b)&&b.act!=='nap'); if(a.act==='nap'){ act(a,'stand','stand',.5,1.5); return; }
    if(p<.34&&sib.length){ const b=pick(sib); a.act='play'; a.pose='stand'; if(hyp(a.x-b.x,a.z-b.z)<.55){ a.pose=chance(.5)?'rear':'bow'; a.poseRate=8; turnTo(a,b); if(chance(.3)) say(a,chance(.7)?'yip':'growl',.3); b.next=Math.min(b.next,now+300); a.next=now+f(500,1100); } else { a.poseRate=null; go(a,b.x,b.z,2.1); a.next=now+400; if(chance(.6)){ b.act='play'; b.pose='stand'; roam(b,1,3.5,2,{h:Math.atan2(b.x-a.x,b.z-a.z),fan:1}); } } return; }
    a.poseRate=null; if(p<.46){ act(a,'nap',chance(.5)?'curl':'side',10,35); return; } if(p<.56) act(a,'sit','sit',2,6); else if(p<.66) act(a,'sniff','sniff',1,3); else if(roam(a,.8,3.5,chance(.4)?2:.7,{h:m>3?Math.atan2(M.x-a.x,M.z-a.z):undefined,fan:m>3?.6:3})){ a.act='walk'; a.pose='stand'; a.next=now+200; } }
  const r_=()=>f(0,1);
  // the mother: near her den, feeds them, and stands between them and you
  function mother(a,d){ if(!a.pups) return false; a.pups=a.pups.filter(here); if(!a.pups.length){ a.pups=null; return false; } const c=a.den, far_=hyp(a.x-c.x,a.z-c.z);
    if(d<5&&!you.ride&&a.act!=='nurse'||d<3&&!you.ride||you.ride&&d<8){ if(a.act==='nurse'){ act(a,'guard','stand',2,4); for(const p of a.pups) p.full=now+20000; } const q=a.pups.reduce((m,p)=>you_(p.x,p.z)<you_(m.x,m.z)?p:m), dd=you_(q.x,q.z)||1, x=q.x+(you.x-q.x)*Math.min(.45,.7/dd), zz=q.z+(you.z-q.z)*Math.min(.45,.7/dd); if(dd>1.5&&hyp(a.x-x,a.z-zz)>.9&&!you.ride&&still<4&&a.tx==null&&free(x,zz,.22,true)){ a.pose='stand'; a.act='guard'; go(a,x,zz,1.2); return true; } a.act=a.tx!=null?a.act:'guard'; if(a.tx==null) turnTo(a,you); a.next=now+1500; if(still>6&&!you.ride){ a.heat*=.9; a.used=Math.min(1,a.used+.03); } return true; }
    turnTo(a,null); if(a.tx!=null||now<a.next) return true; if(far_>7){ a.pose='stand'; a.act='trot'; if(way(a,c.x,c.z,.2,true)) go(a,c.x,c.z,1.2); else roam(a,2,6,1,{h:Math.atan2(c.x-a.x,c.z-a.z),fan:.8}); return true; }
    const p=r_(); if(a.act==='nurse'){ act(a,'sniff','sniff',2,4); } else if(p<.38){ a.act='nurse'; a.pose='side'; a.next=now+f(25,55)*1000; halt(a); } else if(p<.55) act(a,'lie','lie',8,25); else if(p<.7) act(a,'sit','sit',5,14); else if(roam(a,1.5,5,.9)){ a.act='trot'; a.pose='stand'; a.next=now+800; } else act(a,'sniff','sniff',2,4); return true; }

  // called by MIND.dog before its own plans: true when the dog already has something to do
  function mind(a,Z_,d){ z=Z_; const dt=Math.min(1,(now-(a.mAt||now))/1000); a.mAt=now; if(a.pup){ if(!a.scene) pup(a,d); return true; } feel(a,d,dt); passing(a,d); if(a.scene){ a.resting=false; return true; } if(a.runs) return true;
    const guard=mother(a,d); if(upset(a,d)) return true; if(a.hot&&!guard) turnTo(a,null); return guard; }
  const setup=a=>{ a.bold=clamp(Math.pow(f(0,1),.9),.05,1); a.heat=0; a.tired=0; a.used=0; };
  const pack={ after:(c,b)=>{ if(scene||b.pups||b.runs) return null; b.meal=null; return startChase(c,[b],{T:f(4,7),far:22}); }, barks:0, log:{}, steer, mind, frame, setup, family, den,
    force(k){ if(scene) finish(); return k==='quarrel'?startQuarrel():k==='play'?startPlay():k==='howl'?startHowl():k==='song'?song():k==='chase'?startChase(you,pursuers(you,40)):k==='litter'?(()=>{ for(let i=0;i<60;i++){ const h=wk.yaw+Math.PI+f(-1,1), d=f(4,9), x=you.x+Math.sin(h)*d, q=you.z+Math.cos(h)*d; if(rest(x,q,.8,false)&&!road(x,q)) return litter(x,q,4); } })():null; },
    get scene(){ return scene; }, reset(){ scene=null; far=[]; } }; return pack; }
