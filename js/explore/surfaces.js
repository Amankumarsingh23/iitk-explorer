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
// --- walk mode's ground: two scans, and a picture of the campus that says where the soil is dusty or worn and where leaves fall (street.js draws it)
const GT=await groundScan;                                  // null: a scan did not arrive, so everything below keeps the older look
const GM={N:2048,x:-1174,z:-854,data:null}, GU={tAs:{value:GT&&GT.road},tGr:{value:GT&&GT.grass},tMap:{value:null},uWet:{value:0},uSea:{value:.3}};      // uSea: how green the grass is, 0 to 1
// add code to a material without losing what the map already added to it
function exPatch(mat,tag,colour,light=''){ if(!mat||mat.userData.exTag) return; mat.userData.exTag=tag; const prev=mat.onBeforeCompile, key=prev.toString()+(mat.userData.soft?'soft':'');
  mat.onBeforeCompile=(sh,r)=>{ prev.call(mat,sh,r); Object.assign(sh.uniforms,{uEx:EX.uEx,tEx:{value:exNoise},uSkyT:skyU.top,uSkyH:skyU.hor},GT?GU:{});
    sh.vertexShader='varying vec3 vXw;\n'+sh.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n vXw=(modelMatrix*vec4(transformed,1.)).xyz;');
    sh.fragmentShader='varying vec3 vXw; uniform float uEx; uniform sampler2D tEx; uniform vec3 uSkyT,uSkyH;\n'+(GT?'uniform sampler2D tAs,tGr,tMap; uniform float uWet,uSea;\n':'')+sh.fragmentShader
      .replace('#include <color_fragment>','#include <color_fragment>\n float exGlass=0., exW=0.; vec3 exN=normalize((vec4(cross(dFdx(vViewPosition),dFdy(vViewPosition)),0.)*viewMatrix).xyz);\n if(uEx>.001){'+colour+'}')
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
// --- the ground from photos 01 to 07. Scans are divided by their own average, so that the colours are set here. vFogDepth is the distance in metres
const SOIL='vec3(.245,.198,.138)';
const GRASS2=`
  vec2 p=vXw.xz; vec3 m=texture2D(tMap,(p-vec2(${GM.x}.,${GM.z}.))/${GM.N}.).rgb; float far=smoothstep(7.,34.,vFogDepth);
  float a=texture2D(tEx,p/23.).r, b=texture2D(tEx,p.yx/4.7).r; vec3 s=mix(texture2D(tGr,p/2.).rgb,vec3(.428,.305,.200),far*.75); float sl=dot(s,vec3(.3,.6,.1))*3.0;
  float gr=clamp(uSea*1.1+(a-.5)*(1.3-uSea)+(b-.5)*.55*(1.3-uSea),0.,1.);
  vec3 c=mix(s*vec3(.475,.550,.610),mix(vec3(.118,.122,.040),vec3(.088,.152,.028),uSea)*(.25+.75*sl)*(.72+.56*b),gr*.92);      // straw, olive, and lawn green in the rains
  vec3 so=${SOIL}*(.62+.38*sl)*(.86+.28*a);
  float bare=smoothstep(.50,.70,max(m.r*(1.-.14*uSea),m.g*(1.-.35*uSea))*.80+(b-.5)*.62+(a-.5)*.16); bare=max(bare,smoothstep(.60,.74,a*.55+b*.45)*.75*(1.-uSea));
  c=mix(c,so,bare*.90);
  float lf=texture2D(tEx,p.yx/3.1).g; c=mix(c,mix(vec3(.20,.105,.035),vec3(.29,.20,.07),b),smoothstep(.0,.05,lf-.86+m.b*(.24-.13*uSea))*(1.-far*.6));      // fallen leaves under the trees
  diffuseColor.rgb=c*(1.-.38*uWet);`;
// streets. vR: metres from the middle, half width, metres along, kind. vJ: 1 where another road joins on the left or right side
const ASPH2=`
  vec2 p=vXw.xz; float av=abs(vR.x), e=vR.y-av, j=vR.x>0.?vJ.x:vJ.y, w=fwidth(vR.x), far=smoothstep(10.,60.,vFogDepth);
  float b=texture2D(tEx,p/9.).r, k=texture2D(tEx,p.yx/37.).r, g=texture2D(tEx,p/1.9).g; float t=mix(texture2D(tAs,p/4.).g*4.4,1.,far*.7);
  vec3 c=vec3(.236,.231,.224)*(.30+.70*t)*(.70+.32*b+.30*k), so=${SOIL}*(.6+.4*t)*(.85+.3*b);
  float wob=(b-.5)*1.5+(g-.5)*.16, c1=vR.x-(k-.5)*5.-wob, c2=(fract(vR.z/27.+vR.w*9.)-.5)*27.-wob*1.3;      // cracks: a long one that wanders with the road, and some across it
  vec2 cf=vec2(.006)+fwidth(vec2(c1,c2))*.6, cr=(1.-smoothstep(cf*.5,cf*1.3,abs(vec2(c1,c2)))); c*=1.-.46*(1.-far)*max(cr.x*smoothstep(.44,.58,g*.5+k*.5),cr.y*smoothstep(.40,.56,b*.4+k*.6));
  if(vR.w>.5){
    float sc=vR.z/23., id=floor(sc), h=fract(sin(id*12.99+vR.w*78.2)*43758.5), h2=fract(h*57.3);              // repaired patches
    float d=max(abs(vR.x-(h2-.5)*4.)-.5-h*1.1,abs(fract(sc)-.5)*23.-.8-h2*3.)+(b-.5)*.3, on=step(.5,h); c*=1.-on*(.24*(1.-smoothstep(-.02,.03,d))+.30*(1.-smoothstep(.0,.05+w,abs(d))));
    float wear=smoothstep(.30,.52,g*.55+b*.30+t*.12);
    c=mix(c,vec3(.50,.49,.46)*(.55+.45*t),(1.-smoothstep(.055,.065+w,abs(e-.84)))*(1.-j)*wear*.92);                                                   // white edge line
    c=mix(c,vec3(.44,.345,.15)*(.55+.45*t),(1.-smoothstep(.055,.065+w,av))*step(mod(vR.z,8.),2.5)*(1.-max(vJ.x,vJ.y))*wear*.88);                     // yellowish dashes
    float r=.40+(b-.5)*.34+(g-.5)*.20, ed=1.-j;                                                                // broken edge, then the concrete gutter
    c=mix(c,so,ed*.34*smoothstep(1.5,.3,e)*b);
    c*=1.-ed*(.30*(1.-smoothstep(.25,.42,e-r))+.34*(1.-smoothstep(.03,.15,e-r)));
    c=mix(c,mix(vec3(.345,.322,.272)*(.35+.65*t)*(.70+.5*b),so,smoothstep(.46,.72,b*.5+g*.5)*.55),ed*(1.-smoothstep(-.02,.02+w,e-r)));
    c*=1.-.5*ed*(1.-smoothstep(.0,.05+w,e));
  } else { float r=.08+.62*b*b+(g-.5)*.34; c=mix(c,so,(1.-j)*.30*smoothstep(1.3,.2,e)*b); c*=1.-.35*(1.-j)*(1.-smoothstep(.02,.12,e-r)); c=mix(c,so,(1.-j)*(1.-smoothstep(-.02,.03+w,e-r))); }
  exW=.5+.8*(1.-b); diffuseColor.rgb=c*(1.-.44*uWet);`;
// footpath. vR: metres in from the kerb, width, metres along, kind
const SLAB2=`
  vec2 p=vXw.xz; float o=vR.x, W=vR.y, e=W-o, b=texture2D(tEx,p/6.).r, k=texture2D(tEx,p.yx/27.).r, g=texture2D(tEx,p/1.5).g, far=smoothstep(9.,38.,vFogDepth);
  vec3 so=${SOIL}*(.72+.5*g)*(.85+.3*b);
  vec2 q=vec2(vR.z,o)/.235, r=vec2(1.,1.7320508), h=r*.5, A=mod(q,r)-h, B=mod(q-h,r)-h, v=dot(A,A)<dot(B,B)?A:B, id=q-v, d=abs(v);              // six-sided blocks, 23.5 cm
  float hd=max(d.x,dot(d,vec2(.5,.8660254))), fw=length(fwidth(q))*.7, n=fract(sin(dot(floor(id*2.+.5),vec2(12.99,78.23)))*43758.5), n2=fract(n*91.7);
  float red=step(.90-.62*smoothstep(.52,.74,k),n);
  vec3 c=mix(vec3(.350,.330,.285),vec3(.325,.250,.208),red)*mix(.84+.26*n2,.97,far)*(.62+.38*g+.30*b);
  c*=1.+(dot(v,vec2(n-.5,n2-.5))*.9)*(1.-far);                                                                                                     // no two blocks lie level
  float jn=smoothstep(.470-fw,.486+fw*.5,hd)*(1.-.75*smoothstep(.10,.5,fw)); c=mix(c,mix(vec3(.085,.075,.058),so*.8,smoothstep(.45,.7,b)),jn*.80);
  c=mix(c,so,smoothstep(.52,.80,b*.62+k*.42)*.50);                                                                                                  // sunk and dusty stretches
  c=mix(c,so,(1.-smoothstep(.0,.16,e-.16-.55*b*b-(g-.5)*.35))*.85);                                                                                  // soil creeping in from the grass side
  float kb=max(step(o,.13),step(e,.09)*step(.3,W)); float kj=1.-smoothstep(.0,.014+fwidth(vR.z),abs(fract(vR.z/.9)-.5)*.9);
  vec3 kc=vec3(.335,.315,.272)*(.55+.30*g+.45*b); float pt=step(o,.13)*smoothstep(.56,.72,k)*smoothstep(.38,.62,g*.6+b*.4)*(1.-.6*far); kc=mix(kc,mod(floor(vR.z/.9+.5),2.)<.5?vec3(.055):vec3(.50,.49,.46),pt*.62);      // remains of black and white paint
  c=mix(c,kc*(1.-.5*kj),kb*(1.-.45*step(e,.09)*smoothstep(.4,.6,b)));
  exW=.35+.9*(1.-b); diffuseColor.rgb=c*(1.-.40*uWet);`;
// paths: 0 worn concrete, 1 earth, 3 the blue cycle track
const PATH2=`
  vec2 p=vXw.xz; float av=abs(vR.x), e=vR.y-av, j=vR.x>0.?vJ.x:vJ.y, w=fwidth(vR.x), b=texture2D(tEx,p/7.).r, g=texture2D(tEx,p/1.6).g, far=smoothstep(10.,45.,vFogDepth), t=mix(texture2D(tAs,p/4.).g*4.4,1.,far*.7);
  vec3 so=${SOIL}*(.6+.4*t)*(.85+.3*b), c=vec3(.275,.258,.222)*(.35+.65*t)*(.66+.55*b);
  c*=1.-.45*(1.-smoothstep(.0,.012+fwidth(vR.z),abs(fract(vR.z/2.4)-.5)*2.4));
  float r=.04+.46*b*b+(g-.5)*.30;
  if(vR.w>2.5){ float pa=smoothstep(.46,.72,b*.72+g*.24+t*.10); c=mix(c*.80,vec3(.060,.155,.365)*(.45+.55*t),pa*.90); float wr=smoothstep(.34,.52,g*.6+b*.4);
    c=mix(c,vec3(.48,.37,.10),(1.-smoothstep(.045,.055+w,av))*step(mod(vR.z,4.),1.5)*wr*.9); c=mix(c,vec3(.50,.50,.48),(1.-smoothstep(.04,.05+w,abs(e-.13)))*wr*.9); c=mix(c,so,smoothstep(.60,.80,b*.5+(1.-g)*.5)*.55); r*=.45; }
  else if(vR.w>.5){ c=so; r*=1.6; }
  c=mix(c,so,(1.-j)*(1.-smoothstep(-.03,.04+w,e-r)));
  exW=.4+.8*(1.-b); diffuseColor.rgb=c*(1.-.40*uWet);`;
// parking and plain paving: worn concrete cast in squares, oil where cars stand, dust along the edges
const PAVE2=`
  vec2 p=vXw.xz; float b=texture2D(tEx,p/6.).r, k=texture2D(tEx,p.yx/31.).r, g=texture2D(tEx,p/1.5).g, far=smoothstep(10.,60.,vFogDepth), t=mix(texture2D(tAs,p/4.).g*4.4,1.,far*.7), m=texture2D(tMap,(p-vec2(${GM.x}.,${GM.z}.))/${GM.N}.).r;
  vec3 so=${SOIL}*(.6+.4*t)*(.85+.3*b), c=mix(vec3(.250,.240,.215),diffuseColor.rgb*.62,.45)*(.35+.65*t)*(.66+.34*b+.28*k);
  vec2 q=abs(fract(p/3.6)-.5)*3.6, fq=fwidth(p); float n=fract(sin(dot(floor(p/3.6+.5),vec2(12.99,78.23)))*43758.5); vec2 jq=1.-smoothstep(vec2(.006),vec2(.018)+fq,q); c*=(.93+.14*n)*(1.-.50*max(jq.x,jq.y)*(1.-.6*far));
  c*=1.-.50*(1.-smoothstep(.07,.19,b+.10*(g-.5)))*step(.45,k);
  c=mix(c,so,smoothstep(.56,.74,m*.72+(b-.5)*.70+(g-.5)*.2)*.85);
  exW=.5+.8*(1.-b); diffuseColor.rgb=c*(1.-.42*uWet);`;
const COURT2=`
  vec2 p=vXw.xz; float b=texture2D(tEx,p/8.).r, k=texture2D(tEx,p.yx/31.).r, g=texture2D(tEx,p/1.5).g, far=smoothstep(10.,60.,vFogDepth), t=mix(texture2D(tAs,p/4.).g*4.4,1.,far*.7);
  vec3 c=diffuseColor.rgb*(.42+.40*t)*(.62+.38*b+.22*k); c=mix(c,vec3(.235,.225,.20)*t,smoothstep(.60,.84,b*.5+g*.5)*.55);
  vec2 cw=(fract(p/13.)-.5)*13.-(b-.5)*.7, cf=vec2(.005)+fwidth(cw)*.6, cr=1.-smoothstep(cf*.5,cf*1.3,abs(cw)); c*=1.-.34*max(cr.x,cr.y)*(1.-smoothstep(5.,18.,vFogDepth)); c=mix(c,${SOIL}*t,smoothstep(.55,.85,k)*.22);
  exW=.4+.8*(1.-b); diffuseColor.rgb=c*(1.-.36*uWet);`;
// wet ground mirrors a little of the sky at a low angle
const WET2=`
  if(uWet*exW>.01){ float up=max(normalize(cameraPosition-vXw).y,0.); outgoingLight+=mix(uSkyH,uSkyT,up)*(.02+.42*pow(1.-up,5.))*uWet*exW; }`;
const WALL_FX=`
  if(abs(exN.y)<.5){
    float an=floor(atan(exN.x,-exN.z)*50.9296+.5)/50.9296; vec2 t=vec2(cos(an),sin(an)); float u=dot(vXw.xz,t), v=vXw.y;
    float b=texture2D(tEx,vec2(u,v)/7.).r, g=texture2D(tEx,vec2(u,v)/.9).g, s=texture2D(tEx,vec2(u/9.,v/16.)).b;
    float red=smoothstep(2.0,3.0,diffuseColor.r/max(diffuseColor.g,.004))*(1.-exGlass)*step(.03,diffuseColor.r);
    float rl=dot(diffuseColor.rgb,vec3(.3,.6,.1)); diffuseColor.rgb=mix(diffuseColor.rgb,rl*vec3(1.95,.82,.52),red*.70*uEx);      // burnt clay, not paint red
    vec2 q=vec2(u/.25,v/.085); float row=floor(q.y); q.x+=.5*mod(row,2.);
    vec2 fw=max(fwidth(vec2(u/.25,v/.085)),vec2(.001)); vec2 f=fract(q); vec2 e=min(f,1.-f);
    float mort=1.-smoothstep(.016,.028+fw.x,e.x)*smoothstep(.048,.085+fw.y,e.y);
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
// windows close by: painted frame, middle post, grille bars, and a curtain in some of them. The places are those of windowTextures in js/core/textures.js
const WINDOW_FX=`
  { float wn=1.-smoothstep(16.,30.,vFogDepth); if(wn>.01){ vec2 cell=vMapUv*16., m=(fract(cell)-vec2(.5,.5156))*vec2(3.4,3.3), id=floor(cell), hs=vec2(1.0625,.877); vec2 d=hs-abs(m), fw=fwidth(vMapUv*16.)*3.4; float w=max(fw.x,fw.y), e=min(d.x,d.y);
    if(e>-.07){ float h=fract(sin(dot(id,vec2(12.99,78.23)))*43758.5), side=step(0.,m.x), cu=step(.62,fract(h*(7.3+side*5.1)))*step(.0,e);
      float fr=max(1.-smoothstep(.045,.05+w,abs(e+.01)),1.-smoothstep(.05,.055+w,abs(m.x))), x=abs(m.x); fr=max(fr,(1.-smoothstep(.016,.02+w,abs(x-.53)))*.9);
      float bar=(1.-smoothstep(.006,.008+w,abs(fract(m.y/.145)-.5)*.145))*(1.-smoothstep(.03,.07,w));
      vec3 gl=mix(vec3(.030,.040,.046),vec3(.20,.185,.15)*(.72+.28*sin(m.x*46.+h*9.)),cu*.55);
      vec3 pt=vec3(.30,.27,.215); float k=max(fr,bar*.85)*step(-.07,e);
      diffuseColor.rgb=mix(diffuseColor.rgb,mix(gl,pt,k),wn*(1.-uDim)); exGlass=mix(exGlass,(1.-k)*step(0.,e),wn); } } }`;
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
  if(GT){ for(const k in byOrder) if(byOrder[k][0]==='grass') byOrder[k]=['grass',GRASS2]; byOrder['4']=['pave2',PAVE2,WET2]; byOrder['5']=['court2',COURT2,WET2]; }
  // (renderOrder is how ground.js and roads.js already tell these flat layers apart)
  scene.traverse(o=>{ if(!o.isMesh||o.isInstancedMesh) return;
    if(o.name==='ground') exPatch(o.material,'grass',GT?GRASS2:GRASS_FX);
    else if(o.name==='solids') exPatch(o.material,'solid',WALL_FX);
    else if(o.name==='hallwall') exPatch(o.material,'hallwall',WALL_FX+ALGAE_FX);
    else if(o.name==='glass') exPatch(o.material,'glass','exGlass=1.;',GLASS_LIGHT);
    else if(o.material.depthWrite===false&&!o.material.transparent&&byOrder[o.renderOrder]) exPatch(o.material,...byOrder[o.renderOrder]); });
  exPatch(treeKit.trees[0]?.mesh.material,'farleaf','{ float l=dot(diffuseColor.rgb,vec3(.3,.6,.1)); float gr=step(diffuseColor.r*1.1,diffuseColor.g); diffuseColor.rgb=mix(diffuseColor.rgb,mix(diffuseColor.rgb,l*vec3(1.0,1.0,.46),.55)*.62,uEx*gr); }');
  exPatch(roofMat,'roof',WALL_FX);      // the low wall around flat roofs
  exPatch(wallMat,'wall','exGlass=1.-smoothstep(.10,.30,sampledDiffuseColor.r); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.045,.06,.07),exGlass*uEx*(1.-uDim));'+WINDOW_FX+WALL_FX,GLASS_LIGHT);
}
