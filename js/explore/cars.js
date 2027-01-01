// Explorer: the shape of a parked car. A small hatchback in two parts: painted metal, and everything that isn't (glass, tyres, lamps).
/* ================= EXPLORER · CARS ================= */
function carShapes(){
  const P=[[],[]], N=[[],[]], K=[];                                                       // 0 paint, 1 the rest (with its own colours)
  const put=(k,g,col)=>{ g=g.index?g.toNonIndexed():g; P[k].push(...g.attributes.position.array); N[k].push(...g.attributes.normal.array); if(k){ const c=C(col); for(let i=0;i<g.attributes.position.count;i++) K.push(c.r,c.g,c.b); } };
  const box=(k,x,y,z,w,h,d,col,rx=0)=>{ const g=new THREE.BoxGeometry(w,h,d); g.rotateX(rx); g.translate(x,y,z); put(k,g,col); };
  // side outline (z forward, y up) pulled out to the car's width
  const side=(k,pts,w,bev,col)=>{ const s=new THREE.Shape(pts.map(p=>new THREE.Vector2(p[0],p[1]))), g=new THREE.ExtrudeGeometry(s,{depth:w-2*bev,bevelEnabled:bev>0,bevelThickness:bev,bevelSize:bev,bevelOffset:-bev,bevelSegments:1,curveSegments:1}); g.translate(0,0,-(w-2*bev)/2); g.rotateY(-Math.PI/2); put(k,g,col); };
  const arch=z=>[0,1,2,3,4].map(i=>{ const a=Math.PI*i/4; return [z-Math.cos(a)*.38,.30+Math.sin(a)*.36]; }), zf=1.28, zr=-1.28;
  side(0,[[-2.0,.34],...arch(zr).map(([z,y])=>[z,y]),...arch(zf),[2.0,.34],[2.07,.55],[1.98,.78],[1.05,.97],[-1.86,1.0],[-2.05,.80]],1.72,.07);
  // glasshouse: wider at the bottom than at the roof
  const loft=(k,a,b,col)=>{ const q=[], V=(r,sx,z)=>[sx*r.w/2,r.y,z], A=[V(a,-1,a.z0),V(a,1,a.z0),V(a,1,a.z1),V(a,-1,a.z1)], B=[V(b,-1,b.z0),V(b,1,b.z0),V(b,1,b.z1),V(b,-1,b.z1)]; for(let i=0;i<4;i++){ const j=(i+1)%4; q.push(...A[i],...B[j],...A[j],...A[i],...B[i],...B[j]); } q.push(...B[0],...B[2],...B[1],...B[0],...B[3],...B[2]);
    const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(q,3)); g.computeVertexNormals(); put(k,g,col); };
  loft(1,{w:1.54,y:.96,z0:-1.84,z1:1.02},{w:1.22,y:1.44,z0:-1.50,z1:.22},'#1d262d'); loft(0,{w:1.25,y:1.43,z0:-1.54,z1:.26},{w:1.10,y:1.50,z0:-1.38,z1:.08});
  for(const s of [1,-1]) for(const [z0,z1,t] of [[1.02,.22,.06],[-.42,-.40,.07],[-1.80,-1.49,.10]]){ const a=new THREE.Vector3(s*.765,.96,z0), b=new THREE.Vector3(s*.615,1.45,z1), g=new THREE.BoxGeometry(.05,a.distanceTo(b),t); g.applyMatrix4(new THREE.Matrix4().compose(a.clone().add(b).multiplyScalar(.5),new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),b.sub(a).normalize()),new THREE.Vector3(1,1,1))); put(0,g); }
  for(const s of [1,-1]){ for(const z of [zf,zr]){ for(const [r,w,x,c] of [[.30,.19,.75,'#17181a'],[.18,.02,.85,'#a9adb2']]){ const g=new THREE.CylinderGeometry(r,r,w,10); g.rotateZ(Math.PI/2); g.translate(s*x,.30,z); put(1,g,c); } }
    box(1,s*.62,.72,1.98,.34,.13,.12,'#e8edf0',-.25); box(1,s*.70,.80,-2.0,.22,.20,.10,'#a3161a'); box(0,s*.88,1.02,.78,.16,.11,.09); box(1,s*.862,.62,-.1,.012,.03,1.9,'#22262a'); }
  box(1,0,.43,2.03,1.3,.14,.08,'#1b1e21'); box(1,0,.42,-2.03,1.3,.12,.08,'#1b1e21'); box(1,0,.56,2.07,.46,.1,.03,'#f2f2ee'); box(1,0,.62,-2.06,.46,.1,.03,'#f2f2ee'); box(1,0,.34,0,1.5,.16,3.6,'#101113');
  return P.map((p,k)=>{ const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(p,3)); g.setAttribute('normal',new THREE.Float32BufferAttribute(N[k],3)); if(k) g.setAttribute('color',new THREE.Float32BufferAttribute(K,3)); return g; }); }
