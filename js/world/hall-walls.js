// The brick boundary walls around the halls and the academic area: brick bays with short stretches of black railing between pillars, open only at the gates.
// To add a hall: a point inside its grounds (the outline comes from the 'resid' areas in campus.json) and its gates as [x, z, width].
// Wall seen in Aman's photos 05 and 08 (reference/NOTES.md). The gates themselves are a plain guess until there are photos of them.
/* ================= HALL BOUNDARY WALLS ================= */
// notch: extra outline points after the outline point nearest to the first one, so that a shop in the wall opens to the road (Gupta Shake, from Aman).
const HALL_WALLS=[{n:'Hall 1',at:[-294,422],gates:[[-384.8,435.2,6.4,'Front Gate'],[-203.3,409.1,4.6,'Back Gate']],notch:[[-203,454.3],[-217.2,454.3],[-217.2,443.2],[-203.1,443.2]],pave:[[-199.5,444],[-199.5,453.5],[-210,453.5],[-210,444]],
  paths:[[-376.5,373.8,-376.5,498.4],[-376.5,373.8,-371.8,373.8],[-376.5,402.9,-371,402.9],[-376.5,469.8,-371.6,469.8],[-376.5,498.4,-368.6,498.4],[-203.3,409.1,-250.5,409.1],[-228,389.1,-228,475.9]], mapPaths:[[-384.8,435.2,-325.5,435.2]],
  // the front as in photos 10 to 13, only while walking: the drive, the round road, and a road on each side of the canteen to the office and the mess (Aman). [half width, points]
  front:[[2.9,[[-388,435.2],[-358.5,435.2]]],[2.3,Array.from({length:33},(_,i)=>[-345+12.2*Math.cos(i*Math.PI/16),434+12.2*Math.sin(i*Math.PI/16)])],[1.7,[[-341,422.2],[-334,414.8],[-328,413.6],[-293.2,413.6]]],[1.7,[[-341,445.8],[-334,449.8],[-328,450.6],[-293.2,450.6]]]], garden:[-345,434,9.4], room:[-383.2,441.6,3.4]},
  // Gates of the other halls: where a mapped road or path enters the grounds, or a mapped main entrance. [x, z, width, name, shut]
  {n:'Hall 2',at:[-480,300],gates:[[-402.3,308.7,6.4,'Front Gate']]},
  {n:'Hall 3',at:[-480,560],gates:[[-400.2,555.6,9,'Front Gate']],roads:1},
  {n:'Hall 4',at:[-300,700],gates:[[-386.1,698.6,8,'Front Gate']]},
  {n:'Hall 5',at:[-640,450],gates:[[-565.5,411.4,7,'Front Gate'],[-705,385,5,'Back Gate',1]],roads:1},      // the back connector road is always closed (js/ui/directions.js)
  {n:'Hall 7',at:[-650,720],gates:[[-582.9,765.9,7.4,'Front Gate']],roads:1},
  {n:'Hall 8',at:[-700,900],gates:[[-582.5,931.6,7,'Front Gate'],[-582.4,948.7,7,'Front Gate'],[-650.7,813.2,3.6,'Back Gate']],roads:1,keep:1},
  {n:'Hall 9',at:[-800,600],gates:[[-751,580,7,'Front Gate']],roads:1},
  {n:'Hall 10',at:[-800,750],gates:[[-747.7,797.2,7,'Front Gate']],roads:1,join:[-800,950]},      // Halls 10 and 11 share a lawn and a path: no wall between them
  {n:'Hall 11',at:[-800,950],gates:[[-747.2,898.8,7,'Front Gate']],roads:1,join:[-800,750],extra:[-750.8,848.5,-748.6,848.5]},
  {n:'Hall 12',at:[-720,240],gates:[[-713.9,325.4,6.4,'Front Gate']]},      // 12 and 13: in front of the entrance with the name board
  {n:'Hall 13',at:[-830,320],gates:[[-824.2,389,6.4,'Front Gate']]},
  {n:'Girls Hall 1',at:[-130,700],gates:[[-170.1,603.4,7,'Front Gate']]},
  {n:'Girls Hall 6',at:[0,920],gates:[[-118.5,851,5,'AB Gate'],[-17,967.5,6.4,'CD Gate']]}];
// The academic area, clockwise from Gate 3. {g:[x,z], d:[dx,dz]}: a gate that js/world/details.js has already built, with the direction of the wall through it.
// {g, d, w, shut:1}: a closed iron gate, where a road meets the wall but no gate is known. The line follows the roads round the campus map's five named gates
// and the north gate on 6th Avenue. South, east and south-west sides are quite sure; the north and west sides beyond Gates 4 and 5 are a guess.
const AREA_WALLS=[{n:'Academic area',line:[{g:[-273.4,315.8],d:[-1,0]},[-283,312],[-382,312],[-387.3,306],[-387.3,252],[-388.3,103],{g:[-397.8,100.1],d:[-1,0]},[-410,97.3],[-430,91.3],[-450,86.8],[-488,84],[-497,78],[-495,-60],[-486,-104],[-477,-126],[-461,-160],[-460,-181],[-478,-202],[-495,-300],[-495,-495],[-488,-499],
  {g:[-402.5,-498.4],d:[1,0]},[-393,-500],[-200,-506.8],{g:[-161.6,-508.3],d:[1,-.035],w:7.6,shut:1},[-149,-508.8],[-148.5,-393],[-40,-391],[-38,-336],[4,-288],[3,-222],[-3,-195],{g:[-3.1,-181.5],d:[0,1]},[4,-175],[30,-175],[45.5,-174.4],[52.6,-167],[54.6,-50],[55.3,20],{g:[55.5,33.9],d:[0,1]},[55.2,60],{g:[55.2,149.9],d:[0,1],w:5.4,shut:1},[55,291],[54.4,295.2],[40,307.9],[29,317.2],{g:[9.6,317.6],d:[-1,0]},[-4,312.35],[-263,312.35]]}];
// The blue cycle track of photo 05: on the academic side of IIT Kanpur Main Road, along this wall, from 6th Avenue to Gate 2 (Aman). Width and the exact line are a guess.
const BLUE_TRACK={w:2.2,lines:[[[-378,314.25],[-284,314.25]],[[-263,314.6],[-3,314.6]]]};
const hallWall=(()=>{ const bins=new Map(), brickG='hallwall', railG='hallrail', apronG=new Geo(), runs=[], leaves=[], aprons=[], rings=[], gates=[], fence=[], mapMeshes=[]; let sfx='';      // runs: straight pieces [ax,az,bx,bz]
  const BR=C('#b5482e'), CAP=C('#a8a091'), IRON=C('#1a1c1e'), H=1.9, T=.24, LOW=.85, DEEP=.5;      // goes into the ground, so that no light leaks under it
  // the walls are built in pieces of 160 m, so that only the ones in view are drawn
  const bin=(g,x,z)=>{ const k=g+sfx+'|'+Math.floor(x/160)+'|'+Math.floor(z/160); return bins.get(k)||bins.set(k,new Geo()).get(k); }, bar=(g,x,z,...a)=>box(bin(g,x,z),x,z,...a);
  const size=a=>Math.abs(signedArea(toPts(a.r[0]))), areaAt=([x,z])=>data.areas.filter(a=>a.t==='resid'&&pip(x,z,toPts(a.r[0]))).sort((a,b)=>size(a)-size(b))[0];      // the tightest outline
  for(const h of HALL_WALLS){ const area=areaAt(h.at); if(!area){ console.warn('no outline for the wall of '+h.n); continue; }
    const r=offRoads(h,toPts(area.r[0]).filter(p=>!h.gates.some(g=>Math.hypot(g[0]-p[0],g[1]-p[1])<3)));      // the map has an outline point at each gate: drop it, so that the gate lies inside one straight side
    if(h.notch){ const [nx,nz]=h.notch[0]; let at=0,best=1e9; r.forEach((a,i)=>{ const b=r[(i+1)%r.length], dx=b[0]-a[0],dz=b[1]-a[1],t=((nx-a[0])*dx+(nz-a[1])*dz)/(dx*dx+dz*dz||1), d=Math.abs((nx-a[0])*dz-(nz-a[1])*dx)/Math.hypot(dx,dz); if(t>0&&t<1&&d<best){ best=d; at=i; } });
      const a=r[at]; r.splice(at+1,0,...(Math.hypot(a[0]-nx,a[1]-nz)<Math.hypot(a[0]-h.notch.at(-1)[0],a[1]-h.notch.at(-1)[1])?h.notch:[...h.notch].reverse())); }
    if(h.pave) { aprons.push(h.pave); fillPoly(apronG,[h.pave],.11,C('#b3ab9a')); }
    rings.push({h,r}); r.forEach((a,i)=>side(a,r[(i+1)%r.length],r,h)); if(h.extra) side(h.extra.slice(0,2),h.extra.slice(2),r,{gates:[],raw:1}); }
  for(const h of AREA_WALLS){ const r=[]; for(const q of h.line){ if(!q.g){ r.push({p:q}); continue; } const [x,z]=q.g, l=Math.hypot(...q.d), dx=q.d[0]/l, dz=q.d[1]/l; let hw=(q.w||0)/2;
      if(!q.shut){ const wy=wayAt(x,z), nr=wy&&wy.d<6?{w:Math.max(3,wy.w)}:nearestRoad(x,z,25); hw=(nr?nr.w+2.6:6)/2+.65; }      // the pillars of details.js
      r.push({p:[x-dx*hw,z-dz*hw],gap:q},{p:[x+dx*hw,z+dz*hw]}); }
    const pts=r.map(q=>q.p), plain={gates:[],raw:1}; rings.push({h,r:pts}); r.forEach((q,i)=>{ const b=pts[(i+1)%pts.length]; if(!q.gap) side(q.p,b,pts,plain); else if(q.gap.shut) shutGate(q.p,b); else { const l=Math.hypot(b[0]-q.p[0],b[1]-q.p[1]), n=[-(b[1]-q.p[1])/l,(b[0]-q.p[0])/l], s=pip((q.p[0]+b[0])/2+n[0]*3,(q.p[1]+b[1])/2+n[1]*3,pts)?1:-1; gates.push({h,area:1,name:'Gate',a:q.p,b,n:[n[0]*s,n[1]*s]}); } }); }
  function shutGate(a,b){ const L=Math.hypot(b[0]-a[0],b[1]-a[1]), ux=(b[0]-a[0])/L, uz=(b[1]-a[1])/L, ang=Math.atan2(uz,ux), at=t=>[a[0]+ux*t,a[1]+uz*t]; runs.push([...a,...b]);
    for(const t of [0,L]){ bar(brickG,...at(t),.55,.55,-DEEP,2.45+DEEP,ang,BR); bar(railG,...at(t),.67,.67,2.45,.1,ang,CAP); }
    for(const y of [.3,1.15,2.05]) bar(railG,...at(L/2),L-.55,.05,y,.05,ang,IRON); for(let t=.36;t<L-.3;t+=.16) bar(railG,...at(t),.028,.028,.28,1.86,ang,IRON); bar(railG,...at(L/2),.1,.09,.28,1.9,ang,IRON); }
  function side(a,b,r,h){ const L=Math.hypot(b[0]-a[0],b[1]-a[1]); if(L<.5) return; const ux=(b[0]-a[0])/L, uz=(b[1]-a[1])/L, ang=Math.atan2(uz,ux), P=(t,o=0)=>[a[0]+ux*t-uz*o,a[1]+uz*t+ux*o];
      const inn=pip(...P(L/2,1),r)?1:-1;      // which side is inside
      const bx=(g,t,o,w,d,y,hh,col)=>{ const [x,z]=P(t,o); bar(g,x,z,w,d,y,hh,ang,col); }, pier=(t,w,hh,cap)=>{ bx(brickG,t,0,w,w,-DEEP,hh+DEEP,BR); if(cap) bx(railG,t,0,w+.12,w+.12,hh,.1,CAP); };
      const cuts=[]; for(const g of h.gates){ const [gx,gz,w]=g, t=(gx-a[0])*ux+(gz-a[1])*uz, o=Math.abs(-(gx-a[0])*uz+(gz-a[1])*ux); if(o<1.5&&t>0&&t<L) { cuts.push([t-w/2,t+w/2,g]); g.ns=Math.abs(ux)>Math.abs(uz); } } cuts.sort((p,q)=>p[0]-q[0]);
      // no wall where a building stands in the line, where the wall of the next hall already runs, or between halls that share their grounds
      const near=bInfo.filter(q=>q.outer.some(p=>Math.abs(p[0]-a[0]-ux*L/2)<L/2+60&&Math.abs(p[1]-a[1]-uz*L/2)<L/2+60)), ring=h.join&&toPts(areaAt(h.join).r[0]), by=p=>ring.some((q,k)=>toSeg(...p,[...q,...ring[(k+1)%ring.length]])[0]<4), other=ring&&by(a)&&by(b)&&ring, old=runs.filter(s=>s.h!==h), gaps=[];
      if(!h.raw) for(let t=.25,g=null;t<L;t+=.5){ const [x,z]=P(t), no=near.some(q=>pip(x,z,q.outer))||old.some(s=>toSeg(x,z,s)[0]<1)||(other&&other.some((p,k)=>toSeg(x,z,[...p,...other[(k+1)%other.length]])[0]<4)); if(!no) g=null; else if(g) g[1]=t+.25; else gaps.push(g=[t-.25,t+.25]); }
      let t0=0; for(const c of [...cuts,...gaps].sort((p,q)=>p[0]-q[0]).concat([[L,L]])){ const t1=c[0]; if(t1-t0<.4){ t0=Math.max(t0,c[1]); continue; } const n=Math.max(1,Math.round((t1-t0)/6.2)), s=(t1-t0)/n; runs.push(Object.assign([...P(t0),...P(t1)],{h}));
        for(let k=0;k<n;k++){ const u=t0+k*s, open=s>4?1.5:0, w=s-open, c0=cuts.find(c=>c[2][3]==='Front Gate'&&h.front); sfx=c0&&Math.abs(u+s/2-(c0[0]+c0[1])/2)<12?'0':''; if(sfx) fence.push([P(u),P(u+s)]);      // '0': only on the map; while walking js/explore/gates.js stands there
          if(k||t0===0) pier(u,.40,H+.1); bx(brickG,u+w/2,0,w,T,-DEEP,H+DEEP,BR);
          if(open){ const m=u+w+open/2; pier(u+w,.34,H+.04); bx(brickG,m,0,open,T,-DEEP,LOW+DEEP,BR); for(const y of [LOW+.12,H-.12]) bx(railG,m,0,open,.045,y,.045,IRON); for(let q=.1;q<open-.1;q+=.145) bx(railG,u+w+q+.05,0,.022,.022,LOW,H-LOW,IRON); } sfx=''; }
        t0=c[1]; }
      for(const c of cuts){ const w=c[1]-c[0]; if(c[2][4]){ shutGate(P(c[0]),P(c[1])); continue; } gates.push({h,name:c[2][3],a:P(c[0]),b:P(c[1]),n:[-uz*inn,ux*inn]}); sfx=h.front&&c[2][3]==='Front Gate'?'0':''; for(const t of c.slice(0,2)) pier(t,.55,2.45,1);
        for(const [t,d] of [[c[0],1],[c[1],-1]]){ const len=w/2-.3, an=ang+inn*d*1.45, lx=Math.cos(d>0?an:an+Math.PI), lz=Math.sin(d>0?an:an+Math.PI), [x0,z0]=P(t+d*.3,inn*.2), at=q=>[x0+lx*q,z0+lz*q], la=Math.atan2(lz,lx);      // gate leaves, standing open
          for(const y of [.14,1.05,1.95]) bar(railG,...at(len/2),len,.05,y,.05,la,IRON); for(let q=0;q<=len+.01;q+=len/Math.round(len/.16)) bar(railG,...at(q),.028,.028,.14,1.86,la,IRON); leaves.push([x0,z0,...at(len)]); } sfx='';
        if(roadAt(...P((c[0]+c[1])/2))) continue;      // a road already goes through
        const q=[P(c[0]+.3,-inn*(h.out||6)),P(c[1]-.3,-inn*(h.out||6)),P(c[1]-.3,inn*3),P(c[0]+.3,inn*3)], m=P((c[0]+c[1])/2); q[0]=toRoad(q[0],P(c[0]+.3)); q[1]=toRoad(q[1],P(c[1]-.3)); aprons.push(q); fillPoly(apronG,[q],.11,C('#b3ab9a')); } }
  // the outlines often run along the edge of a road: move each side inwards until it is clear of the pavement (and take its gates along)
  function offRoads(h,r){ if(h.keep) return r; const N=r.length, E=r.map((a,i)=>{ const b=r[(i+1)%N], L=Math.hypot(b[0]-a[0],b[1]-a[1]), ux=(b[0]-a[0])/L, uz=(b[1]-a[1])/L, s=pip((a[0]+b[0])/2-uz,(a[1]+b[1])/2+ux,r)?1:-1, nx=-uz*s, nz=ux*s, gs=h.gates.filter(g=>{ const t=(g[0]-a[0])*ux+(g[1]-a[1])*uz; return t>0&&t<L&&Math.abs((g[0]-a[0])*nx+(g[1]-a[1])*nz)<1.5; }); let best=1e9, d=0;
      const e=L>14?4:0; for(let q=0;q<=9;q+=.5){ let n=0; for(let t=e;t<=L-e;t+=1){ const x=a[0]+ux*t+nx*q, z=a[1]+uz*t+nz*q; if(gs.some(g=>Math.hypot(g[0]-x,g[1]-z)<g[2]/2+4+q)) continue; if(roadAt(x,z)||roadAt(x-nx*.4,z-nz*.4)) n++; if(q&&bInfo.some(b=>Math.abs(b.cx-x)<90&&Math.abs(b.cz-z)<90&&pip(x+nx*.5,z+nz*.5,b.outer))) n+=3; } if(n<best){ best=n; d=q; } if(!n) break; }
      for(const g of gs){ g[0]+=nx*d; g[1]+=nz*d; } return {ux,uz,nx,nz,d}; });
    return r.map((p,i)=>{ const A=E[(i+N-1)%N], B=E[i], k=A.nx*B.nz-A.nz*B.nx; if(!A.d&&!B.d) return p; if(Math.abs(k)<.35){ const m=Math.max(A.d,B.d); return [p[0]+(A.nx+B.nx)/2*m,p[1]+(A.nz+B.nz)/2*m]; }
      return [p[0]+(A.d*B.nz-B.d*A.nz)/k,p[1]+(B.d*A.nx-A.d*B.nx)/k]; }); }
  function toRoad(p,from){ for(let k=0;k<=40;k++){ const x=from[0]+(p[0]-from[0])*k/40, z=from[1]+(p[1]-from[1])*k/40; if(roadAt(x,z)&&k>4) return [x,z]; } return p; }
  const night=m=>{ m.onBeforeCompile=sh=>{ sh.uniforms.uDim=CATU.uDim; sh.fragmentShader='uniform float uDim;\n'+sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    diffuseColor.rgb*=mix(1.,clamp(.2/max(dot(diffuseColor.rgb,vec3(.2126,.7152,.0722)),.001),.32,1.),uDim);`); }; return m; };
  // box() makes its side faces inside out; turn round every triangle that faces against its own normal
  const outward=g=>{ const p=g.p, m=g.n; for(let i=0;i<p.length;i+=9){ const ax=p[i+3]-p[i],ay=p[i+4]-p[i+1],az=p[i+5]-p[i+2],bx=p[i+6]-p[i],by=p[i+7]-p[i+1],bz=p[i+8]-p[i+2];
    if((ay*bz-az*by)*m[i]+(az*bx-ax*bz)*m[i+1]+(ax*by-ay*bx)*m[i+2]<0) for(let k=0;k<3;k++){ const t=p[i+3+k]; p[i+3+k]=p[i+6+k]; p[i+6+k]=t; } } };
  const mats={}; for(const [k,g] of bins){ const n=k.split('|')[0]; outward(g); const m=new THREE.Mesh(g.build(),mats[n]||(mats[n]=night(new THREE.MeshLambertMaterial({vertexColors:true,shadowSide:THREE.DoubleSide})))); m.name=n; m.castShadow=m.receiveShadow=true; scene.add(m); if(n.endsWith('0')) mapMeshes.push(m); }
  const paths=HALL_WALLS.flatMap(h=>h.paths||[]); for(const [ax,az,bx,bz] of paths){ const l=Math.hypot(bx-ax,bz-az), ox=-(bz-az)/l*1.1, oz=(bx-ax)/l*1.1, ex=(bx-ax)/l*1.1, ez=(bz-az)/l*1.1, q=[[ax+ox-ex,az+oz-ez],[bx+ox+ex,bz+oz+ez],[bx-ox+ex,bz-oz+ez],[ax-ox-ex,az-oz-ez]]; aprons.push(q); fillPoly(apronG,[q],.11,C('#b3ab9a'));
    footways.push({pts:[[ax,az],[bx,bz]],w:2.2,t:'footway'}); }      // paths inside a hall; students use them too
  { const g=new Geo(); for(const [ax,az,bx,bz] of HALL_WALLS.flatMap(h=>h.mapPaths||[])){ const l=Math.hypot(bx-ax,bz-az), ox=-(bz-az)/l*1.1, oz=(bx-ax)/l*1.1; fillPoly(g,[[[ax+ox,az+oz],[bx+ox,bz+oz],[bx-ox,bz-oz],[ax-ox,az-oz]]],.11,C('#b3ab9a')); } mapOnly(addOverlay(g,null,4)); }      // on the map this path stays as it was
  const front=HALL_WALLS.flatMap(h=>h.front||[]); for(const [hw,pts] of front) footways.push({pts,w:hw*2,t:'footway',front:1});
  addOverlay(apronG,null,4);
  const blue=BLUE_TRACK.lines; { const g=new Geo(), w=BLUE_TRACK.w; for(const pts of blue){ ribbon(g,pts,w,.15,C('#4f7fb5'),false); dashes(g,pts,1.6,2.4,.1,.16,C('#e3c65a')); for(const s of [-1,1]) ribbon(g,pts.map(p=>[p[0],p[1]+s*(w/2-.12)]),.09,.16,C('#eceae2'),false); footways.push({pts,w,t:'cycleway',blue:1}); }
    mapOnly(addOverlay(g,null,8.2)); }
  // distance to the wall line, and the nearest point on it
  function toSeg(x,z,s){ const dx=s[2]-s[0],dz=s[3]-s[1],k=Math.max(0,Math.min(1,((x-s[0])*dx+(z-s[1])*dz)/(dx*dx+dz*dz||1))),px=s[0]+dx*k,pz=s[1]+dz*k; return [Math.hypot(x-px,z-pz),px,pz]; }
  const nearest=(x,z,list=runs)=>{ let best=[1e9,0,0]; for(const s of list){ const q=toSeg(x,z,s); if(q[0]<best[0]) best=q; } return best; };
  const hits=(ax,az,bx,bz)=>runs.find(s=>{ const d=(bx-ax)*(s[3]-s[1])-(bz-az)*(s[2]-s[0]); if(Math.abs(d)<1e-9) return false; const t=((s[0]-ax)*(s[3]-s[1])-(s[1]-az)*(s[2]-s[0]))/d, u=((s[0]-ax)*(bz-az)-(s[1]-az)*(bx-ax))/d; return t>0&&t<1&&u>0&&u<1; });
  return { runs, leaves, rings, gates, fence, mapMeshes, outward, nearest, blue, crosses:(...q)=>!!hits(...q),
    // the gates of the hall whose grounds hold this point, each a little way outside (for directions: there are no mapped paths inside)
    gatesAt(x,z){ const q=rings.find(q=>q.h.gates&&!q.h.roads&&pip(x,z,q.r)); if(!q) return null; const [cx,cz]=q.h.at; return q.h.gates.map(g=>{ const ex=!g.ns; return {n:g[3]||'gate',x:g[0]+(ex?Math.sign(g[0]-cx)*3:0),z:g[1]+(ex?0:Math.sign(g[1]-cz)*3)}; }); },
    // paths that run into a wall stop there, so that nobody walks or cycles through it
    cut(list){ const out=[]; for(const r of list){ let cur=[r.pts[0]], any=false; for(let i=1;i<r.pts.length;i++){ const a=r.pts[i-1], b=r.pts[i]; if(hits(a[0],a[1],b[0],b[1])){ any=true; if(cur.length>1) out.push({...r,pts:cur}); cur=[b]; } else cur.push(b); } if(!any) out.push(r); else if(cur.length>1) out.push({...r,pts:cur}); } return out; },
    // called once the trees are placed: keep trunks and bushes off the wall and out of the gateways (moved, never removed, so that the rest of the campus stays as it is)
    clear(trees,bushes){ for(const h of HALL_WALLS) for(const {0:gx,1:gz,2:w,ns} of h.gates) for(const t of trees){ const [A,B,gA,gB]=ns?[1,0,gz,gx]:[0,1,gx,gz]; if(Math.abs(t[A]-gA)<7&&Math.abs(t[B]-gB)<w/2+1.3) t[B]=gB+(t[B]<gB?-1:1)*(w/2+2.3); }
      for(const h of HALL_WALLS) if(h.pave){ const zs=h.pave.map(p=>p[1]), xs=h.pave.map(p=>p[0]), z0=Math.min(...zs), z1=Math.max(...zs); for(const t of [...trees,...bushes]) if(t[0]>Math.min(...xs)-1&&t[0]<Math.max(...xs)+1&&t[1]>z0-2&&t[1]<z1+2) t[1]=t[1]-z0<z1-t[1]?z0-3.5:z1+3.5; }      // and from in front of the shop
      for(const [list,min,on] of [[trees,2,paths],[bushes,2,paths],[trees,1.5,runs],[bushes,1.3,runs]]) for(const t of list){ if(list===bushes&&t[3]) continue; const [d,px,pz]=nearest(t[0],t[1],on); if(d<min){ const k=d>.01?min/d:0; t[0]=k?px+(t[0]-px)*k:px+min; t[1]=k?pz+(t[1]-pz)*k:pz; } }
      for(const [hw,pts] of front) for(const [list,m] of [[trees,.9],[bushes,1.2]]) for(const t of list){ const sg=pts.slice(1).map((p,i)=>[...pts[i],...p]), [d,px,pz]=nearest(t[0],t[1],sg); if(d<hw+m){ const k=d>.01?(hw+m)/d:0; t[0]=k?px+(t[0]-px)*k:px; t[1]=k?pz+(t[1]-pz)*k:pz+hw+m; } }
      for(const h of HALL_WALLS) if(h.room) for(const list of [trees,bushes]) for(const t of list){ const [x,z,r]=h.room, d=Math.hypot(t[0]-x,t[1]-z); if(d<r){ t[0]=x+(t[0]-x)/(d||1)*r; t[1]=z+(t[1]-z)/(d||1)*r; } }      // and off the guard room
      for(const [[x0,z0],[x1]] of blue) for(const [list,d] of [[trees,2.4],[bushes,2.9]]) for(const t of list) if(t[0]>x0-1&&t[0]<x1+1&&Math.abs(t[1]-z0)<d) t[1]=z0+d;      // trees stand on the grass between the cycle track and the road
      const s0=surfAt; surfAt=(x,z)=>s0(x,z)||(aprons.some(q=>pip(x,z,q))?4:0); } };      // no grass on the paved gateway
})();
