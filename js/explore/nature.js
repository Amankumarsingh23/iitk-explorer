// Explorer: leafy trees, bushes and grass blades around the walker. Far away the map's simple trees are kept; within NEAR_R metres each
// one is swapped for a detailed tree of the same place, size and colour, so the campus keeps its layout and the laptop stays smooth.
/* ================= EXPLORER · TREES AND GRASS ================= */
const NEAR_R=isCoarse?55:115, GRASS_R=isCoarse?16:32;
const nature=(()=>{
  const nr=rng(77), f=(a,b)=>a+(b-a)*nr();
  // --- a clump of leaves (grey, so each tree's own colour tints it)
  const leafTex=(()=>{ const N=256, c=document.createElement('canvas'); c.width=c.height=N; const x=c.getContext('2d');
    for(let i=0;i<150;i++){ const a=f(0,6.283), r=Math.sqrt(nr())*104, l=f(13,23), v=f(135,255)|0; x.save(); x.translate(128+Math.cos(a)*r,128+Math.sin(a)*r); x.rotate(a+f(-1,1));
      x.fillStyle=`rgb(${v},${v},${v})`; x.beginPath(); x.moveTo(-l,0); x.quadraticCurveTo(0,-l*.52,l,0); x.quadraticCurveTo(0,l*.52,-l,0); x.fill();
      x.strokeStyle='rgba(70,70,70,.35)'; x.lineWidth=1; x.beginPath(); x.moveTo(-l,0); x.lineTo(l,0); x.stroke(); x.restore(); }
    const d=x.getImageData(0,0,N,N).data, o=new Uint8Array(d.length); for(let i=0;i<d.length;i+=4){ const k=d[i+3]/255; for(let q=0;q<3;q++) o[i+q]=d[i+q]*k+165*(1-k); o[i+3]=d[i+3]; }   // no dark fringe
    const t=new THREE.DataTexture(o,N,N,THREE.RGBAFormat); t.colorSpace=THREE.SRGBColorSpace; t.magFilter=THREE.LinearFilter; t.minFilter=THREE.LinearMipmapLinearFilter; t.generateMipmaps=true; t.anisotropy=4; t.needsUpdate=true; return t; })();
  function cards(list){ const p=[],n=[],u=[],c=[];       // list: [x,y,z, size, shade, normal]
    const A=new THREE.Vector3(),B=new THREE.Vector3(),D=new THREE.Vector3();
    for(const [x,y,z,s,sh,nx,ny,nz] of list){ D.set(nx+f(-.7,.7),ny+f(-.7,.7),nz+f(-.7,.7)).normalize(); A.set(f(-1,1),f(-1,1),f(-1,1)).cross(D).normalize(); B.crossVectors(D,A);
      for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]]){ p.push(x+(A.x*a+B.x*b)*s/2,y+(A.y*a+B.y*b)*s/2,z+(A.z*a+B.z*b)*s/2); n.push(nx,ny,nz); u.push((a+1)/2,(b+1)/2); c.push(sh,sh,sh); } }
    const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(p,3)); g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2)); g.setAttribute('color',new THREE.Float32BufferAttribute(c,3)); return g; }
  // leaves filling several overlapping lumps, brighter outside and on top, darker inside and below
  function crown(lumps,count,size){ const L=[], vol=lumps.map(l=>l[3]*l[3]), tot=vol.reduce((a,b)=>a+b); let y0=1e9,y1=-1e9; for(const l of lumps){ y0=Math.min(y0,l[1]-l[4]); y1=Math.max(y1,l[1]+l[4]); }
    for(let i=0;i<count;i++){ let r=nr()*tot,k=0; while(k<lumps.length-1&&(r-=vol[k])>0) k++; const [cx,cy,cz,rx,ry]=lumps[k];
      const a=f(0,6.283), h=f(-.85,1), q=Math.sqrt(1-h*h), d=f(.62,1); const nx=Math.cos(a)*q, nz=Math.sin(a)*q, y=cy+h*ry*d;
      const sh=(.62+.38*(y-y0)/(y1-y0))*(.72+.28*(d-.62)/.38); const l=Math.hypot(nx,h+.35,nz); L.push([cx+nx*rx*d,y,cz+nz*rx*d,size*f(.75,1.25),sh,nx/l,(h+.35)/l,nz/l]); }
    return cards(L); }
  function wood(h,r0,r1,branches){ const p=[],n=[]; const V=new THREE.Vector3();
    const limb=(a,b,ra,rb,sg)=>{ const d=new THREE.Vector3().subVectors(b,a).normalize(), s=new THREE.Vector3(.3,.1,1).cross(d).normalize(), t=new THREE.Vector3().crossVectors(d,s);
      const pt=(o,r,k)=>{ const q=k/sg*6.2832; V.copy(s).multiplyScalar(Math.cos(q)).addScaledVector(t,Math.sin(q)); return [o.x+V.x*r,o.y+V.y*r,o.z+V.z*r,V.x,V.y,V.z]; };
      for(let k=0;k<sg;k++) for(const q of [[a,ra,k],[b,rb,k+1],[a,ra,k+1],[a,ra,k],[b,rb,k],[b,rb,k+1]]){ const v=pt(...q); p.push(v[0],v[1],v[2]); n.push(v[3],v[4],v[5]); } };
    limb(new THREE.Vector3(0,-.15,0),new THREE.Vector3(0,.35,0),r0*1.5,r0,8); limb(new THREE.Vector3(0,.35,0),new THREE.Vector3(0,h,0),r0,r1,8);
    for(const [a,y,l,up] of branches) limb(new THREE.Vector3(0,y,0),new THREE.Vector3(Math.cos(a)*l,y+up,Math.sin(a)*l),r1*.75,.03,5);
    const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(p,3)); g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3)); return g; }
  const ringLumps=(n,R,y,rx,ry,top)=>{ const o=top.slice(); for(let i=0;i<n;i++){ const a=i/n*6.283+f(-.3,.3); o.push([Math.cos(a)*R,y+f(-.45,.45),Math.sin(a)*R,rx*f(.85,1.15),ry*f(.85,1.15)]); } return o; };
  const br=(n,y0,y1,l,up)=>Array.from({length:n},(_,i)=>[i/n*6.283+f(-.3,.3),f(y0,y1),l*f(.8,1.1),up*f(.8,1.2)]);
  const q=isCoarse?.45:1, K=n=>Math.round(n*q);
  // same overall size as the map's trees: 0 broad shade tree, 1 tall narrow ashoka, 2 small round tree
  const kinds=[
    {crown:crown(ringLumps(5,1.9,4.1,1.75,1.45,[[0,5.7,0,2.0,1.65],[0,4.2,0,1.9,1.6]]),K(330),1.25),wood:wood(4.6,.24,.13,br(6,2.0,3.4,2.1,1.6)),cap:420},
    {crown:crown(Array.from({length:9},(_,i)=>[f(-.12,.12),1.6+i*1.1,f(-.12,.12),1.25*(1-i/13)+.15,.95]),K(300),.95),wood:wood(9.5,.17,.04,[]),cap:260},
    {crown:crown(ringLumps(4,1.25,3.5,1.3,1.2,[[0,4.6,0,1.45,1.35]]),K(210),1.1),wood:wood(3.6,.17,.09,br(5,1.6,2.6,1.3,1.2)),cap:420}];
  // the same trees with a third of the leaves, each bigger, for 45 m and beyond
  const LITE_R=45, lite=[crown(ringLumps(5,1.9,4.1,1.75,1.45,[[0,5.7,0,2.0,1.65],[0,4.2,0,1.9,1.6]]),K(105),2.05),crown(Array.from({length:9},(_,i)=>[f(-.12,.12),1.6+i*1.1,f(-.12,.12),1.25*(1-i/13)+.15,.95]),K(95),1.6),crown(ringLumps(4,1.25,3.5,1.3,1.2,[[0,4.6,0,1.45,1.35]]),K(70),1.8)];
  const bushG=crown([[0,.15,0,.85,.75],[.45,-.05,.2,.6,.6],[-.4,0,-.25,.6,.6]],K(70),.62);
  const leaf=treeKit.leafTint(new THREE.MeshLambertMaterial({map:leafTex,alphaTest:.42,side:THREE.DoubleSide,vertexColors:true}));
  { const prev=leaf.onBeforeCompile; leaf.onBeforeCompile=(sh,r)=>{ prev(sh,r); sh.uniforms.uTime=TIME; sh.uniforms.uWind=windU;
      sh.vertexShader='uniform float uTime,uWind;\n'+sh.vertexShader.replace('#include <project_vertex>',`
        #ifdef USE_INSTANCING
        { vec3 w=instanceMatrix[3].xyz; float k=uWind*min(1.,max(position.y,0.)*.25);
          transformed.x+=(sin(uTime*1.3+w.x*.21+position.y*.5)*.10+sin(uTime*4.1+position.x*3.+position.z*2.+w.z)*.035)*k;
          transformed.z+=(cos(uTime*1.1+w.z*.19+position.y*.4)*.08+sin(uTime*3.7+position.z*3.+position.y*2.)*.035)*k; }
        #endif
        #include <project_vertex>`);
      // leaves are lit by the shape of the whole crown, and let some light through
      sh.fragmentShader=sh.fragmentShader.replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n normal=normalize(vNormal);')
        .replace('#include <opaque_fragment>','outgoingLight=outgoingLight*1.45+diffuseColor.rgb*(.04+.19*uDay);\n#include <opaque_fragment>');
      sh.uniforms.uDay=skyU.sunVis; sh.fragmentShader=sh.fragmentShader.replace('#include <color_fragment>','if(vFogDepth<4.6&&fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))>vFogDepth/4.6) discard;\n#include <color_fragment>\n{ float l=dot(diffuseColor.rgb,vec3(.3,.6,.1)); diffuseColor.rgb=mix(diffuseColor.rgb,mix(diffuseColor.rgb,l*vec3(1.0,1.0,.46),.55)*.82,step(diffuseColor.r*1.1,diffuseColor.g)); }'); sh.fragmentShader='uniform float uDay;\n'+sh.fragmentShader; };
    leaf.customProgramCacheKey=()=>'ex-leaf'; }
  const bark=new THREE.MeshLambertMaterial({color:0x5b4636});
  const inst=(g,m,n)=>{ const o=new THREE.InstancedMesh(g,m,n); o.count=0; o.castShadow=o.receiveShadow=true; o.frustumCulled=false; o.visible=false; scene.add(o); return o; };
  for(const k of kinds){ k.a=inst(k.crown,leaf,k.cap); k.b=inst(k.wood,bark,k.cap); k.a.setColorAt(0,C('#fff')); }
  kinds.forEach((k,i)=>{ k.c=inst(lite[i],leaf,k.cap); k.c.setColorAt(0,C('#fff')); });
  // simple trees further out: only those within FAR_R are drawn while you are on the ground
  const FAR_R=700, simple=[...new Set(treeKit.trees.map(t=>t.mesh))], far=simple.map(m=>{ const o=inst(m.geometry,m.material,7000); o.setColorAt(0,C('#fff')); o.receiveShadow=true; return o; }), farT=inst(treeKit.trunks.geometry,treeKit.trunks.material,12000);
  for(const m of [...far,farT]) m.castShadow=false;
  const bushM=inst(bushG,leaf,700); bushM.setColorAt(0,C('#fff'));
  const BUSH_FAR=380, farB=inst(treeKit.bushMesh.geometry,treeKit.bushMesh.material,2500); farB.setColorAt(0,C('#fff'));      // the map's simple bushes, as far as one can still see them
  // --- find things near the walker quickly: 50 m squares
  const gridOf=list=>{ const g=new Map(); list.forEach((t,i)=>{ const k=Math.floor(t.x/50)*1000+Math.floor(t.z/50); (g.get(k)||g.set(k,[]).get(k)).push(i); }); return g; };
  const T=treeKit.trees, B=treeKit.bushes, tg=gridOf(T), bg=gridOf(B);
  const near=(list,g,x,z,r)=>{ const o=[]; for(let i=Math.floor((x-r)/50);i<=Math.floor((x+r)/50);i++) for(let j=Math.floor((z-r)/50);j<=Math.floor((z+r)/50);j++) for(const k of g.get(i*1000+j)||[]){ const t=list[k], d=Math.hypot(t.x-x,t.z-z); if(d<r) o.push([d,t]); }
    return o.sort((a,b)=>a[0]-b[0]); };
  const M=new THREE.Matrix4(), Q=new THREE.Quaternion(), S=new THREE.Vector3(), P=new THREE.Vector3(), E=new THREE.Euler(), UP=new THREE.Vector3(0,1,0);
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
  let sea=-1; const DRY=[.208,.172,.122];
  function tuftOf(x,z,h){ const s=GU.uSea.value, i=((z-GM.z|0)*GM.N+(x-GM.x|0))*4, R=(GM.data[i]||0)/255, G=(GM.data[i+1]||0)/255, a=nz(x/23,z/23,0), b=nz(z/4.7,x/4.7,0);
    const bare=Math.max(R*(1-.14*s),G*(1-.35*s))*.8+(b-.5)*.62+(a-.5)*.16; if(bare>.42+h*.16||a*.55+b*.45>.60+.5*s+h*.1) return null;
    const gr=.92*Math.min(1,Math.max(0,s*1.1+(a-.5)*(1.3-s)+(b-.5)*.55*(1.3-s))), k=(.72+.56*b)*1.06; return [DRY[0]*1.06*(1-gr)+(.118-.030*s)*k*gr,DRY[1]*1.06*(1-gr)+(.122+.030*s)*k*gr,DRY[2]*1.06*(1-gr)+(.040-.012*s)*k*gr,gr]; }
  const g1=C('#56682f'), g2=C('#66753a'), g3=C('#857c50'), col=new THREE.Color();
  function fillGrass(x,z){ const R0=GRASS_R+5; let n=0; for(const g of lawn) g.count=0; const i0=Math.floor((x-R0)/STEP), i1=Math.ceil((x+R0)/STEP), j0=Math.floor((z-R0)/STEP), j1=Math.ceil((z+R0)/STEP);
    const c0=Math.floor(i0/GC), d0=Math.floor(j0/GC); for(let u=0;u<GN;u++) for(let v=0;v<GN;v++) { const g=lawn[u*GN+v], c=g.boundingSphere.center.set((c0+u+.5)*GC*STEP,0,(d0+v+.5)*GC*STEP); g.geometry=Math.hypot(c.x-x,c.z-z)<18?tuft:tuftLo; }
    for(let i=i0;i<=i1;i++) for(let j=j0;j<=j1;j++){ const g=lawn[(Math.floor(i/GC)-c0)*GN+Math.floor(j/GC)-d0]; if(!g) continue; const A=g.instanceMatrix.array, D=g.instanceColor.array; n=g.count; const h=hash2(i,j), h2=hash2(j+911,i-377), px=(i+h)*STEP, pz=(j+h2)*STEP; if((px-x)**2+(pz-z)**2>R0*R0) continue;
      if(surfAt(px-.3,pz-.3)||surfAt(px+.3,pz+.3)||surfAt(px-.3,pz+.3)||surfAt(px+.3,pz-.3)) continue;
      if(GT){ if(street.at(px,pz)) continue; const q=tuftOf(px,pz,h); if(!q) continue; const s=(.42+h2*.34+q[3]*.34)*(.8+.35*GU.uSea.value), a=h*40, c=Math.cos(a)*s, d=Math.sin(a)*s, o=n*16, v=.86+.28*h;
        A[o]=c;A[o+1]=0;A[o+2]=-d;A[o+3]=0; A[o+4]=0;A[o+5]=s;A[o+6]=0;A[o+7]=0; A[o+8]=d;A[o+9]=0;A[o+10]=c;A[o+11]=0; A[o+12]=px;A[o+13]=.0;A[o+14]=pz;A[o+15]=1; D[n*3]=q[0]*v;D[n*3+1]=q[1]*v;D[n*3+2]=q[2]*v; g.count++; continue; }
      const k=vnoise(px/7,pz/7); if(k<.22+h*.16) continue;      // leave bare patches
      const s=.55+k*.75+h2*.25, a=h*40, c=Math.cos(a)*s, d=Math.sin(a)*s, o=n*16;
      A[o]=c;A[o+1]=0;A[o+2]=-d;A[o+3]=0; A[o+4]=0;A[o+5]=s;A[o+6]=0;A[o+7]=0; A[o+8]=d;A[o+9]=0;A[o+10]=c;A[o+11]=0; A[o+12]=px;A[o+13]=.01;A[o+14]=pz;A[o+15]=1;
      col.copy(g1).lerp(g2,h2); if(h>.86) col.lerp(g3,.7); D[n*3]=col.r;D[n*3+1]=col.g;D[n*3+2]=col.b; g.count++; }
    for(const g of lawn) g.instanceMatrix.needsUpdate=g.instanceColor.needsUpdate=true; }
  const all=[...kinds.flatMap(k=>[k.a,k.b,k.c]),bushM,farB,...far,farT]; let tx=1e9,tz=1e9,gx=1e9,gz=1e9;
  return {
    step(x,z){ let moved=false;
      gAt.value.set(x,z);
      if(Math.hypot(x-gx,z-gz)>5||Math.abs(GU.uSea.value-sea)>.03){ sea=GU.uSea.value; gx=x; gz=z; fillGrass(x,z); }
      if(Math.hypot(x-tx,z-tz)>14){ tx=x; tz=z; moved=true; for(const k of kinds) k.a.count=k.b.count=k.c.count=0; bushM.count=farB.count=0; treeKit.bushMesh.visible=false; for(const m of simple) m.visible=false; treeKit.trunks.visible=false; far.forEach(m=>m.count=0); farT.count=0;
        for(const [d,t] of near(T,tg,x,z,FAR_R)){ const k=kinds[t.type], n=k.b.count;
          if(d>NEAR_R||n>=k.cap){ const m=far[simple.indexOf(t.mesh)], i=m.count; if(i<7000){ m.instanceMatrix.array.set(t.mesh.instanceMatrix.array.subarray(t.i*16,t.i*16+16),i*16); m.setColorAt(i,t.col); m.count=i+1; } const j=farT.count; if(j<12000){ farT.instanceMatrix.array.set(treeKit.trunks.instanceMatrix.array.subarray(t.ti*16,t.ti*16+16),j*16); farT.count=j+1; } continue; } E.set(0,hash2(t.x*9,t.z*9)*6.28,0); Q.setFromEuler(E); P.set(t.x,0,t.z); S.setScalar(t.s); M.compose(P,Q,S);
          const q=d<LITE_R?k.a:k.c, i=q.count; q.setMatrixAt(i,M); q.setColorAt(i,t.col); q.count=i+1; k.b.setMatrixAt(n,M); k.b.count=n+1; }
        for(const b of gateWork.garden){ const n=bushM.count; if(n>=600||Math.hypot(b.x-x,b.z-z)>90) continue; E.set(0,hash2(b.x*9,b.z*9)*6.28,0); Q.setFromEuler(E); P.set(b.x,b.y,b.z); S.setScalar(b.s*1.3); M.compose(P,Q,S); bushM.setMatrixAt(n,M); bushM.setColorAt(n,b.col); bushM.count=n+1; }      // the round garden of Hall 1, only while walking
        for(const [d,b] of near(B,bg,x,z,BUSH_FAR)){ const n=bushM.count; if(d>NEAR_R*.6||n>=700){ const i=farB.count; if(i>=2500) break; farB.instanceMatrix.array.set(treeKit.bushMesh.instanceMatrix.array.subarray(b.i*16,b.i*16+16),i*16); farB.setColorAt(i,b.col); farB.count=i+1; continue; } E.set(0,hash2(b.x*9,b.z*9)*6.28,0); Q.setFromEuler(E); P.set(b.x,b.y,b.z); S.setScalar(b.s*1.3); M.compose(P,Q,S); bushM.setMatrixAt(n,M); bushM.setColorAt(n,b.col); bushM.count=n+1; }
        for(const m of all){ m.instanceMatrix.needsUpdate=true; if(m.instanceColor) m.instanceColor.needsUpdate=true; } }
      for(const m of all) m.visible=m.count>0; for(const m of lawn) m.visible=m.count>0;
      return moved; },
    off(){ for(const m of [...all,...lawn]) m.visible=false; for(const m of simple) m.visible=true; treeKit.trunks.visible=treeKit.bushMesh.visible=true; tx=gx=1e9; },
    near:(x,z,r)=>near(T,tg,x,z,r).map(q=>q[1]), stats:()=>({trees:kinds.map(k=>k.a.count),mid:kinds.map(k=>k.c.count),far:far.map(m=>m.count),bushes:bushM.count,grass:lawn.reduce((a,g)=>a+g.count,0)}) };
})();
