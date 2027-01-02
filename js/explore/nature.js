// Explorer: trees, bushes and grass blades around the walker. Every tree of the map keeps its place; while walking it is drawn as one of the kinds in flora.js.
/* ================= EXPLORER · TREES AND GRASS ================= */
const GRASS_R=isCoarse?16:32;
const nature=(()=>{
  const nr=rng(77), f=(a,b)=>a+(b-a)*nr();
  const inst=(g,m,n)=>{ const o=new THREE.InstancedMesh(g,m,n); o.count=0; o.castShadow=o.receiveShadow=true; o.frustumCulled=false; o.visible=false; scene.add(o); return o; };
  // --- trees, three steps that melt into each other (the shader does it, so nothing jumps): all leaves up to LOD[1] metres, then a third of them, each bigger, and from LOD[2] to LOD[3]
  // a flat picture of the same tree takes over, up to FAR_R. The lists are made again every STEP_M metres, so each reaches that much further than it is seen
  const STEP_M=14, LOD=flora.LOD, FAR_R=700, near1=LOD[1]+STEP_M, near2=LOD[3]+STEP_M, far1=LOD[2]-STEP_M;
  const sets=Object.fromEntries(flora.NAMES.map(k=>[k,flora.KINDS[k].geo.map(g=>({full:new flora.Many(g.full,110,0),lite:new flora.Many(g.lite,isCoarse?120:330,0)}))])), farM=new flora.Far(10000);
  const simple=[...new Set(treeKit.trees.map(t=>t.mesh).filter(Boolean))];      // the map's trees: hidden while walking
  const BUSH_R=42, BUSH_FAR=380, bushM=new flora.Many(flora.bushP.build(),700,1), WOODC=Object.fromEntries(flora.NAMES.map(k=>[k,flora.BARK[flora.KINDS[k].bark]]));
  const BL=['#4a6131','#566a35','#42592f','#5d6b3a'].map(C);
  // the bushes of the map. In the halls they stood loose and large in front of the blocks: there, fewer and clipped small
  for(const b of treeKit.bushes){ const h=hash2(Math.round(b.x*10),Math.round(b.z*10)), g=hash2(Math.round(b.z*10),Math.round(b.x*10)+5), pot=b.y>b.s*.5+.3; b.base=pot?b.y-b.s*.5:0; b.hall=!pot&&flora.hallAt(b.x,b.z); b.gone=b.hall&&(h<.5||gardens?.at(b.x,b.z)); b.ws=b.hall?.50+.12*g:b.s*(pot?.72:.66); b.yaw=g*6.28; b.c=BL[h*97%4|0]; b.v=.85+.3*g; }
  let sea=-1;
  // --- find things near the walker quickly: 50 m squares
  const gridOf=list=>{ const g=new Map(); list.forEach((t,i)=>{ const k=Math.floor(t.x/50)*1000+Math.floor(t.z/50); (g.get(k)||g.set(k,[]).get(k)).push(i); }); return g; };
  const T=treeKit.trees, B=treeKit.bushes, tg=gridOf(T), bg=gridOf(B);
  const near=(list,g,x,z,r)=>{ const o=[]; for(let i=Math.floor((x-r)/50);i<=Math.floor((x+r)/50);i++) for(let j=Math.floor((z-r)/50);j<=Math.floor((z+r)/50);j++) for(const k of g.get(i*1000+j)||[]){ const t=list[k], d=Math.hypot(t.x-x,t.z-z); if(d<r) o.push([d,t]); }
    return o.sort((a,b)=>a[0]-b[0]); };
  // --- grass: tufts of blades on a fixed pattern of points, filled in around the walker
  const tuft=(()=>{ const p=[],n=[],c=[]; for(let i=0;i<11;i++){ const a=f(0,6.283), r=f(0,.27), x=Math.cos(a*3)*r, z=Math.sin(a*3)*r, h=f(.08,.21), w=f(.008,.015), l=f(.02,.13), dx=Math.cos(a), dz=Math.sin(a);
      const mid=[x+dx*l*.35,h*.6,z+dz*l*.35], tip=[x+dx*l,h,z+dz*l]; const V=(v,s)=>{ p.push(...v); n.push(0,1,0); c.push(s,s,s); };
      const a0=[x-dz*w,0,z+dx*w],b0=[x+dz*w,0,z-dx*w],a1=[mid[0]-dz*w*.7,mid[1],mid[2]+dx*w*.7],b1=[mid[0]+dz*w*.7,mid[1],mid[2]-dx*w*.7];
      V(a0,.68);V(b0,.68);V(b1,.88); V(a0,.68);V(b1,.88);V(a1,.85); V(a1,.85);V(b1,.85);V(tip,1.15); }
    const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(p,3)); g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3)); g.setAttribute('color',new THREE.Float32BufferAttribute(c,3)); return g; })();
  const grassMat=(GT?m=>m:seasonize)(new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide})); const gAt={value:new THREE.Vector2()};
  { const prev=grassMat.onBeforeCompile; grassMat.onBeforeCompile=(sh,r)=>{ prev(sh,r); Object.assign(sh.uniforms,{uTime:TIME,uWind:windU,uAt:gAt});
      sh.vertexShader='uniform float uTime,uWind; uniform vec2 uAt;\n'+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
        { vec2 w=instanceMatrix[3].xz; float k=position.y*position.y*9.*uWind; transformed.x+=sin(uTime*1.9+w.x*.35+w.y*.2)*.10*k; transformed.z+=cos(uTime*1.6+w.y*.4)*.07*k;
          transformed*=1.-smoothstep(${(GRASS_R*.6).toFixed(1)},${GRASS_R.toFixed(1)},distance(w,uAt)); }`);
      sh.fragmentShader=sh.fragmentShader.replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n normal=normalize(vNormal);'); };
    grassMat.customProgramCacheKey=()=>'ex-grass'; }
  const STEP=isCoarse?.62:.46; const tuftLo=tuft.clone(); for(const k in tuft.attributes){ const a=tuft.attributes[k]; tuftLo.setAttribute(k,new THREE.BufferAttribute(a.array.slice(0,a.itemSize*9*6),a.itemSize)); }      // six of the eleven blades, for tufts further away
  const GC=24, GN=Math.ceil(2*(GRASS_R+5)/(GC*STEP))+1;      // the blades are kept in squares of 24 x 24 tufts, so that those behind you are not drawn
  const lawn=Array.from({length:GN*GN},()=>{ const g=inst(tuft,grassMat,GC*GC); g.castShadow=false; g.frustumCulled=true; g.setColorAt(0,C('#fff')); g.boundingSphere=new THREE.Sphere(new THREE.Vector3(),GC*STEP*.72+.8); return g; });
  // where the scanned ground is in use, each tuft takes the colour of the soil it stands on: the same sums as GRASS2 in surfaces.js
  const nz=(()=>{ const D=exNoise.image.data, N=256; return (u,v,c)=>{ u=(u-Math.floor(u))*N-.5; v=(v-Math.floor(v))*N-.5; const i=Math.floor(u), j=Math.floor(v), a=u-i, b=v-j, g=(x,y)=>D[((y&255)*N+(x&255))*4+c]; return ((g(i,j)*(1-a)+g(i+1,j)*a)*(1-b)+(g(i,j+1)*(1-a)+g(i+1,j+1)*a)*b)/255; }; })();
  const DRY=[.208,.172,.122];
  function tuftOf(x,z,h){ const s=GU.uSea.value, i=((z-GM.z|0)*GM.N+(x-GM.x|0))*4, R=(GM.data[i]||0)/255, G=(GM.data[i+1]||0)/255, a=nz(x/23,z/23,0), b=nz(z/4.7,x/4.7,0);
    const bare=Math.max(R*(1-.14*s),G*(1-.35*s))*.8+(b-.5)*.62+(a-.5)*.16; if(bare>.42+h*.16||a*.55+b*.45>.60+.5*s+h*.1) return null;
    const gr=.92*Math.min(1,Math.max(0,s*1.1+(a-.5)*(1.3-s)+(b-.5)*.55*(1.3-s))), k=(.72+.56*b)*1.06; return [DRY[0]*1.06*(1-gr)+(.118-.030*s)*k*gr,DRY[1]*1.06*(1-gr)+(.122+.030*s)*k*gr,DRY[2]*1.06*(1-gr)+(.040-.012*s)*k*gr,gr]; }
  const g1=C('#56682f'), g2=C('#66753a'), g3=C('#857c50'), col=new THREE.Color();
  function fillGrass(x,z){ const R0=GRASS_R+5; let n=0; for(const g of lawn) g.count=0; const i0=Math.floor((x-R0)/STEP), i1=Math.ceil((x+R0)/STEP), j0=Math.floor((z-R0)/STEP), j1=Math.ceil((z+R0)/STEP);
    const c0=Math.floor(i0/GC), d0=Math.floor(j0/GC); for(let u=0;u<GN;u++) for(let v=0;v<GN;v++) { const g=lawn[u*GN+v], c=g.boundingSphere.center.set((c0+u+.5)*GC*STEP,0,(d0+v+.5)*GC*STEP); g.geometry=Math.hypot(c.x-x,c.z-z)<18?tuft:tuftLo; }
    for(let i=i0;i<=i1;i++) for(let j=j0;j<=j1;j++){ const g=lawn[(Math.floor(i/GC)-c0)*GN+Math.floor(j/GC)-d0]; if(!g) continue; const A=g.instanceMatrix.array, D=g.instanceColor.array; n=g.count; const h=hash2(i,j), h2=hash2(j+911,i-377), px=(i+h)*STEP, pz=(j+h2)*STEP; if((px-x)**2+(pz-z)**2>R0*R0) continue;
      if(surfAt(px-.3,pz-.3)||surfAt(px+.3,pz+.3)||surfAt(px-.3,pz+.3)||surfAt(px+.3,pz-.3)) continue;
      if(GT){ if(street.at(px,pz)) continue; const gd=gardens?gardens.at(px,pz):0; if(gd===2) continue; const q=gd?[.060*(.8+.5*h2),.098*(.8+.5*h2),.022,.25]:tuftOf(px,pz,h); if(!q) continue; const s=(.42+h2*.34+q[3]*.34)*(.8+.35*GU.uSea.value), a=h*40, c=Math.cos(a)*s, d=Math.sin(a)*s, o=n*16, v=.86+.28*h;
        A[o]=c;A[o+1]=0;A[o+2]=-d;A[o+3]=0; A[o+4]=0;A[o+5]=s;A[o+6]=0;A[o+7]=0; A[o+8]=d;A[o+9]=0;A[o+10]=c;A[o+11]=0; A[o+12]=px;A[o+13]=.0;A[o+14]=pz;A[o+15]=1; D[n*3]=q[0]*v;D[n*3+1]=q[1]*v;D[n*3+2]=q[2]*v; g.count++; continue; }
      const k=vnoise(px/7,pz/7); if(k<.22+h*.16) continue;      // leave bare patches
      const s=.55+k*.75+h2*.25, a=h*40, c=Math.cos(a)*s, d=Math.sin(a)*s, o=n*16;
      A[o]=c;A[o+1]=0;A[o+2]=-d;A[o+3]=0; A[o+4]=0;A[o+5]=s;A[o+6]=0;A[o+7]=0; A[o+8]=d;A[o+9]=0;A[o+10]=c;A[o+11]=0; A[o+12]=px;A[o+13]=.01;A[o+14]=pz;A[o+15]=1;
      col.copy(g1).lerp(g2,h2); if(h>.86) col.lerp(g3,.7); D[n*3]=col.r;D[n*3+1]=col.g;D[n*3+2]=col.b; g.count++; }
    for(const g of lawn) g.instanceMatrix.needsUpdate=g.instanceColor.needsUpdate=true; }
  const M=new THREE.Matrix4(), Q=new THREE.Quaternion(), S=new THREE.Vector3(), P=new THREE.Vector3(), E=new THREE.Euler(), UP=new THREE.Vector3(0,1,0), many=[...Object.values(sets).flat().flatMap(s=>[s.full,s.lite]),bushM], every=[...many,...(gardens?gardens.all:[])]; let tx=1e9,tz=1e9,gx=1e9,gz=1e9;
  function fill(x,z){ for(const m of many) m.clear(); farM.clear(); flora.season(); for(const m of simple) m.visible=false; treeKit.trunks.visible=treeKit.bushMesh.visible=false; const s=flora.sea, sm=[[1,.97,.80],[.90,1.12,.80],[1,.98,.86],[.88,.90,.84]][s];
    for(const [d,t] of near(T,tg,x,z,FAR_R).sort((a,b)=>a[0]-b[0])){ flora.ready(t); flora.tint(t); const k=sets[t.kind][t.sh]; if(d<near1) k.full.add(t.M,t.T,t.F,t.P,t.L); else if(d<near2) k.lite.add(t.M,t.T,t.F,t.P,t.L); if(d>far1) farM.add(t.x,0,t.z,flora.KINDS[t.kind].geo[t.sh].id,t.yaw,t.sw,t.sy,t.T,t.F,WOODC[t.kind]); }
    for(const [d,b] of near(B,bg,x,z,BUSH_FAR)){ if(b.gone) continue; const c=[b.c.r*b.v*sm[0],b.c.g*b.v*sm[1],b.c.b*b.v*sm[2],1]; if(d<BUSH_R+STEP_M){ E.set(0,b.yaw,0); M.compose(P.set(b.x,b.base,b.z),Q.setFromEuler(E),S.set(b.ws*1.15,b.ws*1.05,b.ws*1.15)); bushM.add(M,c,[0,0,0,0],[0,0,0,BUSH_R],[0,-99,0]); } if(d>20) farM.add(b.x,b.base,b.z,flora.bushId,b.yaw,b.ws*1.15,b.ws*1.05,c,[0,0,0,0],flora.BARK.brown,1); }
    farM.done(); }
  let se=-1;
  return {
    step(x,z){ let moved=false; gAt.value.set(x,z); flora.U.uAt.value.set(x,z); flora.U.uSunL.value.copy(LIGHT_DIR); if(camera.position.y<30) flora.U.uEye.value.copy(camera.position); else flora.U.uEye.value.set(0,-99,0);
      if(Math.hypot(x-gx,z-gz)>5||Math.abs(GU.uSea.value-sea)>.03){ sea=GU.uSea.value; gx=x; gz=z; fillGrass(x,z); }
      const q=curSeason()+istParts(simMs).m; if(Math.hypot(x-tx,z-tz)>STEP_M||q!==se){ se=q; tx=x; tz=z; moved=true; fill(x,z); } const all=moved||shadowDirty||Math.hypot(camera.position.x-shAt.x,camera.position.z-shAt.z)>12; gardens?.step(x,z,moved);
      flora.cull(every,all); farM.m.visible=farM.n>0; for(const m of lawn) m.visible=m.count>0;
      return moved; },
    off(){ for(const m of many) m.m.visible=false; farM.m.visible=false; gardens?.off(); for(const m of lawn) m.visible=false; for(const m of simple) m.visible=true; treeKit.trunks.visible=treeKit.bushMesh.visible=true; tx=gx=1e9; },
    near:(x,z,r)=>near(T,tg,x,z,r).map(q=>q[1]), stats:()=>({full:Object.fromEntries(flora.NAMES.map(k=>[k,sets[k].map(s=>s.full.n)])),lite:Object.fromEntries(flora.NAMES.map(k=>[k,sets[k].map(s=>s.lite.n)])),far:farM.n,bushes:bushM.n,grass:lawn.reduce((a,g)=>a+g.count,0)}) };
})();
