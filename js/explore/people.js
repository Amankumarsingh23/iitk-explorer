// Explorer: students on campus. One jointed body and one cycle, each drawn many times in a single call, and animated on the graphics chip:
// walking, standing and talking, or pedalling (the legs really follow the pedals). Also the parked cycles at halls and stands.
/* ================= EXPLORER · PEOPLE AND CYCLES ================= */
const kit3=(()=>{ // small model builder: pieces tagged with a body part and a colour slot
  const make=()=>({p:[],n:[],a:[],m:[]});
  const add=(o,g,part,slot,x=0,y=0,z=0,rx=0,rz=0,s=[1,1,1])=>{ g=g.index?g.toNonIndexed():g; const M=new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,0,rz)),new THREE.Vector3(...s)); g.applyMatrix4(M);
    o.p.push(...g.attributes.position.array); o.n.push(...g.attributes.normal.array); for(let i=0;i<g.attributes.position.count;i++){ o.a.push(part); o.m.push(slot); } };
  const tube=(o,a,b,r0,r1,part,slot,seg=6)=>{ const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),L=A.distanceTo(B), g=new THREE.CylinderGeometry(r1,r0,L,seg,1,true).toNonIndexed(); g.applyMatrix4(new THREE.Matrix4().compose(A.clone().add(B).multiplyScalar(.5),new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),B.sub(A).normalize()),new THREE.Vector3(1,1,1)));
    o.p.push(...g.attributes.position.array); o.n.push(...g.attributes.normal.array); for(let i=0;i<g.attributes.position.count;i++){ o.a.push(part); o.m.push(slot); } };
  const build=o=>{ const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(o.p,3)); g.setAttribute('normal',new THREE.Float32BufferAttribute(o.n,3)); g.setAttribute('aP',new THREE.Float32BufferAttribute(o.a,1)); g.setAttribute('aM',new THREE.Float32BufferAttribute(o.m,1)); return g; };
  return {make,add,tube,build}; })();
// lite: the same shape with about a quarter of the triangles, for people further away and for the shadows on the ground
const bodyOf=lite=>{ const o=kit3.make(), A=kit3.add, lathe=(pts,seg=10)=>new THREE.LatheGeometry((lite&&pts.length>4?pts.filter((q,i)=>i%2===0||i===pts.length-1):pts).map(([r,y])=>new THREE.Vector2(r,y)),lite?(seg>9?6:4):seg), ball=(r,w=7,h=5)=>new THREE.SphereGeometry(r,lite?5:w,lite?(r>.06?4:2):h);
  // colour slots: 0 skin, 1 shirt, 2 trousers, 3 hair, 4 shoes, 5 bag
  A(o,lathe([[.0,.86],[.15,.87],[.165,.95],[.15,1.06],[.165,1.20],[.188,1.32],[.180,1.385],[.135,1.43],[.07,1.462],[.0,1.48]]),0,1,0,0,0,0,0,[1,1,.66]);
  A(o,lathe([[.0,.80],[.13,.82],[.162,.90],[.155,.97]]),0,2,0,0,0,0,0,[1,1,.70]);
  A(o,lathe([[.055,1.44],[.05,1.55]],8),9,0); A(o,ball(.1,9,8),9,0,0,1.625,.008,0,0,[.86,1.2,1]); A(o,ball(.02,6,5),9,0,0,1.615,.108);                                // neck, head, nose
  A(o,new THREE.SphereGeometry(.110,lite?6:10,lite?3:6,0,6.2832,0,1.95),9,3,0,1.640,-.014,-.62,0,[.92,1.10,1.06]); A(o,ball(.085,8,8),11,3,0,1.53,-.075,0,0,[1.0,1.9,.55]);          // short hair; long hair (part 11)
  for(const s of [1,-1]){ const L=s>0?0:1;
    A(o,lathe([[.045,.45],[.058,.55],[.078,.78],[.082,.90],[.05,.95]],7),1+L,2,s*.085);                         // thigh
    A(o,lathe([[.046,.10],[.052,.24],[.058,.36],[.055,.47],[.03,.51]],7),3+L,2,s*.085);                          // shin
    A(o,ball(.052,8,6),3+L,4,s*.085,.045,.045,0,0,[.85,.78,2.1]);                                                // shoe
    A(o,lathe([[.038,1.12],[.043,1.22],[.049,1.32],[.050,1.355],[.041,1.392],[.022,1.412],[.0,1.417]],8),5+L,1,s*.184);                       // sleeve
    A(o,lathe([[.024,.88],[.032,1.0],[.036,1.10],[.03,1.15]],6),7+L,0,s*.192); A(o,ball(.038,6,4),7+L,0,s*.192,.845,.006,0,0,[.7,1.35,1]); }   // forearm and hand
  A(o,new THREE.BoxGeometry(.27,.38,.13,lite?1:2,lite?1:2,1),10,5,0,1.22,-.185); A(o,new THREE.BoxGeometry(.21,.2,.05),10,5,0,1.14,-.27); for(const s of [1,-1]) A(o,new THREE.BoxGeometry(.035,.34,.02),10,5,s*.095,1.27,.118);
  return kit3.build(o); };
const cycleOf=lite=>{ const o=kit3.make(), T=(a,b,r,part=0,slot=0,r2=r)=>kit3.tube(o,a,b,r,r2,part,slot,lite?3:4), R0=.335, zr=-.53, zf=.55;   // slots: 0 paint, 1 black, 2 metal
  for(const [z,part] of [[zr,1],[zf,2]]){ const t=new THREE.TorusGeometry(R0-.02,.02,lite?3:4,lite?12:18); t.rotateY(Math.PI/2); kit3.add(o,t,part,1,0,R0,z); if(!lite){ const rim=new THREE.TorusGeometry(R0-.045,.009,3,18); rim.rotateY(Math.PI/2); kit3.add(o,rim,part,2,0,R0,z); }
    for(let i=0;i<(lite?0:10);i++){ const a=i/10*6.2832; kit3.tube(o,[0,R0,z],[0,R0+Math.cos(a)*(R0-.045),z+Math.sin(a)*(R0-.045)],.0035,.0035,part,2,3); } T([-.045,R0,z],[.045,R0,z],.022,part,2);
    const g=new THREE.TorusGeometry(R0+.03,.016,lite?3:4,lite?6:12,2.5); g.rotateZ(z===zr?.55:.35); g.rotateY(-Math.PI/2); kit3.add(o,g,0,1,0,R0,z); }                           // mudguards
  const bb=[0,.28,.02], seat=[0,.84,-.19], head=[0,.90,.33], low=[0,.74,.38]; T(bb,seat,.016); T(seat,head,.015); T(bb,low,.018); T(low,[0,1.0,.295],.019); T(bb,[0,R0,zr],.011); T(seat,[0,R0,zr],.010);
  for(const s of [.05,-.05]) T([s*.9,.73,.385],[s,R0,zf],.011,0,2); T(seat,[0,.93,-.21],.012,0,2); kit3.add(o,new THREE.SphereGeometry(.1,lite?5:8,lite?3:6),0,1,0,.945,-.225,0,0,[.85,.34,1.35]);
  T([0,1.0,.295],[0,1.07,.28],.014,0,2); for(const s of [1,-1]){ T([0,1.07,.28],[s*.2,1.10,.34],.011,0,2); T([s*.2,1.10,.34],[s*.26,1.08,.24],.011,0,2); T([s*.255,1.082,.27],[s*.27,1.075,.16],.017,0,1); }
  T([.06,.72,-.72],[.06,.72,-.28],.008,0,2); T([-.06,.72,-.72],[-.06,.72,-.28],.008,0,2); kit3.add(o,new THREE.BoxGeometry(.14,.012,.44),0,2,0,.725,-.5); for(const s of [1,-1]) T([s*.06,.72,-.68],[s*.05,R0,zr],.006,0,2);   // carrier
  kit3.add(o,new THREE.BoxGeometry(.02,.07,.46),0,1,.05,.31,-.24,.05); { const c=new THREE.CylinderGeometry(.085,.085,.008,lite?7:14); c.rotateZ(Math.PI/2); kit3.add(o,c,3,2,.055,bb[1],bb[2]); }
  for(const s of [1,-1]){ T([s*.075,bb[1],bb[2]],[s*.085,bb[1]+s*.16,bb[2]],.011,3,2); kit3.add(o,new THREE.BoxGeometry(.09,.022,.07),3,1,s*.125,bb[1]+s*.16,bb[2]); }
  return kit3.build(o); };
const bodyGeo=bodyOf(), cycleGeo=cycleOf(), LITE_D=26;      // metres from the camera where the lite copies begin
const peopleLod={k:1};      // 0: everyone in full detail (the line-up, js/explore/lineup.js)
const POSE=`attribute float aP,aM; attribute vec4 aA; varying vec3 vKol;
  void rx(inout vec3 p,inout vec3 n,vec3 o,float a){ float c=cos(a),s=sin(a); vec3 q=p-o; p=o+vec3(q.x,q.y*c-q.z*s,q.y*s+q.z*c); n=vec3(n.x,n.y*c-n.z*s,n.y*s+n.z*c); }\n`;
function poseMat(decl,body){ const m=new THREE.MeshLambertMaterial({side:THREE.DoubleSide}); m.onBeforeCompile=sh=>{ sh.uniforms.uTime=TIME; sh.uniforms.uSky=skyU.hor; sh.uniforms.uWho={value:wardrobe.tex};
    sh.vertexShader=POSE+decl+sh.vertexShader.replace('#include <beginnormal_vertex>','vec3 objectNormal=vec3(normal); vec3 pP=position; pose(pP,objectNormal);').replace('#include <begin_vertex>','vec3 transformed=pP;');
    sh.fragmentShader='varying vec3 vKol; uniform vec3 uSky;\n'+sh.fragmentShader.replace('#include <color_fragment>',(body==='body'?'if(vFogDepth<1.7&&fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))>(vFogDepth-.7)) discard;\n':'')+'diffuseColor.rgb=vKol;').replace('#include <opaque_fragment>','outgoingLight+=diffuseColor.rgb*uSky*.16;\n#include <opaque_fragment>'); }; m.customProgramCacheKey=()=>'ex-pose-'+body; m.userData.decl=decl; return m; }
// their real shadow: the same moving model pressed flat on the ground, away from the sun. Only where the sun reaches, and never twice on one spot (stencil)
function flatShade(from,key){ const m=new THREE.ShadowMaterial({color:0x04050a,depthWrite:false,side:THREE.DoubleSide,stencilWrite:true,stencilFunc:THREE.EqualStencilFunc,stencilRef:0,stencilFuncMask:127,stencilWriteMask:127,stencilZPass:THREE.IncrementStencilOp});
  m.onBeforeCompile=sh=>{ sh.uniforms.uTime=TIME; sh.uniforms.uWho={value:wardrobe.tex}; sh.uniforms.uL={value:LIGHT_DIR}; sh.vertexShader=POSE+'uniform vec3 uL;\n'+from.userData.decl+sh.vertexShader.replace('#include <beginnormal_vertex>','vec3 objectNormal=vec3(normal); vec3 pP=position; pose(pP,objectNormal);').replace('#include <begin_vertex>','vec3 transformed=pP;')
      .replace('#include <project_vertex>','vec4 wp=instanceMatrix*vec4(transformed,1.); float y0=instanceMatrix[3].y+.025; wp.xz-=uL.xz/uL.y*max(wp.y-y0,0.); wp.y=y0; vec4 mvPosition=viewMatrix*wp; gl_Position=projectionMatrix*mvPosition;').replace('#include <worldpos_vertex>','vec4 worldPosition=wp;');
    sh.fragmentShader=sh.fragmentShader.replace('( 1.0 - getShadowMask() )','getShadowMask()'); }; m.customProgramCacheKey=()=>'ex-flat-'+key; return m; }
// aA: phase, mode (0 on foot, 1 cycling), how big the steps are, talking with the hands · aB.x: who this is, a row in wardrobe.tex
const bodyMat=poseMat(`attribute vec4 aB; uniform float uTime; uniform sampler2D uWho;
  vec4 who(float k){ return texture2D(uWho,vec2((k+.5)/${wardrobe.COLS}.,(aB.x+.5)/${wardrobe.ROWS}.)); }
  void pose(inout vec3 p,inout vec3 n){ float id=floor(aP+.5), ride=aA.y, amp=aA.z; vec3 skin=who(0.).rgb, aC1=who(1.).rgb, aC2=who(2.).rgb; vec2 aF=vec2(who(5.).a,who(3.).a);
    vKol=aM<.5?skin:aM<1.5?aC1:aM<2.5?aC2:aM<3.5?vec3(.018,.014,.012):aM<4.5?mix(vec3(.045,.045,.05),vec3(.62,.61,.58),step(.55,fract(aC1.x*7.+aC2.y*13.))):aC2.zxy*.5+aC1*.25;
    if(id==10.&&aF.x<.5||id==11.&&aF.y<.5){ p=vec3(0.,1.25,0.); return; }
    bool L=(id==1.||id==3.||id==5.||id==7.); float sx=L?1.:-1., ph=aA.x+(L?0.:3.14159); vec3 hip=vec3(sx*.085,.90,0.), knee=vec3(sx*.085,.47,0.), sh=vec3(sx*.192,1.39,0.), el=vec3(sx*.192,1.12,0.);
    float lean=ride>.5?.20:.05*amp;
    if(id>=1.&&id<=4.){ float th,kn;
      if(ride>.5){ vec2 F=vec2(.02-.03+.16*sin(ph)+.18,.28+.09+.16*cos(ph)-.98); float d=min(length(F),.828); float td=atan(-F.x,-F.y);   // two-bone reach from hip to pedal
        th=td-acos(clamp((.1849+d*d-.1600)/(.86*d),-1.,1.)); kn=3.14159-acos(clamp((.1849+.1600-d*d)/.344,-1.,1.)); }
      else { th=-.50*amp*sin(ph)-.06*amp; kn=.06+amp*(.12+.78*max(0.,cos(ph+.35))); }
      if(id>=3.) rx(p,n,knee,kn); rx(p,n,hip,th); }
    else if(id>=5.&&id<=8.){ float ua,fa; if(ride>.5){ ua=-.86; fa=-.30; } else { ua=.42*amp*sin(ph)-.04; fa=-.18-.30*amp; float g=aA.w*(.5+.5*sin(uTime*1.7+aA.x*3.+sx)); fa-=1.25*g; ua-=.25*g; }
      if(id>=7.) rx(p,n,el,fa); rx(p,n,sh,ua); rx(p,n,vec3(0.,.90,0.),lean); }
    else { if(id==9.||id==11.) rx(p,n,vec3(0.,1.47,0.),ride>.5?-.14:aA.w*.10*sin(uTime*1.1+aA.x*5.)); rx(p,n,vec3(0.,.90,0.),lean); if(ride<.5) p.z+=.004*sin(uTime*1.6+aA.x)*step(1.,p.y); }
    if(ride>.5) p+=vec3(0.,.08,-.18); else p.y+=amp*(.022*cos(2.*aA.x)-.016); }\n`,'body');
const cycleMat=poseMat(`attribute vec3 aC1; uniform float uTime;
  void pose(inout vec3 p,inout vec3 n){ vKol=aM<.5?aC1:aM<1.5?vec3(.022):vec3(.36,.37,.38); if(aP>2.5) rx(p,n,vec3(0.,.28,.02),aA.x); else if(aP>.5) rx(p,n,vec3(0.,.335,aP<1.5?-.53:.55),aA.y); }\n`,'cycle');
const FLAT_N=64;
class Troop{ // many copies of one model, each with its own pose and colours
  constructor(geo,mat,n,cols,flat,lite){ this.g=geo.clone(); this.n=n; this.at={}; for(const [k,s] of [['aA',4],...cols]){ const a=new THREE.InstancedBufferAttribute(new Float32Array(n*s),s); a.setUsage(THREE.DynamicDrawUsage); this.g.setAttribute(k,a); this.at[k]=a; }
    this.m=new THREE.InstancedMesh(this.g,mat,n); this.m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); this.m.frustumCulled=false; this.m.count=0; this.m.visible=false; this.m.receiveShadow=true;
    // m holds everyone and is never drawn; the two in d are drawn and hold only those in view: near ones in full, the others lite
    this.d=[geo,lite].map(q=>{ const c=q.clone(), da=Object.entries(this.at).map(([k,a])=>{ const b=new THREE.InstancedBufferAttribute(new Float32Array(n*a.itemSize),a.itemSize); b.setUsage(THREE.DynamicDrawUsage); c.setAttribute(k,b); return [a,b,a.itemSize]; }); const d=new THREE.InstancedMesh(c,mat,n); d.userData.da=da; d.instanceMatrix.setUsage(THREE.DynamicDrawUsage); d.frustumCulled=false; d.count=0; d.visible=false; d.receiveShadow=true; scene.add(d); return d; });
    // shadows only for those within 45 m: further away nobody can see them, and they cost as much as the people themselves
    const fg=lite.clone(), fa=this.fa=(cols.some(c=>c[0]==='aB')?['aA','aB']:['aA']).map(k=>{ const s=this.at[k].itemSize, a=new THREE.InstancedBufferAttribute(new Float32Array(FLAT_N*s),s); a.setUsage(THREE.DynamicDrawUsage); fg.setAttribute(k,a); return [this.at[k],a,s]; }); this.fn=0;
    const f=this.f=new THREE.InstancedMesh(fg,flat,FLAT_N); f.instanceMatrix.setUsage(THREE.DynamicDrawUsage); f.count=0; f.frustumCulled=false; f.receiveShadow=true; f.visible=false; f.renderOrder=12.9; scene.add(f); }
  put(i,x,y,z,h,a,roll=0,s=1,who=0){ _E.set(0,h,roll,'YXZ'); _Q.setFromEuler(_E); _P.set(x,y,z); _S.setScalar(s); _M.compose(_P,_Q,_S); this.m.setMatrixAt(i,_M); this.at.aA.setXYZW(i,...a); if(this.at.aB) this.at.aB.setX(i,who);
    if(this.fn<FLAT_N&&(x-wk.x)**2+(z-wk.z)**2<2025&&y>-9){ const j=this.fn++; this.f.setMatrixAt(j,_M); for(const [from,to,s] of this.fa) for(let q=0;q<s;q++) to.array[j*s+q]=from.array[i*s+q]; } }
  show(n){ this.m.count=n; this.cull(); const f=this.f, c=n?this.fn:0; this.fn=0; f.count=c; f.visible=c>0; if(c){ f.instanceMatrix.needsUpdate=true; for(const q of this.fa) q[1].needsUpdate=true; } }
  cull(){ const M=this.m.instanceMatrix.array, c=camera.position; for(const d of this.d) d.count=0; for(let i=0;i<this.m.count;i++){ const o=i*16; _ps.center.set(M[o+12],M[o+13]+.9,M[o+14]); if(M[o+13]<-9||!_fr.intersectsSphere(_ps)) continue;
      const d=this.d[((M[o+12]-c.x)**2+(M[o+14]-c.z)**2)*peopleLod.k<LITE_D*LITE_D?0:1], D=d.instanceMatrix.array, j=d.count++; for(let q=0;q<16;q++) D[j*16+q]=M[o+q]; for(const [a,b,s] of d.userData.da) for(let q=0;q<s;q++) b.array[j*s+q]=a.array[i*s+q]; }
    for(const d of this.d){ d.visible=d.count>0; if(d.count){ d.instanceMatrix.needsUpdate=true; for(const q of d.userData.da) q[1].needsUpdate=true; } } } }
const _ps=new THREE.Sphere(new THREE.Vector3(),1.5);
const gndY=(x,z)=>{ const f=corridors&&corridors.y(x,z)||hallBlocks&&hallBlocks.y(x,z); if(f) return f; if(street){ const y=street.y(x,z); return y||(surfAt(x,z)&4?.1:0); } const s=surfAt(x,z); return s&8?.2:s&4?.13:0; };     // roads and paths are drawn slightly raised

const crowd=(()=>{ const r=rng(2027), f=(a,b)=>a+(b-a)*r(), pick=a=>a[(r()*a.length)|0], NW=isCoarse?30:76, NC=isCoarse?10:28, NG=isCoarse?4:10, MAXP=NW+NC+NG*4+1, LAST=MAXP-1, R=150;
  const BK=['#1b1d22','#8c1f24','#1e3f7a','#20553a','#6d6f74','#b8641d'].map(C);
  const flatB=flatShade(bodyMat,'body'), flatC=flatShade(cycleMat,'cycle');
  const body=new Troop(bodyGeo,bodyMat,MAXP,[['aB',4]],flatB,bodyOf(1)), cyc=new Troop(cycleGeo,cycleMat,NC+1,[['aC1',3]],flatC,cycleOf(1)), park=new Troop(cycleGeo,cycleMat,420,[['aC1',3]],flatC,cycleOf(1));
  // Who is who. Every walker, cyclist and group member owns one row of wardrobe.tex for as long as they are around: W[i] has row i, Y[i] row NW+i,
  // member j of G[i] row NW+NC+4*i+j, you the last crowd row, and the line-up the 16 rows after that. A copy that draws somebody only points to the row,
  // so it no longer matters which copy that is. A new person moves into a row only when its owner is sent to another place, out of sight.
  const born=(a,row=a.row)=>{ a.row=row; a.gen=(a.gen||0)+1; const p=wardrobe.person(row*7919+a.gen*104729); a.sig=wardrobe.write(row,p); a.sc=p.sc; return a; };
  for(let i=0;i<=NC;i++){ const c=pick(BK); cyc.at.aC1.setXYZ(i,c.r,c.g,c.b); }
  wardrobe.write(LAST,wardrobe.you()); cyc.at.aC1.setXYZ(NC,...C('#b3161f').toArray());   // you
  for(let i=0;i<16;i++) wardrobe.write(MAXP+i,wardrobe.person(9001+i*31));      // the line-up
  const mkA=(net,v)=>({...spawn(net),v,v0:v,x:1e6,z:1e6,sc:1,side:f(-1,1),dodge:0,ph:f(0,6)}), W=[],Y=[],G=[];
  for(let i=0;i<NW;i++) W.push(born(mkA(footNet,f(1.15,1.65)),i)); for(let i=0;i<NC;i++) Y.push(born(mkA(bikeNet,f(3.2,5.2)),NW+i)); for(let i=0;i<NG;i++){ const g={...mkA(footNet,0),n:2+(r()*3|0),ok:false,who:[]}; for(let j=0;j<4;j++) g.who.push(born({},NW+NC+i*4+j)); G.push(g); }
  // friends walking side by side
  for(let i=1;i<NW;i+=2) if(r()<.5) W[i].pal=W[i-1];
  const lead=W.filter(a=>!a.pal);
  // soft contact shade right under everyone
  const sh=(()=>{ const g=new THREE.PlaneGeometry(1,1); g.rotateX(-Math.PI/2); const c=document.createElement('canvas'); c.width=c.height=64; const x=c.getContext('2d'), q=x.createRadialGradient(32,32,2,32,32,31); q.addColorStop(0,'rgba(0,0,0,.9)'); q.addColorStop(.5,'rgba(0,0,0,.5)'); q.addColorStop(1,'rgba(0,0,0,0)'); x.fillStyle=q; x.fillRect(0,0,64,64);
    const m=new THREE.InstancedMesh(g,new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,opacity:.5,depthWrite:false}),MAXP); m.renderOrder=13; m.frustumCulled=false; m.count=0; m.visible=false; scene.add(m); return m; })();
  let sn=0; const shade=(x,y,z,long,h=0)=>{ _E.set(0,h,0,'YXZ'); _Q.setFromEuler(_E); _P.set(x,y+.02,z); _S.set(long?.72:.80,1,long?2.1:.80); _M.compose(_P,_Q,_S); sh.setMatrixAt(sn++,_M); };
  // --- parked cycles: at the map's cycle stands, and in rows along the hall blocks
  const lot=[]; { const row=(x,z,ux,uz,n)=>{ const t=[]; for(let k=0;k<n;k++){ const px=x+ux*(k-(n-1)/2)*.66, pz=z+uz*(k-(n-1)/2)*.66; if(r()<.22) continue; if(!solid.clear(px,pz,.75)||surfAt(px,pz)&8) continue; if(treeKit.bushes.some(b=>Math.abs(b.x-px)<1.4&&Math.abs(b.z-pz)<1.4)) continue; t.push([px,pz]); } if(t.length<3) return false; const h=Math.atan2(-uz,ux);
        for(const [px,pz] of t) lot.push({x:px+f(-.05,.05),z:pz+f(-.1,.1),h:h+f(-.09,.09)+(r()<.12?Math.PI:0),roll:f(.06,.13),c:pick(BK),ph:f(0,6)}); return true; };
    for(const u of data.util||[]) if(u.t==='bikepark') search:for(let d=0;d<24;d+=3) for(let a=0;a<8;a++){ const q=a*Math.PI/4; if(row(u.x+Math.cos(q)*d,u.z+Math.sin(q)*d,Math.cos(q+1.57),Math.sin(q+1.57),14)) break search; }
    const halls=labels.filter(l=>/^(Girls )?Hall \d+$/.test(l.name)); for(const b of bInfo){ if(b.area<260||!halls.some(h=>Math.hypot(h.x-b.cx,h.z-b.cz)<150)) continue; let best=null; b.outer.forEach((p,i)=>{ const q=b.outer[(i+1)%b.outer.length], L=Math.hypot(q[0]-p[0],q[1]-p[1]); if(L>12&&(!best||L>best.L)) best={p,q,L}; }); if(!best) continue;
      const ux=(best.q[0]-best.p[0])/best.L, uz=(best.q[1]-best.p[1])/best.L; let nx=uz,nz=-ux; const mx=(best.p[0]+best.q[0])/2,mz=(best.p[1]+best.q[1])/2; if(pip(mx+nx,mz+nz,b.outer)){ nx=-nx;nz=-nz; } for(const t of [.5,.25,.75]) if(row(best.p[0]+ux*best.L*t+nx*2.4,best.p[1]+uz*best.L*t+nz*2.4,ux,uz,12)) break; }
    for(const [x,z,h] of gateWork.cycles) if(solid.clear(x,z,.3)&&r()>.15) lot.push({x:x+f(-.06,.06),z:z+f(-.06,.06),h:h+f(-.1,.1),roll:f(.06,.13),c:pick(BK),ph:f(0,6)});      // outside the front gate of Hall 1
    for(const b of lot) b.id=solid.add(b.x,b.z,.28); }
  let lx=1e9,lz=1e9,shown=[]; const parked=(x,z,force)=>{ if(!force&&Math.hypot(x-lx,z-lz)<12) return; lx=x; lz=z; shown=lot.filter(b=>!b.gone&&Math.hypot(b.x-x,b.z-z)<100).slice(0,420); shown.forEach((b,i)=>{ park.put(i,b.x,gndY(b.x,b.z),b.z,b.h,[b.ph,b.ph,0,0],b.roll); park.at.aC1.setXYZ(i,b.c.r,b.c.g,b.c.b); }); park.show(shown.length); };
  const busy=()=>{ const h=istParts(simMs).min/60; const k=h<5?.06:h<7.5?.35:h<9?1:h<18?.9:h<22.5?.7:.25; return k*(1-wxCur.rain*.6); };
  let first=true;
  return { LAST, NC, body, cyc, lot, W, Y, G,
    near:(x,z,d)=>{ let b=null; for(const q of lot){ if(q.gone) continue; const e=Math.hypot(q.x-x,q.z-z); if(e<d){ d=e; b=q; } } return b; },
    swap(b,old){ lot.splice(lot.indexOf(b),1); solid.drop(b.id); if(old) lot.unshift({x:old.x,z:old.z,h:old.h,roll:old.roll,c:old.c,ph:old.ph||0,own:old.own,id:solid.add(old.x,old.z,.28)}); parked(wk.x,wk.z,true); },      // take b out of the parked ones and leave old there
    bell(x,z,h){ for(const a of [...W,...G]){ const dx=a.x-x,dz=a.z-z,d=Math.hypot(dx,dz); if(d<14&&(dx*Math.sin(h)+dz*Math.cos(h))>-1) a.dodge=3; } },
    // the line-up: person i of the first sixteen, drawn in copy k
    cast(k,i,x,y,z,h,a,wheel){ body.put(k,x,y,z,h,a,0,1,MAXP+i); if(wheel!=null) cyc.put(k,x,y,z,h,[a[0],wheel,0,0],0); },
    castEnd(n,c){ body.show(n); cyc.show(c); park.show(0); sh.visible=false; },
    // for tools/people.py: everybody drawn in the last frame, with the look their copy points to (drawn) and the look they were born with (own)
    who(){ const o={}, B=body.at.aB.array; for(const [k,a] of this.seen||[]) o[a.row+'.'+a.gen]={drawn:wardrobe.sig(B[k*4]),own:a.sig}; return o; },
    step(dt,you){ if(lineUp.on&&wk.on) return lineUp.step(dt); if(!wk.on||!LIFE.on){ for(const t of [body,cyc,park]) t.show(0); sh.visible=false; return; } parked(you.x,you.z); sn=0; camera.updateMatrixWorld();
      _pm.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse); _fr.setFromProjectionMatrix(_pm); if(first){ first=false; _fr.planes.forEach(p=>p.setComponents(0,1,0,-1e9)); for(let i=0;i<60;i++){ recycle(lead,footNet,R,40); recycle(Y,bikeNet,R+40,20); recycle(G,footNet,R,10); } }
      recycle(lead,footNet,R,2); recycle(Y,bikeNet,R+40,2); recycle(G,footNet,R,1);
      const k=busy(), nw=Math.round(NW*k), nc=Math.round(NC*k), ng=Math.round(NG*k), seen=this.seen=[]; let n=0;
      const glide=(a,tx,tz,h,turn)=>{ const far=Math.hypot(tx-a.x,tz-a.z)>9; if(far){ a.x=tx; a.z=tz; a.h=h; if(a.same) a.same=0; else born(a); } else { const q=Math.min(1,dt*3.2); a.x+=(tx-a.x)*q; a.z+=(tz-a.z)*q; } a.h=a.h==null?h:a.h+angDiff(a.h,h)*Math.min(1,dt*turn); return far; };
      const shy=(a,rad)=>{ const dx=a.x-you.x,dz=a.z-you.z,d=Math.hypot(dx,dz); if(d<rad&&d>.01){ a.x+=dx/d*(rad-d); a.z+=dz/d*(rad-d); } return (you.x-a.x)*Math.sin(a.h||0)+(you.z-a.z)*Math.cos(a.h||0)>0?d:99; };
      for(let i=0;i<nw;i++){ const a=W[i], p=a.pal; a.dodge=Math.max(0,a.dodge-dt); let s;
        if(!p){ const ahead=shy(a,.75), go=a.v0*(ahead<1.5?.25:1); a.v+=(go-a.v)*Math.min(1,dt*4); advance(a,a.v*dt); s=sample(a); a.off=s.foot?a.side*s.w*.3:(s.w/2+.42)*(a.side<0?-1:1); a.off+=a.dodge>0?(a.off<0?-.8:.8):0; }
        else { s=sample(p); a.v=p.v; a.dodge=p.dodge; a.off=p.off+(p.off>0?.72:-.72)*(s.foot&&Math.abs(p.off)>.3?-1:1); }
        const h=Math.atan2(s.dx,s.dz); glide(a,s.x+s.dz*a.off,s.z-s.dx*a.off,h,5); if(p) shy(a,.75); solid.skirt(a,.3); a.ph+=a.v*dt*3.9/a.sc; const y=gndY(a.x,a.z); seen.push([n,a]); body.put(n,a.x,y,a.z,a.h,[a.ph,0,Math.min(1,a.v/1.2),p?.25:0],0,a.sc,a.row); shade(a.x,y,a.z); n++; }
      const slot0=n; let c=0; for(let i=0;i<nc;i++){ const a=Y[i], ahead=shy(a,.9), go=a.v0*(ahead<7?Math.max(0,(ahead-2)/5):1); a.v+=(go-a.v)*Math.min(1,dt*2); advance(a,a.v*dt); const s=sample(a), off=s.foot?-.3:s.w/2-.85, h=Math.atan2(s.dx,s.dz), h0=a.h; glide(a,s.x-s.dz*off,s.z+s.dx*off,h,4);
        a.roll=(a.roll||0)+(THREE.MathUtils.clamp(-angDiff(h0??a.h,a.h)/Math.max(dt,.004)*a.v*.06,-.3,.3)-(a.roll||0))*Math.min(1,dt*5); a.wh=(a.wh||0)+a.v*dt/.335; a.ph+=a.v*dt*1.15; const y=gndY(a.x,a.z); seen.push([n,a]); body.put(n,a.x,y,a.z,a.h,[a.ph,1,0,0],a.roll,1,a.row); cyc.put(c++,a.x,y,a.z,a.h,[a.ph,a.wh,0,0],a.roll); shade(a.x,y,a.z,1,a.h); n++; }
      for(let i=0;i<ng;i++){ const a=G[i], s=sample(a); if(a.kx!==a.pi+a.s){ if(a.kx!=null) a.who.forEach(q=>born(q)); a.kx=a.pi+a.s; a.ok=false; for(const sd of [1,-1]){ const o=(s.w/2+(s.foot?1.5:2.9))*sd, x=s.x+s.dz*o, z=s.z-s.dx*o; if(solid.clear(x,z,1.2)&&!(surfAt(x,z)&8)){ a.x=x; a.z=z; a.ok=true; break; } } } if(!a.ok||Math.hypot(a.x-you.x,a.z-you.z)<1.3) continue;
        for(let j=0;j<a.n;j++){ const q=a.ph+j/a.n*6.2832+Math.sin(j*9+a.ph)*.25, rr=a.n>2?.72:.5, x=a.x+Math.sin(q)*rr, z=a.z+Math.cos(q)*rr, y=gndY(x,z); seen.push([n,a.who[j]]); body.put(n,x,y,z,q+Math.PI,[a.ph+j*2.1,0,0,.55+.45*Math.sin(j*5+a.ph)],0,a.who[j].sc,a.who[j].row); shade(x,y,z); n++; } }
      // you: always the last copy, which has your colours
      if(you.show){ body.put(LAST,you.x,you.y,you.z,you.h,[you.ph,you.ride?1:0,you.amp,0],you.roll,1,LAST); for(let i=n;i<LAST;i++) body.put(i,0,-50,0,0,[0,0,0,0],0,0); shade(you.x,you.y,you.z,you.ride,you.h); n=MAXP; }
      if(you.bike){ const b=you.bike; for(let i=c;i<NC;i++) cyc.put(i,0,-50,0,0,[0,0,0,0],0,0); cyc.put(NC,b.x,b.y,b.z,b.h,[you.ride?you.ph:b.ph||0,b.wh||0,0,0],b.roll); if(!you.ride) shade(b.x,b.y,b.z,1,b.h); c=NC+1; }
      body.show(n); cyc.show(c); park.cull(); sh.count=sn; sh.visible=sn>0; sh.instanceMatrix.needsUpdate=true; sh.material.opacity=.62-.25*nightN; flatB.opacity=flatC.opacity=LIT.cast*(1-nightN*.5); flatB.visible=flatC.visible=LIT.cast>.06; } };
})();
