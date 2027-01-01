// Explorer: what stands at the gates, for walk mode only. Hall 1's front as on Aman's photos 10 to 13: brick pillars with lamps, iron gates and railings, the SIS guard room,
// the round garden, the canteen, and the hall office on the way to the mess. And an SIS room at every other open gate of the halls and the academic area (Aman).
// The canteen and the office keep the outline and the height they have on the map. The map view does not change.
/* ================= EXPLORER · GATES AND HALL 1 FRONT ================= */
const gateWork=(()=>{ const segs=[], group=new THREE.Group(), parts=[], cycles=[], garden=[], opens=[]; group.visible=false;
  const BR=C('#b5482e'), CREAM=C('#d9cfae'), GREY=C('#8f8c84'), SLAB=C('#a9a497'), IRON=C('#3a2a22'), STEEL=C('#9aa0a2'), BLACK=C('#15171a'), DARK=C('#20282f'), WHITE=C('#dcd9cf'), GREEN=C('#31513a');
  const rough=new THREE.MeshLambertMaterial({vertexColors:true}), plain=new THREE.MeshLambertMaterial({vertexColors:true}), glassM=new THREE.MeshLambertMaterial({vertexColors:true,emissive:0xffdf9f,emissiveIntensity:0,side:THREE.DoubleSide}), litM=new THREE.MeshLambertMaterial({color:0xe9e4d4,emissive:0xffd890,emissiveIntensity:0});
  nightHooks.push((n,k)=>{ glassM.emissiveIntensity=n*.5; litM.emissiveIntensity=k*2.2; pool.opacity=k*.55; glow.opacity=k*.9; for(const m of boards) m.emissiveIntensity=k*.35; }); const boards=[];
  exPatch(rough,'gatework',WALL_FX,UNDER_LIGHT);
  // light on the ground and around a lamp
  const pool=new THREE.MeshBasicMaterial({map:glowTexture('rgba(255,214,140,.9)'),transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false}), glow=new THREE.PointsMaterial({map:glowTexture(),size:3.4,sizeAttenuation:true,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false}), lampAt=[];
  // one place: its own meshes, so that it is skipped when it is far away or behind you
  function place(x,z,far,build){ const r=new Geo(), p=new Geo(), g=new Geo(), l=new Geo(), own=[]; build({r,p,g,l,add:m=>own.push(m)});
    for(const [geo,mat] of [[r,rough],[p,plain],[l,litM]]) if(geo.p.length){ hallWall.outward(geo); const m=new THREE.Mesh(geo.build(),mat); m.castShadow=m.receiveShadow=true; own.push(m); }
    if(g.p.length){ const m=new THREE.Mesh(g.build(),glassM); m.receiveShadow=true; paneG(m); own.push(m); } for(const m of own) group.add(m); parts.push({x,z,far,own}); }
  let paned=false; function paneG(m){ if(!paned){ paned=true; panes(m); } else { const keep=m.material; m.material=new THREE.MeshLambertMaterial(); panes(m); m.material.dispose(); m.material=keep; } }      // the same numbers for every pane, one shared material
  // a sign board from a picture drawn here
  function sign(add,lines,x,y,z,w,h,nx,nz,o={}){ const c=document.createElement('canvas'); c.width=1024; c.height=Math.round(1024*h/w); const X=c.getContext('2d'), H=c.height; X.fillStyle=o.bg||'#e6e3da'; X.fillRect(0,0,1024,H); X.strokeStyle=o.ink||'#7d2a2c'; X.lineWidth=6; X.strokeRect(14,14,996,H-28);
    let left=40; if(o.seal){ const R=H*.36, q=60+R; X.lineWidth=5; for(const k of [1,.72]){ X.beginPath(); X.arc(q,H/2,R*k,0,6.3); X.stroke(); } for(let i=0;i<20;i++){ const a=i*Math.PI/10; X.beginPath(); X.moveTo(q+Math.cos(a)*R*.78,H/2+Math.sin(a)*R*.78); X.lineTo(q+Math.cos(a)*R*.94,H/2+Math.sin(a)*R*.94); X.stroke(); } left=q+R+30; }
    X.fillStyle=o.ink||'#7d2a2c'; X.textAlign='center'; X.textBaseline='middle'; lines.forEach((t,i)=>{ let s=H*(lines.length>1?.34:.56); X.font=`700 ${s}px "Nirmala UI","Noto Sans Devanagari",Georgia,serif`; const k=(984-left)/X.measureText(t).width; if(k<1){ s*=k; X.font=`700 ${s}px "Nirmala UI","Noto Sans Devanagari",Georgia,serif`; } X.fillText(t,(left+994)/2,H*(i+.5+(lines.length>1?(i?-.06:.06):.02))/lines.length); });
    const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=4; const m=new THREE.MeshLambertMaterial({map:t,emissive:0xffffff,emissiveMap:t,emissiveIntensity:0}); boards.push(m); const q=new THREE.Mesh(new THREE.PlaneGeometry(w,h),m); q.position.set(x,y,z); q.rotation.y=Math.atan2(nx,nz); q.receiveShadow=true; add(q); }
  // a lamp with a wide white shade
  const lamp=(G,x,z,y,h)=>{ box(G.p,x,z,.07,.07,y,h,0,GREY); box(G.p,x,z,.2,.2,y+h-.04,.08,0,GREY); for(let i=0;i<4;i++) box(G.l,x,z,.24+i*.09,.24+i*.09,y+h+.04+i*.075,.08,0,C('#fff1d0')); box(G.p,x,z,.66,.66,y+h+.34,.05,0,GREY); lampAt.push([x,y+h+.18,z]); };
  const rect=(x0,z0,x1,z1)=>segs.push([x0,z0,x1,z0],[x1,z0,x1,z1],[x1,z1,x0,z1],[x0,z1,x0,z0]);
  // metres along the wall to the right of someone who enters (r), and inwards (i), from the middle of a gate
  const frame=g=>{ const m=[(g.a[0]+g.b[0])/2,(g.a[1]+g.b[1])/2], n=g.n, R=[-n[1],n[0]], w=Math.hypot(g.b[0]-g.a[0],g.b[1]-g.a[1]), ang=Math.atan2(R[1],R[0]); return {m,n,R,w,ang,at:(r,i)=>[m[0]+R[0]*r+n[0]*i,m[1]+R[1]*r+n[1]*i]}; };
  // the guard room (photos 10 and 11). s: 1 on the right, -1 on the left. Its window looks at the road, its door and the tin roof are on the side of the drive
  function guardRoom(G,F,s,r,i,board){ const W=3.6, D=3.3, H=2.85, B=(g,a,b,w,d,y,h,c)=>box(g,...F.at(r+s*a,i+b),w,d,y,h,F.ang,c), seg=(a,b,c,d)=>segs.push([...F.at(r+s*a,i+b),...F.at(r+s*c,i+d)]);
    const pane=(a,b,c,d,y0,y1)=>quad(G.g,F.at(r+s*a,i+b),F.at(r+s*c,i+d),y0,y1,DARK);
    B(G.r,0,0,W,D,0,H,BR); B(G.r,0,0,W+.08,D+.08,0,.22,GREY); B(G.r,-.25,0,W+1.1,D+.7,H,.22,SLAB);
    pane(-.75,-D/2-.03,.75,-D/2-.03,1.05,2.35); B(G.p,0,-D/2-.07,1.75,.16,.95,.08,CREAM);                                  // window to the road
    pane(-W/2-.03,-1.25,-W/2-.03,-.1,1.05,2.45); B(G.p,-W/2-.1,-.68,.24,1.35,.96,.07,BLACK);                                // counter window to the drive
    B(G.p,-W/2-.01,.95,.05,1.02,.02,2.3,BLACK); { const [x,z]=F.at(r+s*(-W/2-.42),i+1.42); box(G.p,x,z,.86,.05,.05,2.15,F.ang+.25*s,WHITE); }      // the door stands open
    B(G.l,-W/2-.06,.1,.05,1.1,2.52,.05,C('#ffffff'));
    for(let k=0;k<15;k++) B(G.p,-W/2-1.15,-D/2-.1+k*.25,2.5,.17,2.72+(k%2)*.035,.035,k%2?STEEL:GREY); for(const b of [-D/2-.1,D/2+.2]){ B(G.p,-W/2-2.3,b,.07,.07,0,2.74,BLACK); B(G.p,-W/2-1.15,b,2.4,.05,2.64,.07,BLACK); } B(G.p,-W/2-2.3,.05,.05,D+.3,2.64,.07,BLACK);
    seg(-W/2,-D/2,W/2,-D/2); seg(W/2,-D/2,W/2,D/2); seg(W/2,D/2,-W/2,D/2); seg(-W/2,D/2,-W/2,-D/2); for(const b of [-D/2-.1,D/2+.2]) seg(-W/2-2.33,b,-W/2-2.27,b);
    if(board){ const p=F.at(r+s*.1,i-D/2-.28), q=F.at(r-s*(W/2+.45),i); B(G.p,.1,-D/2-.2,3.8,.1,H+.16,.96,GREY); sign(G.add,board.road,p[0],H+.66,p[1],3.7,.88,-F.n[0],-F.n[1],board);
      if(board.drive){ B(G.p,-W/2-.38,0,.1,3.8,H+.16,.96,GREY); sign(G.add,board.drive,q[0],H+.66,q[1],3.7,.88,-s*F.R[0],-s*F.R[1],board); } } }
  /* ---- the front gate of Hall 1 ---- */
  const g1=hallWall.gates.find(g=>g.h.front&&g.name==='Front Gate');
  if(g1){ const F=frame(g1), w=F.w/2; place(...F.m,420,G=>{ const B=(g,r,i,a,d,y,h,c,t=0)=>box(g,...F.at(r,i),a,d,y,h,F.ang+t,c);
      for(const s of [-1,1]){ const r=s*(w+.72); B(G.r,r,0,1.44,.62,-.5,2.55,BR); B(G.r,r,0,1.54,.72,2.05,.1,CREAM); lamp(G,...F.at(r,0),2.15,.42); B(G.p,r+s*.1,-.33,.95,.03,1.0,.72,WHITE); for(let k=0;k<6;k++) B(G.p,r+s*.1-.04*(k%3),-.35,.7-.08*(k%3),.01,1.1+k*.095,.022,C('#55606e'));
        segs.push([...F.at(s*w,-.3),...F.at(s*(w+1.44),-.3)],[...F.at(s*w,.3),...F.at(s*(w+1.44),.3)]);
        // gate leaf: bars with pointed tops and rings between two rails
        const len=w-.3, an=F.ang+(s>0?Math.PI-1.45:1.45), ux=Math.cos(an), uz=Math.sin(an), [x0,z0]=F.at(s*(w-.3),.2), at=q=>[x0+ux*q,z0+uz*q]; leafBars(G.p,at,len,an,.12); }
      // a railing of iron bars on a low plinth in place of the brick wall, as far as it is cut out of the map's wall
      for(const [a,b] of hallWall.fence){ const L=Math.hypot(b[0]-a[0],b[1]-a[1]), ux=(b[0]-a[0])/L, uz=(b[1]-a[1])/L, an=Math.atan2(uz,ux); let t0=0; const at=q=>[a[0]+ux*(t0+q),a[1]+uz*(t0+q)]; box(G.r,(a[0]+b[0])/2,(a[1]+b[1])/2,L,.3,-.5,.95,an,GREY); leafBars(G.p,at,L,an,.45,1.5); box(G.r,...a,.34,.34,-.5,2.3,an,BR); box(G.r,...b,.34,.34,-.5,2.3,an,BR); }
      // steel hoop in the middle, and the speed limit sign
      for(const s of [-1,1]) B(G.p,s*.55,3.4,.06,.06,0,1.0,STEEL); B(G.p,0,3.4,1.16,.06,.97,.06,STEEL); segs.push([...F.at(-.55,3.4),...F.at(.55,3.4)]);
      B(G.p,w+2.9,-1.0,.06,.06,0,2.2,GREY); { const [x,z]=F.at(w+2.9,-1.05), c=document.createElement('canvas'); c.width=c.height=256; const X=c.getContext('2d'); X.fillStyle='#f4f2ec'; X.beginPath(); X.arc(128,128,124,0,6.3); X.fill(); X.strokeStyle='#c3202b'; X.lineWidth=22; X.beginPath(); X.arc(128,128,112,0,6.3); X.stroke(); X.fillStyle='#161616'; X.textAlign='center'; X.font='700 26px Arial'; X.fillText('SPEED LIMIT',128,78); X.font='700 96px Arial'; X.fillText('30',128,166); X.font='700 24px Arial'; X.fillText('km/hr',128,200);
        const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; const m=new THREE.Mesh(new THREE.CircleGeometry(.3,24),new THREE.MeshLambertMaterial({map:t})); m.position.set(x,1.95,z); m.rotation.y=Math.atan2(-F.n[0],-F.n[1]); G.add(m); }
      guardRoom(G,F,1,w+4.75,1.75,{road:['HALL OF','RESIDENCE - 1'],drive:['छात्रावास - १'],seal:1});
      // the guards' desk under the tin roof
      { const r=w+4.75-1.8-1.3; B(G.p,r,2.1,.7,1.9,.72,.05,C('#37505f')); for(const a of [-.3,.3]) for(const b of [-.85,.85]) B(G.p,r+a,2.1+b,.04,.04,0,.72,BLACK); B(G.p,r,1.6,.45,.45,.1,.6,GREY); segs.push([...F.at(r,1.2),...F.at(r,3.0)]); } });
    for(const s of [-1,1]) for(let k=0;k<7;k++) cycles.push([...F.at(s*(w+1.1+k*.66),-1.55),Math.atan2(F.n[0],F.n[1])+(k%2?.12:-.1)]); }
  function leafBars(g,at,len,an,y0,h=1.85){ for(const y of [y0,y0+h*.55,y0+h-.34,y0+h-.14]) box(g,...at(len/2),len,.045,y,.045,an,IRON); const n=Math.max(2,Math.round(len/.14)); for(let k=0;k<=n;k++){ const q=len*k/n, e=k===0||k===n; box(g,...at(q),e?.05:.024,e?.05:.024,y0,h-.08,an,IRON); box(g,...at(q),.045,.03,y0+h-.1,.1,an,IRON); } }
  /* ---- the round garden (photo 12) ---- */
  const h1=HALL_WALLS.find(h=>h.garden);
  if(h1){ const [cx,cz,R]=h1.garden; place(cx,cz,300,G=>{ const n=Math.round(R*6.283/.34); for(let i=0;i<n;i++){ const a=i/n*6.283; box(G.r,cx+Math.cos(a)*(R+.15),cz+Math.sin(a)*(R+.15),.2,.1,-.05,.2,a+Math.PI/2+.5,C('#a8735c')); }      // bricks on edge
      box(G.r,cx-R+2.6,cz,.8,.8,0,.5,0,GREY); lamp(G,cx-R+2.6,cz,.5,3.1); segs.push([cx-R+2.2,cz-.4,cx-R+2.2,cz+.4],[cx-R+3,cz-.4,cx-R+3,cz+.4]); });
    const put=(x,z,s,c)=>garden.push({x,z,y:s*.55,s,col:C(c)}), HEDGE=['#4f6a2c','#577333','#486127'], FLOWER=['#d8b429','#c9452f','#e0c9d2','#d9772b','#b93a63'];
    for(let i=0;i<108;i++){ const a=i/108*6.283; if(Math.abs(a-Math.PI)<.11) continue; put(cx+Math.cos(a)*(R-.45),cz+Math.sin(a)*(R-.45),.40+.06*hash2(i,3),HEDGE[i%3]); }      // the hedge, open where the path goes in
    for(let i=0;i<34;i++){ const a=i/34*6.283; put(cx+1.5+Math.cos(a)*3.1,cz+Math.sin(a)*3.1,.34,HEDGE[i%3]); } for(let i=0;i<30;i++){ const a=hash2(i,11)*6.283, r=3.9+hash2(i,12)*3.6; put(cx+1+Math.cos(a)*r,cz+Math.sin(a)*r,.24+.12*hash2(i,13),FLOWER[i%5]); }
    for(const [x,z,s] of [[-3.5,-5.4,1.1],[-1.6,-6.2,.75],[2.4,6.1,1.0],[-4.4,4.6,.8],[5.2,-4.6,.85]]) put(cx+x,cz+z,s,'#5d7a31');
    for(let i=0;i<20;i++){ const a=i/20*6.283, b=(i+1)/20*6.283; if(i===9||i===10) continue; segs.push([cx+Math.cos(a)*(R-.3),cz+Math.sin(a)*(R-.3),cx+Math.cos(b)*(R-.3),cz+Math.sin(b)*(R-.3)]); } }
  /* ---- the canteen and the hall office (photos 12 and 13) ---- */
  for(const b of bInfo) if(b.skin===1){ const H=b.H, o=b.outer, top=H-.75; place(b.cx,b.cz,600,G=>{ o.forEach((p,i)=>{ const q=o[(i+1)%o.length], L=Math.hypot(q[0]-p[0],q[1]-p[1]); if(L<.3) return; const u=[(q[0]-p[0])/L,(q[1]-p[1])/L]; let n=[u[1],-u[0]]; if(pip((p[0]+q[0])/2+n[0]*.3,(p[1]+q[1])/2+n[1]*.3,o)) n=[-n[0],-n[1]]; const an=Math.atan2(u[1],u[0]);
      const B=(g,t,e,w,d,y,h,c)=>box(g,p[0]+u[0]*t+n[0]*e,p[1]+u[1]*t+n[1]*e,w,d,y,h,an,c), at=(t,e)=>[p[0]+u[0]*t+n[0]*e,p[1]+u[1]*t+n[1]*e]; B(G.r,L/2,-.06,L+.12,.3,top,.8,CREAM); segs.push([...p,...q]);
      if(n[0]<-.9&&L>20){ const c=L/2, w=4.3, y1=3.15;      // the front: a wide glass door full of ice cream posters, a cream panel over it and a deep flat canopy
        B(G.r,(c-w)/2,-.12,c-w,.24,0,top,BR); B(G.r,(L+c+w)/2,-.12,L-c-w,.24,0,top,BR); B(G.r,c,-.12,2*w,.24,y1,top-y1,BR); B(G.r,c,.03,2*w+.5,.14,y1,1.15,CREAM); B(G.r,c+.6,1.35,2*w+2.2,2.7,y1+1.15,.5,CREAM); B(G.r,c,1.2,2*w+2,2.4,-.1,.14,SLAB); B(G.r,c,-.02,2*w+.4,.1,0,.16,SLAB);
        const cv=document.createElement('canvas'); cv.width=1024; cv.height=380; const X=cv.getContext('2d'); X.fillStyle='#101418'; X.fillRect(0,0,1024,380); const P=['#93a63a','#d99a25','#7c2444','#8a2f6a','#d98e2b','#4d3a66'];
        for(let k=0;k<6;k++){ const x=k*170+8, W=156; X.fillStyle='#1f5d96'; X.fillRect(x,8,W,48); X.fillStyle=P[k]; X.fillRect(x,64,W,182); X.fillStyle='#1b4f86'; X.fillRect(x,254,W,118); X.fillStyle='rgba(255,240,215,.9)'; X.beginPath(); X.roundRect(x+W/2-20,104+(k%2)*14,40,88,20); X.fill(); X.fillRect(x+W/2-5,190+(k%2)*14,10,26); X.beginPath(); X.arc(x+W/2,308,31,0,6.3); X.fill(); X.fillStyle='rgba(255,255,255,.10)'; X.fillRect(x,8,26,364); }
        const t=new THREE.CanvasTexture(cv); t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=4; const m=new THREE.MeshLambertMaterial({map:t,emissive:0xffffff,emissiveMap:t,emissiveIntensity:0}); boards.push(m); const q=new THREE.Mesh(new THREE.PlaneGeometry(2*w,y1-.16),m), [x,z]=at(c,-.1); q.position.set(x,(y1+.16)/2,z); q.rotation.y=Math.atan2(n[0],n[1]); q.receiveShadow=true; G.add(q); return; }
      B(G.r,L/2,-.12,L,.24,0,top,BR); B(G.r,L/2,.02,L,.12,0,.25,GREY); if(L<7) return; const k=Math.max(2,Math.round(L/2.4));      // tall dark slits with a small cream shelf across each
      for(let j=1;j<k;j++){ const c=L*j/k; quad(G.g,at(c-.19,.015),at(c+.19,.015),.3,top,DARK); for(const s of [-1,1]) B(G.r,c+s*.24,.04,.1,.12,.25,top-.25,BR); B(G.r,c+.25,.24,1.15,.46,2.35,.09,CREAM); } }); }); }
    else if(b.skin===2){ const H=b.H, xs=b.outer.map(p=>p[0]), zs=b.outer.map(p=>p[1]), x0=Math.min(...xs), x1=Math.max(...xs), z0=Math.min(...zs), z1=Math.max(...zs), zp=z0+3.1, mx=(x0+x1)/2, y=2.95;      // the office, with an open passage along its north side to the corridor and the mess
      place(mx,(z0+z1)/2,400,G=>{ box(G.r,mx,(zp+z1)/2,x1-x0,z1-zp,0,y,0,BR); box(G.r,mx,(z0+z1)/2,x1-x0,z1-z0,y,H-y,0,CREAM); box(G.r,mx,(z0+zp)/2,x1-x0,zp-z0,-.1,.14,0,SLAB); for(const x of [x0+.25,mx,x1-.25]) box(G.r,x,z0+.25,.42,.42,0,y,0,CREAM);
        quad(G.g,[x0+1.2,zp-.03],[x0+3.4,zp-.03],1.0,2.3,DARK); box(G.p,x0+2.3,zp-.08,2.4,.14,.92,.07,0,CREAM); box(G.p,x1-3.1,zp-.02,1.1,.06,.04,2.2,0,GREEN); box(G.l,mx,(z0+zp)/2,1.2,.1,y-.07,.05,0,C('#ffffff')); sign(G.add,['HALL OFFICE'],mx,y+.42,z0-.03,2.6,.5,0,-1); });
      rect(x0,zp,x1,z1); segs.push([x0,z0,x0,zp]); for(const x of [x0+.25,mx,x1-.25]) segs.push([x-.2,z0+.25,x+.2,z0+.25]);
      opens.push([x1-1,x1+1.2,z0+.3,zp-.1]); for(const [x,z,a,c] of corPosts) if(x>x1-1&&x<x1+1.2&&z>z0+.3&&z<zp-.1) walkSkip.dg.push([a,c]); }
  /* ---- an SIS room at the other open gates ---- */
  const placed=[]; for(const g of hallWall.gates){ if(g===g1) continue; const F=frame(g); let best=null;
    if(g.area&&DP.some(p=>p.t==='gate'&&/Academic Area Gate/.test(p.n||'')&&Math.hypot(p.x-F.m[0],p.z-F.m[1])<8)){ placed.push([g.name,F.m.map(Math.round),'already on the map']); continue; }      // these five have a guard room on the map
    if(placed.some(q=>q[2]&&q[2].length===2&&Math.hypot(q[2][0]-F.m[0],q[2][1]-F.m[1])<16)){ placed.push([g.h.n,g.name,'shares the room']); continue; }      // on the right if there is room, close to the gate, on clear ground
    for(const i of [2.1,2.9,3.8,5,7,9]) for(const q of [0,1,2,3.2,4.5,6,8,10]) for(const s of [1,-1]){ if(best) break; const r=F.w/2+4.9+q; let ok=true; for(const a of [-4.1,-2.9,-1.9,0,1.9]) for(const d of [-1.75,0,1.75]){ const [x,z]=F.at(s*(r+a),i+d); if(roadAt(x,z)||street&&street.at(x,z)||surfAt(x,z)&1||buildingNear(x,z)||hallWall.nearest(x,z)[0]<.14) { ok=false; break; } }
      if(ok&&treeKit.trees.some(t=>Math.hypot(t.x-F.at(s*r,i)[0],t.z-F.at(s*r,i)[1])<2.9)) ok=false; if(ok) best=[s,r,i]; }
    if(!best){ placed.push([g.h.n,g.name,null]); continue; } const [s,r,i]=best; placed.push([g.h.n,g.name,F.at(s*r,i).map(Math.round)]); const num=/^Hall (\d+)$/.exec(g.h.n), road=g.area||g.name==='Back Gate'?null:num?['HALL OF','RESIDENCE - '+num[1]]:[g.h.n.toUpperCase()];
    place(...F.at(s*r,i),300,G=>guardRoom(G,F,s,s*r,i,road&&{road,seal:1})); }
  function buildingNear(x,z){ return bInfo.some(b=>Math.abs(b.cx-x)<110&&Math.abs(b.cz-z)<110&&pip(x,z,b.outer)); }
  // --- lamps: light on the ground and a soft glow
  { const pg=new THREE.PlaneGeometry(9,9); pg.rotateX(-Math.PI/2); const m=new THREE.InstancedMesh(pg,pool,lampAt.length), M=new THREE.Matrix4(); lampAt.forEach(([x,,z],i)=>m.setMatrixAt(i,M.makeTranslation(x,.24,z))); m.renderOrder=13; m.frustumCulled=false; group.add(m);
    const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(lampAt.flat(),3)); const q=new THREE.Points(g,glow); q.renderOrder=14; group.add(q); }
  scene.add(group);
  return { segs, cycles, garden, placed, group, open:(x,z)=>opens.some(o=>x>o[0]&&x<o[1]&&z>o[2]&&z<o[3]), show(on){ group.visible=on; for(const m of hallWall.mapMeshes) m.visible=!on; },
    step(x,z){ for(const p of parts){ const v=Math.hypot(p.x-x,p.z-z)<p.far; for(const m of p.own) m.visible=v; } } };
})();
