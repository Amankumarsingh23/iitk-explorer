// Explorer: students on campus. One jointed body and one cycle, each drawn many times in a single call, and animated on the graphics chip:
// walking, standing and talking, or pedalling (the legs really follow the pedals). Also the parked cycles at halls and stands.
// Who each person is (body, face, hair, clothes) is a row of js/explore/wardrobe.js; the shader here turns the one standard body into that person.
/* ================= EXPLORER · PEOPLE AND CYCLES ================= */
const kit3=(()=>{ // small model builder: pieces tagged with a body part, a colour slot and the variant they belong to (o.tag)
  const make=()=>({p:[],n:[],v:[],i:[],tag:0});
  const take=(o,g,part,slot)=>{ const b=o.p.length/3, P=g.attributes.position, N=g.attributes.normal; for(let k=0;k<P.count;k++){ o.p.push(P.getX(k),P.getY(k),P.getZ(k)); o.n.push(N.getX(k),N.getY(k),N.getZ(k)); o.v.push(part,slot,o.tag,0); }
    if(g.index) for(const k of g.index.array) o.i.push(b+k); else for(let k=0;k<P.count;k++) o.i.push(b+k); };
  const add=(o,g,part,slot,x=0,y=0,z=0,rx=0,rz=0,s=[1,1,1])=>{ g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,0,rz)),new THREE.Vector3(...s))); take(o,g,part,slot); };
  const tube=(o,a,b,r0,r1,part,slot,seg=6)=>{ const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),L=A.distanceTo(B), g=new THREE.CylinderGeometry(r1,r0,L,seg,1,true); g.applyMatrix4(new THREE.Matrix4().compose(A.clone().add(B).multiplyScalar(.5),new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),B.sub(A).normalize()),new THREE.Vector3(1,1,1))); take(o,g,part,slot); };
  // a smooth skin over rings [height, half width, half depth, middle x, middle z], from the bottom up
  const loft=(rings,seg,capB=1,capT=1)=>{ const p=[], ix=[], n=rings.length; for(const [y,a,b,cx=0,cz=0] of rings) for(let j=0;j<seg;j++){ const t=j/seg*6.2832; p.push(cx+a*Math.sin(t),y,cz+b*Math.cos(t)); }
    for(let i=0;i<n-1;i++) for(let j=0;j<seg;j++){ const a=i*seg+j, b=i*seg+(j+1)%seg; ix.push(a,b,a+seg,b,b+seg,a+seg); }
    for(const [on,i,up] of [[capB,0,0],[capT,n-1,1]]) if(on){ const c=p.length/3, [y,,,cx=0,cz=0]=rings[i]; p.push(cx,y,cz); for(let j=0;j<seg;j++){ const a=i*seg+j, b=i*seg+(j+1)%seg; up?ix.push(c,a,b):ix.push(c,b,a); } }
    const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(p,3)); g.setIndex(ix); g.computeVertexNormals(); return g; };
  const build=o=>{ const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(o.p,3)); g.setAttribute('normal',new THREE.Float32BufferAttribute(o.n,3)); g.setAttribute('aV',new THREE.Float32BufferAttribute(o.v,4)); g.setIndex(o.i); return g; };
  return {make,add,tube,loft,build}; })();
// One body for everybody, in three amounts of detail: 0 near, 1 middle, 2 far and for the shadows on the ground.
// It holds every hair style, hat, collar, bag and carried thing at once; the shader shows the pieces a person owns and folds the others away,
// and reshapes this standard body (1.745 m to the top of the head) into the person's own height, legs, shoulders, hips and girth.
// parts (which bone moves a piece): 0 body · 1 2 thighs · 3 4 shins · 5 6 upper arms · 7 8 forearms and hands · 9 head · 10 bag · 11 its straps · 13 14 feet · 15 umbrella
// colour slots: 0 skin · 1 top · 2 legs · 3 hair · 4 shoes · 5 bag · 6 second colour · 7 headwear · 8 scarf, shawl, umbrella · 9 dark · 10 light
// o.tag = group*16 + which one. groups: 1 hair (15: the hair under every style) · 2 headwear · 3 beard · 4 at the neck · 5 skirt of a kurta · 6 bag (2: the second strap) · 7 in the hand · 8 umbrella · 9 sole
const TORSO=[[.79,.135,.085],[.82,.166,.110],[.90,.170,.116],[.97,.160,.107],[1.05,.148,.098],[1.14,.153,.102],[1.24,.162,.110,0,.004],[1.32,.166,.108],[1.375,.160,.098],[1.413,.130,.086],[1.443,.078,.068],[1.47,.052,.055]];
// a band of cloth that lies on the body between x0 and x1: from height y0 on the chest up to the shoulder, and over it down the back to y1 (no y1: only the front)
const bandOn=(x0,x1,y0,y1,n,off)=>{ const at=y=>{ let i=0; while(i<TORSO.length-2&&TORSO[i+1][0]<y) i++; const a=TORSO[i], b=TORSO[i+1], t=(y-a[0])/(b[0]-a[0]), m=k=>(a[k]||0)+((b[k]||0)-(a[k]||0))*t; return [m(1),m(2),m(4)]; };
  const line=x=>{ const ax=Math.abs(x); let top=1.47; while(at(top)[0]<ax) top-=.0005; const q=[], P=(u,back)=>{ const y=top-(top-(back?y1:y0))*u*u, [a,b,c]=at(y); return [y,c+(back?-1:1)*b*Math.sqrt(Math.max(0,1-ax*ax/a/a))]; };
    for(let i=0;i<=n;i++) q.push(P(1-i/n,false)); if(y1) for(let i=1,m=Math.ceil(n*.5);i<=m;i++) q.push(P(i/m,true));
    return q.map(([y,z],i)=>{ const a=q[Math.max(0,i-1)], b=q[Math.min(q.length-1,i+1)], dy=b[0]-a[0], dz=b[1]-a[1], l=Math.hypot(dy,dz)||1; return [x,y,z,-dz/l,dy/l]; }); };      // the last two: outwards
  const A=line(x0), B=line(x1), p=[], ix=[]; A.forEach((a,i)=>{ const b=B[i]; for(const [q,h] of [[a,-.006],[a,off],[b,off],[b,-.006]]) p.push(q[0],q[1]+q[3]*h,q[2]+q[4]*h); if(i) for(let k=0;k<3;k++){ const u=(i-1)*4+k, v=i*4+k; ix.push(u,u+1,v,u+1,v+1,v); } });
  const e=(A.length-1)*4; ix.push(0,2,1,0,3,2,e,e+1,e+2,e,e+2,e+3); const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(p,3)); g.setIndex(ix); const h=g.toNonIndexed(); h.computeVertexNormals(); return h; };
const bodyOf=lod=>{ const o=kit3.make(), A=kit3.add, loft=kit3.loft, d=(a,b,c)=>[a,b,c][lod], T=(g,n)=>{ o.tag=g*16+n; }, far=lod>1, near=!lod, thin=(a,keep)=>lod?a.filter((q,i)=>keep(i)):a;
  const ell=(rx,ry,rz,w=7,h=5)=>{ const g=new THREE.SphereGeometry(1,d(w,5,4),d(h,3,2)); g.scale(rx,ry,rz); return g; };
  const part=(rx,ry,rz,w,h,p0,pl,t0,tl,tilt=0)=>{ const g=new THREE.SphereGeometry(1,d(Math.min(w,10),7,5),d(h,3,2),p0,pl,t0,tl); g.rotateX(tilt); g.scale(rx,ry,rz); return g; };
  const sg=d(12,8,6), lg=d(9,6,4), ag=d(8,5,4), hg=d(10,8,5);
  A(o,loft(thin(TORSO,i=>far?i%3===0||i===1||i===11:i%2===0||i===1||i===11),sg,1,0),0,1);      // body, crotch to neck
  A(o,loft([[1.43,.046,.050],[1.50,.043,.047],[1.545,.046,.052]],d(8,5,4),0,0),9,0);                                                                   // neck
  A(o,loft(thin([[1.505,.028,.030,0,.035],[1.522,.050,.058,0,.022],[1.545,.064,.078,0,.014],[1.575,.072,.090,0,.008],[1.61,.077,.097,0,.004],[1.65,.079,.100],[1.69,.076,.097,0,-.002],[1.72,.064,.084,0,-.004],[1.742,.040,.055,0,-.006]],i=>far?i%3===0||i===8:i%2===0),sg),9,0);      // head: chin, jaw, cheeks, crown
  if(!far) A(o,ell(.014,.022,.018,6,5),9,0,0,1.612,.098); if(near) for(const s of [1,-1]) A(o,ell(.008,.024,.017,6,5),9,0,s*.079,1.625,-.006);       // nose, ears
  // hair: the cap of hair under every style, then what each style adds
  T(1,15); A(o,loft(thin([[1.555,.073,.090,0,.010],[1.61,.085,.105,0,.004],[1.65,.087,.108],[1.69,.084,.105,0,-.002],[1.72,.073,.093,0,-.004],[1.744,.050,.064,0,-.006],[1.754,.022,.028,0,-.006]],i=>i%2===0),sg,0,1),9,3);
  if(!far){ T(1,1); A(o,ell(.062,.024,.045),9,3,0,1.726,.048,-.15);                                                                                   // short, with a little height in front
    T(1,2); A(o,ell(.076,.034,.088),9,3,.012,1.744,-.002,0,.16); A(o,ell(.05,.028,.032),9,3,-.03,1.716,.07,-.2);                                       // parted at the side
    T(1,3); [[0,1.765,0],[.06,1.735,-.045],[-.06,1.735,-.045],[0,1.74,.07],[.075,1.69,-.02],[-.075,1.69,-.02],[0,1.69,-.105],[.05,1.745,.03],[-.05,1.745,.03],[0,1.75,-.07],[.05,1.66,-.085],[-.05,1.66,-.085]].forEach(([x,y,z],i)=>{ if(near?i<10:i<6) A(o,ell(near?.042:.05,near?.04:.045,near?.042:.05,5,4),9,3,x,y,z); }); }      // curly
  const curtain=()=>A(o,part(.096,.128,.116,12,6,1.5708+.8,6.2832-1.6,.45,1.8),9,3,0,1.635,-.014);
  T(1,4); if(!far) curtain();                                                                                                                          // longer, over the ears to the neck
  T(1,5); if(!far) A(o,ell(.03,.03,.03,6,4),9,3,0,1.70,-.105); A(o,ell(.028,.105,.03,6,5),9,3,0,1.60,-.135,.22);                                        // ponytail
  T(1,6); if(!far) A(o,ell(.046,.044,.046),9,3,0,1.705,-.105);                                                                                         // bun
  T(1,7); if(lod) A(o,ell(.024,.18,.022,4,3),9,3,0,1.47,-.12); else for(let i=0;i<7;i++) A(o,ell(.027-.0015*i,.034,.024,5,4),9,3,0,1.63-i*.052,-.108-.004*i);      // plait
  T(1,8); curtain(); if(!far) A(o,ell(.088,.17,.032),9,3,0,1.49,-.092);                                                                                 // long and open
  // headwear: cap, turban, woollen cap, hood
  T(2,1); A(o,part(.094,.074,.119,12,5,0,6.2832,0,1.5708),9,7,0,1.702,-.006); if(!far) A(o,ell(.07,.008,.06,8,3),9,7,0,1.706,.125,.16);
  T(2,2); A(o,loft(thin([[1.655,.092,.112,0,-.006],[1.69,.104,.123,0,-.006],[1.745,.107,.124,0,-.008],[1.79,.090,.104,0,-.01],[1.815,.045,.055,0,-.01]],i=>i!==1&&i!==3),hg,0,1),9,7); if(near) A(o,ell(.03,.05,.02,6,4),9,7,0,1.74,.108,-.25);
  T(2,3); A(o,part(.095,.100,.119,12,5,0,6.2832,0,1.5708),9,7,0,1.688,-.006); if(near) A(o,loft([[1.672,.097,.121,0,-.006],[1.702,.099,.123,0,-.006]],hg,0,0),9,7);
  T(2,4); A(o,part(.106,.138,.128,12,7,1.5708+.62,6.2832-1.24,far?0:.9,far?2.5:1.6),9,7,0,1.632,-.022); if(!far) A(o,part(.106,.138,.128,12,4,0,6.2832,0,.95),9,7,0,1.632,-.022);
  T(2,5); A(o,part(.101,.108,.124,12,5,0,6.2832,0,1.62),9,7,0,1.672,-.008); if(!far){ A(o,ell(.075,.01,.05,8,3),9,7,0,1.70,.125,.2); for(const y of [1.585,1.62,1.655]) A(o,new THREE.BoxGeometry(.13,.006,.006),9,9,0,y,.128); for(const s of [1,-1]) A(o,new THREE.BoxGeometry(.006,.09,.05),9,9,s*.066,1.62,.105); }      // helmet with a grille
  T(3,1); if(!far) A(o,ell(.056,.044,.046),9,3,0,1.528,.042);                                                                                          // full beard
  // at the neck: collar, hood hanging down, muffler, shawl
  if(!far){ T(4,1); A(o,loft([[1.425,.088,.078,0,.004],[1.48,.060,.060,0,.002]],d(10,6,5),0,0),0,1);
    T(4,2); A(o,ell(.10,.04,.055),0,1,0,1.425,-.075);
    T(4,3); const g=new THREE.TorusGeometry(.068,.03,d(6,4,3),hg); g.rotateX(Math.PI/2); A(o,g,0,8,0,1.468,0,0,0,[1,1.25,1]); A(o,bandOn(.016,.080,1.17,0,near?6:3,.016),0,8); }
  T(4,4); A(o,loft(thin([[1.08,.228,.132],[1.25,.236,.136],[1.40,.205,.118],[1.47,.085,.08]],i=>i!==1),hg,0,0),0,8);
  T(5,1); A(o,loft(thin([[.45,.200,.150],[.60,.196,.142],[.75,.190,.134],[.90,.182,.123],[.99,.155,.105]],i=>i%2===0),sg,0,0),0,1);                       // the part of a kurta, kurti or raincoat below the waist
  T(6,1); A(o,loft(thin([[1.03,.10,.045,0,-.165],[1.07,.132,.066,0,-.175],[1.20,.138,.072,0,-.178],[1.33,.132,.064,0,-.172],[1.40,.105,.045,0,-.158]],i=>i%2===0),d(8,6,4)),10,5); if(near){ A(o,new THREE.BoxGeometry(.2,.17,.05),10,5,0,1.14,-.25); for(const s of [1,-1]) A(o,new THREE.BoxGeometry(.03,.15,.08),10,5,s*.142,1.12,-.18); const g=new THREE.TorusGeometry(.028,.007,3,8,3.1416); A(o,g,10,5,0,1.40,-.165); }      // backpack, with a front pocket, side pockets and a handle
  if(!far) for(const s of [-1,1]){ T(6,s<0?1:2); A(o,bandOn(s*.080,s*.116,1.12,1.33,near?8:4,near?.010:.014),11,5); }
  if(!far){ T(7,1); A(o,new THREE.BoxGeometry(.01,.14,.07),8,9,-.162,.80,.012);                                                                         // phone in the right hand
    T(7,2); A(o,new THREE.CylinderGeometry(.03,.03,.2,d(8,5,4)),7,10,.178,.72,0);                                                                      // bottle in the left hand
    T(7,3); A(o,new THREE.BoxGeometry(.16,.215,.03),0,6,.05,1.19,.13,-.12); }
  // held in the right hand and hanging down along the forearm: cricket bat, racket, hockey stick
  T(7,5); kit3.tube(o,[-.178,.88,.012],[-.178,.60,.012],.016,.017,8,9,far?4:6); A(o,new THREE.BoxGeometry(.105,.56,far?.035:.04),8,10,-.178,.325,.012); if(near) A(o,new THREE.BoxGeometry(.08,.5,.02),8,10,-.178,.33,-.012);
  if(!far){ T(7,8); A(o,new THREE.CylinderGeometry(.027,.022,.085,near?8:5),8,10,-.176,.79,.045);      // a glass of chai in the right hand
    T(7,6); kit3.tube(o,[-.178,.88,.012],[-.178,.62,.012],.014,.012,8,9,5); { const g=new THREE.TorusGeometry(.115,.008,4,near?14:8); A(o,g,8,9,-.178,.47,.012,0,0,[.8,1.25,1]); A(o,new THREE.BoxGeometry(.17,.27,.002),8,10,-.178,.47,.012); }
    T(7,7); kit3.tube(o,[-.178,.88,.012],[-.178,.06,.012],.014,.016,8,10,5); A(o,new THREE.BoxGeometry(.03,.05,.11),8,10,-.178,.045,.06); }                                                                           // book held against the chest
  if(near){ T(7,4); for(const s of [1,-1]) kit3.tube(o,[s*.08,1.615,0],[s*.03,1.47,.07],.003,.003,9,10,3); }                                             // earphones
  T(8,1); A(o,new THREE.ConeGeometry(.5,.16,8,1,true),15,8,0,.80,0); if(!far) kit3.tube(o,[0,-.07,0],[0,.87,0],.006,.006,15,9,3);                      // umbrella, from the hand up
  if(!far){ T(9,1); for(const s of [1,-1]) A(o,new THREE.BoxGeometry(.092,.016,.245),s>0?13:14,4,s*.085,.008,.056); }                                    // sole of sandals and slippers
  T(0,0);
  for(const s of [1,-1]){ const L=s>0?0:1, x=s*.085, X=s*.178;
    A(o,loft(thin([[.47,.056,.060,x],[.52,.060,.064,x],[.62,.068,.073,x],[.74,.078,.086,x],[.80,.076,.084,x],[.88,.060,.066,x]],i=>i%2===1||i===0),lg,0,0),1+L,2);      // thigh
    if(near) A(o,ell(.055,.050,.058,6,4),3+L,2,x,.47,.002);                                                                                            // knee
    A(o,loft(thin([[.07,.034,.037,x],[.10,.035,.038,x],[.18,.040,.043,x],[.30,.050,.054,x,-.003],[.40,.056,.062,x,-.006],[.47,.054,.058,x]],i=>i%2===0||i===5),lg,0,0),3+L,2);      // shin with a calf
    { const g=loft(thin([[-.06,.020,.020,x,-.03],[-.045,.034,.040,x,-.042],[0,.040,.047,x,-.047],[.06,.045,.036,x,-.036],[.11,.046,.026,x,-.026],[.15,.040,.018,x,-.019],[.172,.02,.010,x,-.012]],i=>i%2===0),d(8,5,4)); g.rotateX(Math.PI/2); A(o,g,13+L,4); }      // foot: heel, arch, toes
    A(o,loft(thin([[1.12,.037,.040,X],[1.15,.039,.042,X],[1.24,.044,.048,X],[1.32,.049,.057,X],[1.368,.045,.055,X-s*.006],[1.401,.036,.046,X-s*.027],[1.424,.022,.030,X-s*.056]],i=>i%2===0),ag,0,1),5+L,1);           // upper arm, and the round of the shoulder
    if(near) A(o,ell(.038,.038,.040,6,4),7+L,1,X,1.12,0);                                                                                              // elbow
    A(o,loft(thin([[.885,.024,.026,X],[.96,.030,.032,X],[1.06,.037,.040,X],[1.12,.036,.039,X]],i=>i!==1),ag,0,0),7+L,1);                                // forearm
    A(o,loft(thin([[.765,.010,.026,X],[.80,.015,.036,X],[.85,.016,.038,X],[.89,.014,.024,X]],i=>i!==1),d(7,4,4),1,0),7+L,0);                            // hand
    if(near) A(o,ell(.010,.026,.011,5,4),7+L,0,X-s*.004,.838,.042,.45); }                                                                               // thumb
  return kit3.build(o); };
const cycleOf=lite=>{ const o=kit3.make(), T=(a,b,r,part=0,slot=0,r2=r)=>kit3.tube(o,a,b,r,r2,part,slot,lite?3:4), R0=.335, zr=-.53, zf=.55;   // slots: 0 paint, 1 black, 2 metal · parts: 1 2 wheels, 3 cranks, 4 saddle
  for(const [z,part] of [[zr,1],[zf,2]]){ const t=new THREE.TorusGeometry(R0-.02,.02,lite?3:4,lite?12:18); t.rotateY(Math.PI/2); kit3.add(o,t,part,1,0,R0,z); if(!lite){ const rim=new THREE.TorusGeometry(R0-.045,.009,3,18); rim.rotateY(Math.PI/2); kit3.add(o,rim,part,2,0,R0,z); }
    for(let i=0;i<(lite?0:10);i++){ const a=i/10*6.2832; kit3.tube(o,[0,R0,z],[0,R0+Math.cos(a)*(R0-.045),z+Math.sin(a)*(R0-.045)],.0035,.0035,part,2,3); } T([-.045,R0,z],[.045,R0,z],.022,part,2);
    const g=new THREE.TorusGeometry(R0+.03,.016,lite?3:4,lite?6:12,2.5); g.rotateZ(z===zr?.55:.35); g.rotateY(-Math.PI/2); kit3.add(o,g,0,1,0,R0,z); }                           // mudguards
  const bb=[0,.28,.02], seat=[0,.84,-.19], head=[0,.90,.33], low=[0,.74,.38]; T(bb,seat,.016); T(seat,head,.015); T(bb,low,.018); T(low,[0,1.0,.295],.019); T(bb,[0,R0,zr],.011); T(seat,[0,R0,zr],.010);
  for(const s of [.05,-.05]) T([s*.9,.73,.385],[s,R0,zf],.011,0,2); T(seat,[0,.93,-.21],.012,4,2); kit3.add(o,new THREE.SphereGeometry(.1,lite?5:8,lite?3:6),4,1,0,.945,-.225,0,0,[.85,.34,1.35]);
  T([0,1.0,.295],[0,1.07,.28],.014,0,2); for(const s of [1,-1]){ T([0,1.07,.28],[s*.2,1.10,.34],.011,0,2); T([s*.2,1.10,.34],[s*.26,1.08,.24],.011,0,2); T([s*.255,1.082,.27],[s*.27,1.075,.16],.017,0,1); }
  T([.06,.72,-.72],[.06,.72,-.28],.008,0,2); T([-.06,.72,-.72],[-.06,.72,-.28],.008,0,2); kit3.add(o,new THREE.BoxGeometry(.14,.012,.44),0,2,0,.725,-.5); for(const s of [1,-1]) T([s*.06,.72,-.68],[s*.05,R0,zr],.006,0,2);   // carrier
  kit3.add(o,new THREE.BoxGeometry(.02,.07,.46),0,1,.05,.31,-.24,.05); { const c=new THREE.CylinderGeometry(.085,.085,.008,lite?7:14); c.rotateZ(Math.PI/2); kit3.add(o,c,3,2,.055,bb[1],bb[2]); }
  for(const s of [1,-1]){ T([s*.075,bb[1],bb[2]],[s*.085,bb[1]+s*.16,bb[2]],.011,3,2); kit3.add(o,new THREE.BoxGeometry(.09,.022,.07),3,1,s*.125,bb[1]+s*.16,bb[2]); }
  return kit3.build(o); };
const bodyGeo=bodyOf(0), cycleGeo=cycleOf(), NEAR_D=12, MID_D=30, LITE_D=26;      // metres from the camera: people in full detail, in middle detail, and where the lite cycles begin
const peopleNight={value:0};      // 0 day to 1 night: at night people keep a little of their own colour instead of turning black
// Free poses, for sports and work: one row of 24 numbers per person who is not walking, cycling or sitting (aA.y is 3, aB.w is the row).
// feet ahead of the hips and lifted (left z, lift, right z, lift) · hips lower, lean forward, shoulders turned, bend sideways · left arm: forward swing, out to the side, elbow, forearm turned in ·
// right arm · head turn, nod, feet apart left and right · foot pitch left and right, the whole body up (a jump), spare. The legs reach their feet with two bones, as in the walk.
const poseTex=(()=>{ const N=128, data=new Float32Array(N*24), tex=new THREE.DataTexture(data,6,N,THREE.RGBAFormat,THREE.FloatType); tex.magFilter=tex.minFilter=THREE.NearestFilter; tex.generateMipmaps=false; tex.needsUpdate=true; return {N,tex,data,set(row,q){ data.set(q,row*24); tex.needsUpdate=true; }}; })();
const peopleLod={k:1};      // 0: everyone in full detail (the line-up, js/explore/lineup.js)
const POSE=`attribute vec4 aV,aA; varying vec3 vKol;
  void rx(inout vec3 p,inout vec3 n,vec3 o,float a){ float c=cos(a),s=sin(a); vec3 q=p-o; p=o+vec3(q.x,q.y*c-q.z*s,q.y*s+q.z*c); n=vec3(n.x,n.y*c-n.z*s,n.y*s+n.z*c); }\n`;
// the height of the hairline at a point of the head: over the forehead, down in front of the ear, over the ear, and down to the neck behind it
const HAIRLINE=`float seg7(vec2 p,float d){ float m=d<.5?119.:d<1.5?36.:d<2.5?93.:d<3.5?109.:d<4.5?46.:d<5.5?107.:d<6.5?123.:d<7.5?37.:d<8.5?127.:111., t=.24, on=0.; vec2 a=abs(p);
  if(a.x<.9){ if(abs(p.y-1.8)<t) on+=mod(m,2.); if(a.y<t) on+=mod(floor(m/8.),2.); if(abs(p.y+1.8)<t) on+=mod(floor(m/64.),2.); }
  if(abs(a.x-.8)<t&&a.y<1.9){ float k=p.x<0.?(p.y>0.?2.:16.):(p.y>0.?4.:32.); on+=mod(floor(m/k),2.); } return on; }
float hairY(vec3 q){ float y=mix(1.655,1.628,smoothstep(.010,.017,q.z)); y=mix(y,1.575,1.-smoothstep(-.044,-.024,q.z)); return mix(y,1.694+.004*cos(q.x*75.)+.0012*sin(q.x*420.),smoothstep(.028,.060,q.z)); }\n`;
// the colours of a person, per pixel: where the sleeve, the shirt and the trouser leg end, checks and stripes, the sole and the straps of a shoe, and a calm face near the camera
const SKIN_FX=`if(vPos.w>5.5&&vPos.y<hairY(vPos.xyz)) discard;
  vec3 kol=vKo2.w>=0.?vKol:vKo2.rgb, q=vPos.xyz; float kind=floor(vPos.w+.5), nearK=1.-smoothstep(10.,24.,vFogDepth);
  if((kind==1.||kind==3.)&&vKo2.w>=0.){ float pat=floor(vFx.a+.5); vec3 acc=vFx.rgb; bool front=kind==1.&&q.z>0.;
    if(pat==1.){ vec2 g=step(.5,fract(vec2(kind==1.?q.x:q.z+q.x,q.y)*21.)); kol=mix(kol,acc,.6*mix(.5,.5*(g.x+g.y),nearK)); }
    else if(pat==2.) kol=mix(kol,acc,.6*mix(.4,step(.6,fract(q.y*12.5)),nearK));
    else if(pat==3.){ if(front&&abs(q.x)<.048) kol=acc; }
    else if(pat==4.){ if(front&&abs(q.x)<.006) kol*=mix(1.,.4,nearK); }
    else if(pat==5.){ if(kind==3.||abs(q.x)>.128) kol=acc; }
    else if(pat==6.){ if(front&&abs(q.x)<.011&&q.y>1.2) kol*=mix(1.,.72,nearK); }
    else if(pat==7.){ if(kind==1.&&q.z<0.&&abs(q.y-1.225)<.06&&abs(q.x)<.07){ float n=floor((vFx.a-7.)*250.+.5), te=floor(n/10.+.001), d=q.x<0.?te:n-te*10.; vec2 c=vec2(-(abs(q.x)-.034)/.024*sign(q.x),(q.y-1.225)/.026); if((q.x>0.||te>.5)&&seg7(c,d)>.5) kol=mix(kol,acc,mix(.5,1.,nearK)); } }      // a number on the back
    kol*=1.-.05*nearK*(.5+.5*sin(q.y*41.+q.x*13.+q.z*9.)); }
  else if(kind==4.){ float lp=floor(vFx.a+.5); if(lp==3.&&q.y<.52) kol=vec3(.78,.78,.74)*(.9+.1*step(.5,fract(q.y*9.))); else if(lp==4.&&q.y<.43&&q.y>.10) kol=vec3(.72,.72,.70); else if(vKo2.w<0.){} else if(lp==1.&&abs(q.z)<.018&&abs(q.x)>.1) kol=mix(kol,vec3(.7),.85); else if(lp==2.) kol*=1.+.22*nearK*smoothstep(0.,.05,q.z)*smoothstep(.48,.62,q.y)*(1.-smoothstep(.72,.86,q.y)); }
  else if(kind==5.){ float ft=floor(vFx.a+.5), lx=abs(q.x)-.085; if(ft<.5){ if(q.y<.02) kol=mix(kol,vec3(.78),.8); }
    else { bool strap=ft<1.5?(q.y>.02&&(abs(q.z-.095)<.02||(abs(q.z-.005)<.016&&q.y>.045))||q.z<-.04):(q.y>.022&&abs(q.z-(.115-2.1*abs(lx)))<.013&&q.z>.03); if(!strap) kol=vFx.rgb; } }
  else if(kind==2.){ vec3 hair=vFx.rgb; if(abs(q.x)<.0805) kol=mix(kol,hair,smoothstep(-.001,.003,q.y-hairY(q))); float code=vFx.a, seed=fract(code)/.9, bc=floor(code+.001), gl=step(7.5,bc), beard=bc-8.*gl, u=q.x/.077, v=(q.y-1.635)/.11, f=smoothstep(.03,.065,q.z)*nearK;
    vec2 e=vec2(abs(u)-(.40+.05*(seed-.5)),v-.12); float eye=length(e/vec2(.175,.06)), white=1.-smoothstep(.7,1.,eye), iris=(1.-smoothstep(.7,1.,length(e/vec2(.078,.066))))*(1.-smoothstep(.85,1.05,eye));
    float brow=(1.-smoothstep(.17,.24,abs(e.x)))*(1.-smoothstep(.018+.012*seed,.04+.012*seed,abs(e.y-.16+.5*e.x*e.x)));
    float mw=.25+.07*seed, lip=(1.-smoothstep(mw-.08,mw,abs(u)))*(1.-smoothstep(.03,.075,abs(v+.5))), mouth=(1.-smoothstep(mw-.05,mw,abs(u)))*(1.-smoothstep(.008,.022,abs(v+.485)));
    float low=max(1.-smoothstep(-.44,-.24,v),(1.-smoothstep(-.12,.12,v))*smoothstep(.62,.85,abs(u)))*smoothstep(-.02,.03,q.z), mo=(1.-smoothstep(.24,.34,abs(u)))*(1.-smoothstep(.03,.06,abs(v+.37)));
    if(beard>.5&&beard<1.5) kol=mix(kol,hair,.34*low); else if(beard>1.5&&beard<2.5) kol=mix(kol,hair,.9*mo*f); else if(beard>2.5) kol=mix(kol,hair,max(.93*low,.9*mo*f));
    kol=mix(kol,kol*vec3(.80,.58,.56),lip*f*(beard>2.5?.3:.7)); kol=mix(kol,kol*.3,mouth*f); kol=mix(kol,vec3(.70,.68,.64),white*f); kol=mix(kol,vec3(.03,.02,.015),iris*f); kol=mix(kol,hair*.8,brow*f*.92);
    if(gl>.5){ float rr=length(e/vec2(.25,.125)), rim=(1.-smoothstep(.04,.13,abs(rr-1.)))*f, bridge=(1.-smoothstep(.01,.03,abs(v-.14)))*(1.-smoothstep(.12,.2,abs(u)))*f, side=(1.-smoothstep(.012,.03,abs(v-.13)))*step(q.z,.075)*step(-.01,q.z)*step(.6,abs(u))*nearK; kol=mix(kol,vec3(.025),max(max(rim,bridge),side)); } }
  diffuseColor.rgb=kol;`;
function poseMat(decl,body){ const m=new THREE.MeshLambertMaterial({side:THREE.DoubleSide}), who=body==='body'; m.onBeforeCompile=sh=>{ sh.uniforms.uTime=TIME; sh.uniforms.uSky=skyU.hor; sh.uniforms.uNight=peopleNight; sh.uniforms.uWho={value:wardrobe.tex}; sh.uniforms.uPose={value:poseTex.tex};
    sh.vertexShader=POSE+decl+sh.vertexShader.replace('#include <beginnormal_vertex>','vec3 objectNormal=vec3(normal); vec3 pP=position; pose(pP,objectNormal);').replace('#include <begin_vertex>','vec3 transformed=pP;');
    sh.fragmentShader=(who?'varying float vLit; ':'')+'varying vec3 vKol; varying vec4 vKo2,vPos,vFx; uniform vec3 uSky; uniform float uNight;\n'+HAIRLINE+sh.fragmentShader.replace('#include <color_fragment>',who?'if(vFogDepth<1.7&&fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))>(vFogDepth-.7)) discard;\n'+SKIN_FX:'diffuseColor.rgb=vKol;').replace('#include <opaque_fragment>','outgoingLight+=diffuseColor.rgb*(uSky*.16+uNight*vec3(.034,.038,.05)'+(who?'+vLit*vec3(1.,.95,.84)':'')+');\n#include <opaque_fragment>'); }; m.customProgramCacheKey=()=>'ex-pose-'+body; m.userData.decl=decl; return m; }
// their real shadow: the same moving model pressed flat on the ground, away from the sun. Only where the sun reaches, and never twice on one spot (stencil)
function flatShade(from,key){ const m=new THREE.ShadowMaterial({color:0x04050a,depthWrite:false,side:THREE.DoubleSide,stencilWrite:true,stencilFunc:THREE.EqualStencilFunc,stencilRef:0,stencilFuncMask:127,stencilWriteMask:127,stencilZPass:THREE.IncrementStencilOp});
  m.onBeforeCompile=sh=>{ sh.uniforms.uTime=TIME; sh.uniforms.uWho={value:wardrobe.tex}; sh.uniforms.uPose={value:poseTex.tex}; sh.uniforms.uL={value:LIGHT_DIR}; sh.vertexShader=POSE+'uniform vec3 uL;\n'+from.userData.decl+sh.vertexShader.replace('#include <beginnormal_vertex>','vec3 objectNormal=vec3(normal); vec3 pP=position; pose(pP,objectNormal);').replace('#include <begin_vertex>','vec3 transformed=pP;')
      .replace('#include <project_vertex>','vec4 wp=instanceMatrix*vec4(transformed,1.); float y0=instanceMatrix[3].y+.025; wp.xz-=uL.xz/uL.y*max(wp.y-y0,0.); wp.y=y0; vec4 mvPosition=viewMatrix*wp; gl_Position=projectionMatrix*mvPosition;').replace('#include <worldpos_vertex>','vec4 worldPosition=wp;');
    sh.fragmentShader=sh.fragmentShader.replace('( 1.0 - getShadowMask() )','getShadowMask()'); }; m.customProgramCacheKey=()=>'ex-flat-'+key; return m; }
// aA: phase, mode (0 on foot, 1 cycling), how big the steps are, talking with the hands · aB: who this is (a row of wardrobe.tex), how far the umbrella is open
// The body is reshaped first (the person's own leg and body length, shoulders, hips, girth, loose or tight clothes), then moved at its own joints.
// On a cycle the legs reach the pedals and the arms the handlebar with two bones each, whatever their length; the saddle comes down for short legs.
const bodyMat=poseMat(`attribute vec4 aB; uniform float uTime; uniform sampler2D uWho,uPose; varying vec4 vKo2,vPos,vFx; varying float vLit;
  vec4 pz(float k){ return texture2D(uPose,vec2((k+.5)/6.,(floor(aB.w)+.5)/${poseTex.N}.)); }      // aB.w: the whole part is the pose row, the part after the point is lamp light on somebody indoors
  vec4 who(float k){ return texture2D(uWho,vec2((k+.5)/${wardrobe.COLS}.,(aB.x+.5)/${wardrobe.ROWS}.)); }
  void rz(inout vec3 p,inout vec3 n,vec3 o,float a){ float c=cos(a),s=sin(a); vec3 q=p-o; p=o+vec3(q.x*c-q.y*s,q.x*s+q.y*c,q.z); n=vec3(n.x*c-n.y*s,n.x*s+n.y*c,n.z); }
  void ry(inout vec3 p,inout vec3 n,vec3 o,float a){ float c=cos(a),s=sin(a); vec3 q=p-o; p=o+vec3(q.x*c+q.z*s,q.y,q.z*c-q.x*s); n=vec3(n.x*c+n.z*s,n.y,n.z*c-n.x*s); }
  void pose(inout vec3 p,inout vec3 n){ float id=floor(aV.x+.5), slot=floor(aV.y+.5), tag=floor(aV.z+.5), grp=floor(tag/16.), var=tag-grp*16., ride=aA.y>.5&&aA.y<1.5?1.:0., sit=aA.y>1.5&&aA.y<2.5?1.:0., pm=step(3.5,aA.y), walk=(1.-ride)*(1.-sit)*(1.-pm), amp=aA.z;      // aA.y: 0 on foot, 1 cycling, 2 sitting, 3 on foot with a plate, 4 a free pose
    vec4 z0=vec4(0.),z1=z0,z2=z0,z3=z0,z4=z0,z5=z0; if(pm>.5){ z0=pz(0.); z1=pz(1.); z2=pz(2.); z3=pz(3.); z4=pz(4.); z5=pz(5.); }
    vec4 w0=who(0.),w1=who(1.),w2=who(2.),w3=who(3.),w4=who(4.),w5=who(5.),w6=who(6.),w7=who(7.),w8=who(8.),w9=who(9.),w10=who(10.),w11=who(11.),w12=who(12.),w13=who(13.),w14=who(14.);
    if(id<.5&&grp<.5&&w10.w<.89&&abs(p.y-.82)<.005) p.y=w10.w+.0005;      // the end of the shirt
    float open=aB.y*w11.w; vKol=vec3(0.); vKo2=vec4(0.,0.,0.,1.); vPos=vec4(0.); vFx=vec4(0.);
    if(grp>.5){ bool show;      // a piece that this person does not own is folded into one point
      if(grp<1.5) show=var>14.5?w3.a>.5:abs(var-w3.a)<.5; else if(grp<2.5) show=abs(var-w7.a)<.5; else if(grp<3.5) show=w9.w>2.5; else if(grp<4.5) show=abs(var-w11.y)<.5;
      else if(grp<5.5) show=w10.z>.01; else if(grp<6.5) show=var<1.5?w5.a>.5:abs(w5.a-1.)<.5; else if(grp<7.5) show=abs(var-w11.z)<.5; else if(grp<8.5) show=open>.05; else show=w4.a>.5;
      if(!show){ p=vec3(0.); return; } }
    float legK=w8.x, torK=w8.y, shW=w8.z, hipW=w8.w, girth=w9.x, limb=w9.y, headK=w9.z, fem=w0.a;
    float HIP=.90*legK, KNEE=.47*legK, ANK=.07*legK, SHY=HIP+.49*torK, NECK=HIP+.56*torK, armK=.5*(legK+torK);
    bool L=(id==1.||id==3.||id==5.||id==7.||id==13.), leg=(id>=1.&&id<=4.)||(id>12.5&&id<14.5), arm=id>=5.&&id<=8., head=id==9.; float sx=L?1.:-1.;
    vec3 q=p, hipC=vec3(0.,HIP,0.), skin=w0.rgb, A=vec3(0.), B=vec3(0.); float lean=ride>.5?.20:sit>.5?-.05:pm>.5?z1.y:.025+.045*min(amp,1.3)+.035*w12.z, Hs=min(.98,.21+sqrt(max(.01,.6241*legK*legK-.029))), s=1., kind=0.; vec4 fx=vec4(0.);
    // walking: the swing of the legs (gA), the step it gives (gS), the part of a step with the foot on the ground (duty), and the height of the hips over the ground (Hh).
    // A foot on the ground goes back exactly as fast as the person goes forward, so it does not slide: js gives the matching phase (crowd.gait)
    float gA=.52*amp, Lg=.83*legK, gS=2.*Lg*sin(gA), duty=mix(.6,.35,smoothstep(1.,1.5,amp)), Hds=sqrt(max(.01,.998*Lg*Lg-.1764*gS*gS))+.013, Hh=ANK+Hds+min(.05,max(0.,.97*Lg-Hds))*(.5-.5*cos(2.*aA.x-.628));      // lowest with both feet down, highest over the standing leg
    float am=min(amp,1.2), pY=-.07*am*cos(aA.x)*w12.w*walk, sY=.09*am*cos(aA.x)*w12.y*walk, swayX=.018*min(amp,1.)*sin(aA.x)*w12.w*walk, idle=walk*(1.-min(1.,amp*3.));      // hips turn with the leg, shoulders against them, the weight goes over the standing foot
    // colours: A where the piece is covered by cloth (s>0), B where it is not
    if(slot<.5){ A=skin; B=skin; if(head&&grp<.5){ kind=2.; fx=vec4(w3.rgb,w9.w+8.*w11.x+.9*w13.z); } }
    else if(slot<1.5){ A=w1.rgb; B=A; fx=vec4(w6.rgb,w1.a); if(arm){ B=skin; s=q.y-w6.a; kind=3.; } else if(grp<.5){ B=w2.rgb; s=q.y-w10.w; kind=1.; } else if(grp>4.5&&grp<5.5) kind=1.; }
    else if(slot<2.5){ A=w2.rgb; B=skin; s=q.y-w2.a; kind=4.; fx=vec4(0.,0.,0.,w14.a); }
    else if(slot<3.5){ A=w3.rgb; B=A; if(var>14.5) kind=6.; }
    else if(slot<4.5){ A=w4.rgb; B=A; if(grp<.5){ kind=5.; fx=vec4(skin,w4.a); } }
    else if(slot<5.5){ A=w5.rgb; B=A; } else if(slot<6.5){ A=w6.rgb; B=A; } else if(slot<7.5){ A=w7.rgb; B=A; } else if(slot<8.5){ A=w14.rgb; B=A; } else if(slot<9.5){ A=vec3(.02); B=A; } else { A=vec3(.62,.64,.66); B=A; }
    vLit=fract(aB.w)/.98; vKol=A; vKo2=vec4(B,s); vPos=vec4(q,kind); vFx=fx;
    if(id>14.5){ vec3 o0=vec3(0.); p=vec3(p.x*open,p.y,p.z*open); rx(p,n,o0,-.22); rz(p,n,o0,-.23); p+=vec3(-.178*shW-.02,SHY-.02*armK,.31*armK); rx(p,n,hipC,lean); }      // umbrella over the head, from the right hand
    else if(leg){ vec3 hip=vec3(sx*.085*hipW,HIP,0.), knee=vec3(hip.x,KNEE,0.), ank=vec3(hip.x,ANK,0.);
      float up=smoothstep(.40,.86,q.y), k=mix(limb,limb*.45+.55*mix(hipW,girth,.6),up)*(1.+w10.y*step(w2.a,q.y)*(.55+.45*up)); if(id<2.5) k*=1.-.22*smoothstep(w10.w-.05,w10.w,q.y); if(id>12.5) k=mix(1.,legK,.6)*(w4.a<.5?1.09:1.);
      p.x=hip.x+(p.x-sx*.085)*k; p.z*=k; p.y*=legK;
      float ph=aA.x+(L?0.:3.14159), th, kn, an=0.;
      if(ride>.5){ float la=.43*legK, lb=.40*legK; vec2 F=vec2(.17+.16*sin(ph),.37+.16*cos(ph)-Hs); float dd=min(length(F),(la+lb)*.998), td=atan(-F.x,-F.y);      // two-bone reach from hip to pedal
        th=td-acos(clamp((la*la+dd*dd-lb*lb)/(2.*la*dd),-1.,1.)); kn=3.14159-acos(clamp((la*la+lb*lb-dd*dd)/(2.*la*lb),-1.,1.)); an=.18-th-kn; }
      else if(sit>.5){ th=-1.5; kn=1.5; }
      else if(pm>.5){ float pit=L?z5.x:z5.y, la=.43*legK, lb=.40*legK; vec2 F=vec2((L?z0.x:z0.z)+1e-5,ANK+(L?z0.y:z0.w)+.11*sin(max(pit,0.))-(ANK+.985*Lg-z1.x)); float dd=min(length(F),(la+lb)*.999), td=atan(-F.x,-F.y);
        th=td-acos(clamp((la*la+dd*dd-lb*lb)/(2.*la*dd),-1.,1.)); kn=3.14159-acos(clamp((la*la+lb*lb-dd*dd)/(2.*la*lb),-1.,1.)); an=pit-th-kn; }
      else { float u=fract(ph/6.28318), st=step(u,duty), t=st>.5?u/duty:(u-duty)/(1.-duty), k=min(1.,amp*2.);      // on the ground: straight back. In the air: forward again, lifted
        float fz=st>.5?gS*(.42-t):gS*(t*t*(3.-2.*t)-.58), pit=k*(st>.5?smoothstep(.55,1.,t)-.26*(1.-smoothstep(0.,.2,t)):mix(1.,-.26,smoothstep(.1,.9,t)));      // the heel lands first, the toes leave last
        float ay=ANK+(1.-st)*(.025+.04*min(amp,1.4))*sin(3.14159*t)+.11*sin(max(pit,0.))+.05*sin(max(-pit,0.)), la=.43*legK, lb=.40*legK; vec2 F=vec2(fz+1e-5,ay-Hh);      /* never exactly 0: some graphics chips turn a standing leg right over at atan(-0, x) */ float dd=min(length(F),(la+lb)*.999), td=atan(-F.x,-F.y);
        th=td-acos(clamp((la*la+dd*dd-lb*lb)/(2.*la*dd),-1.,1.)); kn=3.14159-acos(clamp((la*la+lb*lb-dd*dd)/(2.*la*lb),-1.,1.)); an=pit-th-kn; }
      if(id>12.5) rx(p,n,ank,an); if(id>=3.) rx(p,n,knee,kn); rx(p,n,hip,th); if(pm>.5) rz(p,n,hip,asin(clamp((L?z4.z:-z4.w)/Lg,-.9,.9))); }
    else if(arm){ vec3 sh=vec3(sx*.178*shW,SHY,0.), el=vec3(sh.x,SHY-.27*armK,0.);
      float k=slot>1.5?1.:limb*(1.+(slot>.5?w10.x*.6*step(w6.a,q.y)*(1.-.6*smoothstep(1.30,1.40,q.y)):0.)); p.x=sh.x+(p.x-sx*.178)*k; p.z*=k; p.y=SHY+(p.y-1.39)*armK;
      float ph=aA.x+(L?0.:3.14159), ua, fa, tw=0., wide=.045+.16*max(0.,girth-1.)+.05*w10.x;
      if(ride>.5){ float cl=cos(lean), sl=sin(lean); vec3 d0=sh-hipC, Sb=hipC+vec3(d0.x,d0.y*cl-d0.z*sl,d0.y*sl+d0.z*cl)+vec3(0.,Hs-HIP,-.18);      // two-bone reach from shoulder to handlebar grip
        vec2 Fb=vec2(.215-Sb.z,1.105-Sb.y), F=vec2(Fb.x*cl-Fb.y*sl,Fb.y*cl+Fb.x*sl); float la=.27*armK, lb=.28*armK, dd=min(length(F),(la+lb)*.995), td=atan(-F.x,-F.y);
        ua=td+acos(clamp((la*la+dd*dd-lb*lb)/(2.*la*dd),-1.,1.)); fa=acos(clamp((la*la+lb*lb-dd*dd)/(2.*la*lb),-1.,1.))-3.14159; wide=.14; }
      else if(sit>.5){ ua=-.42; fa=-.85; tw=.25; if(!L&&aA.w>.5){ float e=smoothstep(.1,.8,sin(uTime*1.15+aA.x*3.)); ua=mix(-.55,-.80,e); fa=mix(-.95,-2.05,e); tw=mix(.15,.5,e); } }      // eating: the hand goes to the plate and to the mouth
      else if(pm>.5){ vec4 a=L?z2:z3; ua=a.x; wide=a.y; fa=a.z; tw=a.w; }
      else { ua=.40*am*w12.y*cos(ph)-.04; fa=-.18-.30*min(amp,1.)-.55*smoothstep(1.,1.5,amp); float g=aA.w*(.5+.5*sin(uTime*1.7+aA.x*3.+sx)); fa-=1.25*g; ua-=.25*g;
        if(!L){ if(open>.05){ ua=mix(ua,-.55,open); fa=mix(fa,-1.9,open); tw=.25*open; } else if(abs(w11.z-1.)<.5){ float up=(1.-min(1.,amp*2.))*.85; ua=mix(ua,-.30,up); fa=mix(fa,-1.75,up); tw=.55*up; } }
        else if(abs(w11.z-3.)<.5){ ua=-.12; fa=-1.95; tw=1.15; } if(aA.y>2.5&&aA.y<3.5){ ua=-.30; fa=-1.25; tw=.42; } }      // carrying a plate
      if(pm>.5&&grp>6.5&&grp<7.5) rx(p,n,vec3(sh.x,SHY-.56*armK,0.),z5.w);      // the wrist: a bat, racket or stick swings about the hand
      if(id>=7.){ rx(p,n,el,fa); ry(p,n,el,-sx*tw); } rx(p,n,sh,ua); rz(p,n,sh,sx*wide); rx(p,n,hipC,lean); }
    else if(head){ vec3 dq=p-vec3(0.,1.46,0.); float jw=mix(w13.y,1.,smoothstep(1.51,1.63,p.y)); dq.x*=w13.x*jw; dq.z*=mix(jw,1.,.6); p=vec3(0.,NECK,0.)+dq*headK;
      float nod=ride>.5?-.14:pm>.5?z4.y:aA.w*.10*sin(uTime*1.1+aA.x*5.)+.05*max(0.,w12.z); if(abs(w11.z-1.)<.5&&walk>.5) nod+=(1.-min(1.,amp*2.))*.30;      // looking at the phone
      ry(p,n,vec3(0.,NECK,0.),aB.z+z4.x+idle*aA.w*.5*sin(uTime*.37+aA.x*2.9)); rx(p,n,vec3(0.,NECK+.01,0.),nod); rx(p,n,hipC,lean); }      // aB.z: the head turns to somebody; in a group it wanders from one to another
    else { bool skirt=grp>4.5&&grp<5.5; if(skirt) p.y=.99-(.99-p.y)*w10.z*(walk>.5?1.:.45);
      if(id>9.5&&id<10.5){ vec3 c=vec3(0.,1.22,-.105); p=c+(p-c)*w13.w; if(w5.a>1.5) p.x-=.055; }      // the bag: its size, and worn on one shoulder
      float y=p.y, wS=smoothstep(.98,1.36,y), belly=exp(-pow((y-1.04)/.13,2.)), chest=exp(-pow((y-1.27)/.09,2.)), top=skirt?1.:step(w10.w,y), loose=w10.x*top, low=w10.y*(1.-top)*.7;      // under the top, or in the trousers
      float wx=mix(hipW,shW,wS)*(1.-fem*.09*exp(-pow((y-1.09)/.10,2.)))+max(0.,girth-1.)*.5*belly, wz=mix(1.,girth,.8)+max(0.,girth-1.)*belly*step(0.,p.z);
      p.x*=wx*(1.+loose*.55*mix(.4,1.,wS)+low); p.z=p.z*wz*(1.+loose+low)+fem*.024*chest*smoothstep(.02,.07,p.z)*(1.-smoothstep(.09,.17,abs(q.x))); p.y=y<.90?y*legK:HIP+(y-.90)*torK;
      if(grp<.5&&y<.89&&y>=w10.w&&walk>.5) p.z+=(q.z<0.?1.1:.75)*sign(q.z)*(HIP-p.y+.03)*sin(gA)*abs(cos(aA.x))*smoothstep(0.,.05,abs(q.z));
      if(skirt){ float dd=max(0.,HIP-p.y); p.z+=ride>.5||sit>.5?dd*.9:sign(q.z)*dd*sin(gA)*abs(cos(aA.x))*smoothstep(0.,.06,abs(q.z)); }      // the cloth goes with the legs
      rx(p,n,hipC,lean); if(walk>.5) p.z+=.004*sin(uTime*1.6+aA.x)*step(1.,p.y); }
    if(walk>.5){ ry(p,n,vec3(0.),leg?pY:arm?sY:head?sY*.15:id>14.5?0.:mix(pY,sY,smoothstep(HIP,SHY-.05,p.y))); p.x+=swayX*(leg?clamp(p.y/HIP,0.,1.):1.);
      rz(p,n,vec3(0.),idle*.022*sin(uTime*.55+aA.x*1.7)); p.y+=Hh-HIP; }      // standing: the weight goes slowly from one foot to the other
    else if(ride>.5) p+=vec3(0.,Hs-HIP,-.18);
    else if(pm>.5){ if(!leg){ rz(p,n,hipC,z1.w); ry(p,n,vec3(0.),id>14.5?0.:arm||head?z1.z:z1.z*smoothstep(HIP,SHY-.05,p.y)); } p.y+=ANK+.985*Lg-z1.x-HIP+z5.z; }      // a free pose: bend sideways, turn the shoulders, and stand as high as the legs reach
    else p.y+=.48*legK-HIP; }\n`,'body');
const cycleMat=poseMat(`attribute vec3 aC1; uniform float uTime;
  void pose(inout vec3 p,inout vec3 n){ float aP=aV.x, aM=aV.y; vKol=aM<.5?aC1:aM<1.5?vec3(.022):vec3(.36,.37,.38); if(aP>3.5) p.y-=aA.z; else if(aP>2.5) rx(p,n,vec3(0.,.28,.02),aA.x); else if(aP>.5) rx(p,n,vec3(0.,.335,aP<1.5?-.53:.55),aA.y); }\n`,'cycle');
const FLAT_N=64;
class Troop{ // many copies of one model, each with its own pose. lods: the model from most to least detail; dist: up to how many metres each is used
  constructor(lods,dist,mat,n,cols,flat){ const geo=lods[0], lite=lods[lods.length-1]; this.dist=dist.map(q=>q*q); this.g=geo.clone(); this.n=n; this.at={}; for(const [k,s] of [['aA',4],...cols]){ const a=new THREE.InstancedBufferAttribute(new Float32Array(n*s),s); a.setUsage(THREE.DynamicDrawUsage); this.g.setAttribute(k,a); this.at[k]=a; }
    this.m=new THREE.InstancedMesh(this.g,mat,n); this.m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); this.m.frustumCulled=false; this.m.count=0; this.m.visible=false; this.m.receiveShadow=true;
    // m holds everyone and is never drawn; the ones in d are drawn and hold only those in view, each in the detail that fits its distance
    this.d=lods.map(q=>{ const c=q.clone(), da=Object.entries(this.at).map(([k,a])=>{ const b=new THREE.InstancedBufferAttribute(new Float32Array(n*a.itemSize),a.itemSize); b.setUsage(THREE.DynamicDrawUsage); c.setAttribute(k,b); return [a,b,a.itemSize]; }); const d=new THREE.InstancedMesh(c,mat,n); d.userData.da=da; d.instanceMatrix.setUsage(THREE.DynamicDrawUsage); d.frustumCulled=false; d.count=0; d.visible=false; d.receiveShadow=true; scene.add(d); return d; });
    // shadows only for those within 45 m: further away nobody can see them, and they cost as much as the people themselves
    const fg=lite.clone(), fa=this.fa=(cols.some(c=>c[0]==='aB')?['aA','aB']:['aA']).map(k=>{ const s=this.at[k].itemSize, a=new THREE.InstancedBufferAttribute(new Float32Array(FLAT_N*s),s); a.setUsage(THREE.DynamicDrawUsage); fg.setAttribute(k,a); return [this.at[k],a,s]; }); this.fn=0;
    const f=this.f=new THREE.InstancedMesh(fg,flat,FLAT_N); f.instanceMatrix.setUsage(THREE.DynamicDrawUsage); f.count=0; f.frustumCulled=false; f.receiveShadow=true; f.visible=false; f.renderOrder=12.9; scene.add(f); }
  put(i,x,y,z,h,a,roll=0,s=1,who=0,open=0,look=0,lit=0,pose=0){ _E.set(0,h,roll,'YXZ'); _Q.setFromEuler(_E); _P.set(x,y,z); _S.setScalar(s); _M.compose(_P,_Q,_S); this.m.setMatrixAt(i,_M); this.at.aA.setXYZW(i,...a); if(this.at.aB) this.at.aB.setXYZW(i,who,open,look,pose+Math.min(.97,lit*.98));
    if(this.fn<FLAT_N&&(x-wk.x)**2+(z-wk.z)**2<2025&&y>-9){ const j=this.fn++; this.f.setMatrixAt(j,_M); for(const [from,to,s] of this.fa) for(let q=0;q<s;q++) to.array[j*s+q]=from.array[i*s+q]; } }
  show(n){ this.m.count=n; this.cull(); const f=this.f, c=n?this.fn:0; this.fn=0; f.count=c; f.visible=c>0; if(c){ f.instanceMatrix.needsUpdate=true; for(const q of this.fa) q[1].needsUpdate=true; } }
  cull(){ const M=this.m.instanceMatrix.array, c=camera.position, T=this.dist; for(const d of this.d) d.count=0; for(let i=0;i<this.m.count;i++){ const o=i*16; _ps.center.set(M[o+12],M[o+13]+.9,M[o+14]); if(M[o+13]<-9||!_fr.intersectsSphere(_ps)) continue;
      const D2=((M[o+12]-c.x)**2+(M[o+14]-c.z)**2)*peopleLod.k; let li=0; while(li<T.length&&D2>=T[li]) li++; const d=this.d[li], D=d.instanceMatrix.array, j=d.count++; for(let q=0;q<16;q++) D[j*16+q]=M[o+q]; for(const [a,b,s] of d.userData.da) for(let q=0;q<s;q++) b.array[j*s+q]=a.array[i*s+q]; }
    for(const d of this.d){ d.visible=d.count>0; if(d.count){ d.instanceMatrix.needsUpdate=true; for(const q of d.userData.da) q[1].needsUpdate=true; } } } }
const _C=new THREE.Color(), _ps=new THREE.Sphere(new THREE.Vector3(),1.5);
let streetBump=null;      // speed breakers lift the road a little (js/explore/signs.js)
const gndY=(x,z)=>{ const f=corridors&&corridors.y(x,z)||hallBlocks&&hallBlocks.y(x,z); if(f) return f; const m=mess.y(x,z)||hallWays.y(x,z); if(m) return m; if(street){ const y=street.y(x,z); return (y||(surfAt(x,z)&4?.1:0))+(y&&streetBump?streetBump(x,z):0); } const s=surfAt(x,z); return s&8?.2:s&4?.13:0; };     // roads and paths are drawn slightly raised

// the sixteen sport outfits of the line-up (?people=1, key O)
const LINE_SPORT=[['hall',{hall:'Hall 1',jersey:true}],['hall',{hall:'Hall 2',jersey:false}],['hall',{hall:'Girls Hall 1',jersey:true,fem:1}],['cricket',{team:0,role:'bat'}],['cricket',{team:1}],['cricket',{team:0,role:'keep'}],['umpire',{}],['bball',{team:0}],['bball',{team:1}],['runner',{}],['runner',{fem:1}],['football',{team:0}],['football',{team:1,role:'keep'}],['hockey',{team:0}],['tennis',{}],['badminton',{}]];
const crowdHooks=[];      // more life in walk mode (courts, sports, traffic, shops): each is called as hook(dt, you, on) once a frame
const MESSN=isCoarse?28:80;      // so many people more, for the messes and canteens (js/explore/mess-life.js)
const crowd=(()=>{ const MORE=100, PALS=20, more=[], wheels=[];      // more: others who have people to draw (players, runners, shopkeepers, drivers): each gives a list of {x,y,z,h,a,row,open,look,pose} · wheels: the same for cycles, at most PALS of them (js/explore/friends.js)
  const r=rng(2027), f=(a,b)=>a+(b-a)*r(), pick=a=>a[(r()*a.length)|0], NW=isCoarse?30:76, NC=isCoarse?10:28, NG=isCoarse?4:10, MAXP=NW+NC+NG*4+1, LAST=MAXP-1, R=150;
  const BK=['#1b1d22','#8c1f24','#1e3f7a','#20553a','#6d6f74','#b8641d'].map(C);
  const flatB=flatShade(bodyMat,'body'), flatC=flatShade(cycleMat,'cycle');
  const lite=cycleOf(1), body=new Troop([bodyGeo,bodyOf(1),bodyOf(2)],[NEAR_D,MID_D],bodyMat,MAXP+10+MESSN+MORE,[['aB',4]],flatB), cyc=new Troop([cycleGeo,lite],[LITE_D],cycleMat,NC+1+PALS,[['aC1',3]],flatC), park=new Troop([cycleGeo,lite],[LITE_D],cycleMat,420,[['aC1',3]],flatC);
  // Who is who. Every walker, cyclist and group member owns one row of wardrobe.tex for as long as they are around: W[i] has row i, Y[i] row NW+i,
  // member j of G[i] row NW+NC+4*i+j, you the last crowd row, and the line-up the 16 rows after that. A copy that draws somebody only points to the row,
  // so it no longer matters which copy that is. A new person moves into a row only when its owner is sent to another place, out of sight.
  const hallsAt=labels.filter(l=>/^(Girls )?Hall \d+$/.test(l.name)), now=(x,z,ride)=>({season:curSeason(),hour:istParts(simMs).min/60,rain:wxCur.rain,ride,home:x!=null&&hallsAt.some(h=>Math.hypot(h.x-x,h.z-z)<110)});      // what they dress for
  const fit=(a,p)=>{ a.legK=p.legK; a.gk=p.gait[0]; a.drop=.98-wardrobe.rideHip(p.legK); a.shy=(p.seed>>>3)%3===0; return a; };      // gk: longer or shorter steps · drop: how far the saddle comes down · shy: looks up when you come near
  // how somebody walks at a speed: amp is the size of the step for the shader, D the metres covered in one full cycle of both legs (the same sums as in the shader)
  const gait=(v,legK,k=1)=>{ const amp=v<.06?0:Math.min(1.5,k*Math.sqrt(v/1.4)), S=2*.83*legK*Math.sin(.52*amp); return {amp,D:Math.max(.15,S/(.6-.25*THREE.MathUtils.smoothstep(amp,1,1.5)))}; };
  const lookAt=(a,x,z,h,you,dt)=>{ const d=Math.hypot(you.x-x,you.z-z), t=a.shy&&d<7&&d>.6?THREE.MathUtils.clamp(angDiff(h,Math.atan2(you.x-x,you.z-z)),-1.1,1.1):0; a.look=(a.look||0)+(t-(a.look||0))*Math.min(1,dt*3); return a.look; };
  const born=(a,row=a.row,x,z)=>{ a.row=row; a.gen=(a.gen||0)+1; if(x==null&&a.net){ const q=sample(a); x=q.x; z=q.z; } const p=wardrobe.person(row*7919+a.gen*104729,now(x,z,a.net===bikeNet)); a.sig=wardrobe.write(row,p); return fit(a,p); };
  for(let i=0;i<=NC;i++){ const c=pick(BK); cyc.at.aC1.setXYZ(i,c.r,c.g,c.b); }
  wardrobe.write(LAST,wardrobe.you(now())); cyc.at.aC1.setXYZ(NC,...C('#b3161f').toArray());   // you
  const line=[]; let brolly=0;      // the line-up · how far the umbrellas are open
  const mkA=(net,v)=>({...spawn(net),v,v0:v,x:1e6,z:1e6,sc:1,side:f(-1,1),dodge:0,ph:f(0,6)}), W=[],Y=[],G=[];
  for(let i=0;i<NW;i++) W.push(born(mkA(footNet,f(1.15,1.65)),i)); for(let i=0;i<NC;i++) Y.push(born(mkA(bikeNet,f(3.2,5.2)),NW+i)); for(let i=0;i<NG;i++){ const g={...mkA(footNet,0),n:2+(r()*3|0),ok:false,who:[]}; for(let j=0;j<4;j++) g.who.push(born({},NW+NC+i*4+j)); G.push(g); }
  // friends walking side by side
  for(let i=1;i<NW;i+=2) if(r()<.5) W[i].pal=W[i-1];
  const lead=W.filter(a=>!a.pal);
  // soft contact shade right under everyone
  const sh=(()=>{ const g=new THREE.PlaneGeometry(1,1); g.rotateX(-Math.PI/2); const c=document.createElement('canvas'); c.width=c.height=64; const x=c.getContext('2d'), q=x.createRadialGradient(32,32,2,32,32,31); q.addColorStop(0,'rgba(0,0,0,.9)'); q.addColorStop(.5,'rgba(0,0,0,.5)'); q.addColorStop(1,'rgba(0,0,0,0)'); x.fillStyle=q; x.fillRect(0,0,64,64);
    const m=new THREE.InstancedMesh(g,new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,opacity:.5,depthWrite:false}),MAXP+10+MESSN+MORE); m.renderOrder=13; m.frustumCulled=false; m.count=0; m.visible=false; scene.add(m); return m; })();
  let sn=0; const shade=(x,y,z,long,h=0)=>{ _E.set(0,h,0,'YXZ'); _Q.setFromEuler(_E); _P.set(x,y+.02,z); _S.set(long?.72:.80,1,long?2.1:.80); _M.compose(_P,_Q,_S); sh.setMatrixAt(sn++,_M); };
  // --- parked cycles: at the map's cycle stands, and in rows along the hall blocks
  const lot=[]; { const row=(x,z,ux,uz,n)=>{ const t=[]; for(let k=0;k<n;k++){ const px=x+ux*(k-(n-1)/2)*.66, pz=z+uz*(k-(n-1)/2)*.66; if(r()<.22) continue; if(!solid.clear(px,pz,.75)||surfAt(px,pz)&8||gardens?.at(px,pz)||hallWays.on(px,pz)) continue; if(treeKit.bushes.some(b=>Math.abs(b.x-px)<1.4&&Math.abs(b.z-pz)<1.4)) continue; t.push([px,pz]); } if(t.length<3) return false; const h=Math.atan2(-uz,ux);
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
    cast(k,i,x,y,z,h,a,wheel,pose){ const key=curSeason()+Math.round(istParts(simMs).min/60)+(wxCur.rain>.3)+(line.sport?'s':''); if(line.key!==key){ line.key=key; for(let j=0;j<16;j++){ line[j]=line.sport?wardrobe.sport(9001+j*31,...LINE_SPORT[j]):wardrobe.person(9001+j*31,now()); wardrobe.write(MAXP+j,line[j]); } }      // dressed again when the season, the hour or the rain changes
      brolly=THREE.MathUtils.smoothstep(wxCur.rain,.12,.45); body.put(k,x,y,z,h,a,0,1,MAXP+i,wheel!=null?0:brolly,0,0,pose||0); if(wheel!=null) cyc.put(k,x,y,z,h,[a[0],wheel,.98-wardrobe.rideHip(line[i].legK),0],0); },
    gait, more, wheels, line, lineSport(v){ line.sport=v; }, tris:()=>[body,cyc,park].map(t=>t.d.reduce((s,d)=>s+(d.visible?d.count*d.geometry.index.count/3:0),0)+(t.f.visible?t.f.count*t.f.geometry.index.count/3:0)), lods:()=>body.d.map(d=>[d.count,d.geometry.index.count/3]),
    castEnd(n,c){ body.show(n); cyc.show(c); park.show(0); sh.visible=false; },
    // for tools/people.py: everybody drawn in the last frame, with the look their copy points to (drawn) and the look they were born with (own)
    who(){ const o={}, B=body.at.aB.array; for(const [k,a] of this.seen||[]) o[a.row+'.'+a.gen]={drawn:wardrobe.sig(B[k*4]),own:a.sig}; return o; },
    step(dt,you){ const live=wk.on&&LIFE.on&&!lineUp.on; for(const h of crowdHooks) h(dt,you,live); if(lineUp.on&&wk.on){ guards.hide(); return lineUp.step(dt); } if(!wk.on||!LIFE.on){ for(const t of [body,cyc,park]) t.show(0); sh.visible=false; guards.hide(); return; } parked(you.x,you.z); sn=0; camera.updateMatrixWorld();
      _pm.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse); _fr.setFromProjectionMatrix(_pm); if(first){ first=false; _fr.planes.forEach(p=>p.setComponents(0,1,0,-1e9)); for(let i=0;i<60;i++){ recycle(lead,footNet,R,40); recycle(Y,bikeNet,R+40,20); recycle(G,footNet,R,10); } }
      recycle(lead,footNet,R,2); recycle(Y,bikeNet,R+40,2); recycle(G,footNet,R,1);
      const k=busy(), nw=Math.round(NW*k), nc=Math.round(NC*k), ng=Math.round(NG*k), seen=this.seen=[]; let n=0; brolly+=(THREE.MathUtils.smoothstep(wxCur.rain,.12,.45)-brolly)*Math.min(1,dt*1.2); peopleNight.value=nightN;
      const glide=(a,tx,tz,h,turn)=>{ const far=Math.hypot(tx-a.x,tz-a.z)>9; if(far){ a.x=tx; a.z=tz; a.h=h; if(a.same) a.same=0; else born(a); } else { const q=Math.min(1,dt*3.2); a.x+=(tx-a.x)*q; a.z+=(tz-a.z)*q; } a.h=a.h==null?h:a.h+angDiff(a.h,h)*Math.min(1,dt*turn); return far; };
      const shy=(a,rad)=>{ const dx=a.x-you.x,dz=a.z-you.z,d=Math.hypot(dx,dz); if(d<rad&&d>.01){ a.x+=dx/d*(rad-d); a.z+=dz/d*(rad-d); } return (you.x-a.x)*Math.sin(a.h||0)+(you.z-a.z)*Math.cos(a.h||0)>0?d:99; };
      for(let i=0;i<nw;i++){ const a=W[i], p=a.pal; a.dodge=Math.max(0,a.dodge-dt); let s;
        if(!p){ const ahead=shy(a,.75), go=a.v0*(ahead<1.5?.25:1); a.v+=(go-a.v)*Math.min(1,dt*4); advance(a,a.v*dt); s=sample(a); a.off=s.foot?a.side*s.w*.3:(s.w/2+.42)*(a.side<0?-1:1); a.off+=a.dodge>0?(a.off<0?-.8:.8):0; }
        else { s=sample(p); a.v=p.v; a.dodge=p.dodge; a.off=p.off+(p.off>0?.72:-.72)*(s.foot&&Math.abs(p.off)>.3?-1:1); }
        const h=Math.atan2(s.dx,s.dz); glide(a,s.x+s.dz*a.off,s.z-s.dx*a.off,h,5); if(p) shy(a,.75); solid.skirt(a,.3); const g=gait(a.v,a.legK,a.gk); a.ph+=a.v*dt*6.2832/g.D; const y=gndY(a.x,a.z); seen.push([n,a]); body.put(n,a.x,y,a.z,a.h,[a.ph,0,g.amp,p?.25:0],0,1,a.row,brolly,lookAt(a,a.x,a.z,a.h,you,dt)); shade(a.x,y,a.z); n++; }
      const slot0=n; let c=0; for(let i=0;i<nc;i++){ const a=Y[i], ahead=shy(a,.9), go=(bikeNet.polys[a.pi].hall?Math.min(a.v0,2.3):a.v0)*(ahead<7?Math.max(0,(ahead-2)/5):1); a.v+=(go-a.v)*Math.min(1,dt*2); advance(a,a.v*dt); const s=sample(a), off=s.foot?-.3:s.w/2-.85, h=Math.atan2(s.dx,s.dz), h0=a.h; glide(a,s.x+s.dz*off,s.z-s.dx*off,h,4);      /* India keeps left */
        a.roll=(a.roll||0)+(THREE.MathUtils.clamp(-angDiff(h0??a.h,a.h)/Math.max(dt,.004)*a.v*.06,-.3,.3)-(a.roll||0))*Math.min(1,dt*5); a.wh=(a.wh||0)+a.v*dt/.335; a.ph+=a.v*dt*1.15; const y=gndY(a.x,a.z); seen.push([n,a]); body.put(n,a.x,y,a.z,a.h,[a.ph,1,0,0],a.roll,1,a.row); cyc.put(c++,a.x,y,a.z,a.h,[a.ph,a.wh,a.drop,0],a.roll); shade(a.x,y,a.z,1,a.h); n++; }
      for(let i=0;i<ng;i++){ const a=G[i], s=sample(a); if(a.kx!==a.pi+a.s){ if(a.kx!=null) a.who.forEach(q=>born(q,q.row,s.x,s.z)); a.kx=a.pi+a.s; a.ok=false; for(const sd of [1,-1]){ const o=(s.w/2+(s.foot?1.5:2.9))*sd, x=s.x+s.dz*o, z=s.z-s.dx*o; if(solid.clear(x,z,1.2)&&!(surfAt(x,z)&8)&&!gardens?.at(x,z)&&!(a.net.polys[a.pi].hall&&bInfo.some(b=>Math.abs(b.cx-x)<60&&Math.abs(b.cz-z)<60&&pip(x,z,b.outer)))){ a.x=x; a.z=z; a.ok=true; break; } } } if(!a.ok||Math.hypot(a.x-you.x,a.z-you.z)<1.3) continue;
        for(let j=0;j<a.n;j++){ const q=a.ph+j/a.n*6.2832+Math.sin(j*9+a.ph)*.25, rr=a.n>2?.72:.5, x=a.x+Math.sin(q)*rr, z=a.z+Math.cos(q)*rr, y=gndY(x,z); seen.push([n,a.who[j]]); body.put(n,x,y,z,q+Math.PI,[a.ph+j*2.1,0,0,.55+.45*Math.sin(j*5+a.ph)],0,1,a.who[j].row,brolly,lookAt(a.who[j],x,z,q+Math.PI,you,dt)); shade(x,y,z); n++; } }
      // you: always the last copy, which has your colours
      if(you.show){ body.put(LAST,you.x,you.y,you.z,you.h,[you.ph,you.ride?1:you.pose?4:0,you.amp,0],you.roll,1,LAST,mess.at(you.x,you.z)?0:brolly,0,mess.at(you.x,you.z)?mess.lampU.value*.8:0,you.ride?0:you.pose); for(let i=n;i<LAST;i++) body.put(i,0,-50,0,0,[0,0,0,0],0,0); shade(you.x,you.y,you.z,you.ride,you.h); n=MAXP; }
      if(you.bike){ const b=you.bike; for(let i=c;i<NC;i++) cyc.put(i,0,-50,0,0,[0,0,0,0],0,0); cyc.put(NC,b.x,b.y,b.z,b.h,[you.ride?you.ph:b.ph||0,b.wh||0,you.ride?you.drop:0,0],b.roll); if(!you.ride) shade(b.x,b.y,b.z,1,b.h); c=NC+1;
        for(const f of wheels) for(const w of f()){ if(c>NC+PALS) break; cyc.at.aC1.setXYZ(c,..._C.setHex(w.c).toArray()); cyc.put(c++,w.x,w.y,w.z,w.h,w.a,w.roll); if(w.parked) shade(w.x,w.y,w.z,1,w.h); } }
      // the guards at the gates nearby: extra copies after the crowd's own (js/explore/guards.js)
      { const gs=guards.near(you,dt).concat(messLife.near()); let k=0; const fill=()=>{ if(n<MAXP){ for(let i=n;i<MAXP;i++) body.put(i,0,-50,0,0,[0,0,0,0],0,0); n=MAXP; } }; if(gs.length){ fill(); for(const g of gs){ body.put(n++,g.x,g.y,g.z,g.h,[g.ph,g.mode??(g.sit?2:0),g.amp||0,g.w||0],0,1,g.row,g.sit||g.mode||g.st&&g.st!=='come'&&g.st!=='go'?0:brolly,g.look,g.st&&mess.at(g.x,g.z)?mess.lampU.value*.8:0); shade(g.x,g.y,g.z); } }
        for(const f of more) for(const e of f(dt,you)){ if(k++>=MORE) break; fill(); body.put(n++,e.x,e.y,e.z,e.h,e.a,e.roll||0,1,e.row,e.open?brolly:0,e.look||0,0,e.pose||0); if(!e.air) shade(e.x,e.y,e.z,e.ride,e.h); } }
      body.show(n); cyc.show(c); park.cull(); sh.count=sn; sh.visible=sn>0; sh.instanceMatrix.needsUpdate=true; sh.material.opacity=.62-.25*nightN; flatB.opacity=flatC.opacity=LIT.cast*(1-nightN*.5); flatB.visible=flatC.visible=LIT.cast>.06; } };
})();
