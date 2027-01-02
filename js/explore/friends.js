// Explorer: playing together. Friends who open the same invite link (?room=code) see each other walk and cycle, with names, waves, the bell and quick messages.
// Each player sends where they are ten times a second while moving, and every two seconds while still. The others are shown a little late and glide from one
// position to the next, so they move smoothly. Friends are extra copies of the crowd's body (crowd.more), so each costs about as much as one more student.
// Without a room nothing here runs, and the game is the same as before. The rooms are in server/worker.js. Only a nickname, a look and a place in the game are sent.
//   ?fake=19   nineteen pretend friends around you, without a server: to test the speed of a laptop
/* ================= EXPLORER · FRIENDS ================= */
const friends=(()=>{ const ROW0=543, POSE0=107, MAX=20, SEND=100, STILL=2000;      // rows 544 to 563 of the wardrobe and 108 to 127 of the poses are free for players 1 to 20
  const SAY=['Hi!','Come here','Follow me','Wait for me','Race?','Nice one!'], WAVE=6, BELL=7, WAVE_T=2200;
  const peers=new Map(), el=id=>document.getElementById(id), cl=THREE.MathUtils.clamp, store=(k,v)=>{ try{ if(v===undefined) return localStorage.getItem(k); localStorage.setItem(k,v); }catch(e){} return null; };
  let q; try{ q=new URLSearchParams(location.search); }catch(e){ q=new URLSearchParams(); }
  let room=/^[a-z0-9]{6,12}$/.test(q.get('room')||'')?q.get('room'):null, ws=null, me=0, name=store('iitk3d.name')||'', look=+store('iitk3d.look')||0, tries=0, wanted=false, retry=0, ping=null, settled=false, lastTxt='', lastAt=0, myWave=0;

  /* ---- looks: number 0 is the usual maroon student, any other number is a person of the wardrobe ---- */
  const person=n=>{ const ctx={season:curSeason(),hour:10,rain:0}, P=n?wardrobe.person(n,ctx):wardrobe.you(ctx); P.o.umbrella=0; return P; };
  function wear(){ const P=person(look); wardrobe.write(crowd.LAST,P); you.legK=P.legK; you.drop=look?.98-wardrobe.rideHip(P.legK):0; }

  /* ---- the others ---- */
  function add(id,nm,lk){ if(!(id>0&&id<=MAX)||id===me) return null; let p=peers.get(id); if(!p){ p={id,buf:[],off:null,jit:0,delay:150,x:0,z:0,h:0,v:0,ph:0,amp:0,roll:0,ride:0,wave:0,bike:null,here:false}; peers.set(id,p);
      const d=p.el=document.createElement('div'); d.innerHTML='<span></span><b></b>'; el('names').appendChild(d); }
    p.name=String(nm).slice(0,16); p.look=lk; const P=person(lk); wardrobe.write(ROW0+id,P); p.legK=P.legK; p.gk=P.gait[0]; p.drop=lk?.98-wardrobe.rideHip(P.legK):0; p.el.lastChild.textContent=p.name; crew(); return p; }
  function remove(id){ const p=peers.get(id); if(!p) return; p.el.remove(); peers.delete(id); crew(); }
  function heard(p,n){ const now=performance.now(), [t,x,z,h,ride,bx,bz,bh,bc]=n, s={t,x:x/100,z:z/100,h:h/1000,ride,bx:bx/100,bz:bz/100,bh:bh/1000,bc}, l=p.buf[p.buf.length-1]; if(l&&t<=l.t) return;
    const o=now-t; p.off=p.off==null||Math.abs(o-p.off)>5000?o:Math.min(o,p.off+1); p.jit=Math.max(o-p.off,p.jit*.98);      // off: their clock against ours, by the fastest message · jit: how unevenly messages arrive
    if(l&&t-l.t>SEND*3) p.buf.push({...l,t:t-SEND});      // they stood still until just now
    p.buf.push(s); if(p.buf.length>60) p.buf.shift(); }
  function glide(p,dt,now){ p.delay+=(cl(SEND*1.3+p.jit,120,500)-p.delay)*Math.min(1,dt*1.5); const at=now-p.off-p.delay, B=p.buf; while(B.length>1&&B[1].t<=at) B.shift(); const a=B[0], b=B[1]; if(!a) return;
    const gap=b?Math.hypot(b.x-a.x,b.z-a.z):0, far=b&&gap/((b.t-a.t)/1000)>40, k=b&&!far?cl((at-a.t)/(b.t-a.t),0,1):0, x=b?a.x+(b.x-a.x)*k:a.x, z=b?a.z+(b.z-a.z)*k:a.z, h=b?a.h+angDiff(a.h,b.h)*k:a.h;
    const went=Math.hypot(x-p.x,z-p.z), jump=!p.here||went>6; const turned=jump?0:angDiff(p.h,h); p.x=x; p.z=z; p.h=h; p.ride=a.ride; p.here=true;
    const v=jump?0:went/Math.max(dt,.004); p.v+=(v-p.v)*Math.min(1,dt*12); if(p.v<.03) p.v=0; const d=jump?0:went;
    if(p.ride){ p.ph+=Math.min(d*1.1,dt*9.5); p.wh=(p.wh||0)+d/.335; p.amp=0; p.roll+=(cl(-turned/Math.max(dt,.004)*p.v*.03,-.33,.33)-p.roll)*Math.min(1,dt*5); p.bike={x,z,h,c:a.bc}; }
    else { const g=crowd.gait(p.v,p.legK,p.gk); p.ph+=d*6.2832/g.D; p.amp+=(g.amp-p.amp)*Math.min(1,dt*8); p.roll=0; p.bike={x:a.bx,z:a.bz,h:a.bh,c:a.bc}; } p.y=gndY(x,z); }

  /* ---- drawing: bodies, cycles, names ---- */
  const wavePose=t=>{ const P=sports.poses.STAND.slice(); P[12]=-2.75; P[13]=.28+.22*Math.sin(t*.011); P[14]=-.35; P[15]=0; return P; };      // the right arm up, and from side to side
  const bodies=[], cycles=[]; crowd.more.unshift(()=>{ bodies.length=0; const now=performance.now(); for(const p of peers.values()){ if(!p.here) continue; const w=!p.ride&&now<p.wave&&p.v<.3; if(w) poseTex.set(POSE0+p.id,wavePose(now));
      bodies.push({x:p.x,y:p.y,z:p.z,h:p.h,a:[p.ph,p.ride?1:w?4:0,p.amp,0],row:ROW0+p.id,roll:p.roll,ride:p.ride,pose:w?POSE0+p.id:0}); } return bodies; });
  crowd.wheels.push(()=>{ cycles.length=0; for(const p of peers.values()) if(p.here&&p.bike){ const b=p.bike; cycles.push({x:b.x,y:gndY(b.x,b.z),z:b.z,h:b.h,a:[p.ride?p.ph:.6,p.wh||0,p.drop,0],roll:p.ride?p.roll:.09,c:b.c,parked:!p.ride}); } return cycles; });
  const V=new THREE.Vector3();
  function labelsNow(now){ camera.updateMatrixWorld(); for(const p of peers.values()){ const s=p.el.style, d=Math.hypot(p.x-you.x,p.z-you.z); let on=p.here&&wk.on&&!you.intro; if(on){ V.set(p.x,p.y+(p.ride?2.12:2.0),p.z).project(camera); on=V.z<1&&Math.abs(V.x)<1.1&&Math.abs(V.y)<1.1; } s.display=on?'':'none'; if(!on) continue;
      s.transform=`translate(${((V.x+1)/2*innerWidth).toFixed(1)}px,${((1-V.y)/2*innerHeight).toFixed(1)}px) translate(-50%,-100%)`; s.opacity=d>60?.7:1;
      const txt=p.name+(d>40?` · ${d<1000?Math.round(d/10)*10+' m':(d/1000).toFixed(1)+' km'}`:''); if(p.txt!==txt){ p.txt=txt; p.el.lastChild.textContent=txt; } if(p.said&&now>p.said){ p.said=0; p.el.firstChild.textContent=''; } } }
  crowdHooks.push((dt,_,on)=>{ const now=performance.now(); for(const p of peers.values()) if(p.off!=null) glide(p,dt,now); if(peers.size) labelsNow(now);
    if(myWave){ if(now<myWave&&!you.ride&&you.amp<.3){ poseTex.set(POSE0+(me||1),wavePose(now)); you.pose=POSE0+(me||1); } else { you.pose=0; if(now>=myWave) myWave=0; } } });

  /* ---- the line to the room ---- */
  const send=m=>{ if(ws&&ws.readyState===1) ws.send(JSON.stringify(m)); };
  function where(){ const b=you.bike, r=v=>Math.round(v), c=v=>r(v*100), a=h=>r(angDiff(0,h)*1000); if(!b) return null; return [c(you.x),c(you.z),a(you.h),you.ride?1:0,c(b.x),c(b.z),a(b.h),b.c.getHex()]; }
  function tell(){ if(!me||!ws||ws.readyState!==1) return; const w=where(); if(!w) return; const now=performance.now(), s=w.join(); if(s===lastTxt&&now-lastAt<STILL) return; lastTxt=s; lastAt=now; send(['s',Math.round(now),...w]); }
  function connect(){ clearTimeout(retry); wanted=true; status('Connecting…'); const s=ws=new WebSocket(`${location.protocol==='https:'?'wss':'ws'}://${location.host}/mp/room/${room}`);
    s.onopen=()=>{ if(s===ws) send(['hi',name,look]); };
    s.onmessage=e=>{ if(s!==ws) return; let m; try{ m=JSON.parse(e.data); }catch(_){ return; } const k=m[0];
      if(k==='s'){ const p=peers.get(m[1]); if(p) heard(p,m.slice(2)); }
      else if(k==='you'){ me=m[1]; tries=0; lastTxt=''; for(const p of [...peers.keys()]) remove(p); for(const o of m[2]) add(...o); line(); status(''); crew(); send(['p',performance.now()]); }
      else if(k==='join'){ const had=peers.has(m[1]), p=add(m[1],m[2],m[3]); if(p&&!had){ showHint(`${p.name} joined`,4000); sound.chime(); } }
      else if(k==='leave'){ const p=peers.get(m[1]); if(p) showHint(`${p.name} left`,3000); remove(m[1]); }
      else if(k==='e'){ const p=peers.get(m[1]); if(p) said(p,m[2]); }
      else if(k==='p'){ ping=Math.round(performance.now()-m[1]); crew(); } };
    s.onclose=e=>{ if(s!==ws) return; ws=null; me=0; ping=null; for(const p of [...peers.keys()]) remove(p); if(e.code===4001){ wanted=false; status('This room is full (20 players).'); showHint('This room is full (20 players)',6000); crew(); return; }
      if(!wanted) return; tries++; if(tries===1||tries===4) showHint(tries===1?'Connection lost, trying again…':'Still no connection. You can keep exploring alone',5000); status('No connection, trying again…'); crew(); retry=setTimeout(connect,Math.min(15000,1000*2**(tries-1))); }; }
  setInterval(tell,SEND); setInterval(()=>{ if(me) send(['p',performance.now()]); },5000); addEventListener('pagehide',()=>{ wanted=false; ws?.close(); });
  function line(){ if(settled) return; settled=true; const i=me-1; if(!i||Math.hypot(wk.x-START[0],wk.z-START[1])>2) return; placeBike(); const dx=-1.8*(i%5), dz=-2.6*Math.floor(i/5); [wk.x,wk.z]=solid.move(wk.x,wk.z,dx,dz); you.x=wk.x; you.z=wk.z; if(!you.ride){ const b=you.bike; [b.x,b.z]=solid.move(b.x,b.z,dx,dz); } }      // newcomers stand in a line behind each other at the gate

  /* ---- waves, messages, the bell, going to a friend ---- */
  function said(p,k){ const d=Math.hypot(p.x-you.x,p.z-you.z); if(k===BELL){ if(d<70) sound.bell(cl(1-d/70,.05,1)); crowd.bell(p.x,p.z,p.h); return; } if(k===WAVE) p.wave=performance.now()+WAVE_T; const t=k===WAVE?'👋':SAY[k]; if(!t) return; p.el.firstChild.textContent=t; p.said=performance.now()+(k===WAVE?WAVE_T:5000); if(d>40||!wk.on) showHint(`${p.name}: ${t}`,4000); }
  function say(k){ send(['e',k]); if(k===WAVE){ myWave=performance.now()+WAVE_T; showHint('You wave',1800); } else showHint('You: '+SAY[k],2500); }
  let turn=0; function goTo(){ const L=[...peers.values()].filter(p=>p.here); if(!L.length){ showHint('Nobody else is here yet. Press I to copy the invite link',5000); return; } const p=L[turn++%L.length]; let to=null; for(let r=1.8;r<8&&!to;r+=1.2) for(let i=0;i<8;i++){ const a=p.h+Math.PI+(i%2?1:-1)*Math.ceil(i/2)*.78, x=p.x+Math.sin(a)*r, z=p.z+Math.cos(a)*r; if(solid.clear(x,z,.6)&&!blocked(x,z)){ to=[x,z]; break; } }
    if(!to){ showHint(`No free spot beside ${p.name}`,3000); return; } [wk.x,wk.z]=to; wk.vx=wk.vz=0; you.sp=0; you.gy=undefined; you.h=Math.atan2(p.x-to[0],p.z-to[1]); wk.yaw=yawOf(you.h); const b=you.bike; if(!you.ride&&b){ const x=to[0]+Math.cos(you.h)*.9, z=to[1]-Math.sin(you.h)*.9; if(solid.clear(x,z,.3)) Object.assign(b,{x,z,y:gndY(x,z),h:you.h}); } showHint(`With ${p.name}`,2500); }
  const link=()=>{ const u=new URL(location.pathname,location.href); u.searchParams.set('room',room); return u.href; };
  const copy=()=>navigator.clipboard?navigator.clipboard.writeText(link()).then(()=>true,()=>false):Promise.resolve(false);
  addEventListener('keydown',e=>{ if(!room||!wanted||e.repeat||e.ctrlKey||e.metaKey||e.altKey||!wk.on||wk.trans||you.intro||/^(INPUT|TEXTAREA)$/.test(e.target.tagName)) return; const n=/^(?:Digit|Numpad)([1-6])$/.exec(e.code);
    if(n) say(n[1]-1); else if(e.code==='KeyH') say(WAVE); else if(e.code==='KeyF'&&you.ride) send(['e',BELL]); else if(e.code==='KeyG') goTo(); else if(e.code==='KeyI') copy().then(ok=>showHint(ok?'Invite link copied':'Copy the link from the address bar',3500)); });

  /* ---- on the screen ---- */
  function crew(){ const c=el('crew'), on=wanted||peers.size>0; c.classList.toggle('on',on); if(!on) return; const n=peers.size+1; c.querySelector('b').textContent=me||!wanted?(n===1?'Only you here':`${n} here`):'Not connected'; c.querySelector('em').textContent=ping!=null?`${ping} ms`:'';
    c.querySelector('p').textContent=[...peers.values()].map(p=>p.name).join(', '); }
  const status=t=>{ el('crewMsg').textContent=t; };
  function form(on){ el('crewForm').hidden=!on; el('goFriends').hidden=on||!!room; if(on){ el('crewName').value=name; wear(); } }
  el('goFriends').onclick=()=>{ form(true); el('crewName').focus(); };
  el('crewLook').onclick=()=>{ look=1+Math.floor(Math.random()*999998); store('iitk3d.look',look); wear(); };
  el('crewForm').onsubmit=e=>{ e.preventDefault(); name=el('crewName').value.trim().slice(0,16); if(!name){ status('Type a nickname first.'); el('crewName').focus(); return; } store('iitk3d.name',name); const joining=!!room;
    if(!joining){ room=[...crypto.getRandomValues(new Uint8Array(8))].map(v=>'abcdefghjkmnpqrstuvwxyz23456789'[v%31]).join(''); const u=new URL(location.href); u.searchParams.set('room',room); history.replaceState(null,'',u); el('crewLink').value=link(); el('crewWa').href='https://wa.me/?text='+encodeURIComponent('Come and cycle around the IITK campus with me: '+link()); el('crewShare').hidden=false; }
    for(const id of ['crewName','crewLook','crewGo']) el(id).disabled=true; connect(); if(joining){ beginPlay(); helpKeys(); } else { el('goPlay').textContent='Enter campus'; el('crewCopy').focus(); } };
  el('crewCopy').onclick=()=>copy().then(ok=>{ if(!ok) el('crewLink').select(); el('crewCopy').textContent=ok?'Copied':'Press Ctrl C'; setTimeout(()=>{ el('crewCopy').textContent='Copy link'; },2500); });
  const helpKeys=()=>{ if(wanted) showHint('H wave · 1 to 6 quick messages · G go to a friend · I copy the invite link',11000); }; el('goPlay').addEventListener('click',helpKeys);

  // the button appears only where a server answers. GitHub Pages has none, so nothing is asked there
  if(!/\.github\.io$/.test(location.hostname)&&you.intro!==undefined) fetch('/mp/ping').then(r=>r.ok?r.json():null).then(r=>{ if(!r?.ok) throw 0; if(room){ form(true); el('crewGo').textContent='Join your friends'; el('goPlay').textContent='Play alone'; } else el('goFriends').hidden=false; }).catch(()=>{ if(room) status('The server for playing together does not answer. You can still explore alone.'); });
  else if(room) status('Playing together does not work at this address yet. You can still explore alone.');

  /* ---- pretend friends ---- */
  const fake=Math.min(MAX-1,+q.get('fake')||0); if(fake>0){ me=MAX; for(let i=1;i<=fake;i++) add(i,'Test '+i,i*977); const t0=performance.now(); let cx=0, cz=0;
    setInterval(()=>{ if(!you.bike) return; if(Math.hypot(you.x-cx,you.z-cz)>60){ cx=you.x; cz=you.z; } const now=performance.now(), t=(now-t0)/1000, r=v=>Math.round(v); for(const p of peers.values()){ const i=p.id, ride=i%2, R=5+i*1.3, v=ride?8.3:1.5+i*.12, A=i*2.4+t*v/R, x=cx+Math.sin(A)*R, z=cz+Math.cos(A)*R, h=angDiff(0,A+Math.PI/2);
      heard(p,[r(now),r(x*100),r(z*100),r(h*1000),ride,r((x+1)*100),r(z*100),r(h*1000),0x1e3f7a]); if(Math.random()<.004) said(p,r(Math.random()*6)); } },SEND); }
  return { peers, wear, goTo, say, dots(dot){ for(const p of peers.values()) if(p.here) dot(p.x,p.z,'#2f7fd6',5); }, get room(){ return room; }, get me(){ return me; }, get ping(){ return ping; }, get online(){ return !!me; } };
})();
