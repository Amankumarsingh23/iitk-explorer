// Explorer: what you see on screen while walking. Mouse look, the round minimap, the name of the nearest place, and hiding labels behind buildings.
/* ================= EXPLORER · SCREEN ================= */
// --- mouse look: click once and the mouse turns your head; Esc gives the mouse back
const locked=()=>document.pointerLockElement===canvas;
function grabMouse(){ if(isTouch||!wk.on||you.intro||places.isOpen()||locked()||!canvas.requestPointerLock) return; try{ const p=canvas.requestPointerLock(); if(p&&p.catch) p.catch(()=>{}); }catch(e){} }
document.addEventListener('mousemove',e=>{ if(!wk.on||!locked()||wk.trans) return; if(Math.abs(e.movementX)>250||Math.abs(e.movementY)>250) return;   // ignore the odd jump some browsers report
  wk.yaw-=e.movementX*.0021; wk.pitch=THREE.MathUtils.clamp(wk.pitch-e.movementY*.0021,-1.35,1.25); });
document.addEventListener('pointerlockchange',()=>{ document.body.classList.toggle('looking',locked()); wk.look=null; if(wk.on&&!locked()&&!you.intro&&!places.isOpen()) showHint('Click to carry on · Tab for the map',5000); });
canvas.addEventListener('click',grabMouse);

const mini=(()=>{ const box=document.getElementById('mini'), cv=box.querySelector('canvas'), nm=box.querySelector('b'), g=cv.getContext('2d'), K=Math.min(2,devicePixelRatio||1), SZ=168; cv.width=cv.height=SZ*K;
  const R=95, TILE=340, PX=3, tile=document.createElement('canvas'); tile.width=tile.height=TILE*PX; const t=tile.getContext('2d'); let tx=1e9,tz=1e9,last=0;
  const poly=rs=>{ const p=new Path2D(); for(const r of rs){ r.forEach((q,i)=>i?p.lineTo(q[0],q[1]):p.moveTo(q[0],q[1])); p.closePath(); } return p; }, line=pts=>{ const p=new Path2D(); pts.forEach((q,i)=>i?p.lineTo(q[0],q[1]):p.moveTo(q[0],q[1])); return p; };
  const COL={water:'#7db9d6',wood:'#a9c98c',park:'#c3dca6',sports:'#c3dca6',parking:'#d5d3cc',track:'#cf8a72'}, areas=[];
  for(const a of data.areas){ const c=a.t.startsWith('pitch')?'#d9b48f':COL[a.t]; if(c) areas.push([poly(a.r.map(toPts)),c]); }
  const foot=new Path2D(); for(const f of footways) foot.addPath(line(f.pts)); const roads=new Map(); for(const v of vehicular){ const k=v.w; if(!roads.has(k)) roads.set(k,new Path2D()); roads.get(k).addPath(line(v.pts)); }
  const CB={hostel:'#8fa8dc',food:'#e5a673',shop:'#b894d8',sports:'#8fc78c',health:'#e39191',worship:'#e3c673'}, bl=bInfo.map(b=>[poly([b.outer]),CB[b.cat]||'#a8aca6']);
  function draw(x,z){ tx=x; tz=z; t.setTransform(1,0,0,1,0,0); t.fillStyle='#dbe8c9'; t.fillRect(0,0,tile.width,tile.height); t.setTransform(PX,0,0,PX,(TILE/2-x)*PX,(TILE/2-z)*PX); t.lineCap=t.lineJoin='round';
    for(const [p,c] of areas){ t.fillStyle=c; t.fill(p,'evenodd'); } t.strokeStyle='#c8b58c'; t.lineWidth=2; t.stroke(foot);
    for(const [w,p] of roads){ t.strokeStyle='#8d9196'; t.lineWidth=w+1.2; t.stroke(p); } for(const [w,p] of roads){ t.strokeStyle='#fff'; t.lineWidth=w; t.stroke(p); }
    t.strokeStyle='rgba(40,50,45,.45)'; t.lineWidth=.6; for(const [p,c] of bl){ t.fillStyle=c; t.fill(p); t.stroke(p); } }
  // nearest named place, or the road you are on
  const named=labels.filter(l=>l.name&&!l.kind&&l.tier<=3||l.kind==='feat'), nearName=(x,z)=>{ let b=null,bd=70; for(const l of named){ const d=Math.hypot(l.x-x,l.z-z)-Math.min(45,(l.size||0)*.6); if(d<bd){ bd=d; b=l; } } const r=nearestRoad(x,z,9); return [b?b.name:'', r&&r.n?r.n:'']; };
  return { step(now,x,z,yaw){ if(now-last<50) return; if(Math.hypot(x-tx,z-tz)>60) draw(x,z); const H=SZ*K/2, s=H/R; g.setTransform(1,0,0,1,0,0); g.clearRect(0,0,SZ*K,SZ*K); g.save(); g.beginPath(); g.arc(H,H,H-K,0,7); g.clip();
      g.translate(H,H); g.rotate(yaw); g.scale(s/PX,s/PX); g.drawImage(tile,(tx-x-TILE/2)*PX,(tz-z-TILE/2)*PX); g.restore();
      g.setTransform(K,0,0,K,H,H); g.fillStyle='rgba(15,107,92,.20)'; g.beginPath(); g.moveTo(0,0); g.arc(0,0,46,-Math.PI/2-.55,-Math.PI/2+.55); g.fill();
      g.fillStyle='#0f6b5c'; g.strokeStyle='#fff'; g.lineWidth=2; g.beginPath(); g.moveTo(0,-9); g.lineTo(6.5,7); g.lineTo(0,3.5); g.lineTo(-6.5,7); g.closePath(); g.stroke(); g.fill();
      // your cycle and the next place, kept on the rim when they are further away
      const dot=(px,pz,col,r)=>{ const dx=(px-x)/R*SZ/2, dz=(pz-z)/R*SZ/2, c=Math.cos(yaw), q=Math.sin(yaw); let a=dx*c-dz*q, b=dx*q+dz*c; const l=Math.hypot(a,b), m=SZ/2-9; if(l>m){ a*=m/l; b*=m/l; } g.fillStyle=col; g.strokeStyle='#fff'; g.lineWidth=2; g.beginPath(); g.arc(a,b,r,0,7); g.fill(); g.stroke(); };
      if(places.aim) dot(places.aim.x,places.aim.z,'#e9a21b',6); { const b=you.bike?.own?(you.ride?null:you.bike):crowd.lot.find(q=>q.own)||you.bike; if(b&&!(you.ride&&b===you.bike)) dot(b.x,b.z,'#b3161f',4.5); } friends.dots(dot);      // where your own cycle stands
      const nx=Math.sin(yaw), nz=Math.cos(yaw), q=SZ/2-13; g.translate(nx*q,-nz*q); g.fillStyle='#fff'; g.beginPath(); g.arc(0,0,9,0,7); g.fill(); g.fillStyle='#c0392b'; g.font='700 11px Outfit,sans-serif'; g.textAlign='center'; g.textBaseline='middle'; g.fillText('N',0,.5);
      if(now-(this.n||0)>600){ this.n=now; const [a,b]=nearName(x,z); nm.textContent=a||b||'IIT Kanpur'; nm.nextElementSibling.textContent=a&&b&&a!==b?b:''; } last=now; } };
})();

// --- is a label hidden behind a building? March from the label back to the eye over the 2 m building map.
function labelHidden(l,now){ if(now<(l.hx||0)) return l.hv; l.hx=now+280+Math.random()*160; const c=camera.position, dx=c.x-l.x, dz=c.z-l.z, d=Math.hypot(dx,dz), n=Math.ceil(d/2); let out=false; l.hv=false;
  if(l.tier<=1&&d<110) return false;
  for(let i=1;i<n-1;i++){ const k=i/n, b=blocked(l.x+dx*k,l.z+dz*k); if(!b) out=true; else if(out&&l.y+(c.y-l.y)*k<10){ l.hv=true; break; } } return l.hv; }
