// Explorer: only what is in view is drawn while walking. The map view draws all walls, all roofs and all solids of the campus as three big meshes. While walking, the same
// triangles are drawn in squares of 160 m instead, so that the squares behind you, and those the sun's shadow picture does not reach, are skipped. Both share one copy of the data.
/* ================= EXPLORER · TILES ================= */
const WALL_FAR=700;                       // a boundary wall is less than 2 pixels high there
const RAIL_FAR=120;                       // the bars of the railings are 2 cm thick: nothing of them is left on the screen further away
const tiles=(()=>{ const SIZE=160, whole=[], own=[], limited=[];      // whole: the map's meshes. own: their tiles. limited: [mesh, x, z, radius, how far away it is drawn]
  const keyOf=(x,z)=>Math.floor(x/SIZE)*4096+Math.floor(z/SIZE), put=(m,far)=>{ m.visible=false; m.matrixAutoUpdate=false; scene.add(m); own.push(m); const c=(m.isInstancedMesh?m:m.geometry).boundingSphere; if(far<1e5) limited.push([m,c.center.x,c.center.z,c.radius,far]); };
  const like=(m,o)=>Object.assign(m,{castShadow:o.castShadow,receiveShadow:o.receiveShadow,renderOrder:o.renderOrder,name:o.name});
  // sort the triangles by square, then give each square its own piece of the same buffers
  function split(o,far=1e6,skip=[]){ const g=o.geometry, P=g.attributes.position.array, n=P.length/9, bins=new Map(), gone=new Uint8Array(n); if(hallBlocks) for(const [a,b] of skip) gone.fill(1,a,b);      // skip: triangles that only the map view shows
    for(let i=0,q=0;i<n;i++,q+=9){ const k=gone[i]?'hid':keyOf((P[q]+P[q+3]+P[q+6])/3,(P[q+2]+P[q+5]+P[q+8])/3); let b=bins.get(k); if(!b) bins.set(k,b=[]); b.push(i); }
    const hid=bins.get('hid'); bins.delete('hid'); const parts=[...bins.values(),...(hid?[hid]:[])], src={}; for(const k in g.attributes) src[k]=g.attributes[k];
    for(const k in src){ const a=src[k], s=a.itemSize*3, from=a.array, to=new from.constructor(from.length); let w=0; for(const b of parts) for(const i of b){ const r=i*s; for(let q=0;q<s;q++) to[w++]=from[r+q]; } g.setAttribute(k,new THREE.BufferAttribute(to,a.itemSize,a.normalized)); }
    const A=g.attributes.position.array, box3=new THREE.Box3(), v=new THREE.Vector3(); let at=0;
    for(const b of parts){ if(b===hid) break; const t=new THREE.BufferGeometry(), c=b.length*3; for(const k in g.attributes) t.setAttribute(k,g.attributes[k]); t.setDrawRange(at,c);
      box3.makeEmpty(); for(let i=at;i<at+c;i++) box3.expandByPoint(v.fromArray(A,i*3)); t.boundingBox=box3.clone(); t.boundingSphere=box3.getBoundingSphere(new THREE.Sphere()); at+=c; put(like(new THREE.Mesh(t,o.material),o),far); }
    whole.push(o); }
  // many copies of one thing that never move: cars, lamp posts, solar panels
  function splitCopies(o,far=1e6){ const M=o.instanceMatrix.array, K=o.instanceColor?.array, bins=new Map(); for(let i=0;i<o.count;i++){ const k=keyOf(M[i*16+12],M[i*16+14]); let b=bins.get(k); if(!b) bins.set(k,b=[]); b.push(i); }
    for(const b of bins.values()){ const m=like(new THREE.InstancedMesh(o.geometry,o.material,b.length),o); if(K) m.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(b.length*3),3);
      b.forEach((i,j)=>{ m.instanceMatrix.array.set(M.subarray(i*16,i*16+16),j*16); if(K) m.instanceColor.array.set(K.subarray(i*3,i*3+3),j*3); }); m.computeBoundingSphere(); put(m,far); }
    whole.push(o); }
  split(walls,1e6,walkSkip.walls); split(roofs,1e6,walkSkip.roofs); split(scene.getObjectByName('solids'),1e6,walkSkip.dg); for(const k of ['glowW','glowS','glowF']){ const o=scene.getObjectByName(k); if(o) split(o,k==='glowW'?1e6:600,walkSkip[k]); }
  if(hallBlocks) split(hallBlocks.mesh);
  const copies=[]; scene.traverse(o=>{ if(o.isInstancedMesh&&o.userData.far) copies.push(o); else if(o.name==='hallrail') limited.push([o,o.geometry.boundingSphere.center.x,o.geometry.boundingSphere.center.z,o.geometry.boundingSphere.radius,RAIL_FAR]); else if(o.name==='hallwall') limited.push([o,o.geometry.boundingSphere.center.x,o.geometry.boundingSphere.center.z,o.geometry.boundingSphere.radius,WALL_FAR]); }); for(const o of copies) splitCopies(o,o.userData.far);
  // power, water and radio towers: about 75 small pieces on the map. While walking, all pieces of one colour are drawn as one
  { const same=new Map(), mats=[steelMat,towerMat,tankMat,redMat,whiteMat,stoneMat]; scene.updateMatrixWorld(true); scene.traverse(o=>{ if(!o.isMesh||o.isInstancedMesh||!mats.includes(o.material)) return; const k=mats.indexOf(o.material)+(o.receiveShadow?'r':''); (same.get(k)||same.set(k,[]).get(k)).push(o); });
    for(const list of same.values()){ if(list.length<2) continue; const p=[],n=[]; for(const o of list){ const g=(o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()).applyMatrix4(o.matrixWorld); for(const v of g.attributes.position.array) p.push(v); for(const v of g.attributes.normal.array) n.push(v); whole.push(o); }
      const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(p,3)); g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3)); g.computeBoundingSphere(); put(like(new THREE.Mesh(g,list[0].material),list[0]),1e6); } }
  let lx=1e9, lz=1e9;
  return { own, show(on){ gateWork.show(on); mess.show(on); for(const m of whole) m.visible=!on; for(const m of own) m.visible=on; if(!on) for(const q of limited) if(!own.includes(q[0])) q[0].visible=true; lx=1e9; },
    step(x,z){ if(Math.hypot(x-lx,z-lz)<15) return; lx=x; lz=z; gateWork.step(x,z); mess.step(x,z); for(const [m,cx,cz,r,far] of limited) m.visible=Math.hypot(cx-x,cz-z)<far+r; } };
})();
