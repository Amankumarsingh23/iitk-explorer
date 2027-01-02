// Explorer: SIS guards at the gates, for walk mode only (Aman: every entry and exit gate has a guard room, and the guards handle entry and exit).
// One guard sits or stands at the window of each guard room built in js/explore/gates.js, and at the academic gates whose room is already on the map;
// at some gates a second one stands beside the gateway. They are there day and night and in rain, stand clear of the drive, and do not walk about.
// The uniform is a guess: plain shirt, plain dark trousers, cap or beret, a jacket in winter. No badges, no names.
// They are drawn by the crowd (js/explore/people.js) as extra copies of the same body, each with a row of its own in js/explore/wardrobe.js.
/* ================= EXPLORER · GUARDS ================= */
const guards=(()=>{ const posts=[], skipped=[], ROW0=wardrobe.ROWS-72,      /* the seed below keeps every guard as he was when the texture had 256 rows */ free=(x,z)=>solid.clear(x,z,.34)&&!(surfAt(x,z)&8);
  const frame=g=>{ const m=[(g.a[0]+g.b[0])/2,(g.a[1]+g.b[1])/2], n=g.n, R=[-n[1],n[0]]; return {m,n,R,w:Math.hypot(g.b[0]-g.a[0],g.b[1]-g.a[1])/2,at:(r,i)=>[m[0]+R[0]*r+n[0]*i,m[1]+R[1]*r+n[1]*i]}; };      // as in gates.js: metres to the right of someone who enters (r), and inwards (i); w is half the gateway
  // a post: the wished place, which way the guard looks (dx, dz), sitting or not. Moved a little if something stands there, left out if nothing is free
  const post=(name,F,r,i,dx,dz,sit,gate)=>{ for(const [a,b] of [[0,0],[0,.6],[0,-.6],[.6,0],[-.6,0],[.6,.6],[-.6,.6],[0,1.2],[1.2,0],[-1.2,0],[1.2,1.2],[-1.2,1.2],[2.4,0],[-2.4,0],[2.4,1.2],[-2.4,1.2],[0,2.4]]){ const [x,z]=F.at(r+a,i+b); if(!free(x,z)||Math.abs(r+a)<F.w+.45&&Math.abs(i+b)<3) continue;      // never in the gateway itself
      posts.push({name,x,z,h:Math.atan2(dx,dz),sit,gate,row:ROW0+posts.length,look:0,ph:posts.length*1.7}); return; } skipped.push(name); };
  const g1=hallWall.gates.find(g=>g.h.front&&g.name==='Front Gate'), rest=hallWall.gates.filter(g=>g!==g1);
  if(g1){ const F=frame(g1); post('Hall 1 Front Gate',F,F.w+2.35,2.1,-F.R[0],-F.R[1],true); post('Hall 1 Front Gate',F,-(F.w+1.1),1.3,F.R[0],F.R[1],false,true); }      // behind the desk under the tin roof, and one across the drive
  rest.forEach((g,k)=>{ const q=gateWork.placed[k], F=frame(g), name=(g.h&&g.h.n||'')+' '+g.name, two=hash2(k,77)<.35; if(!q) return; const P=q[2];
    if(Array.isArray(P)){ const rs=(P[0]-F.m[0])*F.R[0]+(P[1]-F.m[1])*F.R[1], i0=(P[0]-F.m[0])*F.n[0]+(P[1]-F.m[1])*F.n[1], s=rs<0?-1:1;      // a room from gates.js: at its counter window, under the tin roof
      post(name,F,rs-s*2.75,i0-.6,-s*F.R[0],-s*F.R[1],hash2(k,31)<.5); if(two) post(name,F,-s*(F.w+1.1),1.2,s*F.R[0],s*F.R[1],false,true); }
    else if(P==='already on the map'){ const s=hash2(k,5)<.5?1:-1; post('Academic '+name,F,s*(F.w+1.5),1.6,-s*F.R[0],-s*F.R[1],false,true); if(two) post('Academic '+name,F,-s*(F.w+1.5),1.6,s*F.R[0],s*F.R[1],false,true); } });
  for(const p of posts){ p.y=gndY(p.x,p.z); solid.add(p.x,p.z,.24); }
  // a plain chair for those who sit
  const seats=posts.filter(p=>p.sit), chair=(()=>{ const o=kit3.make(), B=(w,h,d,x,y,z)=>kit3.add(o,new THREE.BoxGeometry(w,h,d),0,0,x,y,z); B(.42,.04,.42,0,.38,0); B(.42,.42,.04,0,.62,-.2); for(const a of [-.18,.18]) for(const b of [-.18,.18]) B(.035,.36,.035,a,.18,b);
    const m=new THREE.InstancedMesh(kit3.build(o),new THREE.MeshLambertMaterial({color:0x4a4f55}),Math.max(1,seats.length)); m.count=seats.length; seats.forEach((p,i)=>{ _E.set(0,p.h,0,'YXZ'); _Q.setFromEuler(_E); _P.set(p.x,p.y,p.z); _S.setScalar(1); _M.compose(_P,_Q,_S); m.setMatrixAt(i,_M); }); m.frustumCulled=false; m.visible=false; m.receiveShadow=true; scene.add(m); return m; })();
  let season=null, out=[];
  const dress=(x,z)=>{ const se=curSeason(); if(se===season) return; let all=true; for(const p of posts){ if(p.se===se) continue; if(x!=null&&Math.hypot(p.x-x,p.z-z)<90){ all=false; continue; } p.se=se; wardrobe.write(p.row,wardrobe.guard(9100+(p.row-ROW0+184)*13,{season:se,gate:p.gate})); } if(all) season=se; };      // a jacket in winter; changed only out of sight
  dress();
  return { posts, skipped, chair,
    // the guards near you, for the crowd to draw
    near(you,dt){ chair.visible=true; dress(you.x,you.z); out.length=0; for(const p of posts){ const d=Math.hypot(p.x-you.x,p.z-you.z); if(d>75) continue; const t=d<9&&d>.5?THREE.MathUtils.clamp(angDiff(p.h,Math.atan2(you.x-p.x,you.z-p.z)),-1.2,1.2):0; p.look+=(t-p.look)*Math.min(1,dt*2.5); p.d=d; out.push(p); }
      if(out.length>10){ out.sort((a,b)=>a.d-b.d); out.length=10; } return out; },
    hide(){ chair.visible=false; } };
})();
crowd.guards=guards;      // for the tests
