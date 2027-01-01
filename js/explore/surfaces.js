// Explorer: close-up surface detail for walk mode. Adds fine texture to the grass, roads, paving and walls (brick courses on red
// walls, weathering on plaster) and sky reflections in windows. It is all switched by uEx, so the map view from above is unchanged.
/* ================= EXPLORER · SURFACES ================= */
const EX={uEx:{value:0}}, windU={value:.7};                 // 0 = map view, 1 = walking
const exNoise=(()=>{                      // one small repeating noise texture shared by everything: R soft blotches, G fine grain, B streaks
  const N=256, d=new Uint8Array(N*N*4), P=new Float32Array(3*N*N);
  const per=(x,y,p,s)=>{ const xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi,u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf), h=(a,b)=>hash2(((a%p)+p)%p+s*977,((b%p)+p)%p+s*131);
    return h(xi,yi)*(1-u)*(1-v)+h(xi+1,yi)*u*(1-v)+h(xi,yi+1)*(1-u)*v+h(xi+1,yi+1)*u*v; };
  for(let y=0;y<N;y++) for(let x=0;x<N;x++){ const i=y*N+x, a=x/N, b=y/N;
    P[i]=per(a*6,b*6,6,1)*.45+per(a*14,b*14,14,2)*.3+per(a*32,b*32,32,3)*.25;
    P[i+N*N]=per(a*64,b*64,64,4)*.45+per(a*128,b*128,128,5)*.55;
    P[i+2*N*N]=per(a*48,b*4,48,6)*.6+per(a*96,b*8,96,7)*.4; }
  for(let c=0;c<3;c++){ let mn=9,mx=-9; for(let i=0;i<N*N;i++){ const v=P[i+c*N*N]; mn=Math.min(mn,v); mx=Math.max(mx,v); }
    for(let i=0;i<N*N;i++) d[i*4+c]=(P[i+c*N*N]-mn)/(mx-mn)*255; }
  for(let i=0;i<N*N;i++) d[i*4+3]=255;
  const t=new THREE.DataTexture(d,N,N,THREE.RGBAFormat); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.magFilter=THREE.LinearFilter; t.minFilter=THREE.LinearMipmapLinearFilter;
  t.generateMipmaps=true; t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy()); t.needsUpdate=true; return t; })();
// add code to a material without losing what the map already added to it
function exPatch(mat,tag,colour,light=''){ if(!mat||mat.userData.exTag) return; mat.userData.exTag=tag; const prev=mat.onBeforeCompile, key=prev.toString()+(mat.userData.soft?'soft':'');
  mat.onBeforeCompile=(sh,r)=>{ prev.call(mat,sh,r); Object.assign(sh.uniforms,{uEx:EX.uEx,tEx:{value:exNoise},uSkyT:skyU.top,uSkyH:skyU.hor});
    sh.vertexShader='varying vec3 vXw;\n'+sh.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n vXw=(modelMatrix*vec4(transformed,1.)).xyz;');
    sh.fragmentShader='varying vec3 vXw; uniform float uEx; uniform sampler2D tEx; uniform vec3 uSkyT,uSkyH;\n'+sh.fragmentShader
      .replace('#include <color_fragment>','#include <color_fragment>\n float exGlass=0.; vec3 exN=normalize(cross(dFdx(vXw),dFdy(vXw)));\n if(uEx>.001){'+colour+'}')
      .replace('#include <opaque_fragment>',light+'\n#include <opaque_fragment>'); };
  mat.customProgramCacheKey=()=>'ex-'+tag+key; mat.needsUpdate=true; }

const GRASS_FX=`
  float a=texture2D(tEx,vXw.xz/23.).r, b=texture2D(tEx,vXw.zx/5.3).r, g=texture2D(tEx,vXw.xz/1.7).g, k=texture2D(tEx,vXw.xz/71.).r;
  float isGr=clamp((diffuseColor.g-max(diffuseColor.r,diffuseColor.b))*12.,0.,1.);
  float gl=dot(diffuseColor.rgb,vec3(.3,.6,.1)); vec3 c=mix(diffuseColor.rgb,gl*vec3(.90,1.06,.44),.74)*vec3(.262,.325,.235);      // dry olive, not lawn green
  c*=.62+.42*b+.38*g;
  float bare=smoothstep(.60,.86,a*.62+b*.3+k*.2);                         // worn, dusty patches
  c=mix(c,vec3(.21,.175,.105)*(.7+.5*g),bare*.62);
  diffuseColor.rgb=mix(diffuseColor.rgb,c,uEx*mix(.35,1.,isGr));`;
const ROAD_FX=`
  float b=texture2D(tEx,vXw.xz/9.).r, g=texture2D(tEx,vXw.xz/1.1).g, k=texture2D(tEx,vXw.zx/31.).r;
  diffuseColor.rgb*=mix(1.,(.62+.3*g+.34*b)*(.82+.3*k),uEx);`;
const PAVE_FX=`
  float b=texture2D(tEx,vXw.xz/6.).r, g=texture2D(tEx,vXw.xz/1.3).g;
  diffuseColor.rgb*=mix(1.,(.58+.28*g+.36*b)*.80,uEx);`;
const WALL_FX=`
  if(abs(exN.y)<.5){
    float an=floor(atan(exN.x,-exN.z)*50.+.5)/50.; vec2 t=vec2(cos(an),sin(an)); float u=dot(vXw.xz,t), v=vXw.y;
    float b=texture2D(tEx,vec2(u,v)/7.).r, g=texture2D(tEx,vec2(u,v)/.9).g, s=texture2D(tEx,vec2(u/9.,v/16.)).b;
    float red=smoothstep(2.0,3.0,diffuseColor.r/max(diffuseColor.g,.004))*(1.-exGlass)*step(.03,diffuseColor.r);
    float rl=dot(diffuseColor.rgb,vec3(.3,.6,.1)); diffuseColor.rgb=mix(diffuseColor.rgb,rl*vec3(1.95,.82,.52),red*.70*uEx);      // burnt clay, not paint red
    vec2 q=vec2(u/.25,v/.085); float row=floor(q.y); q.x+=.5*mod(row,2.);
    vec2 fw=max(fwidth(vec2(u/.25,v/.085)),vec2(.001)); vec2 f=fract(q); vec2 e=min(f,1.-f);
    float mort=1.-smoothstep(.05,.05+fw.x,e.x)*smoothstep(.11,.11+fw.y,e.y);
    float near=1.-smoothstep(.3,.95,fw.y);
    float h=fract(sin(dot(vec2(floor(q.x),row),vec2(12.99,78.23)))*43758.5);
    vec3 br=diffuseColor.rgb*(.72+.5*h); br=mix(br,vec3(.42,.37,.31),mort*.5);
    vec3 c=mix(diffuseColor.rgb*(.86+.26*b),br*(.84+.3*b),near*red);
    vec3 pl=diffuseColor.rgb*(.80+.16*b+.10*g)*(1.-.16*smoothstep(.45,.95,s));      // plaster: stains and rain streaks
    c=mix(pl,c,red);
    float lo=1.-smoothstep(.0,1.25,v+(b-.5)*1.1), dl=dot(c,vec3(.3,.6,.1));          // foot of the wall: pale dust thrown up by rain, and a dark damp line under it
    c=mix(c,vec3(1.18,.98,.72)*(dl*.55+.045),lo*.55); c*=1.-.42*(1.-smoothstep(.0,.55,v+(g-.5)*.25+(b-.5)*.5));
    diffuseColor.rgb=mix(diffuseColor.rgb,c,uEx*(1.-exGlass));
  }`;
// old outdoor brick: painted orange-red, with black-green growth in big patches, as on the real hall walls
const ALGAE_FX=`
  { float u=vXw.x+vXw.z, v=vXw.y; float a=texture2D(tEx,vec2(u,v*1.5)/17.).r, b=texture2D(tEx,vec2(u+v*.3,v)/2.6).r, f=texture2D(tEx,vec2(u,v)/.6).g;
    diffuseColor.rgb*=mix(vec3(1.),vec3(1.32,.92,.72),uEx);
    float gr=smoothstep(.54,.70,a*.66+b*.34+f*.10+.10*(1.-abs(v-.75)))+.55*smoothstep(1.55,1.95,v+b*.35-.1)*smoothstep(.35,.7,b);
    diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.10,.15,.12)+vec3(.016,.023,.011)*(.4+f),min(gr,1.)*.90*uEx);
    if(abs(exN.y)>.5) diffuseColor.rgb*=mix(vec3(1.),vec3(.42,.55,.55)*(.6+.6*b),uEx); }`;
const GLASS_LIGHT=`
  if(exGlass*uEx>.001){ vec3 V=normalize(cameraPosition-vXw); vec3 n=exN*sign(dot(exN,V)); vec3 r=reflect(-V,n);
    float fr=.16+.84*pow(1.-abs(dot(n,V)),4.); vec3 sk=mix(uSkyH,uSkyT,clamp(r.y*1.6,0.,1.));
    sk=mix(vec3(.10,.13,.09)*dot(uSkyH,vec3(.4)),sk,smoothstep(-.03,.10,r.y+.05*texture2D(tEx,vXw.xz/11.+vXw.y/9.).r));   // trees reflected low down, sky above
    outgoingLight+=sk*fr*.62*exGlass*uEx; }`;
{ const byOrder={'1':['grass',GRASS_FX],'2':['grass',GRASS_FX],'3':['grass',GRASS_FX],'5.5':['grass',GRASS_FX],'4':['pave',PAVE_FX],'4.5':['pave',PAVE_FX],'5':['pave',PAVE_FX],'8':['pave',PAVE_FX],'10':['pave',PAVE_FX],'11':['road',ROAD_FX]};
  // (renderOrder is how ground.js and roads.js already tell these flat layers apart)
  scene.traverse(o=>{ if(!o.isMesh||o.isInstancedMesh) return;
    if(o.name==='ground') exPatch(o.material,'grass',GRASS_FX);
    else if(o.name==='solids') exPatch(o.material,'solid',WALL_FX);
    else if(o.name==='hallwall') exPatch(o.material,'hallwall',WALL_FX+ALGAE_FX);
    else if(o.name==='glass') exPatch(o.material,'glass','exGlass=1.;',GLASS_LIGHT);
    else if(o.material.depthWrite===false&&!o.material.transparent&&byOrder[o.renderOrder]) exPatch(o.material,...byOrder[o.renderOrder]); });
  exPatch(treeKit.trees[0]?.mesh.material,'farleaf','{ float l=dot(diffuseColor.rgb,vec3(.3,.6,.1)); float gr=step(diffuseColor.r*1.1,diffuseColor.g); diffuseColor.rgb=mix(diffuseColor.rgb,mix(diffuseColor.rgb,l*vec3(1.0,1.0,.46),.55)*.62,uEx*gr); }');
  exPatch(roofMat,'roof',WALL_FX);      // the low wall around flat roofs
  exPatch(wallMat,'wall','exGlass=1.-smoothstep(.10,.30,sampledDiffuseColor.r); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.045,.06,.07),exGlass*uEx*(1.-uDim));'+WALL_FX,GLASS_LIGHT);
}
