// Explorer: you. Moving on foot and by cycle, the camera behind you, places to find, and the start screen.
// Keys: W A S D move, mouse look, Shift faster, Space boost on the cycle, E cycle, F bell, V first person, J places, Tab map, M sound, Esc mouse.
/* ================= EXPLORER · PLAYER ================= */
const RIDE_V=8.3, SPRINT_V=11.7, BOOST_V=15.3, BOOST_T=2.5, BOOST_FILL=8;      // metres a second: 30, 42 and 55 km/h · a boost lasts 2.5 s and is ready again 8 s later
const you={x:0,y:0,z:0,h:0,ph:0,amp:0,roll:0,legK:1.013,drop:0,pose:0,boost:1,zip:0,ride:false,show:false,sp:0,steer:0,cam:0,third:true,intro:false,mt:0,last:null,bike:null};
try{ you.third=localStorage.getItem('iitk3d.first')!=='1'; }catch(e){}
document.addEventListener('mousemove',()=>{ you.mt=performance.now(); });
const yawOf=h=>h+Math.PI, $=id=>document.getElementById(id);
function placeBike(){ if(you.bike) return; you.bike={x:START[0]+.5,z:START[1]+2.0,h:1.3,roll:.09,wh:0,ph:.6,c:C('#b3161f'),own:true}; you.bike.y=gndY(you.bike.x,you.bike.z); }
function nearBike(){ const b=you.bike, d=b?Math.hypot(b.x-wk.x,b.z-wk.z):99, q=crowd.near(wk.x,wk.z,2.2); return q&&(d>=2.8||Math.hypot(q.x-wk.x,q.z-wk.z)<d)?q:d<2.8?b:null; }      // the nearest one
function useBike(){ if(you.ride){ if(you.sp>3.5){ you.sp=3.4; return; } const b=you.bike, s=Math.cos(you.h), c=-Math.sin(you.h); Object.assign(b,{x:wk.x,z:wk.z,y:gndY(wk.x,wk.z),h:you.h,roll:.09,ph:.6}); you.ride=false; you.sp=0; [wk.x,wk.z]=solid.move(wk.x,wk.z,s*.85,c*.85); wk.vx=wk.vz=0; return; }
  const b=nearBike(); if(!b) return; if(b!==you.bike){ const c=b.c; crowd.swap(b,you.bike); crowd.cyc.at.aC1.setXYZ(crowd.NC,c.r,c.g,c.b); crowd.cyc.at.aC1.needsUpdate=true; you.bike={x:b.x,z:b.z,y:gndY(b.x,b.z),h:b.h,roll:b.roll,ph:b.ph,wh:0,c,own:b.own}; }      // the one you leave stays parked where it stands
  you.h=b.h; [wk.x,wk.z]=solid.move(b.x,b.z,.001,0,.45); you.ride=true; you.sp=0; wk.yaw=wk.yaw+angDiff(wk.yaw,yawOf(you.h)); wk.vx=wk.vz=0; sound.tick(.5); if(!you.told){ you.told=1; showHint('W pedal · A D steer · S brake · Shift faster · Space boost · F bell · E get off',7000); } }

function boost(){ if(!you.ride||you.zip>0||you.boost<1) return; you.zip=BOOST_T; you.boost=0; sound.tick(.6); }
const boostBar=(()=>{ const box=$('boost'), bar=box.querySelector('i'); let was=''; return ()=>{ const k=you.zip>0?you.zip/BOOST_T:you.boost, s=you.ride+(k*50|0)+(you.zip>0); if(s===was) return; was=s; box.classList.toggle('on',you.ride); box.classList.toggle('full',you.boost>=1); box.classList.toggle('go',you.zip>0); bar.style.transform=`scaleX(${k.toFixed(2)})`; }; })();
function stepPlayer(dt,now){ const k=you.intro?{}:wk.keys; placeBike();
  let fw=(k.KeyW||k.ArrowUp?1:0)-(k.KeyS||k.ArrowDown?1:0)-wk.jy, st=(k.KeyD?1:0)-(k.KeyA?1:0)+wk.jx; const turn=(k.ArrowLeft?1:0)-(k.ArrowRight?1:0), run=k.ShiftLeft||k.ShiftRight||Math.hypot(wk.jx,wk.jy)>.92;
  if(you.ride){ st=THREE.MathUtils.clamp(st-turn,-1,1); if(you.zip>0){ you.zip=Math.max(0,you.zip-dt); if(fw<-.05) you.zip=0; else fw=1; } else you.boost=Math.min(1,you.boost+dt/BOOST_FILL); const top=you.zip>0?BOOST_V:run?SPRINT_V:RIDE_V;
    if(fw>.05) you.sp+=(top*fw-you.sp)*(1-Math.exp(-dt*(you.sp<top*fw?(you.zip>0?1.8:1.25):.5))); else if(fw<-.05) you.sp=you.sp>.3?Math.max(0,you.sp-dt*9):Math.max(-1.1,you.sp-dt*2); else you.sp*=Math.exp(-dt*.28);
    if(Math.abs(you.sp)<.05&&Math.abs(fw)<.05) you.sp=0;
    you.steer+=(st-you.steer)*Math.min(1,dt*5); const v=you.sp, dh=-you.steer*1.9*THREE.MathUtils.clamp(v/2.2,-1,1)/(1+Math.abs(v)*.07)*dt; you.h+=dh; wk.yaw+=dh;
    if(now-you.mt>1400&&Math.abs(v)>1) wk.yaw+=angDiff(wk.yaw,yawOf(you.h))*Math.min(1,dt*1.5);                // camera settles behind you
    const ox=wk.x,oz=wk.z; if(v) [wk.x,wk.z]=solid.move(ox,oz,Math.sin(you.h)*v*dt,Math.cos(you.h)*v*dt,.42); const went=Math.hypot(wk.x-ox,wk.z-oz); if(Math.abs(v)>.6&&went<Math.abs(v)*dt*.55){ if(v>3) sound.bump(); you.sp*=Math.exp(-dt*14); }
    const b=you.bike; b.wh+=Math.sign(v)*went/.335; if(fw>.05) you.ph+=Math.min(went*1.1,dt*9.5)+(v<.4?dt*2:0); else if(v>1.5){ you.tk=(you.tk||0)+went; if(you.tk>.42){ you.tk=0; sound.tick(.10); } }
    you.roll+=(THREE.MathUtils.clamp(you.steer*Math.abs(v)*.045,-.33,.33)-you.roll)*Math.min(1,dt*6); you.amp=0; sound.rush=Math.min(1.2,Math.abs(v)/SPRINT_V); b.x=wk.x;b.z=wk.z;b.h=you.h;b.roll=you.roll; wk.vx=wk.vz=0; }
  else { you.zip=0; you.boost=Math.min(1,you.boost+dt/BOOST_FILL); wk.yaw+=turn*dt*1.8; sound.rush=0; const mag=Math.min(1,Math.hypot(fw,st)), sp=(run?RUN_V:WALK_V)*(mag>.05?mag:0), a=Math.atan2(st,fw), fx=-Math.sin(wk.yaw), fz=-Math.cos(wk.yaw), mx=(fx*Math.cos(a)-fz*Math.sin(a))*sp, mz=(fz*Math.cos(a)+fx*Math.sin(a))*sp;
    const q=1-Math.exp(-dt*(mag>.05?9:12)); wk.vx+=(mx-wk.vx)*q; wk.vz+=(mz-wk.vz)*q; const ox=wk.x,oz=wk.z; if(Math.hypot(wk.vx,wk.vz)>.02) [wk.x,wk.z]=solid.move(ox,oz,wk.vx*dt,wk.vz*dt);
    const went=Math.hypot(wk.x-ox,wk.z-oz), v=went/Math.max(dt,.001), b0=you.ph; if(v>.25) you.h+=angDiff(you.h,Math.atan2(wk.vx,wk.vz))*Math.min(1,dt*9);
    const gt=crowd.gait(v,you.legK); you.ph+=went*6.2832/gt.D; if(Math.floor(you.ph/Math.PI)>Math.floor(b0/Math.PI)) sound.footstep(run,surfAt(wk.x,wk.z)!==0);      // one sound per foot, and a step as long as the legs really take (js/explore/people.js)
    you.amp+=(gt.amp-you.amp)*Math.min(1,dt*8); you.roll*=Math.exp(-dt*8); }
  boostBar(); const gy=gndY(wk.x,wk.z); you.gy=(you.gy??gy)+(gy-(you.gy??gy))*Math.min(1,dt*12); you.x=wk.x; you.z=wk.z; you.y=you.gy; if(you.ride) you.bike.y=you.y;
  // --- camera: on your shoulder, pulled in when a wall is in the way
  const want=you.third?(you.ride?4.7+Math.abs(you.sp)*.12:3.5):0, cp=Math.cos(wk.pitch), dx=Math.sin(wk.yaw)*cp, dz=Math.cos(wk.yaw)*cp, dy=-Math.sin(wk.pitch); const rx=Math.cos(wk.yaw)*(you.ride?.0:.42), rz=-Math.sin(wk.yaw)*(you.ride?.0:.42);
  let d=want; for(let t=.5;t<want+.2;t+=.2) if(solid.wall(wk.x+rx*Math.min(1,t)+dx*t,wk.z+rz*Math.min(1,t)+dz*t,.16)){ d=Math.max(.4,t-.35); break; }
  you.cam+=(d-you.cam)*(d<you.cam?Math.min(1,dt*16):Math.min(1,dt*3.2)); if(!you.third&&you.cam<.05) you.cam=0; const c=you.cam, s=Math.min(1,c), eye=(you.ride?1.72:1.64)+you.gy, bob=(1-s)*(you.ride?0:Math.cos(you.ph*2)*.02*Math.min(1,you.amp));
  const ex=you.ride?Math.sin(you.h)*.05*(1-s):0, ez=you.ride?Math.cos(you.h)*.05*(1-s):0;
  camera.position.set(wk.x+rx*s+dx*c+ex,Math.max(you.gy+.35,eye+bob+s*.12+dy*c),wk.z+rz*s+dz*c+ez); camera.rotation.set(wk.pitch,wk.yaw,0,'YXZ'); you.show=c>.9; walkCam.step(dt,now,s);      // softness, lean and width: js/explore/camera.js
  if(you.intro){ const t=now/1000, a=Math.sin(t*.05)*.35; wk.yaw=you.iy+a; wk.pitch=.03; }
  else places.step(now); }

/* ---- places to find ---- */
const places=(()=>{ const WANT=[/^Hall 1$/,/^Tutorial Block$/,/^Old Lecture Hall Complex$/,/^New Lecture Hall Complex$/,/^PK Kelkar Library/i,/^Mandir$/,/^Silver Jubilee/,/^Comp.*Cent/i,/^Rajeev Motwani/,/^Outreach Aud/,/^Institute Sports Stadium$/,/^Gupta Shake/,/^Hall 2$/,/^Hall 3$/,/^Hall 5$/,/^Hall 12$/,/^Hall 13$/,/^Open Air Theatre$/,/^Students. Activity/,/^Institute Swimming/,/^Pronite Ground$/,/^Health Cent/,/^MT Market$/,/^Old Shopping/,/^Campus Restaurant$/,/^Mama Mio/,/^Kargil Circle$/,/^Mango Orchard$/,/^SBRA Jhoola/,/^Flight Lab$/,/^IIT Kanpur Airstrip$/,/^Wind Tunnel/i,/^Visitor Hostel$/,/^Kendriya/,/^IIT Kanpur Metro/,/^Solar Energy Research Enclave$/,/^Main Auditorium|^Auditorium Grounds/];
  const L=[]; for(const re of WANT){ const l=labels.find(q=>!/blk|lane|hn|poi/.test(q.kind||'')&&re.test(q.name)); if(l&&!L.some(q=>q.l===l)) L.push({l,n:l.name,x:l.x,z:l.z,r:Math.max(26,Math.min(75,(l.size||l.rank||0)*.62+20))}); }
  let got=new Set(), goal=null, t0=0; try{ got=new Set(JSON.parse(localStorage.getItem('iitk3d.found')||'[]')); } catch(e){}
  const save=()=>{ try{ localStorage.setItem('iitk3d.found',JSON.stringify([...got])); }catch(e){} }, left=()=>L.filter(p=>!got.has(p.n)), count=()=>L.length-left().length, dist=p=>Math.hypot(p.x-wk.x,p.z-wk.z), km=d=>d<1000?Math.round(d/10)*10+' m':(d/1000).toFixed(1)+' km';
  const toast=$('found'), list=$('places'); let tt;
  function find(p){ got.add(p.n); save(); if(goal===p) goal=null; toast.innerHTML=`<small>Place found · ${count()} of ${L.length}</small><b></b>`; toast.querySelector('b').textContent=p.n; toast.classList.add('on'); clearTimeout(tt); tt=setTimeout(()=>toast.classList.remove('on'),4200); sound.chime(); }
  function open(on=!list.classList.contains('on')){ list.classList.toggle('on',on); if(!on) return; if(document.pointerLockElement) document.exitPointerLock(); list.querySelector('.n').textContent=`${count()} of ${L.length} found`; const ul=list.querySelector('div'); ul.textContent='';
    for(const p of L.slice().sort((a,b)=>dist(a)-dist(b))){ const b=document.createElement('button'), ok=got.has(p.n); b.className=(ok?'ok ':'')+(p===goal?'goal':''); const s=document.createElement('span'), e=document.createElement('em'); s.textContent=(ok?'✓ ':'')+p.n; e.textContent=km(dist(p)); b.append(s,e); b.onclick=()=>{ goal=p; open(false); grabMouse(); }; ul.appendChild(b); } }
  list.querySelector('.x').onclick=()=>open(false);
  return { L, open, get goal(){ return goal; }, got, isOpen:()=>list.classList.contains('on'),
    step(now){ if(now-t0<250) return; t0=now; for(const p of L) if(!got.has(p.n)&&dist(p)<p.r) { find(p); break; }
      if(goal&&dist(goal)<goal.r){ showHint('You have arrived: '+goal.n,3500); goal=null; }
      const g=goal||left().sort((a,b)=>dist(a)-dist(b))[0]; this.aim=g||null; const q=$('quest'); if(g){ q.querySelector('b').textContent=g.n; q.querySelector('small').textContent=`${goal?'Going to':'Nearest new place'} · ${km(dist(g))}`; q.querySelector('i').style.transform=`rotate(${(wk.yaw-Math.atan2(-(g.x-wk.x),-(g.z-wk.z)))*180/Math.PI}deg)`; } else { q.querySelector('b').textContent='Every place found'; q.querySelector('small').textContent='The whole campus is yours'; }
      const b=!you.ride&&nearBike(), pr=$('prompt'); pr.classList.toggle('on',!!b); if(b) pr.lastChild.textContent=b.own?' Ride your cycle':b===you.bike?' Ride this cycle':' Borrow this cycle'; } };
})();

/* ---- keys ---- */
function toMap(){ if(you.ride) { you.sp=0; } you.last={x:wk.x,z:wk.z,yaw:wk.yaw}; places.open(false); exitWalk(); you.mapT=controls.target.clone(); }
addEventListener('keydown',e=>{ const typing=/^(INPUT|TEXTAREA)$/.test(e.target.tagName); if(typing) return;
  if(you.intro){ if(e.target.closest?.('#crewForm,#goFriends')) return; if(e.code==='Enter'||e.code==='Space'){ e.preventDefault(); beginPlay(); } return; }
  if(e.code==='Tab'&&!document.body.classList.contains('dir')){ e.preventDefault(); if(e.repeat) return; if(wk.on) toMap(); else enterWalk(); return; }
  if(!wk.on||e.repeat||wk.trans) return;
  if(e.code==='KeyE') useBike(); else if(e.code==='Space') boost(); else if(e.code==='KeyF'&&you.ride){ sound.bell(); crowd.bell(wk.x,wk.z,you.h); } else if(e.code==='KeyJ') places.open();
  else if(e.code==='KeyV'){ you.third=!you.third; try{ localStorage.setItem('iitk3d.first',you.third?'0':'1'); }catch(_){} }
  else if(e.code==='Escape'&&places.isOpen()) places.open(false); });
/* ---- start screen ---- */
function beginPlay(){ if(!you.intro) return; you.intro=false; document.body.classList.remove('starting'); wk.yaw=yawOf(you.h); wk.pitch=-.06; you.cam=6; grabMouse(); sound.start(); showHint('W A S D to walk · mouse to look · E to ride your cycle · Tab for the map',9000); }
function startScreen(){ let q; try{ q=new URLSearchParams(location.search); }catch(e){ return; } if(['place','from','to','pin','map'].some(k=>q.has(k))) return;
  you.intro=true; document.body.classList.add('starting'); enterWalk(); wk.trans=null; camera.fov=WALK_FOV; camera.updateProjectionMatrix(); you.h=Math.atan2(START[2]-START[0],START[3]-START[1]); you.iy=yawOf(you.h)+.25; wk.yaw=you.iy; you.cam=you.third?6:0; hideHint();
  if(sunPos(simMs).alt<1){ live=false; simMs=istDay0(simMs)+8.6*3600000; atmosDirty=true; } }            // opened at night: begin in the morning light; the time button brings back the real hour
$('goPlay').onclick=beginPlay; $('goMap').onclick=()=>{ you.intro=false; document.body.classList.remove('starting'); exitWalk(true); flyTo(HOME_T,HOME_OFF,1800,true); };
