// Explorer: light as a phone camera sees it, for walk mode only. Strong sun against a darker shade, one film colour for everything, shadows
// that start at the foot of things, and soft contact shade under trees, cars, lamp posts and along walls. The map view keeps its own look.
/* ================= EXPLORER · LIGHT ================= */
// --- film colour. Walking adds 10 to the exposure: that is how the tone mapping, the one step shared by every material, knows which look to use
THREE.ShaderChunk.tonemapping_pars_fragment=THREE.ShaderChunk.tonemapping_pars_fragment.replace('vec3 ACESFilmicToneMapping( vec3 color )','vec3 mapAces( vec3 color )')+`
vec3 ACESFilmicToneMapping( vec3 color ) {
  if( toneMappingExposure < 8. ) return mapAces( color );
  vec3 c = mapAces( color * ( ( toneMappingExposure - 10. ) / toneMappingExposure ) );
  float l = dot( c, vec3( .2126, .7152, .0722 ) );
  c = mix( vec3( l ), c, .80 );                                                      // calmer colours
  c *= mix( vec3( .98, 1.0, 1.03 ), vec3( 1.03, 1.0, .95 ), smoothstep( .02, .45, l ) );   // cool shade, warm light
  return saturate( c );
}`;
const LIT={cast:.5}, BOUNCE=C('#8a7f68');      // light thrown back up by dusty ground and walls
// called at the end of applyAtmos. w: weather on the ground, n: 0 day to 1 night
function walkLight(w,n){ const on=EX.uEx.value>0; contact.visible=on; const film=on&&bloom.strength<=.15?1:0; AIR.uFilm.value=film; if(!on) return;      // film: the sky is drawn straight to the screen. With the night glow on, the film curve treats it like everything else
  const day=1-n, mix=THREE.MathUtils.lerp, H0=hemi.intensity;
  sun.intensity*=mix(1,1.36,day); hemi.intensity=H0*mix(1.1,mix(1.62,2.9,w.gray),day); hemi.groundColor.lerp(BOUNCE,.65*day);             // clear sky: deep shade. Grey sky: the light comes from everywhere
  renderer.toneMappingExposure=10+renderer.toneMappingExposure*mix(1.12,.76,day);
  const s=sun.intensity*lum(sun.color)*LIGHT_DIR.y, h=hemi.intensity*lum(hemi.color); LIT.cast=1-Math.pow(h/(s+h),1/2.2); LIT.cast*=THREE.MathUtils.smoothstep(LIT.cast,.08,.24);
  // haze: pick the colour that, after the film curve, is the colour of the sky just above it
  const ex=renderer.toneMappingExposure-10; for(const k of ['r','g','b']){ const c=scene.fog.color[k], T=Math.min(.95,Math.pow(Math.max(c,0),1.28)*.80), a=1-.984*T, b=.0246-.433*T, v=(-b+Math.sqrt(b*b+.952*a*T))/(2*a); scene.fog.color[k]=mix(c,v*.6/ex,film); }
  rainMat.uniforms.uCol.value.multiplyScalar(.72);
  GU.uWet.value=w.rain; contactU.uK.value=mix(.55,1,day); }

// --- soft contact shade, one draw call each: round or boxy spots, and a strip along the foot of every building
const contactU={uK:{value:1}};
const contactMat=(vs,fs)=>new THREE.ShaderMaterial({uniforms:contactU,transparent:true,depthWrite:false,
  vertexShader:`attribute vec3 aS; varying vec2 vQ; varying vec3 vS; varying float vF; void main(){ vS=aS; ${vs} vec4 m=viewMatrix*w; vF=1.-smoothstep(50.,150.,-m.z); gl_Position=projectionMatrix*m; }`,
  fragmentShader:`varying vec2 vQ; varying vec3 vS; varying float vF; uniform float uK; void main(){ float a; ${fs} gl_FragColor=vec4(.016,.014,.010,a*vF*uK); }`});
let fillSpots;
const contact=new THREE.Group(); contact.visible=false; scene.add(contact);
{ const spots=[];                                           // x, z, angle, half width, half length, fade-out distance, strength
  for(const c of cars) spots.push([c[0],c[1],c[2],1.75,.62,.55,.80]);
  for(const t of treeKit.trees) spots.push([t.x,t.z,0,.10*t.s,.10*t.s,.85*t.s,.62]);
  for(const b of treeKit.bushes) if(b.y<b.s*.5+.3) spots.push([b.x,b.z,0,b.s*.75,b.s*.75,b.s*.8,.55]);
  for(const l of lamps) spots.push([l[0],l[1],0,.05,.05,.42,.55]);
  const g=new THREE.InstancedBufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute([-1,0,-1, -1,0,1, 1,0,1, -1,0,-1, 1,0,1, 1,0,-1],3));
  const MAXS=3000, A=new THREE.InstancedBufferAttribute(new Float32Array(MAXS*4),4), B=new THREE.InstancedBufferAttribute(new Float32Array(MAXS*3),3); g.setAttribute('aA',A); g.setAttribute('aS',B); g.instanceCount=0;
  let fx=1e9,fz=1e9; fillSpots=(x,z)=>{ if(x===fx&&z===fz) return; fx=x; fz=z; let n=0; for(const s of spots){ const dx=s[0]-x, dz=s[1]-z; if(dx*dx+dz*dz>25600||n>=MAXS) continue; A.setXYZW(n,s[0],s[1],s[2],s[6]); B.setXYZ(n++,s[3],s[4],s[5]); } g.instanceCount=n; A.needsUpdate=B.needsUpdate=true; };      // those within 160 m, refilled each time the shadows are redrawn
  const m=contactMat(`vec2 e=aS.xy+aS.z; vQ=position.xz*e; float c=cos(aA.z),s=sin(aA.z); vec4 w=vec4(aA.x+vQ.x*c-vQ.y*s,.07,aA.y+vQ.x*s+vQ.y*c,1.); vK=aA.w;`,
    `vec2 d=max(abs(vQ)-vS.xy,0.); a=max(0.,1.-length(d)/vS.z); a=a*a*vK;`);
  m.vertexShader='attribute vec4 aA; varying float vK;\n'+m.vertexShader; m.fragmentShader='varying float vK;\n'+m.fragmentShader;
  const o=new THREE.Mesh(g,m); o.frustumCulled=false; o.renderOrder=12.6; contact.add(o);
  // along the walls
  const p=[],e=[], W=1.5, put=(x,z,k)=>{ p.push(x,.06,z); e.push(k,0,0); };
  for(const b of bInfo){ const r=b.outer, n=r.length, sg=signedArea(r)>0?1:-1, N=r.map((a,i)=>{ const q=r[(i+1)%n], l=Math.hypot(q[0]-a[0],q[1]-a[1])||1; return [(q[1]-a[1])/l*sg*W,-(q[0]-a[0])/l*sg*W]; });
    r.forEach((a,i)=>{ const q=r[(i+1)%n], u=N[i], v=N[(i+1)%n]; put(a[0],a[1],0); put(q[0],q[1],0); put(q[0]+u[0],q[1]+u[1],1); put(a[0],a[1],0); put(q[0]+u[0],q[1]+u[1],1); put(a[0]+u[0],a[1]+u[1],1);
      if((u[0]*v[1]-u[1]*v[0])*sg>.01){ put(q[0],q[1],0); put(q[0]+u[0],q[1]+u[1],1); put(q[0]+v[0],q[1]+v[1],1); } }); }   // outer corners
  for(const [ax,az,bx,bz] of hallWall.runs){ const l=Math.hypot(bx-ax,bz-az); for(const s of [1,-1]){ const ox=-(bz-az)/l*s, oz=(bx-ax)/l*s, i=.1, o=1.0; put(ax+ox*i,az+oz*i,0); put(bx+ox*i,bz+oz*i,0); put(bx+ox*o,bz+oz*o,1); put(ax+ox*i,az+oz*i,0); put(bx+ox*o,bz+oz*o,1); put(ax+ox*o,az+oz*o,1); } }      // hall boundary walls, both sides
  const wg=new THREE.BufferGeometry(); wg.setAttribute('position',new THREE.Float32BufferAttribute(p,3)); wg.setAttribute('aS',new THREE.Float32BufferAttribute(e,3));
  const wm=contactMat('vQ=position.xz; vec4 w=vec4(position,1.);','a=1.-vS.x; a=a*a*.62;'); wm.side=THREE.DoubleSide; const wo=new THREE.Mesh(wg,wm); wo.frustumCulled=false; wo.renderOrder=12.7; contact.add(wo); }

// --- the sun's shadow picture while walking: a tighter box round the walker, held on whole pixels so that edges don't crawl when it is redrawn
const SH_R=isCoarse?70:85, shX=new THREE.Vector3(), shY=new THREE.Vector3(), shC=new THREE.Vector3();
function walkShadow(at){ fillSpots(at.x,at.z); const L=LIGHT_DIR, n=sun.shadow.mapSize.x, up=Math.min(SH_R,SH_R*L.y+24), cam=sun.shadow.camera;      // low sun: the box is as flat as the ground looks from the sun
  shX.set(0,1,0).cross(L).normalize(); shY.crossVectors(L,shX); const tx=2*SH_R/n, ty=2*up/n, a=at.dot(shX), b=at.dot(shY);
  shC.copy(at).addScaledVector(shX,Math.round(a/tx)*tx-a).addScaledVector(shY,Math.round(b/ty)*ty-b);
  sun.target.position.copy(shC); sun.position.copy(shC).addScaledVector(L,1000); cam.left=-SH_R; cam.right=SH_R; cam.top=up; cam.bottom=-up; cam.near=200; cam.far=1800; cam.updateProjectionMatrix();
  sun.shadow.bias=-.00007; sun.shadow.normalBias=.09; }      // metres: the map's .8 and its deep box pushed every shadow 2 to 3 m away from what casts it
