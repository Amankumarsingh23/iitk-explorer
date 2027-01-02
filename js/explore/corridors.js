// Explorer: the covered corridors of the halls from the inside, for walk mode only: marble floor tiles with a dark border that mirror the daylight, a whitewashed
// ceiling with beams, tube lights, and granite feet on the pillars. The corridors themselves are built in js/landmarks/halls.js, and the map view keeps that look.
/* ================= EXPLORER · CORRIDORS ================= */
const corridors=await (async()=>{ const L=(window.__h13cor||[]).filter(c=>c[5]==='r'&&c[1]-c[0]>1&&c[3]-c[2]>1); const TOP=.146;
  const tile=await hallScan; if(!tile||!L.length) return null;      // no scan: everything stays as it was
  const P=[],N=[],Q=[],O=[],K=[];                  // Q: across, along, half width, height. O: open to the left and right, pillar spacing, 1 if it runs along x. K: what it is
  const near=bInfo.filter(b=>L.some(c=>b.outer.some(p=>p[0]>c[0]-90&&p[0]<c[1]+90&&p[1]>c[2]-90&&p[1]<c[3]+90))), walled=(x,z)=>near.some(b=>pip(x,z,b.outer));
  L.forEach((c,ci)=>{ const [x0,x1,z0,z1]=c, H=c[7]||3.4, ex=x1-x0>z1-z0, len=ex?x1-x0:z1-z0, W=(ex?z1-z0:x1-x0)/2, mx=(x0+x1)/2, mz=(z0+z1)/2, n=Math.max(1,Math.round(len/3.6)), sp=(len-.5)/n, y0=TOP+(ci%4)*.0012;
    const at=(a,b)=>ex?[x0+b,mz+a]:[mx+a,z0+b];
    const open=[-1,1].map(s=>{ const o=[]; for(let i=0;i<n;i++){ let k=0; for(const t of [.2,.5,.8]) if(!walled(...at(s*(W+.9),.25+sp*(i+t)))) k++; o.push(k/3); } return o; });
    const op=(s,b)=>{ const t=THREE.MathUtils.clamp((b-.25)/sp-.5,0,n-1), i=Math.floor(t), q=open[s]; return q[i]+((q[i+1]??q[i])-q[i])*(t-i); };
    const v=(a,y,b,nr,k)=>{ const [x,z]=at(a,b); P.push(x,y,z); N.push(...(ex?[nr[2],nr[1],nr[0]]:nr)); Q.push(a,b,W,H); O.push(op(0,b),op(1,b),sp,ex?1:0); K.push(k); };
    const face=(p,nr,k)=>{ const e=[0,1,2].map(i=>p[1][i]-p[0][i]), f=[0,1,2].map(i=>p[2][i]-p[0][i]), d=(e[1]*f[2]-e[2]*f[1])*nr[0]+(e[2]*f[0]-e[0]*f[2])*nr[1]+(e[0]*f[1]-e[1]*f[0])*nr[2];      // both sides are drawn, but the light needs the front to face out
      for(const i of (d>0)!==ex?[0,1,2,0,2,3]:[0,2,1,0,3,2]) v(...p[i],nr,k); };
    const block=(a,b,wa,wb,y,h,k,top)=>{ const a0=a-wa/2,a1=a+wa/2,b0=b-wb/2,b1=b+wb/2,y1=y+h; face([[a0,y,b0],[a0,y1,b0],[a0,y1,b1],[a0,y,b1]],[-1,0,0],k); face([[a1,y,b0],[a1,y1,b0],[a1,y1,b1],[a1,y,b1]],[1,0,0],k); face([[a0,y,b0],[a0,y1,b0],[a1,y1,b0],[a1,y,b0]],[0,0,-1],k); face([[a0,y,b1],[a0,y1,b1],[a1,y1,b1],[a1,y,b1]],[0,0,1],k);
      const y2=top?y1:y; face([[a0,y2,b0],[a1,y2,b0],[a1,y2,b1],[a0,y2,b1]],[0,top?1:-1,0],k); };
    for(let i=0;i<n;i++){ const b0=i?.25+sp*i:0, b1=i<n-1?.25+sp*(i+1):len; face([[-W,y0,b0],[W,y0,b0],[W,y0,b1],[-W,y0,b1]],[0,1,0],0); face([[-W,H-.07,b0],[W,H-.07,b0],[W,H-.07,b1],[-W,H-.07,b1]],[0,-1,0],1);
      if(i%2===0){ const b=.25+sp*(i+.5); block(0,b,.11,Math.min(1.3,sp*.5),H-.115,.045,4); block(0,b,.04,Math.min(1.2,sp*.46),H-.155,.04,3); } }
    for(const s of [-1,1]) face([[s*(W+.012),0,0],[s*(W+.012),y0,0],[s*(W+.012),y0,len],[s*(W+.012),0,len]],[s,0,0],2); for(const b of [-.012,len+.012]) face([[-W,0,b],[-W,y0,b],[W,y0,b],[W,0,b]],[0,0,b<0?-1:1],2);
    block(W*.45,len/2,.022,len-.1,H-.092,.022,4);                                                          // conduit
    for(let i=0;i<=n;i++){ const b=.25+sp*i; block(0,b,2*W-.1,.22,H-.30,.235,1); for(const s of [-1,1]) if(!hallBlocks?.inside(...at(s*(W-.25),b),.75)&&!gateWork.open(...at(s*(W-.25),b))&&!mess.open(...at(s*(W-.25),b))) block(s*(W-.25),b,.43,.43,y0,.13,2,true); } });
  const g=new THREE.BufferGeometry(); for(const [k,a,s] of [['position',P,3],['normal',N,3],['aQ',Q,4],['aO',O,4],['aK',K,1]]) g.setAttribute(k,new THREE.Float32BufferAttribute(a,s));
  const mat=new THREE.MeshLambertMaterial({side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-6});
  mat.onBeforeCompile=sh=>{ sh.uniforms.tTile={value:tile}; sh.uniforms.uDim=CATU.uDim; sh.vertexShader='attribute vec4 aQ,aO; attribute float aK; varying vec4 vQ,vO; varying float vK;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vQ=aQ; vO=aO; vK=aK;');
    sh.fragmentShader='varying vec4 vQ,vO; varying float vK; uniform sampler2D tTile; uniform float uDim;\n'+sh.fragmentShader; };
  const COL=`
  float a=vQ.x, l=vQ.y, W=vQ.z, far=smoothstep(8.,40.,vFogDepth), b=texture2D(tEx,vXw.xz/5.).r, g=texture2D(tEx,(vXw.xz+vXw.y)/1.1).g; vec3 c;
  if(vK<.5){                                                       // floor: light marble tiles of about 60 cm, a dark border along both sides
    float bw=min(.30,W*.22), in_=W-bw, nx=max(1.,floor(2.*in_/.6+.5)), ts=2.*in_/nx; bool edge=abs(a)>in_; vec2 q=edge?vec2((a>0.?a-in_:a+W)/bw,l/ts):vec2((a+in_)/ts,l/ts), id=floor(q)+(edge?vec2(a>0.?40.:60.,0.):vec2(0.)), f=q-floor(q);
    float h=fract(sin(dot(id,vec2(12.99,78.23)))*43758.5), h2=fract(h*57.3), h3=fract(h*913.7);
    vec2 r=f-.5; if(h2<.5) r=vec2(-r.y,r.x); if(h3<.5) r=-r; if(edge) r*=vec2(bw/ts,1.);
    float cx=floor(h*3.99), cy=2.*floor(h3*1.99)+mod(cx+(edge?1.:0.),2.); vec2 uv=vec2(.125+.25*cx,1.-(.055+.25*cy))+r*.205, sc=vec2(.205/ts);      // one of the scan's own tiles, turned
    vec3 t=textureGrad(tTile,uv,dFdx(vQ.xy)*sc,dFdy(vQ.xy)*sc).rgb; t=mix(t,edge?vec3(.085,.070,.068):vec3(.335,.290,.272),max(far*.7,edge?0.:.42));
    c=t*(edge?vec3(.80,.78,.74):vec3(1.50,1.60,1.54))*(.90+.18*h2);
    vec2 d=(.5-abs(f-.5))*(edge?vec2(bw,ts):vec2(ts)), fw=fwidth(vQ.xy); vec2 jn=1.-smoothstep(vec2(.0014),vec2(.0030)+fw,d); exJ=max(jn.x,jn.y)*(1.-.6*smoothstep(.01,.06,max(fw.x,fw.y)));
    c=mix(c,vec3(.115,.100,.082),exJ*.75);
    float lane=exp(-a*a/(W*W*.20)), du=smoothstep(.42,.80,b*.6+g*.4+.22*smoothstep(in_-.25,W,abs(a))); c*=1.-.10*lane*b; c=mix(c,vec3(.30,.255,.19),du*.34);      // dust where nobody walks
    exG=(1.-.75*du)*(1.-exJ)*(.80+.2*h3)*(edge?1.2:1.);
  } else if(vK<1.5){ c=vec3(.60,.585,.54)*(.86+.10*b+.08*g); float st=smoothstep(.66,.86,b*.75+texture2D(tEx,vXw.zx/2.3).r*.35); c=mix(c,vec3(.36,.30,.21),st*.38); }      // whitewash with a few damp stains
  else if(vK<2.5) c=vec3(.082,.072,.070)*(.70+.6*g);
  else if(vK<3.5) c=vec3(.82,.84,.82);
  else c=vec3(.50,.50,.47);
  diffuseColor.rgb=c*mix(1.,.55,uDim);`;
  const LIGHT=`
  if(uEx>.001){ float a=vQ.x, W=vQ.z, H=vQ.w, sp=vO.z;
    float lf=vO.x*exp(-(a+W)/2.3), rt=vO.y*exp(-(W-a)/2.3), day=clamp(.38+.62*(lf+rt),0.,1.15);               // daylight comes in from the open sides
    float s2=2.*sp, dl=abs(fract((vQ.y-.25-.5*sp)/s2+.5)-.5)*s2, up=vK<.5?H:max(H-.15-vXw.y,.25), lamp=uDim*(vK>.5&&vK<1.5?.16/(1.+.55*dl*dl+.3*a*a):.42/(1.+.16*(dl*dl+a*a)+.03*up*up));
    vec3 ind=reflectedLight.indirectDiffuse; outgoingLight-=ind;
    if(vK>.5&&vK<1.5||vK>3.5){ float il=dot(ind,vec3(.3,.6,.1)); ind=mix(ind,il*vec3(1.05,1.,.90),.75)*3.0; }
    outgoingLight+=ind*mix(day,1.,.25*uDim)+diffuseColor.rgb*vec3(1.,.93,.80)*lamp*1.9;
    if(vK>2.5&&vK<3.5) outgoingLight=vec3(1.,.97,.90)*mix(.50,1.9,uDim);
    if(vK<.5){                                                     // polish: what the floor mirrors is worked out from the shape of the corridor
      vec3 V=normalize(vXw-cameraPosition); vec2 al=vO.w>.5?vec2(V.z,V.x):vec2(V.x,V.z); float ry=max(-V.y,.002), sd=al.x>0.?1.:-1., ts=(W-a*sd)/max(abs(al.x),.001), tc=(H-.07)/ry;
      float hy=ry*ts, bb=vQ.y+al.y*ts, op=al.x>0.?vO.y:vO.x; vec3 sky=mix(uSkyH,uSkyT,clamp(ry*1.5,0.,1.)), outs=mix(vec3(.16,.17,.11)*dot(uSkyH,vec3(.4)),sky,smoothstep(.02,.16,ry));
      float pd=abs(fract((bb-.25)/sp+.5)-.5)*sp, pw=fwidth(bb)*.7+.03+hy*.03, pil=1.-smoothstep(.175-pw*.5,.175+pw,pd); vec3 wl=vec3(.11,.060,.042)*dot(uSkyH,vec3(.5));
      vec3 side=mix(wl,mix(outs,wl,pil*.85),op); side=mix(side,wl*1.6,smoothstep(H-.32,H-.24,hy)*.6);
      float bc=vQ.y+al.y*tc, lc=abs(fract((bc-.25-.5*sp)/s2+.5)-.5)*s2, ac=a+al.x*tc; vec3 ceil_=vec3(.30,.29,.26)*dot(uSkyH,vec3(.33))*day+vec3(1.,.95,.84)*mix(.10,1.7,uDim)*(1.-smoothstep(.55,.85,lc))*(1.-smoothstep(.03,.16,abs(ac)));
      vec3 m=mix(side,ceil_,smoothstep(-.03,.03,ts-tc)); float fr=.065+.72*pow(1.-ry,4.5); outgoingLight=mix(outgoingLight,m,fr*exG*.85); } }`;
  exPatch(mat,'corridor',COL,LIGHT); const inner=mat.onBeforeCompile; mat.onBeforeCompile=(sh,r)=>{ inner(sh,r); sh.fragmentShader=sh.fragmentShader.replace('float exGlass=0.,','float exJ=0., exG=0., exGlass=0.,'); };
  const mesh=new THREE.Mesh(g,mat); mesh.name='corridors'; mesh.receiveShadow=true; mesh.visible=false; scene.add(mesh);
  return { mesh, show(on){ mesh.visible=on; }, y(x,z){ for(const c of L) if(x>c[0]&&x<c[1]&&z>c[2]&&z<c[3]) return TOP; return 0; } };      // y: height of the floor here, 0 outside
})();
