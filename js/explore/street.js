// Explorer: the streets at walking height. While walking, the flat road layers of the map are replaced by tiles near the player: asphalt with a broken edge and a
// gutter, a raised footpath with a kerb along the main roads, plain lanes with earth at the sides, paths, and the blue cycle track. How they look is in surfaces.js.
// It also draws the picture of dusty and worn ground, and makes every ground layer shade only the pixels that stay visible. The map view keeps its own layers.
/* ================= EXPLORER · STREETS ================= */
// Main roads have footpaths (photos 04 and 06). Which roads count as main is a guess: the named avenues and the roads that join them. Unnamed ones by their first point.
const MAIN_ROADS=/^((4th|5th|6th) Avenue|62nd Street|IIT Kanpur Main Road|Shopping Centre Road|Hall 7 Hall 8 Road|Hall 4 - Hall 7 Cross|New SAC Road)$/, MAIN_FROM=[[-396.2,383.2],[68.1,587.7],[-190.4,587.8]];
const street=(()=>{ if(!GT) return null;
  const FW=1.8, LANE_Y=.05, TOP=.15, PATH_Y=.04, TILE=256, CELL=16;      // footpath width; heights in metres
  const inMap=(x,z)=>x>GM.x+20&&x<GM.x+GM.N-20&&z>GM.z+20&&z<GM.z+GM.N-20;
  // the academic side of Main Road has the cycle track and grass in place of a footpath (photo 05)
  const noPath=(x,z)=>x>-276&&x<2&&z<320.5&&z>311;
  const roads=vehicular.map((v,i)=>({...v,id:i+1,hw:v.w/2,main:v.w>=6.5&&v.t!=='runway'&&v.t!=='taxiway'&&(MAIN_ROADS.test(v.n||'')||MAIN_FROM.some(m=>Math.hypot(m[0]-v.pts[0][0],m[1]-v.pts[0][1])<1))&&v.pts.every(p=>inMap(...p))}));
  const ways=footways.map((f,i)=>({...f,id:i+1,hw:f.w/2}));
  const key=(i,j)=>(i+512)*2048+j+512;
  const index=list=>{ const G=new Map(); for(const r of list) for(let i=1;i<r.pts.length;i++){ const a=r.pts[i-1], b=r.pts[i], l=Math.hypot(b[0]-a[0],b[1]-a[1]); if(l<.01) continue; const s={ax:a[0],az:a[1],dx:(b[0]-a[0])/l,dz:(b[1]-a[1])/l,l,hw:r.hw,r}, pad=r.hw+3.2;
      for(let u=Math.floor((Math.min(a[0],b[0])-pad)/CELL);u<=Math.floor((Math.max(a[0],b[0])+pad)/CELL);u++) for(let v=Math.floor((Math.min(a[1],b[1])-pad)/CELL);v<=Math.floor((Math.max(a[1],b[1])+pad)/CELL);v++){ const k=key(u,v), q=G.get(k); if(q) q.push(s); else G.set(k,[s]); } } return G; };
  const RG=index(roads), WG=index(ways), NONE=[], cellOf=(G,x,z)=>G.get(key(Math.floor(x/CELL),Math.floor(z/CELL)))||NONE;
  const dist=(s,x,z)=>{ const ex=x-s.ax, ez=z-s.az, k=Math.max(0,Math.min(s.l,ex*s.dx+ez*s.dz)); return Math.hypot(ex-s.dx*k,ez-s.dz*k); };
  // what is underfoot: 2 asphalt, 3 raised footpath, 1 path, 0 something else
  const at=(x,z)=>{ let o=0; for(const s of cellOf(RG,x,z)){ const e=dist(s,x,z)-s.hw; if(e<=0) return 2; if(s.r.main&&e<FW&&!noPath(x,z)) o=3; } if(!o) for(const s of cellOf(WG,x,z)) if(dist(s,x,z)<s.hw) return 1; return o; };
  // is this point on another road than r? A road that simply carries on in the same direction does not count
  const joins=(G,r,x,z,dx,dz,m)=>{ for(const s of cellOf(G,x,z)){ if(s.r===r) continue; const par=Math.abs(dx*s.dz-dz*s.dx)<.4; if(dist(s,x,z)<s.hw+(par?-.5:m)) return 1; } return 0; };
  // --- tiles
  const bins=new Map(), bin=(kind,x,z)=>{ const k=kind+'|'+Math.floor(x/TILE)+'|'+Math.floor(z/TILE); let b=bins.get(k); if(!b) bins.set(k,b={p:[],n:[],r:[],j:[]}); return b; };
  const put=(b,q,y,n,R,jl,jr)=>{ for(const i of [0,1,2,0,2,3]){ b.p.push(q[i][0],y[i],q[i][1]); b.n.push(...n); b.r.push(...R[i]); b.j.push(jl,jr); } };
  const UPN=[0,1,0], lerp=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
  // cut a line into pieces along which nothing changes. test: what is there, as a number, every metre
  function pieces(pts,fine,test){ const out=[]; let s=0; for(let i=1;i<pts.length;i++){ const a=pts[i-1], b=pts[i], l=Math.hypot(b[0]-a[0],b[1]-a[1]); if(l<.01) continue; const n=fine?Math.max(1,Math.round(l)):1, dx=(b[0]-a[0])/l, dz=(b[1]-a[1])/l; let t0=0,f0=null;
      for(let k=0;k<=n;k++){ const f=k<n?test(a[0]+(b[0]-a[0])*(k+.5)/n,a[1]+(b[1]-a[1])*(k+.5)/n,dx,dz):-1; if(f===f0) continue; if(f0!==null) out.push({i:i-1,t0,t1:k/n,f:f0,s0:s+l*t0,s1:s+l*k/n,dx,dz}); t0=k/n; f0=f; } s+=l; } return out; }
  for(const r of roads){ const h=r.hw, [L,Q]=offsets(r.pts,h), fine=inMap(...r.pts[0]), seed=r.main?1+(r.id%97)/100:0;
    const P=pieces(r.pts,fine,(x,z,dx,dz)=>{ let f=0; if(joins(RG,r,x-dz*h,z+dx*h,dx,dz,.25)) f|=1; if(joins(RG,r,x+dz*h,z-dx*h,dx,dz,.25)) f|=2;
      if(r.main){ const o=h+.9; for(const [s,b] of [[1,4],[-1,8]]){ const px=x-dz*o*s, pz=z+dx*o*s; if(joins(RG,r,px,pz,dx,dz,.1)) f|=b; else if(noPath(px,pz)) f|=b*4; } } return f; });
    P.forEach((q,n)=>{ const a=lerp(L[q.i],L[q.i+1],q.t0), b=lerp(Q[q.i],Q[q.i+1],q.t0), c=lerp(Q[q.i],Q[q.i+1],q.t1), d=lerp(L[q.i],L[q.i+1],q.t1), B=bin(r.main?'main':'lane',(a[0]+c[0])/2,(a[1]+c[1])/2);
      put(B,[a,b,c,d],[LANE_Y,LANE_Y,LANE_Y,LANE_Y],UPN,[[h,h,q.s0,seed],[-h,h,q.s0,seed],[-h,h,q.s1,seed],[h,h,q.s1,seed]],q.f&1,q.f>>1&1); });
    if(!r.main) continue;
    for(const sd of [1,-1]){ const no=sd>0?4:8; for(const [narrow,W] of [[0,FW],[1,.14]]){ const I=sd>0?L:Q, O=offsets(r.pts,h+W)[sd>0?0:1];
        const use=P.map(q=>!(q.f&no)&&(!!(q.f&no*4)===!!narrow)); P.forEach((q,n)=>{ if(!use[n]) return; const a=lerp(I[q.i],I[q.i+1],q.t0), b=lerp(O[q.i],O[q.i+1],q.t0), c=lerp(O[q.i],O[q.i+1],q.t1), d=lerp(I[q.i],I[q.i+1],q.t1), B=bin('slab',(a[0]+c[0])/2,(a[1]+c[1])/2), nx=-q.dz*sd, nz=q.dx*sd;
          const R=(o,s)=>[o,W,s,0], face=(u,v,n3,ou,ov,y0)=>put(B,[u,v,v,u],[y0,y0,TOP,TOP],n3,[R(ou,ou===ov?q.s0:0),R(ov,ou===ov?q.s1:0),R(ov,ou===ov?q.s1:0),R(ou,ou===ov?q.s0:0)],0,0);
          put(B,[a,b,c,d],[TOP,TOP,TOP,TOP],UPN,[R(0,q.s0),R(W,q.s0),R(W,q.s1),R(0,q.s1)],0,0);
          face(a,d,[-nx,0,-nz],0,0,LANE_Y-.03); face(b,c,[nx,0,nz],W,W,-.05);
          if(!use[n-1]) face(a,b,[-q.dx,0,-q.dz],0,.1,-.02); if(!use[n+1]) face(d,c,[q.dx,0,q.dz],0,.1,-.02); }); } } }
  for(const f of ways){ const h=f.hw, kind=f.blue?3:f.t==='track'||f.t==='path'?1:0, fine=inMap(...f.pts[0]), [L,Q]=offsets(f.pts,h);
    const P=pieces(f.pts,fine,(x,z,dx,dz)=>{ if(at(x,z)>1) return 4; if(!f.blue&&f.t==='cycleway'&&x>-142&&x<-34&&z>311.5&&z<318.5) return 4;      // the map's own, wandering line of the cycle track
      if(cellOf(RG,x,z).some(s=>s.r.main&&Math.abs(dx*s.dz-dz*s.dx)<.3&&dist(s,x,z)<s.hw+3)) return 4;                     // the footpath beside a main road is already there
      return joins(WG,f,x-dz*h,z+dx*h,dx,dz,.1)|joins(WG,f,x+dz*h,z-dx*h,dx,dz,.1)<<1; });
    for(const q of P){ if(q.f&4) continue; const a=lerp(L[q.i],L[q.i+1],q.t0), b=lerp(Q[q.i],Q[q.i+1],q.t0), c=lerp(Q[q.i],Q[q.i+1],q.t1), d=lerp(L[q.i],L[q.i+1],q.t1);
      put(bin(kind===3?'blue':'path',(a[0]+c[0])/2,(a[1]+c[1])/2),[a,b,c,d],[PATH_Y,PATH_Y,PATH_Y,PATH_Y],UPN,[[h,h,q.s0,kind],[-h,h,q.s0,kind],[-h,h,q.s1,kind],[h,h,q.s1,kind]],q.f&1,q.f>>1&1); } }
  const KINDS={slab:[SLAB2,.800,300],main:[ASPH2,.810,800],lane:[ASPH2,.815,480],blue:[PATH2,.818,300],path:[PATH2,.820,280]}, mats={}, tiles=[], group=new THREE.Group(); group.visible=false; scene.add(group);      // look, drawing order, how far away it is drawn
  for(const k in KINDS){ const m=mats[k]=new THREE.MeshLambertMaterial({depthWrite:false,side:k==='slab'?THREE.DoubleSide:THREE.FrontSide});
    m.onBeforeCompile=sh=>{ sh.vertexShader='attribute vec4 aR; attribute vec2 aJ; varying vec4 vR; varying vec2 vJ;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vR=aR; vJ=aJ;'); sh.fragmentShader='varying vec4 vR; varying vec2 vJ;\n'+sh.fragmentShader; };
    exPatch(m,k==='lane'?'main2':k==='blue'?'path2':k+'2',KINDS[k][0],WET2); }
  for(const [k,b] of bins){ const kind=k.split('|')[0], p=b.p, n=b.n; for(let i=0;i<p.length;i+=9){ const ux=p[i+3]-p[i],uy=p[i+4]-p[i+1],uz=p[i+5]-p[i+2],vx=p[i+6]-p[i],vy=p[i+7]-p[i+1],vz=p[i+8]-p[i+2];      // turn every triangle to face its normal
      if((uy*vz-uz*vy)*n[i]+(uz*vx-ux*vz)*n[i+1]+(ux*vy-uy*vx)*n[i+2]<0) for(const [A,s] of [[p,3],[b.r,4],[b.j,2]]) for(let q=0;q<s;q++){ const o=i/3*s, t=A[o+s+q]; A[o+s+q]=A[o+2*s+q]; A[o+2*s+q]=t; } }
    const g=new THREE.BufferGeometry(); for(const [name,A,s] of [['position',p,3],['normal',n,3],['aR',b.r,4],['aJ',b.j,2]]) g.setAttribute(name,new THREE.Float32BufferAttribute(A,s)); g.computeBoundingSphere();
    const m=new THREE.Mesh(g,mats[kind]); m.receiveShadow=true; m.renderOrder=KINDS[kind][1]; group.add(m); const c=g.boundingSphere; tiles.push([m,c.center.x,c.center.z,c.radius,KINDS[kind][2]]); }
  // --- the picture of the ground, 1 m to a pixel. Red: dust along hard edges. Green: short cuts worn by feet. Blue: leaves under trees
  { const c=document.createElement('canvas'), N=GM.N; c.width=c.height=N; const x=c.getContext('2d',{willReadFrequently:true}); x.fillStyle='#000'; x.fillRect(0,0,N,N); x.globalCompositeOperation='lighten'; x.lineCap='round'; x.lineJoin='round'; x.translate(-GM.x,-GM.z);
    const trace=(pts,close)=>{ x.beginPath(); pts.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1])); if(close) x.closePath(); }, edge=(w,soft,r=255)=>{ for(const [d,k] of [[soft*2,.42],[soft,.75],[0,1]]){ x.lineWidth=w+d; x.strokeStyle=`rgb(${r*k|0},0,0)`; x.stroke(); } };
    for(const r of roads){ trace(r.pts); edge(r.w+(r.main?2*FW+.7:1.8),1.2); } for(const f of ways){ trace(f.pts); edge(f.w+.5,1.0); }
    for(const a of data.areas) if(/^(parking|apron|retail|solar|pitch:(basketball|tennis|volleyball|badminton|squash|roller_skating))$/.test(a.t)) for(const r of a.r){ trace(toPts(r),1); edge(1,1.1); }
    for(const b of bInfo){ trace(b.outer,1); edge(1.1,.9,215); } for(const s of hallWall.runs){ trace([[s[0],s[1]],[s[2],s[3]]]); edge(1.2,.9,225); }
    x.globalCompositeOperation='multiply'; x.fillStyle='#8c8c8c'; for(const [[a,z],[b]] of hallWall.blue) if(z>314.4) x.fillRect(a,z+1.5,b-a,2.2); x.globalCompositeOperation='lighten';      // grass beside the cycle track
    // short cuts: across the corner wherever a path or lane leaves another one, for about half of the corners
    const worn=(a,b,k)=>{ const mx=(a[0]+b[0])/2+(hash2(a[0]*9|0,a[1]*9|0)-.5)*2, mz=(a[1]+b[1])/2+(hash2(b[1]*9|0,b[0]*9|0)-.5)*2; for(const [w,v] of [[2.6,90],[1.5,175],[.8,255]]){ x.lineWidth=w; x.strokeStyle=`rgb(0,${v*k|0},0)`; x.beginPath(); x.moveTo(...a); x.quadraticCurveTo(mx,mz,...b); x.stroke(); } };
    for(const r of [...ways,...roads.filter(q=>!q.main)]) for(const [i,n] of [[0,1],[r.pts.length-1,r.pts.length-2]]){ const p=r.pts[i], q=r.pts[n], l=Math.hypot(q[0]-p[0],q[1]-p[1]); if(!inMap(...p)||l<4) continue; const ux=(q[0]-p[0])/l, uz=(q[1]-p[1])/l, s=cellOf(RG,...p).find(s=>s.r.pts!==r.pts&&dist(s,...p)<1.5&&Math.abs(ux*s.dz-uz*s.dx)>.6); if(!s) continue;
      for(const sd of [1,-1]){ const h=hash2(p[0]*7+sd*31|0,p[1]*7|0); if(h<.5) continue; const d=s.hw+2+h*5, e=s.hw+5+h*6; worn([p[0]+ux*Math.min(e,l),p[1]+uz*Math.min(e,l)],[p[0]+s.dx*d*sd+ux*s.hw,p[1]+s.dz*d*sd+uz*s.hw],.95); } }
    for(const l of labels) if(/^(Girls )?Hall \d+$/.test(l.name)){ const near=treeKit.trees.filter(t=>Math.hypot(t.x-l.x,t.z-l.z)<70); for(let i=3;i<near.length;i+=7) worn([near[i-3].x+1.5,near[i-3].z],[near[i].x,near[i].z+1.5],.8); }      // and a few lines across the hall lawns
    for(const t of treeKit.trees) for(const [q,v] of [[3.6,80],[2.5,150],[1.4,210]]){ if(!inMap(t.x,t.z)) break; x.fillStyle=`rgb(${q<2?120:0},0,${v})`; x.beginPath(); x.arc(t.x,t.z,q*t.s*(t.type===1?.55:1),0,6.3); x.fill(); }
    GM.data=new Uint8Array(x.getImageData(0,0,N,N).data.buffer); const t=new THREE.DataTexture(GM.data,N,N,THREE.RGBAFormat); t.magFilter=THREE.LinearFilter; t.minFilter=THREE.LinearMipmapLinearFilter; t.generateMipmaps=true; t.needsUpdate=true; GU.tMap.value=t; }
  // --- drawing order while walking: the top layer first, marking its pixels (stencil bit 128), so that what lies under it is never shaded. The sky comes last
  const layers=[]; let rw=null; scene.traverse(o=>{ if(!o.isMesh||o.isInstancedMesh||o.parent===group) return; if(o.renderOrder===12.1&&o.layers.mask===8){ rw=o; o.visible=false; o.layers.set(0); } const m=o.material; if(o===groundMesh) layers.push([o,o.renderOrder]); else if(m.depthWrite===false&&!m.transparent&&o.renderOrder>=1&&o.renderOrder<=12.2){ if(!o.geometry.boundingBox) o.geometry.computeBoundingBox(); if(o.geometry.boundingBox.max.y<.6) layers.push([o,o.renderOrder]); } });
  // inside one layer the map paints later shapes over earlier ones (a court's blue over its green), so while walking their triangles go in backwards too
  const back=new Map(); for(const [o] of layers) if(o!==groundMesh&&!o.geometry.index){ const n=o.geometry.attributes.position.count, I=new Uint32Array(n); for(let i=0;i<n;i+=3){ I[i]=n-3-i; I[i+1]=n-2-i; I[i+2]=n-1-i; } back.set(o,new THREE.BufferAttribute(I,1)); }
  const once=(m,on,mark=true)=>Object.assign(m,{stencilWrite:on,stencilRef:128,stencilFuncMask:128,stencilWriteMask:128,stencilFunc:THREE.NotEqualStencilFunc,stencilZPass:mark?THREE.ReplaceStencilOp:THREE.KeepStencilOp});
  for(const k in mats) once(mats[k],true);
  let lx=1e9, lz=1e9;
  // the nearest road edge within 3 m: how far, and the piece of road
  const edge=(x,z)=>{ let e=9, s=null; for(const q of cellOf(RG,x,z)){ const d=dist(q,x,z)-q.hw; if(d<e){ e=d; s=q; } } return {e,s}; };
  return { at, tiles, joins, roads, edge, inMap, y:(x,z)=>[0,PATH_Y,LANE_Y,TOP][at(x,z)],
    show(on){ group.visible=on; lx=1e9; for(const [o,r] of layers){ o.renderOrder=on?.9-r/100:r; once(o.material,on); if(back.has(o)) o.geometry.setIndex(on?back.get(o):null); if(o.userData.mapOnly) o.visible=!on; } if(rw) rw.visible=on; sky.renderOrder=on?.95:-10; once(skyMat,on,false); },
    step(x,z){ if(Math.hypot(x-lx,z-lz)<15) return; lx=x; lz=z; for(const [m,cx,cz,r,far] of tiles) m.visible=Math.hypot(cx-x,cz-z)<far+r; } };
})();
