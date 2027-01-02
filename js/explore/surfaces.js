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
const WT=await wallScan, GT=await groundScan;                                  // null: a scan did not arrive, so everything below keeps the older look
const GM={N:2048,x:-1174,z:-854,data:null}, GU={tAs:{value:GT&&GT.road},tGr:{value:GT&&GT.grass},tMap:{value:null},uWet:{value:0},uSea:{value:.3}};      // uSea: how green the grass is, 0 to 1
// add code to a material without losing what the map already added to it
function exPatch(mat,tag,colour,light=''){ if(!mat||mat.userData.exTag) return; mat.userData.exTag=tag; const prev=mat.onBeforeCompile, key=prev.toString()+(mat.userData.soft?'soft':'');
  mat.onBeforeCompile=(sh,r)=>{ prev.call(mat,sh,r); Object.assign(sh.uniforms,{uEx:EX.uEx,tEx:{value:exNoise},uSkyT:skyU.top,uSkyH:skyU.hor},GT?GU:{},WT?{tPl:{value:WT.plaster},tCo:{value:WT.concrete}}:{});
    sh.vertexShader='varying vec3 vXw;\n'+sh.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n vXw=(modelMatrix*vec4(transformed,1.)).xyz;');
    sh.fragmentShader='varying vec3 vXw; uniform float uEx; uniform sampler2D tEx; uniform vec3 uSkyT,uSkyH;\n'+(GT?'uniform sampler2D tAs,tGr,tMap; uniform float uWet,uSea;\n':'')+(WT?'uniform sampler2D tPl,tCo;\n':'')+sh.fragmentShader
      .replace('#include <color_fragment>','#include <color_fragment>\n float exGlass=0., exW=0.; vec3 exN=normalize((vec4(cross(dFdx(vViewPosition),dFdy(vViewPosition)),0.)*viewMatrix).xyz);\n if(uEx>.001){'+colour+'\n diffuseColor.rgb=min(max(diffuseColor.rgb,0.),2.); }')      // the limit: in some runs a few ground pixels came out as millions, and at night the glow spread them over the screen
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
// which way the wall runs: u in metres along it, v its height
const WALL_UV='float an=floor(atan(exN.x,-exN.z)*50.9296+.5)/50.9296; vec2 t=vec2(cos(an),sin(an)); float u=dot(vXw.xz,t), v=vXw.y;';
// Halls 1, 2 and 5: what js/explore/hall-blocks.js does not build (mess, canteen, pillars of the covered walkways) gets the same maroon paint
const MAROON=[[-385,-204,362,512],[-577,-428,228,365],[-702,-574,335,520]].map(([a,b,c,d])=>`max(abs(vXw.x-(${((a+b)/2).toFixed(1)}))-${((b-a)/2).toFixed(1)},abs(vXw.z-(${((c+d)/2).toFixed(1)}))-${((d-c)/2).toFixed(1)})`).reduce((p,q)=>`min(${p},${q})`);
const WALL_FX=`
  if(abs(exN.y)<.5){
    ${WALL_UV}
    float b=texture2D(tEx,vec2(u,v)/7.).r, g=texture2D(tEx,vec2(u,v)/.9).g, s=texture2D(tEx,vec2(u/3.3,v/19.)).b, k=texture2D(tEx,vec2(u+v*.2,v*.6)/43.).r;
    float red=smoothstep(2.0,3.0,diffuseColor.r/max(diffuseColor.g,.004))*(1.-exGlass)*step(.03,diffuseColor.r);
    float rl=dot(diffuseColor.rgb,vec3(.3,.6,.1)); vec3 paint=mix(rl*vec3(1.72,.74,.50),rl*vec3(1.10,.262,.242),step(${MAROON},0.)); diffuseColor.rgb=mix(diffuseColor.rgb,paint,red*.80*uEx);      // burnt clay, not paint red
    vec2 q=vec2(u/.23,v/.075); float row=floor(q.y); q.x+=.5*mod(row,2.);      // real bricks: 23 x 7.5 cm with the joint
    vec2 fw=max(fwidth(vec2(u/.23,v/.075)),vec2(.001)); vec2 f=fract(q); vec2 e=min(f,1.-f);
    float mort=1.-smoothstep(.014,.030+fw.x,e.x)*smoothstep(.045,.10+fw.y,e.y);
    float near=1.-smoothstep(.3,.95,fw.y);
    float h=fract(sin(dot(vec2(floor(q.x),row),vec2(12.99,78.23)))*43758.5);
    vec3 br=diffuseColor.rgb*(.72+.46*h)*(.90+.22*g); br=mix(br,br*.55+vec3(.030,.026,.020),mort*.75);
    vec3 c=mix(diffuseColor.rgb*(.86+.26*b),br*(.84+.3*b),near*red);
    ${WT?`float mx_=max(diffuseColor.r,max(diffuseColor.g,diffuseColor.b)), cc=step((mx_-min(diffuseColor.r,min(diffuseColor.g,diffuseColor.b)))/max(mx_,.01),.17), fr_=smoothstep(18.,75.,vFogDepth);      // grey paint: bare concrete, other paint: plaster
    vec2 pu=vec2(u,v), px=dFdx(pu), py=dFdy(pu); float sc=mix(cc>.5?textureGrad(tCo,pu/2.7,px/2.7,py/2.7).g*4.25:textureGrad(tPl,pu/2.,px/2.,py/2.).g*2.72,1.,fr_*.8);
    vec3 pl=diffuseColor.rgb*(.18+.82*sc)*(.84+.18*b)*mix(vec3(1.),vec3(.97,.95,.90),cc);`:'vec3 pl=diffuseColor.rgb*(.80+.16*b+.10*g);'}
    float led=mod(v,3.3), un=.35+.65*smoothstep(1.9,.0,abs(led-1.0)*1.6)+.5*smoothstep(1.2,.0,3.2-led), wet=smoothstep(.50,.80,s)*smoothstep(.47,.66,k)*step(1.,v);      // rain streaks under sills and edges, on some stretches only
    c=mix(pl,c,red); c*=mix(vec3(1.),vec3(.52,.50,.46),clamp(wet*un,0.,1.)*mix(.62,.35,red));
    float lo=1.-smoothstep(.0,1.25,v+(b-.5)*1.1), dl=dot(c,vec3(.3,.6,.1));          // foot of the wall: pale dust thrown up by rain, and a dark damp line under it
    c=mix(c,vec3(1.18,.98,.72)*(dl*.55+.045),lo*.55); c*=1.-.42*(1.-smoothstep(.0,.55,v+(g-.5)*.25+(b-.5)*.5));
    diffuseColor.rgb=mix(diffuseColor.rgb,c,uEx*(1.-exGlass));
  } else if(vXw.y>cameraPosition.y+.1){                                  // seen from below: whitewashed concrete with a few damp stains
    float b=texture2D(tEx,vXw.xz/5.).r, g=texture2D(tEx,vXw.xz/1.3).g, l=clamp(dot(diffuseColor.rgb,vec3(.3,.6,.1))*2.2,.28,.55); vec3 c=vec3(1.04,1.,.92)*l*(.84+.16*b+.10*g); c=mix(c,vec3(.17,.145,.105),smoothstep(.62,.85,b*.7+texture2D(tEx,vXw.zx/2.1).r*.35)*.35); exW=-1.;
    diffuseColor.rgb=mix(diffuseColor.rgb,c,uEx);
  }`;
// the ground under a roof is in the shade, so it does not throw up the green light of an open lawn
const UNDER_LIGHT=`
  if(exW<-.5&&uEx>.001){ vec3 ind=reflectedLight.indirectDiffuse; outgoingLight+=dot(ind,vec3(.3,.6,.1))*vec3(1.05,1.,.92)*1.5-ind; }`;
// old outdoor brick: painted orange-red, with black-green growth in big patches, as on the real hall walls
// windows close by: painted frame, middle post, grille bars, and a curtain in some of them. The places are those of windowTextures in js/core/textures.js
const WINDOW_FX=`
  { float wn=1.-smoothstep(16.,30.,vFogDepth); if(wn>.01){ vec3 wl0=vColor.rgb*.8; vec2 cell=vMapUv*16., m=(fract(cell)-vec2(.5,.5156))*vec2(3.4,3.3), id=floor(cell), hs=vec2(1.0625,.877); vec2 d=hs-abs(m), fw=fwidth(vMapUv*16.)*3.4; float w=max(fw.x,fw.y), e=min(d.x,d.y), rv=0.;
    if(e>-.07){ if(e>0.){ vec3 R=normalize(vXw-cameraPosition), t3=vec3(-exN.z,0.,exN.x); float sg=dot(dFdx(vXw),t3)*dFdx(vMapUv.x)+dot(dFdy(vXw),t3)*dFdy(vMapUv.x)<0.?-1.:1.; m+=vec2(dot(R,t3)*sg,R.y)/max(-dot(R,exN),.08)*.22*wn; d=hs-abs(m); e=min(d.x,d.y); rv=smoothstep(0.,.015+w,-e); }      // the pane lies 22 cm behind the wall: what you see there is shifted, and past its edge you see the side of the opening
      float h=fract(sin(dot(id,vec2(12.99,78.23)))*43758.5), side=step(0.,m.x), cu=step(.62,fract(h*(7.3+side*5.1)))*step(.0,e);
      float fr=max(1.-smoothstep(.045,.05+w,abs(e+.01)),1.-smoothstep(.05,.055+w,abs(m.x))), x=abs(m.x); fr=max(fr,(1.-smoothstep(.016,.02+w,abs(x-.53)))*.9);
      float bar=(1.-smoothstep(.006,.008+w,abs(fract(m.y/.145)-.5)*.145))*(1.-smoothstep(.03,.07,w));
      vec3 gl=mix(vec3(.030,.040,.046),vec3(.20,.185,.15)*(.72+.28*sin(m.x*46.+h*9.)),cu*.55);
      vec3 pt=vec3(.30,.27,.215); float k=max(fr,bar*.85)*step(-.07,e); if(rv>0.){ k=1.; pt=mix(pt,wl0*(abs(m.y)>hs.y?(m.y>0.?.42:.95):.62),rv); }
      diffuseColor.rgb=mix(diffuseColor.rgb,mix(gl,pt,k),wn*(1.-uDim)); exGlass=mix(exGlass,(1.-k)*step(0.,e),wn); } } }`;
const ALGAE_FX=`
  if(abs(exN.y)<.5){ ${WALL_UV}
    vec2 q=vec2(u/.23,v/.075); float row=floor(q.y); q.x+=.5*mod(row,2.); vec2 fw=max(fwidth(vec2(u/.23,v/.075)),vec2(.001)), f=fract(q), e=min(f,1.-f); float near=1.-smoothstep(.3,.95,fw.y), h=fract(sin(dot(vec2(floor(q.x),row),vec2(12.99,78.23)))*43758.5);
    float b=texture2D(tEx,vec2(u,v)/6.1).r, f2=texture2D(tEx,vec2(u,v)/.7).g; vec2 o=mix(vec2(u,v),vec2((floor(q.x)+.5-.5*mod(row,2.))*.23,(row+.5)*.075),near*.75);      // the growth stops at the edges of bricks
    float a=texture2D(tEx,vec2(o.x,o.y*1.4)/15.).r, a2=texture2D(tEx,vec2(o.x+o.y*.4,o.y)/2.3).r, jn=1.-smoothstep(.015,.04+fw.x,e.x)*smoothstep(.05,.13+fw.y,e.y);
    vec3 c=vec3(.225,.074,.036)*(.72+.30*b+.22*f2)*mix(1.,.76+.44*h,near); c*=1.-.34*jn*near;                                     // paint over the joints: only a faint line is left
    float up=smoothstep(1.95,1.25,v)*(.72+.28*smoothstep(-.1,.5,v)), gr=smoothstep(.47,.62,a*.58+a2*.34+f2*.10+.10*(up-.8)+(h-.5)*.05*near)*up; gr=max(gr,.6*smoothstep(1.62,1.95,v+a2*.3-.1)*smoothstep(.4,.7,a2));
    c=mix(c,c*vec3(.13,.18,.17)+vec3(.015,.021,.013)*(.5+f2),gr*.92); c=mix(c,vec3(.085,.075,.045)*(.7+.6*f2),.60*(1.-smoothstep(.0,.32,v-.28*b)));
    diffuseColor.rgb=mix(diffuseColor.rgb,c,uEx);
  } else diffuseColor.rgb*=mix(vec3(1.),vec3(.30,.38,.36),uEx);`;
// plain panes (L20, the library and other hand-made buildings). vG: metres from the left and lower edge, width, height
const PANE_FX=`
  { float gl=step(.0005,vG.z)*step(vColor.r,vColor.b); if(gl>.5){ float L=vG.z, H=vG.w; vec2 fw=fwidth(vG.xy); float w=max(fw.x,fw.y), far=smoothstep(25.,90.,vFogDepth), n=max(1.,floor(L/1.25+.5)), p=L/n, x=abs(fract(vG.x/p+.5)-.5)*p, ed=min(min(vG.y,H-vG.y),min(vG.x,L-vG.x));
    float fr=max(1.-smoothstep(.055,.06+w,ed),1.-smoothstep(.028,.033+w,x)); if(H>1.9) fr=max(fr,1.-smoothstep(.024,.029+w,abs(vG.y-min(H-.55,2.25)))); if(H>3.2) fr=max(fr,1.-smoothstep(.024,.029+w,abs(vG.y-1.02)));
    vec3 R=normalize(vXw-cameraPosition), t3=vec3(-exN.z,0.,exN.x); float sg=dot(dFdx(vXw),t3)*dFdx(vG.x)+dot(dFdy(vXw),t3)*dFdy(vG.x)<0.?-1.:1.; vec3 r=vec3(dot(R,t3)*sg,R.y,max(-dot(R,exN),.03));
    float ky=((r.y>0.?H+.25:-.05)-vG.y)/(r.y+(r.y>0.?1e-3:-1e-3)), kz=6.5/r.z, kk=min(ky,kz); vec3 hp=vec3(vG.xy,0.)+r*kk; float dp=1./(1.+hp.z*.42);
    vec3 rm; if(kk==kz){ float sh=step(.5,fract(hp.x/2.6))*step(hp.y,2.1); rm=mix(vec3(.050,.046,.038),vec3(.060,.040,.026)*(.5+.8*fract(sin(floor(hp.x*9.)*7.7)*43.)),sh*(1.-far)); }      // a far wall with shelves
    else if(r.y>0.){ rm=vec3(.10,.10,.092); rm+=vec3(.60,.58,.50)*step(abs(fract(hp.x/2.4)-.5),.045)*step(abs(fract(hp.z/2.2)-.5),.28)*(1.-far); } else rm=vec3(.060,.054,.046);
    rm*=dp*1.25; float bl=step(.66,fract(sin(floor(vG.x/p)*12.9+floor(vXw.y/3.)*7.1+L)*4375.5))*step(H*.45,vG.y)*step(.0,1.9-H); rm=mix(rm,vec3(.13,.12,.10)*(.8+.25*sin(vG.y*90.)*(1.-far)),bl*.8);      // a few blinds half down
    rm=mix(rm,vec3(.026,.030,.031),far); fr*=1.-.5*far; exFr=fr; exRm=mix(clamp(dot(rm,vec3(.3,.6,.1))*9.,.22,1.5),.75,far); diffuseColor.rgb=mix(diffuseColor.rgb,mix(rm,vec3(.085,.080,.072),fr),uEx*(1.-.35*uNightG)); exGlass=(1.-fr)*gl; } }`;
const GLASS_LIGHT=`
  if(exGlass*uEx>.001){ vec3 V=normalize(cameraPosition-vXw); vec3 n=exN*sign(dot(exN,V)); vec3 r=reflect(-V,n);
    float fr=.16+.84*pow(1.-abs(dot(n,V)),4.); vec3 sk=mix(uSkyH,uSkyT,clamp(r.y*1.6,0.,1.));
    sk=mix(vec3(.10,.13,.09)*dot(uSkyH,vec3(.4)),sk,smoothstep(-.03,.10,r.y+.05*texture2D(tEx,vXw.xz/11.+vXw.y/9.).r));   // trees reflected low down, sky above
    outgoingLight+=sk*fr*.62*exGlass*uEx; }`;
const paneNight={value:0}; nightHooks.push(n=>{ paneNight.value=n; });
function panes(o){ const g=o.geometry, P=g.attributes.position.array, n=P.length/3, G=new Float32Array(n*4);      // every six corners are one upright pane: where on it is each corner?
  for(let i=0;i+6<=n;i+=6){ let y0=1e9,y1=-1e9,a=i,b=i,d=0; for(let k=i;k<i+6;k++){ y0=Math.min(y0,P[k*3+1]); y1=Math.max(y1,P[k*3+1]); const e=Math.hypot(P[k*3]-P[i*3],P[k*3+2]-P[i*3+2]); if(e>d){ d=e; b=k; } } if(d<.05||y1-y0<.05) continue;
    const ux=(P[b*3]-P[a*3])/d, uz=(P[b*3+2]-P[a*3+2])/d; for(let k=i;k<i+6;k++) G.set([(P[k*3]-P[a*3])*ux+(P[k*3+2]-P[a*3+2])*uz,P[k*3+1]-y0,d,y1-y0],k*4); }
  g.setAttribute('aG',new THREE.BufferAttribute(G,4)); const m=o.material, prev=m.onBeforeCompile; m.onBeforeCompile=(sh,r)=>{ prev.call(m,sh,r); sh.uniforms.uNightG=paneNight; sh.vertexShader='attribute vec4 aG; varying vec4 vG;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vG=aG;'); sh.fragmentShader='varying vec4 vG; uniform float uNightG;\n'+sh.fragmentShader; };
  exPatch(m,'pane',PANE_FX,'if(uEx>.001) outgoingLight*=mix(1.,mix(.30+.75*exRm,.2,exFr),uNightG);'+GLASS_LIGHT); const inner=m.onBeforeCompile; m.onBeforeCompile=(sh,r)=>{ inner(sh,r); sh.fragmentShader=sh.fragmentShader.replace('float exGlass=0.,','float exFr=0., exRm=1., exGlass=0.,'); }; }
{ const byOrder={'1':['grass',GRASS_FX],'2':['grass',GRASS_FX],'3':['grass',GRASS_FX],'5.5':['grass',GRASS_FX],'4':['pave',PAVE_FX],'4.5':['pave',PAVE_FX],'5':['pave',PAVE_FX],'8':['pave',PAVE_FX],'10':['pave',PAVE_FX],'11':['road',ROAD_FX]};
  if(GT){ for(const k in byOrder) if(byOrder[k][0]==='grass') byOrder[k]=['grass',GRASS2]; byOrder['4']=['pave2',PAVE2,WET2]; byOrder['5']=['court2',COURT2,WET2]; }
  // (renderOrder is how ground.js and roads.js already tell these flat layers apart)
  scene.traverse(o=>{ if(!o.isMesh||o.isInstancedMesh) return;
    if(o.name==='ground') exPatch(o.material,'grass',GT?GRASS2:GRASS_FX);
    else if(o.name==='solids') exPatch(o.material,'solid',WALL_FX,UNDER_LIGHT);
    else if(o.name==='hallwall') exPatch(o.material,'hallwall',ALGAE_FX);
    else if(o.name==='glass'||o.name==='glowW') panes(o);
    else if(o.material.depthWrite===false&&!o.material.transparent&&byOrder[o.renderOrder]) exPatch(o.material,...byOrder[o.renderOrder]); });
  exPatch(treeKit.trees[0]?.mesh.material,'farleaf','{ float l=dot(diffuseColor.rgb,vec3(.3,.6,.1)); float gr=step(diffuseColor.r*1.1,diffuseColor.g); diffuseColor.rgb=mix(diffuseColor.rgb,mix(diffuseColor.rgb,l*vec3(1.0,1.0,.46),.55)*.62,uEx*gr); }');
  exPatch(roofMat,'roof',WALL_FX,UNDER_LIGHT);      // the low wall around flat roofs
  exPatch(wallMat,'wall','exGlass=1.-smoothstep(.10,.30,sampledDiffuseColor.r); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.045,.06,.07),exGlass*uEx*(1.-uDim));'+WINDOW_FX+WALL_FX,GLASS_LIGHT);
}
