// Explorer: where the animals live and what they do, for walk mode only. Their bodies are in fauna.js.
// Dogs are the most common and are everywhere: halls, corridors, messes, roadsides. Peafowl come next (about 40 for every 100 dogs), near trees, most of all in the morning.
// A leopard is very rare: only deep in the woods, far from any building, and only in the cold and the hot season (Aman).
// Animals come and go only where you cannot see it. Random choices use an own row of numbers, never R(), so the map stays as it is.
/* ================= EXPLORER · ANIMALS: LIFE ================= */
const faunaLife=(()=>{ if(!fauna) return null; const r=rng(90210), f=(a,b)=>a+(b-a)*r(), pick=l=>l[(r()*l.length)|0], chance=p=>r()<p, {clamp,mix,soft,near}=fauna, hyp=Math.hypot, TAU=6.2832;
  const A=fauna.list, few=isCoarse?.6:1, calls=[]; let now=0, pinned=false, seen0=null, tickT=0, turnNo=0, still=0, bellT=-1e9, lx=0, lz=0, youV=0, leoT=0, paraT=0, callT=0;
  /* ---- places ---- */
  const mid=g=>[(g.a[0]+g.b[0])/2,(g.a[1]+g.b[1])/2], gates=hallWall.gates.map(g=>({x:mid(g)[0],z:mid(g)[1]})), eat=labels.filter(l=>l.cat==='food').map(l=>({x:l.x,z:l.z}));
  const bins=lived.dust.map(d=>({x:d.x+d.n[0]*1.1,z:d.z+d.n[1]*1.1})), HOT=[...gates,...eat], doors=mapDoors.map(d=>Array.isArray(d)?d:[d.x,d.z]);
  const woods=data.areas.filter(a=>a.t==='wood').map(a=>toPts(a.r[0])).map(p=>({p,x0:Math.min(...p.map(q=>q[0])),x1:Math.max(...p.map(q=>q[0])),z0:Math.min(...p.map(q=>q[1])),z1:Math.max(...p.map(q=>q[1]))}));
  const inWood=(x,z)=>woods.some(w=>x>w.x0&&x<w.x1&&z>w.z0&&z<w.z1&&pip(x,z,w.p));
  const road=(x,z)=>surfAt(x,z)&8, built=(x,z)=>blocked(x,z), farFromHouses=(x,z,d)=>!bInfo.some(b=>hyp(b.cx-x,b.cz-z)<d+Math.sqrt(b.area)*.7);
  const inGate=(x,z,d=2.6)=>gates.some(g=>hyp(g.x-x,g.z-z)<d), atDoor=(x,z)=>doors.some(d=>Math.abs(d[0]-x)<1.6&&Math.abs(d[1]-z)<1.6);
  // may an animal of this width stand here? soil beds and hedges never, doorways and the middle of gates never
  const free=(x,z,w=.3,lawn=false)=>{ const g=gardens?.at(x,z)||0; return !(lawn?g>1:g>0)&&!built(x,z)&&solid.clear(x,z,w); }, rest=(x,z,w,lawn)=>free(x,z,w,lawn)&&!inGate(x,z)&&!atDoor(x,z);
  const way=(a,x,z,w=.25,lawn=false,roads=true)=>{ const d=hyp(x-a.x,z-a.z), n=Math.ceil(d/.8); for(let i=1;i<=n;i++){ const t=i/n, px=mix(a.x,x,t), pz=mix(a.z,z,t); if(!free(px,pz,w,lawn)||(!roads&&road(px,pz))) return false; } return true; };
  const fr=new THREE.Frustum(), pm=new THREE.Matrix4(), ball=new THREE.Sphere(); let eyeN=-1; const hidden=(x,y,z,R=1)=>{ if(eyeN!==turnNo){ eyeN=turnNo; pm.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse); fr.setFromProjectionMatrix(pm); } ball.center.set(x,y+.4,z); ball.radius=R; return !fr.intersectsSphere(ball); };
  const you_=(x,z)=>hyp(you.x-x,you.z-z), covered=(x,z)=>(corridors&&corridors.y(x,z)||hallBlocks&&hallBlocks.y(x,z)||0)>0;
  // perches: the top edge of a flat roof, the cap of a hall wall, the fork of a tree
  function roof(x,z,r0,r1,hmax=18){ const c=bInfo.filter(b=>b.flat&&b.H>3&&b.H<hmax&&hyp(b.cx-x,b.cz-z)<r1+40); for(let k=0;k<8&&c.length;k++){ const b=pick(c), o=b.outer, i=(r()*o.length)|0, p=o[i], q=o[(i+1)%o.length], L=hyp(q[0]-p[0],q[1]-p[1]); if(L<2) continue; const t=f(.15,.85), X=mix(p[0],q[0],t), Z=mix(p[1],q[1],t), nx=(q[1]-p[1])/L, nz=-(q[0]-p[0])/L, s=pip(X+nx*.5,Z+nz*.5,o)?1:-1, d=hyp(X-x,Z-z); if(d<r0||d>r1) continue; return {x:X+nx*s*.07,y:b.H+.01,z:Z+nz*s*.07,h:Math.atan2(-nx*s,-nz*s),kind:'roof'}; } return null; }
  function wallTop(x,z,r0,r1){ for(let k=0;k<14;k++){ const s=pick(hallWall.runs), t=r(), X=mix(s[0],s[2],t), Z=mix(s[1],s[3],t), d=hyp(X-x,Z-z); if(d<r0||d>r1||s.h?.area) continue; const L=hyp(s[2]-s[0],s[3]-s[1])||1; return {x:X,y:1.99,z:Z,h:Math.atan2((s[3]-s[1])/L,-(s[2]-s[0])/L),kind:'wall'}; } return null; }
  const TP=new THREE.Vector3(), trunk=t=>{ if(t.fx) return t.fx; flora.ready(t); const o=flora.KINDS[t.kind]?.geo[t.sh]?.o; if(!o||o.hidden||t.young) return t.fx={no:1}; const p=flora.KINDS[t.kind].geo[t.sh].full.attributes.position; let n=0,cx=0,cz=0; if(!o.mast) for(let i=0;i<60&&i<p.count;i++) if(Math.abs(p.getY(i)-o.h0)<.25&&hyp(p.getX(i),p.getZ(i))<o.rt*3){ n++; cx+=p.getX(i); cz+=p.getZ(i); }
    return t.fx={lx:n?cx/n:0,lz:n?cz/n:0,h0:o.mast?Math.min(4,o.h0):o.h0,rt:o.rt,H:o.H,top:(o.mast?4:o.h0)*t.sy}; };
  const atTrunk=(t,y)=>{ const q=trunk(t), k=clamp((y/t.sy+.2)/(q.h0+.2),0,1.02), fl=Math.max(0,1-y/t.sy/.55); TP.set(q.lx*k*k,y/t.sy,q.lz*k*k).applyMatrix4(t.M); return {x:TP.x,z:TP.z,r:q.rt*(1-.2*k)*(1+.55*fl*fl)*t.sw}; };
  function fork(x,z,r0,r1){ const l=nature.near(x,z,r1).filter(t=>hyp(t.x-x,t.z-z)>r0&&!trunk(t).no&&!flora.KINDS[t.kind].geo[t.sh].o.mast&&trunk(t).top>1.8); if(!l.length) return null; const t=pick(l), q=atTrunk(t,trunk(t).top); return {x:q.x,y:trunk(t).top+.04,z:q.z,h:f(0,TAU),kind:'fork'}; }
  function crown(x,z,r0,r1){ const l=nature.near(x,z,r1).filter(t=>hyp(t.x-x,t.z-z)>r0&&!trunk(t).no); if(!l.length) return null; const t=pick(l), K=flora.KINDS[t.kind], a=f(0,TAU), d=K.R*t.sw*.35; return {x:t.x+Math.cos(a)*d,y:K.H*t.sy*f(.55,.75),z:t.z+Math.sin(a)*d,kind:'crown'}; }
  /* ---- day, season and weather ---- */
  const hour=()=>istParts(simMs).min/60, Z=()=>{ const h=hour(), se=curSeason(), m=istParts(simMs).m, rain=wxCur.rain, up=sunAlt>-2, late=h>12, hotNoon=(se==='summer'||m===3||m===4||m===5)&&h>11&&h<16.3; return {h,se,m,rain,up,late,hotNoon,wet:rain>.25,lively:(rain>.25?.35:1)*(hotNoon?.45:h<9.5||h>16?1:.75)}; };
  const WANT={ dog:z=>z.wet?6:sunAlt<-4?8:9,
    peafowl:z=>!z.up?1.2:(z.wet?.6:1)*(z.h<9?5:z.h<11.5?4:z.h<15?(z.hotNoon?2:3):4),
    squirrel:z=>!z.up||z.wet?0:4*Math.max(.5,z.lively), small:z=>!z.up||sunAlt<1&&z.late?0:z.wet?4:z.hotNoon?7:z.h<9.5||z.h>15.8?14:11,
    egret:z=>!z.up?0:z.se==='monsoon'?3:1.3, kite:z=>sunAlt>6&&!z.wet?(z.h>9.5&&z.h<17?3:2):0 };
  const SMALL=['crow','myna','pigeon'], group=a=>a.name==='peacock'||a.name==='peahen'?'peafowl':SMALL.includes(a.name)?'small':a.name, n_={}; function tally(){ for(const k in WANT) n_[k]=0; n_.parakeet=n_.leopard=0; for(const a of A){ const k=group(a); n_[k]=(n_[k]||0)+1; } }

  /* ================= moving on the ground ================= */
  function walkTo(a,x,z,v){ a.tx=x; a.tz=z; a.want=v; a.stuck=0; }
  const halt=a=>{ a.tx=null; a.want=0; };
  function ground(a,dt){ const K=a.k; if(a.tx!=null){ const dx=a.tx-a.x, dz=a.tz-a.z, d=hyp(dx,dz), off=angDiff(a.h,Math.atan2(dx,dz)); if(d<Math.max(.12,a.size*.3)+a.v*.06) halt(a); else { const turn=K.turn*(1+a.v*K.agile); a.h+=clamp(off,-turn*dt,turn*dt); a.goal=a.want*(Math.abs(off)>1.1?.25:Math.abs(off)>.5?.6:1)*Math.min(1,.35+d/(.4+a.want*.5)); } } else a.goal=0;
    a.v+=clamp(a.goal-a.v,-K.brake*dt,K.acc*dt); if(a.v<.01&&!a.goal){ a.v=0; return; } const ox=a.x, oz=a.z, s=a.v*dt; [a.x,a.z]=solid.move(ox,oz,Math.sin(a.h)*s,Math.cos(a.h)*s,K.w*a.s); const g=gardens?.at(a.x,a.z)||0; if(g>(K.lawn?1:0)&&!((gardens.at(ox,oz)||0)>(K.lawn?1:0))){ a.x=ox; a.z=oz; halt(a); a.v=0; a.next=now; return; }
    const went=hyp(a.x-ox,a.z-oz); a.stuck=went<s*.5?(a.stuck||0)+dt:0; if(a.stuck>.35){ halt(a); a.stuck=0; a.next=Math.min(a.next,now+300); } }
  // somewhere to go: a few tries round the animal, in the direction h if it is given
  function roam(a,r0,r1,v,o={}){ for(let i=0;i<7;i++){ const h=(o.h??f(0,TAU))+f(-1,1)*(o.fan??Math.PI)*(.4+i*.1), d=f(r0,r1), x=a.x+Math.sin(h)*d, z=a.z+Math.cos(h)*d; if(!free(x,z,a.k.w*a.s+.05,a.k.lawn)||inGate(x,z,1.6)||(o.ok&&!o.ok(x,z))||!way(a,x,z,a.k.w*a.s,a.k.lawn,a.k.roads||o.roads)) continue; walkTo(a,x,z,v); return true; } return false; }

  /* ================= flying ================= */
  const AIRV={peacock:[8.5,2.1,3.0],peahen:[8.5,2.3,3.2],crow:[7.5,3.2,2.6],myna:[8.5,4,3.4],pigeon:[11,3.4,4.6],egret:[7,2,2.4]};
  function lift(a,p,o={}){ if(!p) return false; const d=hyp(p.x-a.x,p.z-a.z); let hit=0; for(let i=1;i<7;i++) if(built(mix(a.x,p.x,i/7),mix(a.z,p.z,i/7))) hit=1; a.f={p,t:0,y0:a.y,top:Math.max(a.y,p.y)+(hit?clamp(18-p.y,2,12):clamp(d*.11,1.0,5)),d0:d,best:1e9,...o}; halt(a); a.perch=null; a.look=null; a.display=false; a.vy=.8; a.v=Math.max(a.v,1.2); a.floor=null; a.pose='alert'; a.stretch=0; a.hop=0; a.awake=0; wings(a); return true; }
  function fly(a,dt){ const q=a.f, p=q.p, [V,TR,CL]=AIRV[a.name]; q.t+=dt;
    if(q.end!=null){ q.end+=dt; const k=Math.min(1,q.end/.24); a.air=1-k; a.brake=1-k; a.flap=1-k; a.v*=Math.exp(-dt*14); a.x=near(a.x,p.x,16,dt); a.z=near(a.z,p.z,16,dt); a.y=near(a.y,p.y,18,dt); a.climb*=.8; a.bank*=.8; if(k<1) return; Object.assign(a,{x:p.x,z:p.z,y:p.y,air:0,v:0,f:null,brake:0,flap:0,climb:0,bank:0,floor:p.kind?p.y:null,perch:p.kind||null}); fauna.settle(a); a.next=now+f(400,1500); a.act='landed'; a.pose='alert'; if(p.kind==='crown'||q.gone) a.leave=true; return; }
    a.air=Math.min(1,q.t*9); const dx=p.x-a.x, dz=p.z-a.z, D=hyp(dx,dz), off=angDiff(a.h,Math.atan2(dx,dz)), tr=TR*(D<4?2.6:1), dh=clamp(off,-tr*dt,tr*dt); a.h+=dh; a.bank=near(a.bank||0,clamp(-dh/Math.max(dt,.004)*.22,-.75,.75),6,dt);
    const v1=Math.min(V,.8+D*1.25)*(Math.abs(off)>1?.55:1); a.v+=clamp(v1-a.v,-13*dt,7*dt); const dn=Math.min(q.d0*.6,7+(q.top-p.y)*1.7), want=D>dn?q.top:mix(p.y+.02,q.top,Math.pow(D/dn,1.25)), vy=clamp((want-a.y)*2.6,-4.2,CL); a.vy=near(a.vy,vy,7,dt); a.y=Math.max(a.y+a.vy*dt,D<2&&p.kind?p.y:gndY(a.x,a.z)+.03); a.climb=Math.atan2(a.vy,Math.max(1.5,a.v)); a.x+=Math.sin(a.h)*a.v*dt; a.z+=Math.cos(a.h)*a.v*dt;
    a.brake=near(a.brake||0,D<3.2?1-D/3.4:0,9,dt); const rest_=a.name==='peacock'||a.name==='peahen'?.15:a.name==='crow'||a.name==='egret'?.7:.35; a.flap=a.brake>.25||a.vy>.5||a.v<V*.72?1:D<dn?.12:Math.sin(now*.0016+a.seed*9)>.1?1:rest_;
    q.best=Math.min(q.best,D); if(D<.4||(D<1.6&&D>q.best+.05)) { q.end=0; } else if(q.t>25) a.leave=true; if(q.gone&&q.t>4&&!a.seen) a.leave=true; }

  /* ================= what each kind does ================= */
  const KIND={ dog:{w:.20,lawn:true,roads:true,turn:3.2,agile:.25,acc:3.4,brake:5}, leopard:{w:.28,lawn:true,turn:2.4,agile:.25,acc:3.5,brake:5}, squirrel:{w:.05,lawn:true,turn:14,agile:.3,acc:22,brake:30},
    peacock:{w:.16,lawn:true,turn:2.2,agile:.35,acc:2,brake:3}, peahen:{w:.15,lawn:true,turn:2.6,agile:.35,acc:2.4,brake:3.5}, crow:{w:.08,lawn:true,turn:6,agile:0,acc:5,brake:7}, myna:{w:.06,lawn:true,turn:7,agile:0,acc:5,brake:7}, pigeon:{w:.06,lawn:true,turn:6,agile:0,acc:4,brake:6}, egret:{w:.08,lawn:true,turn:3,agile:0,acc:2,brake:3} };
  const act=(a,name,pose,s0,s1=s0)=>{ a.act=name; a.pose=pose; halt(a); a.next=now+f(s0,s1)*1000; };
  const people=(x,z,d)=>{ for(const l of [crowd.W,crowd.Y]) if(l) for(const p of l){ const e=Math.abs(p.x-x)+Math.abs(p.z-z); if(e<d*1.3){ return p; } } return null; };
  // you are on a cycle and coming this way: how soon, and on which side to step away
  const coming=a=>{ if(!you.ride||you.sp<1.6) return null; const dx=a.x-you.x, dz=a.z-you.z, s=Math.sin(you.h), c=Math.cos(you.h), al=dx*s+dz*c, sd=dx*c-dz*s; return al>-.3&&al<you.sp*1.9+2&&Math.abs(sd)<1.5?{al,sd:sd<0?-1:1,h:you.h}:null; };
  const MIND={
    dog(a,z,d){ const c=coming(a), lying=a.act==='side'||a.act==='curl'||a.act==='lie', moving=a.tx!=null; a.resting=lying; a.pant=(z.hotNoon||a.v>3)&&a.act!=='side'&&a.act!=='curl'?1:0;
      if(c&&a.act!=='away'&&a.act!=='heldBy'){ a.wag=0; if(roam(a,1.8,3.2,2.3,{h:c.h+c.sd*1.45,fan:.5})){ a.act='away'; a.pose='stand'; a.next=now+1600; return; } }
      // somebody near: look, and if you stand still, wag
      const close=d<6.5; a.look=close&&a.act!=='side'&&a.act!=='curl'||a.act==='greet'?{x:you.x,y:you.y+1.45,z:you.z}:null; a.awake=close&&lying?1:0; a.earFlick=chance(.25)?.10:0;
      if(d<2.6&&(a.act==='side'||a.act==='curl')&&chance(.35)){ act(a,'lie','lie',8,16); return; }
      if(d<3.6&&still>1.2&&!you.ride&&!moving&&(['stand','sit','greet','trot','sniff','away'].includes(a.act)||(a.act==='lie'&&chance(.15)))){ if(a.act!=='greet'){ act(a,'greet',a.act==='sit'?'sit':'stand',6,12); a.gx=now; } a.wag=1; a.earBack=.55; if(d>1.9&&a.pose==='stand'&&a.tx==null){ const k=(d-1.35)/d, x=a.x+(you.x-a.x)*k, q=a.z+(you.z-a.z)*k; if(way(a,x,q,.2,true)) walkTo(a,x,q,.9); } return; }
      if(d<2.4&&!lying) a.wag=Math.max(a.wag||0,.5); else a.wag=near(a.wag||0,a.act==='trot'?.12:0,1,.5); a.earBack=a.act==='away'?.5:0; if(a.act==='greet'&&d<4.2&&now<a.next) return;
      if(a.pal&&A.includes(a.pal)&&a.pal.tx!=null&&a.tx==null&&!lying){ const p=a.pal, h=p.h; walkTo(a,p.tx-Math.sin(h)*1.3+Math.cos(h)*.7,p.tz-Math.cos(h)*1.3-Math.sin(h)*.7,p.want*1.02); a.act='trot'; a.pose='stand'; a.next=now+5000; return; }
      if(moving||now<a.next) return;
      const p=r(), idle=z.wet||sunAlt<-4?.25:z.hotNoon?.3:.62*(.6+.4*z.lively);
      if(a.act==='side'||a.act==='curl'){ if(chance(.5)) act(a,a.act,a.act,20,70); else act(a,'lie','lie',8,25); }
      else if(a.act==='lie'){ if(p<.45) act(a,chance(.55)?'side':'curl',chance(.5)?'side':'curl',45,140), a.act=a.pose; else if(p<.6) act(a,'yawn','lie',2); else act(a,'bow','bow',1.9,2.4); }
      else if(a.act==='bow') act(a,'yawn','yawn',1.4,1.9);
      else if(a.act==='sit'){ if(p<.25) act(a,'scratch','scratch',2.5,4.5); else if(p<.6) act(a,'lie','lie',15,50); else act(a,'stand','stand',2,5); }
      else if(!restful(a)){ if(!roam(a,3,9,1.1,{ok:(x,q)=>!road(x,q)})) roam(a,2,16,1.3); a.act='trot'; a.pose='stand'; a.next=now+1500; }
      else if(p<idle&&roam(a,5,chance(.35)?30:14,chance(.5)?2.4:1.05,a.act==='sniff'?{h:a.h,fan:1.2}:{})){ a.act='trot'; a.pose='stand'; a.next=now+1000; }
      else if(p<idle+.14) act(a,'sniff','sniff',2.5,6); else if(p<idle+.24) act(a,'sit','sit',8,26); else if(p<idle+.32) act(a,'stand','stand',3,8); else act(a,'lie','lie',10,40); },

    peacock(a,z,d){ return MIND.fowl(a,z,d); }, peahen(a,z,d){ return MIND.fowl(a,z,d); },
    fowl(a,z,d){ const fast=you.ride?youV>3?1.5:1.25:youV>4?1.3:1, e=d/fast, c=people(a.x,a.z,2.4), rung=now-bellT<700&&d<16, dusk=z.late&&sunAlt<4||sunAlt<-2; a.earBack=0;
      if(a.perch){ a.look=d<22?{x:you.x,y:you.y+1.5,z:you.z}:null; if(dusk){ a.pose='roost'; a.next=now+6000; return; } if(now<a.next) return; if(d>18&&chance(.4)){ const p=lawnNear(a.x,a.z,8,34); if(p){ lift(a,p); return; } } a.pose=pick(['stand','scan','preen','alert']); a.next=now+f(4,12)*1000; return; }
      if(rung||e<3.6||(e<6&&(youV>4.5||a.act==='flee'&&chance(.05)))||(dusk&&(d<40||chance(.02)))){ const p=dusk?fork(a.x,a.z,2,40)||roof(a.x,a.z,4,45,14):(chance(.6)?roof(a.x,a.z,9,45,13)||wallTop(a.x,a.z,8,45):null)||fork(a.x,a.z,9,40)||lawnNear(a.x,a.z,22,48); if(p&&(!you_(p.x,p.z)||you_(p.x,p.z)>d+2||dusk)){ lift(a,p); if(chance(.5)) sing('peacock',a,.55); return; } }
      const away=Math.atan2(a.x-you.x,a.z-you.z); a.look=e<15&&a.act!=='flee'?{x:you.x,y:you.y+1.5,z:you.z}:null;
      if(e<5.5||c&&d<40||a.act==='flee'&&e<8.5){ if(a.act!=='flee'||a.tx==null){ a.display=false; a.act='flee'; a.pose='run'; if(!roam(a,7,13,2.6,{h:away,fan:.9})&&e<5){ const p=fork(a.x,a.z,8,40)||roof(a.x,a.z,8,45,13); if(p) lift(a,p); } a.next=now+1500; } return; }
      if(e<9.5){ if(a.act!=='edge'||a.tx==null){ a.display=false; a.act='edge'; a.pose='walk'; roam(a,4,8,1.05,{h:away,fan:1}); a.next=now+1800; } return; }
      if(a.display){ a.shiver=Math.sin(now*.0011+a.seed*7)>.2?1:0; if(now>a.next){ a.display=false; a.shiver=0; act(a,'scan','scan',3,6); } else if(!a.shiver&&chance(.3)) a.h+=f(-.25,.25); return; }
      if(a.tx!=null||now<a.next) return; const p=r(), L=a.lead&&A.includes(a.lead)?a.lead:null;
      if(L&&!L.f&&!L.perch&&hyp(L.x-a.x,L.z-a.z)>5){ if(roam(a,2,4,.8,{h:Math.atan2(L.x-a.x,L.z-a.z),fan:.5})){ a.act='walk'; a.pose='walk'; return; } }
      if(a.name==='peacock'&&a.k_full>.9&&(z.se==='monsoon'||z.se==='summer'||z.m===3||z.m===4)&&p<(z.se==='monsoon'?.10:.05)&&free(a.x,a.z,1.1,true)){ a.act='display'; a.pose='display'; a.display=true; halt(a); a.next=now+f(18,38)*1000; if(chance(.5)) sing('peacock',a,1); return; }
      if(p<.42) act(a,'peck','peck',1.6,4.5); else if(p<.62) act(a,'scan','scan',2,5); else if(p<.70) act(a,'preen','preen',4,9); else if(roam(a,1.5,6,f(.6,.85),{ok:(x,q)=>!road(x,q)&&!road(x+2,q)&&!road(x-2,q)})){ a.act='walk'; a.pose='walk'; a.next=now+300; } else act(a,'scan','alert',2,4); },

    small(a,z,d){ const rung=now-bellT<700&&d<14, p=people(a.x,a.z,1.9), lim=you.ride?Math.max(4.5,you.sp*1.1):youV>4?6.5:3.9, bed=sunAlt<1&&z.late||sunAlt<-2||z.wet&&chance(.05);
      if(a.scare==null&&(rung||d<lim&&!(a.perch&&a.y>you.y+3.2)||(p&&!a.perch)||bed)){ for(const b of A) if(b.scare==null&&!b.f&&SMALL.includes(b.name)&&hyp(b.x-a.x,b.z-a.z)<(b===a?1:4.5)) b.scare=now+(b===a?f(0,160):f(120,1100)); }      // one after the other, not all at once
      if(a.scare!=null&&now>=a.scare){ a.scare=null; const q=bed?crown(a.x,a.z,4,55):chance(a.name==='pigeon'?.85:.5)?roof(a.x,a.z,9,50):chance(.5)?crown(a.x,a.z,8,48):lawnNear(a.x,a.z,18,45); const g=q||roof(a.x,a.z,9,60)||crown(a.x,a.z,5,60); if(g) lift(a,g,{gone:bed}); else a.leave=!a.seen; return; }
      if(a.scare!=null){ a.pose='alert'; halt(a); return; } if(a.tx!=null||now<a.next) return; const q=r();
      if(a.perch){ if(q<.10&&d>14){ const g=lawnNear(a.x,a.z,8,36); if(g) return void lift(a,g); } a.pose=q<.55?'stand':q<.75?'preen':'alert'; if(q>.9&&a.perch==='roof') a.h+=f(-.6,.6); a.next=now+f(2,7)*1000; return; }
      if(q<.46) act(a,'peck','peck',.5,1.5); else if(q<.66) act(a,'alert','alert',.7,2.4); else if(q<.72) act(a,'preen','preen',2,5); else { a.hop=a.name!=='pigeon'&&chance(.22)?1:0; if(roam(a,.35,1.6,a.hop?.8:a.name==='pigeon'?.38:.5,{ok:(x,y)=>!road(x,y)||bins.some(b=>hyp(b.x-x,b.z-y)<2.5)})){ a.act='walk'; a.pose='walk'; } else act(a,'alert','alert',1,2); } },
    crow(a,z,d){ MIND.small(a,z,d); }, myna(a,z,d){ MIND.small(a,z,d); }, pigeon(a,z,d){ MIND.small(a,z,d); },

    egret(a,z,d){ if(d<(you.ride?12:8.5)||now-bellT<700&&d<18||sunAlt<0&&z.late||z.wet&&d<20){ const home=sunAlt<0&&z.late, p=(home?null:lawnNear(a.x,a.z,35,75))||crown(a.x,a.z,10,70); if(p){ lift(a,p,{gone:home}); return; } } a.look=d<14?{x:you.x,y:1.4,z:you.z}:null; if(a.tx!=null||now<a.next) return; const p=r(); if(p<.25) act(a,'peck','peck',.8,1.6); else if(p<.5) act(a,'stand','alert',2,5); else if(roam(a,1,5,.42,{ok:(x,q)=>!road(x,q)})){ a.act='walk'; a.pose='walk'; } else act(a,'stand','stand',2,4); },

    /* a squirrel lives on one tree. On the trunk x runs round it and z up it (a.surf), on the ground it is an animal like the others */
    squirrel(a,z,d){ const t=a.tree, q=trunk(t), on=!!a.surf, top=q.top*.90; a.flick=near(a.flick||0,0,1,1);
      const mine=Math.atan2(you.z-t.z,you.x-t.x);      // the angle round the trunk that faces you
      if(on){ const R=a.surf.r, here=a.x/R, side=angDiff(here,mine); a.look=null;
        if(d<4.6&&(Math.abs(side)<2||a.z<top*.75)){ const far=here+side+(side>0?-1:1)*Math.PI*.96; walkTo(a,far*R,Math.min(top,Math.max(a.z+.5,top*f(.8,1))),2.6); a.act='hide'; a.pose='stand'; a.next=now+f(3,8)*1000; if(chance(.4)) sing('squirrel',a,.8); return; }
        if(a.tx!=null||now<a.next) return; const p=r(); if(p<.22&&d>7&&a.z<top*.8){ walkTo(a,a.x+f(-.05,.05),.10,1.6); a.act='down'; a.pose='stand'; a.next=now+200; } else if(p<.55) { walkTo(a,a.x+f(-1,1)*R*1.2,clamp(a.z+f(-.9,.9),.35,top),f(1.1,2.4)); a.act='dash'; a.pose='stand'; a.next=now+200; } else { a.act='cling'; a.pose=chance(.6)?'flat':'stand'; a.flick=chance(.55)?1:0; if(a.flick&&chance(.12)) sing('squirrel',a,.6); a.next=now+f(.8,3.2)*1000; } return; }
      const back=hyp(a.x-t.x,a.z-t.z); if(d<5.2||people(a.x,a.z,2)||now-bellT<600&&d<12){ if(a.act!=='home'){ const h=Math.atan2(a.x-t.x,a.z-t.z); walkTo(a,t.x+Math.sin(h)*.2,t.z+Math.cos(h)*.2,3.1); a.act='home'; a.pose='stand'; } return; } a.look=null;
      if(a.tx!=null||now<a.next) return; const p=r(); if(back>6||p<.10){ walkTo(a,t.x,t.z,2); a.act='home'; a.pose='stand'; } else if(p<.45) act(a,'eat','sit',2.5,8); else if(p<.6){ act(a,'alert','alert',.8,2); a.flick=1; } else if(roam(a,.4,2.2,f(1.2,2.8),{ok:(x,y)=>hyp(x-t.x,y-t.z)<5.5&&!road(x,y)})){ a.act='dash'; a.pose='stand'; a.next=now+150; } else act(a,'eat','sit',2,5); },

    /* keeps its distance, watches, and goes. It never comes near */
    leopard(a,z,d){ const away=Math.atan2(a.x-you.x,a.z-you.z); a.look=d<70?{x:you.x,y:you.y+1.3,z:you.z}:null; a.earBack=d<30?.5:0;
      if(d<32||youV>5&&d<48||you.ride&&d<42){ if(a.act!=='flee'||a.tx==null){ a.act='flee'; a.pose='stand'; if(!roam(a,14,26,7.5,{h:away,fan:.8})) roam(a,6,14,6,{h:away,fan:1.4}); a.next=now+900; } a.gone=1; return; }
      if(a.gone&&!a.seen) { a.leave=true; return; } if(a.tx!=null||now<a.next) return; const p=r(); if(a.gone||d<46||p<.5){ if(roam(a,8,18,d<46?1.5:.95,{h:d<46?away:undefined,fan:d<46?1:3,ok:(x,q)=>inWood(x,q)||a.gone})){ a.act='walk'; a.pose='stand'; } } else if(p<.72) act(a,'crouch','crouch',4,9); else if(p<.86) act(a,'lie','lie',8,20); else act(a,'stand','stand',3,7); }
  };
  const restful=a=>!road(a.x,a.z)&&!inGate(a.x,a.z,2.2)&&!atDoor(a.x,a.z);
  function lawnNear(x,z,r0,r1){ for(let k=0;k<12;k++){ const a=f(0,TAU), d=f(r0,r1), X=x+Math.sin(a)*d, Q=z+Math.cos(a)*d; if(surfAt(X,Q)===0&&rest(X,Q,.4,true)&&you_(X,Q)>7) return {x:X,y:gndY(X,Q),z:Q}; } return null; }

  // a squirrel goes from the ground to the bark and back. The turn is blended in fauna.js (a.turnIn)
  function bark(a){ const t=a.tree; if(a.surf){ const q=atTrunk(t,Math.max(.05,a.z)), k=q.r/a.surf.r; if(Math.abs(k-1)>1e-4){ a.x*=k; if(a.tx!=null) a.tx*=k; for(const g of a.feet) g.x*=k; } Object.assign(a.surf,{cx:q.x,cz:q.z,r:q.r});
      if(a.act==='down'&&a.z<.16){ const u=a.x/q.r, x=q.x+Math.cos(u)*(q.r+.10), z=q.z+Math.sin(u)*(q.r+.10); if(!free(x,z,.03,true)){ a.act='dash'; halt(a); a.next=now; return; } a.turnIn=1; a.mf=(a.mf||new THREE.Matrix4()).copy(a.MW); a.surf=null; a.x=x; a.z=z; a.h=Math.atan2(Math.cos(u),Math.sin(u)); a.y=gndY(x,z); a.act='dash'; fauna.settle(a); walkTo(a,x+Math.cos(u)*.8,z+Math.sin(u)*.8,1.6); a.next=now+300; } }
    else if(a.act==='home'){ const q=atTrunk(t,.08), d=hyp(a.x-q.x,a.z-q.z); if(d<q.r+.13){ const u=Math.atan2(a.z-q.z,a.x-q.x); a.turnIn=1; a.mf=(a.mf||new THREE.Matrix4()).copy(a.MW); a.surf={cx:q.x,cz:q.z,r:q.r}; a.x=u*q.r; a.z=.09; a.h=0; a.y=0; fauna.settle(a); walkTo(a,a.x,trunk(t).top*f(.35,.8),2.4); a.act='dash'; a.next=now+500; } } }
  function climbing(a,dt){ const K=a.k; if(a.tx!=null){ const dx=a.tx-a.x, dz=a.tz-a.z, d=hyp(dx,dz), off=angDiff(a.h,Math.atan2(dx,dz)); if(d<.03+a.v*.02) halt(a); else { a.h+=clamp(off,-K.turn*dt,K.turn*dt); a.goal=a.want*(Math.abs(off)>.8?.2:1); } } else a.goal=0; a.v+=clamp(a.goal-a.v,-K.brake*dt,K.acc*dt); a.x+=Math.sin(a.h)*a.v*dt; a.z=clamp(a.z+Math.cos(a.h)*a.v*dt,.08,trunk(a.tree).top); }

  /* ================= coming and going ================= */
  const coat=()=>{ const p=r(); return p<.42?0:p<.62?1:p<.84?2:3; }, trainNow=()=>{ const s=curSeason(), m=istParts(simMs).m; return s==='summer'||s==='monsoon'?1:s==='autumn'?.34:m===1?.85:.58; };      // full in summer and the rains, moulted after them, growing again in winter: a guess
  function born(name,o){ const a=fauna.add(name,{h:f(0,TAU),seed:r(),...o}); if(!a) return null; a.k=KIND[name]; a.next=now+f(.2,3)*1000; a.act='stand'; if(name==='dog'){ a.s=o.s||f(.84,1.12); a.soft=o.soft??(chance(.45)?f(.55,1):0); a.softR=a.soft?a.soft*f(.5,1.15):0; } if(name==='peacock'){ a.k_full=a.trainK=o.trainK??trainNow()*f(.94,1); } if(o.seed==null&&a.sp.fur) fauna.settle(a); return a; }
  const behind=(x,z,d)=>{ let n=0; for(let t=3;t<d-1;t+=1.5) if(built(mix(you.x,x,t/d),mix(you.z,z,t/d))&&++n>2) return true; return false; };      // a building stands between you and it
  const okNew=(x,z,first,lo=16,R=1.2)=>{ const d=you_(x,z); return first?d>5:d>lo&&(d>66||hidden(x,0,z,R)||d>20&&behind(x,z,d)); };
  const ring=(r0,r1,first)=>{ if(first&&chance(.5)){ const a=wk.yaw+Math.PI+f(-.5,.5), d=f(r0+2,Math.min(r1,34)); return [you.x+Math.sin(a)*d,you.z+Math.cos(a)*d]; } const a=f(0,TAU), d=Math.sqrt(f(r0*r0,r1*r1)); return [you.x+Math.sin(a)*d,you.z+Math.cos(a)*d]; };
  const NEW={
    dog(first){ let x,z; const q=r(); if(q>.72){ for(let i=0;i<40;i++){ const a=f(0,TAU), d=f(6,48), X=you.x+Math.sin(a)*d, Q=you.z+Math.cos(a)*d; if(covered(X,Q)){ x=X; z=Q; break; } } } else if(q<.38){ const l=HOT.filter(h=>{ const d=you_(h.x,h.z); return d>5&&d<55; }); if(l.length){ const h=pick(l), a=f(0,TAU), d=f(3.2,9); x=h.x+Math.sin(a)*d; z=h.z+Math.cos(a)*d; } } if(x==null) [x,z]=ring(first?6:14,chance(.6)?38:65,first); if(A.some(b=>b.name==='dog'&&hyp(b.x-x,b.z-z)<(q>.9?1.2:7))) return;
      const y=gndY(x,z), cor=covered(x,z); if(!rest(x,z,cor?.34:.42,false)||!okNew(x,z,first)||inWood(x,z)) return; const onRoad=road(x,z); let wall=false; if(cor) for(let i=0;i<8;i++) if(!solid.clear(x+Math.sin(i*.785)*1.0,z+Math.cos(i*.785)*1.0,.2)) wall=true; if(cor&&!wall) return;      // in a corridor: along its side, so that it blocks nobody
      const a=born('dog',{x,y,z,coat:coat()}); if(!a) return; const s=r(), t=onRoad?'stand':s<.36?'side':s<.52?'curl':s<.68?'lie':s<.80?'sit':'stand'; a.act=t; a.pose=t; a.cur.set(a.q.poses[t]); fauna.settle(a); a.next=now+(onRoad?300:f(4,60)*1000); if(!onRoad&&chance(.18)){ const X=x+f(-1.6,1.6), Q=z+f(1,1.8); if(rest(X,Q,.4,false)&&!road(X,Q)){ const b=born('dog',{x:X,y:gndY(X,Q),z:Q,coat:coat()}); if(b) b.pal=a; } } },
    peafowl(first){ const [x,z]=ring(first?11:18,chance(.65)?42:70,first); if(surfAt(x,z)!==0||!rest(x,z,.6,true)||!okNew(x,z,first,20,2)) return; const trees=nature.near(x,z,13).length; if(!trees||(trees<2&&chance(.5))) return; for(let i=0;i<8;i++) if(road(x+Math.sin(i*.785)*5,z+Math.cos(i*.785)*5)) { if(chance(.75)) return; }
      const dusk=sunAlt<2&&hour()>12||sunAlt<-2; if(dusk){ const p=fork(x,z,0,16); if(p&&okNew(p.x,p.z,first,16,2)){ const a=born(chance(.5)?'peacock':'peahen',{...p,floor:p.y,perch:p.kind,pose:'roost'}); } return; }
      const room=Math.max(1,Math.round(WANT.peafowl(Z())*few-(n_.peafowl||0))), n=Math.min(room,chance(.35)?1:chance(.6)?2:3), male=chance(.7); let L=null; for(let i=0;i<n;i++){ const X=x+(i?f(-3,3):0), Q=z+(i?f(-3,3):0); if(i&&!rest(X,Q,.5,true)) continue; const a=born(i===0&&male?'peacock':'peahen',{x:X,y:gndY(X,Q),z:Q}); if(!a) return; if(L) a.lead=L; else L=a; } },
    squirrel(first){ const l=nature.near(you.x,you.z,30).filter(t=>!trunk(t).no&&trunk(t).top>1.5&&t.tr>.12&&!A.some(a=>a.tree===t)); if(!l.length) return; const t=pick(l); if(you_(t.x,t.z)<(first?3:6)) return; const y=f(.5,trunk(t).top*.9), q=atTrunk(t,y), u=f(0,TAU), side=Math.cos(u)*(you.x-t.x)+Math.sin(u)*(you.z-t.z);
      if(!first&&!hidden(t.x,y,t.z,.4)&&(side>0||you_(t.x,t.z)<9)) return; const a=born('squirrel',{surf:{cx:q.x,cz:q.z,r:q.r},x:u*q.r,z:y,y:0,h:chance(.5)?0:Math.PI}); if(a) a.tree=t; },
    small(first){ const kind=(p=>p<.42?'crow':p<.74?'myna':'pigeon')(r()), up=chance(kind==='pigeon'?.7:.22); let c=null; if(up){ c=roof(you.x,you.z,12,62,kind==='pigeon'?16:20); if(!c||!(first||hidden(c.x,c.y,c.z,1)||you_(c.x,c.z)>45)) return; } else { let x,z; const b=kind!=='pigeon'&&chance(.4)?bins.filter(b=>you_(b.x,b.z)<55&&you_(b.x,b.z)>9):[]; if(b.length){ const q=pick(b); x=q.x; z=q.z; } else [x,z]=ring(first?8:12,55,first); if(surfAt(x,z)&3||!rest(x,z,.2,true)||(road(x,z)&&!b.length)||!okNew(x,z,first,12,2)&&!(you_(x,z)>48)) return; c={x,z}; }
      const n=Math.min(5,1+(r()*(kind==='crow'?3:5))|0), kinds=new Set(A.filter(a=>SMALL.includes(a.name)).map(a=>a.name)); if(!kinds.has(kind)&&kinds.size>1) return; for(let i=0;i<Math.max(1,n);i++){ if(up){ const s=i?f(-1.6,1.6):0, X=c.x+Math.cos(c.h)*s, Q=c.z-Math.sin(c.h)*s; if(i&&!bInfo.some(b=>b.H===c.y-.01&&pip(X-Math.sin(c.h)*.05,Q-Math.cos(c.h)*.05,b.outer))) continue; born(kind,{x:X,z:Q,y:c.y,floor:c.y,perch:'roof',h:c.h+f(-.5,.5),s:f(.94,1.06)}); } else { const X=c.x+(i?f(-2.4,2.4):0), Q=c.z+(i?f(-2.4,2.4):0); if(i&&(!rest(X,Q,.1,true)||surfAt(X,Q)&3)) continue; born(kind,{x:X,z:Q,y:gndY(X,Q),s:f(.94,1.06)}); } } },
    egret(first){ const [x,z]=ring(18,80); if(surfAt(x,z)!==0||!rest(x,z,1.2,true)||!okNew(x,z,first,20)) return; born('egret',{x,z,y:gndY(x,z)}); },
    kite(first){ const a=f(0,TAU), d=f(first?20:160,first?170:260), rr=f(14,34); const k=born('kite',{x:0,z:0,y:0,air:1,v:8,floor:-99}); if(k) soar(k,0,k.orb={cx:you.x+Math.sin(a)*d,cz:you.z+Math.cos(a)*d,r:rr,w:(chance(.5)?1:-1)*f(7,8.5)/rr,a:f(0,TAU),y:f(38,80),dx:f(-.7,.7),dz:f(-.7,.7)}); } };
  function soar(a,dt){ const o=a.orb; o.a+=o.w*dt; o.cx+=o.dx*dt; o.cz+=o.dz*dt; if(hyp(o.cx-you.x,o.cz-you.z)>190){ o.dx=(you.x-o.cx)*.006+f(-.4,.4); o.dz=(you.z-o.cz)*.006+f(-.4,.4); } a.x=o.cx+Math.cos(o.a)*o.r; a.z=o.cz+Math.sin(o.a)*o.r; a.y=o.y+Math.sin(now*.00013+a.seed*20)*7; a.v=Math.abs(o.w)*o.r; const h=Math.atan2(-Math.sin(o.a)*o.w,Math.cos(o.a)*o.w); a.h=h; const gust=Math.sin(now*.0009+a.seed*40); a.bank=(o.w>0?1:-1)*.36+gust*.07; a.twist=-.35*Math.sin(now*.0013+a.seed*9); a.glideFold=.10+.05*gust; a.dihedral=.06; a.flap=Math.sin(now*.00037+a.seed*30)>.93?.8:0; }
  function parakeets(z){ if(!z.up||z.wet||now<paraT) return; const rush=(z.h>5.5&&z.h<9.5)||(z.h>16&&z.h<18.8); paraT=now+f(rush?35:110,rush?95:260)*1000; if(A.some(a=>a.name==='parakeet')) return; const h=f(0,TAU), o=f(-22,22), n=Math.round(f(4,rush?9:6)*few), X=you.x-Math.sin(h)*125+Math.cos(h)*o, Q=you.z-Math.cos(h)*125-Math.sin(h)*o, y=f(15,23); for(let i=0;i<n;i++){ const b=(i+1)>>1, s=i%2?1:-1, a=born('parakeet',{x:X-Math.sin(h)*b*1.5+Math.cos(h)*s*b*f(.9,1.6),z:Q-Math.cos(h)*b*1.5-Math.sin(h)*s*b*f(.9,1.6),y:y+f(-1,1),h,air:1,flap:1,v:12.5,floor:-99}); if(a) a.way={h,y:a.y,o:f(0,9)}; } }
  function straight(a,dt){ const w=a.way; a.v=12.5+Math.sin(now*.001+w.o)*.6; a.h=w.h+Math.sin(now*.0013+w.o)*.05; a.bank=Math.cos(now*.0013+w.o)*.12; a.x+=Math.sin(a.h)*a.v*dt; a.z+=Math.cos(a.h)*a.v*dt; a.y=w.y+Math.sin(now*.0021+w.o)*.35; a.flap=Math.sin(now*.003+w.o)>-.86?1:.1; if((a.x-you.x)*Math.sin(w.h)+(a.z-you.z)*Math.cos(w.h)>130) a.leave=true; }
  // only in the cold and the hot season, only in the woods, far from every building; one at a time, and mostly not at all
  function leopard(z,sure){ if(!sure&&now<leoT) return; if(!sure) leoT=now+60000; const cold=z.se==='winter', hot=z.se==='summer'; if(A.some(a=>a.name==='leopard')||!sure&&(!(cold||hot)||z.h>8.5&&z.h<16.5&&chance(.7)||!chance(.05))) return;
    for(let k=0;k<30;k++){ const [x,q]=ring(44,85); if(!inWood(x,q)||!farFromHouses(x,q,90)||!free(x,q,.5,true)||!sure&&!hidden(x,0,q,2)) continue; const a=born('leopard',{x,z:q,y:gndY(x,q)}); if(!sure) leoT=now+30*60000; return a; } }

  function population(first){ const z=Z(); tally(); for(const k in WANT){ const w=WANT[k](z)*few, n=n_[k]||0; if(n<Math.floor(w+.5)) for(let i=0;i<(first?10:3);i++){ NEW[k](first); tally(); if(n_[k]>n) break; } }
    if(!first){ parakeets(z); leopard(z); }
    for(let i=A.length-1;i>=0;i--){ const a=A[i], g=group(a), d=a.surf?you_(a.surf.cx,a.surf.cz):you_(a.x,a.z), lim=g==='kite'?330:g==='parakeet'?400:g==='squirrel'?46:g==='small'?84:g==='leopard'?170:g==='egret'?125:g==='dog'?78:88, many=WANT[g]&&(n_[g]||0)>Math.ceil(WANT[g](z)*few+.5); if(d>lim||a.leave&&(!a.seen||a.perch==='crown'||g==='parakeet')||(many&&!a.seen&&d>(z.up?25:7)&&!a.f)){ fauna.remove(a); n_[g]--; } } }

  /* ================= their voices ================= */
  const posOf=a=>a.surf?[a.surf.cx,a.z,a.surf.cz]:[a.x,a.y,a.z];
  function sing(kind,a,v=1){ if(!sound.at) return; sound.at(kind,...posOf(a),v); a.calling=now+(kind==='peacock'?1500:500); }
  function wings(a){ if(sound.at&&you_(a.x,a.z)<26) sound.at(a.size>.5?'wingsBig':'wings',a.x,a.y,a.z,a.name==='pigeon'?1.3:.8); }
  function voices(z){ if(now<callT) return; callT=now+f(4,11)*1000; const l=A.filter(a=>!a.surf||true).filter(a=>posOf(a)&&(a.name!=='kite')), a=l.length?pick(l):null, d=a?(a.surf?you_(a.surf.cx,a.surf.cz):you_(a.x,a.z)):0;
    if(sunAlt<-6){ if(chance(.16)){ const h=f(0,TAU), e=f(70,140); sound.at?.('bark',you.x+Math.sin(h)*e,1,you.z+Math.cos(h)*e,1); callT=now+f(14,45)*1000; } return; } if(!a) return;
    if(a.name==='peacock'&&a.act!=='flee'&&chance((z.se==='monsoon'?.8:z.h<9||z.h>17?.45:.18))) sing('peacock',a,1); else if(a.name==='parakeet') { sing('parakeet',a,1); callT=now+f(.3,1.2)*1000; } else if(a.name==='squirrel'&&chance(.3)) sing('squirrel',a,.7); else if(a.name==='dog'&&a.act==='stand'&&chance(.06)&&d>12) sing('bark',a,.7); }
  // for sound.js: a visible bird that could be singing this call
  const singer=kind=>{ const n={crow:'crow',myna:'myna',dove:'pigeon'}[kind]; if(!n) return null; const l=A.filter(a=>a.name===n&&!a.f&&you_(a.x,a.z)<45); if(!l.length) return null; const a=pick(l); a.calling=now+900; return posOf(a); };
  addEventListener('keydown',e=>{ if(e.code==='KeyF'&&wk.on&&you.ride&&!e.repeat&&!you.intro&&!/^(INPUT|TEXTAREA)$/.test(e.target.tagName)) ring_(); }); const ring_=()=>{ bellT=now; for(const a of A) a.nextMind=Math.min(a.nextMind||0,now+f(0,140)); };

  /* ================= every frame ================= */
  let fresh=true, cost=0;
  function step(dt,t){ if(!wk.on||!LIFE.on){ if(!fresh||fauna.group.visible){ fauna.off(); while(A.length&&!pinned) fauna.remove(A[A.length-1]); fresh=true; } return; }
    const c0=performance.now(); now=t; turnNo++; dt=Math.min(dt,.1); const mv=hyp(you.x-lx,you.z-lz); if(mv>25) fresh=true; youV=near(youV,mv>25?0:mv/Math.max(dt,.004),8,dt); lx=you.x; lz=you.z; still=youV<.25?still+dt:0; const z=Z();
    if(!pinned){ if(fresh){ fresh=false; while(A.length) fauna.remove(A[A.length-1]); for(let i=0;i<7;i++) population(true); tickT=now+300; paraT=Math.min(paraT||1e18,now+f(8,40)*1000); leoT=Math.max(leoT,now+45000); } else if(now>tickT){ tickT=now+420; population(false); } }
    let think=2; for(let i=0;i<A.length;i++){ const a=A[(i+turnNo)%A.length]; if(a.hold){ a.hold(a,dt,now); continue; } if(a.orb){ soar(a,dt); continue; } if(a.way){ straight(a,dt); continue; }
      a.call=near(a.call||0,a.calling>now?.6+.4*Math.sin(now*.02):0,14,dt); if(a.f){ fly(a,dt); continue; } if(a.surf) climbing(a,dt); else if(!a.perch) ground(a,dt); if(a.tree) bark(a);
      if(think>0&&now>(a.nextMind||0)){ think--; const d=a.surf?you_(a.surf.cx,a.surf.cz):you_(a.x,a.z); a.nextMind=now+(d<14?130:d<40?300:700)*f(.8,1.2); MIND[a.name]?.(a,z,d); } }
    voices(z); fauna.step(dt,t,camera); cost+=(performance.now()-c0-cost)*.05; }

  // for tools/views.py and tests: only the given animals, held in one act. [kind, x, z, {h, act, ...}]
  function pin(l){ while(A.length) fauna.remove(A[A.length-1]); pinned=!!l; fresh=!l; if(!l) return; return l.map(([k,x,z,o={}])=>{ const t=o.trunk!=null?nature.near(x,z,6).sort((p,q)=>hyp(p.x-x,p.z-z)-hyp(q.x-x,q.z-z)).find(t=>!trunk(t).no):null, q=t&&atTrunk(t,o.trunk), u=t&&(o.u??Math.atan2(you.z-t.z,you.x-t.x)); const a=born(k,t?{surf:{cx:q.x,cz:q.z,r:q.r},x:u*q.r,z:o.trunk,y:0,h:o.h||0}:{x,z,y:o.y??gndY(x,z),...o}); if(t) a.tree=t; if(o.act) a.act=o.act; if(o.pose&&a.q.poses[o.pose]){ a.cur.set(a.q.poses[o.pose]); fauna.settle(a); a.pose=o.pose; } if(o.fly){ lift(a,{x:o.fly[0],y:o.fly[1],z:o.fly[2],kind:'roof'}); a.hold=(b,dt)=>{ if(b.f&&b.f.t<(o.till||9)) fly(b,dt); }; return a; } if(o.orb){ a.orb={cx:x,cz:z,...o.orb}; return a; }
      a.hold=(b,dt)=>{ b.v=o.v||0; if(b.v&&!b.surf){ b.x+=Math.sin(b.h)*b.v*dt; b.z+=Math.cos(b.h)*b.v*dt; if(o.loop&&hyp(b.x-x,b.z-z)>o.loop){ b.x=x-Math.sin(b.h)*o.loop; b.z=z-Math.cos(b.h)*o.loop; fauna.settle(b); } } }; return a; }); }
  return { step, pin, singer, bell:ring_, spots:{woods,HOT,bins,gates}, leopard:()=>leopard(Z(),true), counts(){ tally(); return {...n_}; }, want:()=>{ const z=Z(); return Object.fromEntries(Object.keys(WANT).map(k=>[k,WANT[k](z)])); }, get cost(){ return cost; }, trunk, roof, fork, free, farFromHouses, inWood, refill(){ fresh=true; } }; })();
