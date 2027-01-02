// Explorer: the kinds of trees and plants, for walk mode only. Which kind grows where (Aman: mango and safeda in the halls, shade trees along the main roads), how each
// kind is built (trunk, forks, branches, bunches of leaves), one shared picture with all leaves and flowers, and flat pictures of every tree for the distance.
// The places of the trees are those of the map (js/world/trees.js). Nothing here uses R(): kinds, sizes and leaning come from the position, so the map stays as it is.
/* ================= EXPLORER · KINDS OF TREES AND PLANTS ================= */
const flora=(()=>{ const COLS=4, ROWS=5, CELL=256, TAU=6.2832;
  /* ---- the leaf picture: 20 squares. Red: light and shade. Green: where a flower is. The colours are added by the shader ---- */
  const L={mango:0,safeda:1,neem:2,rain:3,gulmohar:4,amaltas:5,peepal:6,ashoka:7,hedge:8,croton:9,rose:10,marigold:11,petunia:12,dahlia:13,salvia:14,palm:15,bougain:16,canna:17,jamun:18,plain:19};
  const tex=(()=>{ const r=rng(911), f=(a,b)=>a+(b-a)*r(), c=document.createElement('canvas'); c.width=COLS*CELL; c.height=ROWS*CELL; const x=c.getContext('2d',{willReadFrequently:true}); x.lineCap='round';
    const shade=v=>`rgb(${v|0},0,0)`, flower=v=>`rgb(${v|0},255,0)`;
    const cell=(i,draw)=>{ x.save(); x.beginPath(); x.rect(i%COLS*CELL+5,(i/COLS|0)*CELL+5,CELL-10,CELL-10); x.clip(); x.translate(i%COLS*CELL+128,(i/COLS|0)*CELL+128); draw(); x.restore(); };
    // one leaf from (px,py) in direction a: length l, width w, bent by b
    const leaf=(px,py,a,l,w,v,b=0,fill=shade)=>{ x.save(); x.translate(px,py); x.rotate(a); x.fillStyle=fill(v); x.beginPath(); x.moveTo(0,0); x.bezierCurveTo(l*.25,-w+b*.3,l*.7,-w*.8+b*.8,l,b); x.bezierCurveTo(l*.7,w*.8+b*.8,l*.25,w+b*.3,0,0); x.fill(); x.strokeStyle=fill(v*.62); x.lineWidth=1.2; x.beginPath(); x.moveTo(0,0); x.quadraticCurveTo(l*.5,b*.45,l*.95,b*.95); x.stroke(); x.restore(); };
    const stem=(x0,y0,cx,cy,x1,y1,w=2,v=70)=>{ x.strokeStyle=shade(v); x.lineWidth=w; x.beginPath(); x.moveTo(x0,y0); x.quadraticCurveTo(cx,cy,x1,y1); x.stroke(); }, on=(x0,y0,cx,cy,x1,y1,t)=>[(1-t)**2*x0+2*t*(1-t)*cx+t*t*x1,(1-t)**2*y0+2*t*(1-t)*cy+t*t*y1];
    const pair=(n,len,w,gap,draw)=>{ for(let i=0;i<n;i++) draw(i); };
    // mango and ashoka: bunches of long leaves that fall from the end of a twig
    const bunches=(n,per,l0,l1,w,spread,y0,y1)=>{ for(let k=0;k<n;k++){ const px=f(-82,82), py=f(y0,y1); stem(px*.4,-120,px*.7,py-30,px,py,2.4); for(let i=0;i<per;i++){ const u=(i+.5)/per*2-1, a=Math.PI/2+u*spread+f(-.14,.14), q=1-Math.abs(u)*.35; leaf(px,py,a,f(l0,l1)*q,w*f(.85,1.15),f(120,245)*(1-.25*Math.abs(u)),-u*12); } } };
    // leaves sit on small twigs all over the square, never round its middle: otherwise every card looks like one big leaf
    const spots=(n,R,cb)=>{ const q=[]; for(let i=0;i<n;i++){ let b=null,bd=-1; for(let k=0;k<7;k++){ const a=f(0,TAU), d=Math.sqrt(r())*R, x0=Math.cos(a)*d, y0=Math.sin(a)*d; let m=1e9; for(const c of q) m=Math.min(m,(c[0]-x0)**2+(c[1]-y0)**2); if(m>bd){ bd=m; b=[x0,y0]; } } q.push(b); } for(const c of q) cb(c[0],c[1]); };
    cell(L.mango,()=>{ for(let k=0;k<6;k++) stem(0,-60,f(-50,50),f(-60,0),f(-90,90),f(-70,70),2.4,60); spots(21,88,(px,py)=>{ const o=f(-.5,.5); for(let i=0;i<8;i++){ const u=(i+.5)/4-1; leaf(px,py-14,Math.PI/2+o+u*1.55+f(-.15,.15),f(40,58)*(1-Math.abs(u)*.25),5.6*f(.85,1.15),f(115,245)*(1-.2*Math.abs(u)),-u*9); } }); });
    cell(L.ashoka,()=>spots(23,92,(px,py)=>{ for(let i=0;i<6;i++) leaf(px,py-22,Math.PI/2+f(-.55,.55),f(46,66),5.4,f(115,240),f(-6,6)); }));
    cell(L.safeda,()=>{ for(let k=0;k<13;k++){ const x0=f(-60,60), x1=x0+f(-55,55), y1=f(30,112); stem(x0,-122,x0+(x1-x0)*.3,-40,x1,y1,1.6); for(let t=.12;t<1;t+=.10){ const [px,py]=on(x0,-122,x0+(x1-x0)*.3,-40,x1,y1,t); leaf(px,py,Math.PI/2+f(-.55,.55),f(36,56),3.9,f(135,250),f(-9,9)); } } });
    // feathery leaves: a bent stalk with small leaflets on both sides
    const feather=(px,py,a,len,n,l,w,bend,v)=>{ const ex=px+Math.cos(a)*len, ey=py+Math.sin(a)*len, cx=(px+ex)/2-Math.sin(a)*bend, cy=(py+ey)/2+Math.cos(a)*bend; stem(px,py,cx,cy,ex,ey,1.4,90); for(let i=1;i<=n;i++){ const t=i/n, [qx,qy]=on(px,py,cx,cy,ex,ey,t), q=Math.sin(Math.min(1,t*1.15)*2.6+.35)*.55+.55; for(const s of [-1,1]) leaf(qx,qy,a+s*f(.95,1.25),l*q,w,v*f(.82,1.12),s*2); } };
    cell(L.neem,()=>spots(13,86,(px,py)=>{ const o=f(0,TAU); for(let i=0;i<4;i++) feather(px,py,o+i*1.57+f(-.6,.6),f(38,54),8,12.5,2.9,f(-10,10),f(120,240)); }));
    cell(L.rain,()=>spots(14,90,(px,py)=>{ const o=f(0,TAU); for(let i=0;i<4;i++) feather(px,py,o+i*1.57+f(-.7,.7),f(28,42),7,9,3.7,f(-8,8),f(115,240)); }));
    cell(L.gulmohar,()=>{ spots(14,88,(px,py)=>{ const o=f(0,TAU); for(let i=0;i<4;i++) feather(px,py,o+i*1.57+f(-.7,.7),f(32,46),11,8,2.1,f(-9,9),f(125,240)); }); for(let k=0;k<17;k++){ const a=f(0,TAU), d=f(0,88), px=Math.cos(a)*d, py=Math.sin(a)*d; for(let i=0;i<9;i++) leaf(px,py,f(0,TAU),f(9,16),5,f(150,255),0,flower); } });
    cell(L.amaltas,()=>{ spots(12,76,(px,py)=>{ const o=f(0,TAU); for(let i=0;i<3;i++) feather(px,py,o+i*2.09+f(-.5,.5),f(38,52),4,22,6.6,f(-9,9),f(125,240)); }); for(let k=0;k<7;k++){ const px=f(-90,90), py=f(-70,0); for(let i=0;i<26;i++){ const t=i/26; leaf(px+f(-10,10)*(1-t*.6),py+t*96,f(0,TAU),f(7,12)*(1-t*.5),5,f(170,255),0,flower); } } });
    const broad=(n,l0,l1,w,heart)=>{ for(let k=0;k<n;k++){ const a=f(0,TAU), d=Math.sqrt(r())*96, px=Math.cos(a)*d, py=Math.sin(a)*d, q=a+f(-1.1,1.1), l=f(l0,l1), v=f(125,245); leaf(px,py,q,l,l*w*f(.9,1.1),v,f(-4,4)); if(heart) leaf(px+Math.cos(q)*l*.9,py+Math.sin(q)*l*.9,q+.1,l*.42,2.4,v,3); } };
    cell(L.peepal,()=>broad(92,23,33,.46,1)); cell(L.jamun,()=>broad(104,30,44,.24));
    cell(L.hedge,()=>{ x.fillStyle=shade(78); x.beginPath(); x.arc(0,0,92,0,TAU); x.fill(); for(let k=0;k<330;k++){ const a=f(0,TAU), d=Math.sqrt(r())*104; leaf(Math.cos(a)*d,Math.sin(a)*d,f(0,TAU),f(13,22),5,80+d*.5+f(0,120)); } });
    cell(L.croton,()=>{ for(let k=0;k<30;k++){ const a=-Math.PI/2+f(-1.35,1.35), px=f(-44,44), py=f(-20,112), l=f(56,88); leaf(px,py,a,l,10.5,f(130,225),f(-8,8)); if(r()<.62) leaf(px+Math.cos(a)*l*.12,py+Math.sin(a)*l*.12,a,l*.8,4.4,f(190,255),f(-4,4),flower); } });
    const petals=(px,py,R0,n,w,rings,v0)=>{ for(let q=0;q<rings;q++){ const R1=R0*(1-q/rings*.72), o=f(0,TAU); for(let i=0;i<n;i++) leaf(px,py,o+i/n*TAU,R1,R1*w,v0*f(.80,1.05)*(.66+.34*(rings-q)/rings),0,flower); } };
    cell(L.rose,()=>{ for(let k=0;k<120;k++){ const a=f(0,TAU), d=Math.sqrt(r())*96; leaf(Math.cos(a)*d,Math.sin(a)*d,f(0,TAU),f(20,32),8,f(95,215)); } for(let k=0;k<7;k++){ const a=k/7*TAU+f(-.3,.3), d=f(28,84); petals(Math.cos(a)*d,Math.sin(a)*d,f(17,24),5,.52,2,250); } });
    // bedding plants stand on the lower edge of the square
    const green=(n,h0,h1,l,w)=>{ for(let k=0;k<n;k++){ const px=f(-104,104), py=118-f(0,h1-h0); leaf(px,py,-Math.PI/2+f(-1.1,1.1),f(l*.7,l*1.2),w,f(75,190),f(-5,5)); } };
    cell(L.marigold,()=>{ green(130,0,150,30,5.5); for(let k=0;k<13;k++) petals(-100+k*16.6+f(-6,6),f(-88,38),f(18,25),11,.24,3,250); });
    cell(L.petunia,()=>{ green(120,0,120,30,8); for(let k=0;k<22;k++) petals(f(-104,104),f(-62,92),f(15,22),5,.62,1,245); });
    cell(L.dahlia,()=>{ green(95,0,140,42,12); for(let k=0;k<7;k++){ const px=-92+k*30+f(-8,8), py=f(-84,6); stem(px,py,px+f(-8,8),py+50,px+f(-12,12),118,3,90); petals(px,py,f(27,36),15,.19,3,250); } });
    cell(L.salvia,()=>{ green(105,0,110,34,10); for(let k=0;k<15;k++){ const px=-104+k*15+f(-5,5), y0=f(-108,-50); stem(px,y0,px,20,px,100,2.4,90); for(let i=0;i<17;i++) leaf(px,y0+i*6,i%2?f(-.5,.3):Math.PI-f(-.5,.3),f(9,14)*(.5+i*.035),4.5,f(165,255),0,flower); } });
    cell(L.canna,()=>{ for(let k=0;k<17;k++) leaf(f(-90,90),118,-Math.PI/2+f(-.42,.42),f(120,185),21,f(95,205),f(-14,14)); for(let k=0;k<3;k++){ const px=-62+k*60+f(-10,10), py=f(-100,-66); stem(px,py,px,20,px,110,3,90); for(let i=0;i<9;i++) leaf(px+f(-9,9),py+f(-6,26),f(0,TAU),f(13,22),6,f(170,250),f(-4,4),flower); } });
    cell(L.palm,()=>{ stem(-118,0,0,-10,118,0,4,120); for(let i=0;i<40;i++){ const t=i/40, px=-112+t*226; for(const s of [-1,1]) leaf(px,-10*(1-(2*t-1)**2)*.5,s*(1.05-.35*t),(96*Math.sin(Math.min(1,t*1.1+.12)*2.75)+20),4.4,f(120,240),s*9); } });
    cell(L.bougain,()=>{ for(let k=0;k<80;k++){ const a=f(0,TAU), d=Math.sqrt(r())*100; leaf(Math.cos(a)*d,Math.sin(a)*d,f(0,TAU),f(18,28),8,f(85,190)); } for(let k=0;k<74;k++){ const a=f(0,TAU), d=Math.sqrt(r())*98, px=Math.cos(a)*d, py=Math.sin(a)*d, o=f(0,TAU); for(let i=0;i<3;i++) leaf(px,py,o+i*2.09,f(12,17),7,f(165,255),0,flower); } });
    cell(L.plain,()=>{ x.fillStyle=shade(200); x.fillRect(-128,-128,256,256); });
    const W=c.width, H=c.height, d=x.getImageData(0,0,W,H).data, o=new Uint8Array(d.length); for(let i=0;i<d.length;i+=4){ const k=d[i+3]/255; o[i]=d[i]*k+150*(1-k); o[i+1]=d[i+1]*k; o[i+3]=d[i+3]; }      // no dark fringe
    const t=new THREE.DataTexture(o,W,H,THREE.RGBAFormat); t.magFilter=THREE.LinearFilter; t.minFilter=THREE.LinearMipmapLinearFilter; t.generateMipmaps=true; t.anisotropy=4; t.needsUpdate=true; return t; })();
  const uvOf=(cell,a,b)=>[(cell%COLS+.02+.96*a)/COLS,((cell/COLS|0)+.02+.96*(1-b))/ROWS];      // b: 0 at the lower edge

  /* ---- building plants ----
     aC: middle of the leaf card and its rank 0 to 1 (the lowest third stays when the tree is far away), or -1 for wood. aV: light and sway of a leaf, or the colour of the wood */
  class Plant{ constructor(seed){ this.r=rng(seed); this.p=[];this.n=[];this.u=[];this.c=[];this.v=[]; }
    f(a,b){ return a+(b-a)*this.r(); }
    // a card: middle, half width vector A, half height vector B, normal, picture, light, rank, sway
    card(m,A,B,nr,cell,sh,rank,sway){ for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]]){ for(let k=0;k<3;k++) this.p.push(m[k]+A[k]*a+B[k]*b); this.n.push(...nr); this.u.push(...uvOf(cell,(a+1)/2,(b+1)/2)); this.c.push(m[0],m[1],m[2],rank); this.v.push(sh,sway,0); } }
    // a round piece of wood through the points, [x,y,z,radius] each
    limb(pts,sides,col){ const V=new THREE.Vector3(), rings=pts.map((q,i)=>{ const a=pts[Math.max(0,i-1)], b=pts[Math.min(pts.length-1,i+1)], d=new THREE.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize(), s=new THREE.Vector3(.31,.1,1).cross(d).normalize(), t=new THREE.Vector3().crossVectors(d,s);
        return Array.from({length:sides+1},(_,k)=>{ const w=k/sides*TAU; V.copy(s).multiplyScalar(Math.cos(w)).addScaledVector(t,Math.sin(w)); return [q[0]+V.x*q[3],q[1]+V.y*q[3],q[2]+V.z*q[3],V.x,V.y,V.z]; }); });
      for(let i=1;i<rings.length;i++) for(let k=0;k<sides;k++) for(const q of [rings[i-1][k],rings[i][k+1],rings[i-1][k+1],rings[i-1][k],rings[i][k],rings[i][k+1]]){ this.p.push(q[0],q[1],q[2]); this.n.push(q[3],q[4],q[5]); this.u.push(...uvOf(L.plain,.5,.5)); this.c.push(0,0,0,-1); this.v.push(...col); } }
    tris(list,nr,sh){ for(const q of list){ this.p.push(...q); this.n.push(...nr); this.u.push(...uvOf(L.hedge,.5+(q[0]+q[2]*.35)*1.05,.5+(q[1]-.23+q[2]*.35)*1.05)); this.c.push(...q,0); this.v.push(sh,0,0); } }
    // only: keep corners for which this is true (by rank)
    build(only){ const g=new THREE.BufferGeometry(), keep=[]; for(let i=0;i<this.p.length/3;i++) if(!only||only(this.c[i*4+3])) keep.push(i); for(const [k,a,s] of [['position',this.p,3],['normal',this.n,3],['uv',this.u,2],['aC',this.c,4],['aV',this.v,3]]){ const o=new Float32Array(keep.length*s); keep.forEach((i,j)=>{ for(let q=0;q<s;q++) o[j*s+q]=a[i*s+q]; }); g.setAttribute(k,new THREE.BufferAttribute(o,s)); } return g; } }
  const norm=(a,b,c)=>{ const l=Math.hypot(a,b,c)||1; return [a/l,b/l,c/l]; }, mixV=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
  const BARK={dark:[.085,.068,.052],brown:[.150,.115,.082],grey:[.215,.190,.155],pale:[.66,.63,.56]};

  /* A tree: bunches of leaves spread over the shape of the crown (env), each held by a branch that comes from one of the main limbs.
     H height, h0 where the trunk forks, rt thickness, limbs, n bunches, rc size of a bunch, per cards in a bunch, size of a card, hang: cards hang down, off: how far the crown leans over to one side */
  function tree(o,seed){ const P=new Plant(seed), f=(a,b)=>P.f(a,b), off=o.off||0, K=isCoarse?.5:1, lean=o.bend||.25, top=[off*.45+f(-lean,lean),o.h0,f(-lean,lean)], col=BARK[o.bark], C0=[], n=o.n;
    for(let i=0;i<n;i++){ let best=null,bd=-1; for(let k=0;k<12;k++){ const q=o.env(P,i/n); q[0]+=off*Math.min(1,q[1]/(o.H*.75)); let d=1e9; for(const c of C0) d=Math.min(d,(c[0]-q[0])**2+(c[2]-q[2])**2+((c[1]-q[1])*1.25)**2); if(d>bd){ bd=d; best=q; } } C0.push(best); }      // well spread, with gaps between them
    const y0=Math.min(...C0.map(c=>c[1]))-o.rc*.6, y1=Math.max(...C0.map(c=>c[1]))+o.rc*.6, mid=[off,(y0+y1)/2-.18*(y1-y0),0], rad=Math.max(...C0.map(c=>Math.hypot(c[0]-off,c[2])))+.01;
    const line=(a,c,b,ra,rb,s,sides)=>{ const q=[]; for(let i=0;i<=s;i++){ const t=i/s; q.push([(1-t)**2*a[0]+2*t*(1-t)*c[0]+t*t*b[0],(1-t)**2*a[1]+2*t*(1-t)*c[1]+t*t*b[1],(1-t)**2*a[2]+2*t*(1-t)*c[2]+t*t*b[2],ra+(rb-ra)*t]); } P.limb(q,sides,col); return q; };
    if(o.mast){      // one straight trunk right up, with branches along it
      const tip=[top[0]*1.6,o.H*.93,top[2]*1.6], m=line([0,-.2,0],[0,o.H*.45,0],tip,o.rt,o.rt*.16,isCoarse?4:7,isCoarse?6:8); P.limb([[0,-.2,0,o.rt*1.5],[0,.4,0,o.rt]],8,col);
      if(!o.hidden) for(const c of C0){ const y=Math.max(o.h0,c[1]-Math.hypot(c[0],c[2])*o.rise), t=Math.min(1,y/(o.H*.93)), q=m[Math.min(m.length-1,Math.round(t*(m.length-1)))], a=[tip[0]*t*t,y,tip[2]*t*t]; line(a,[a[0]+(c[0]-a[0])*.6,a[1]+(c[1]-a[1])*.35,a[2]+(c[2]-a[2])*.6],[c[0],c[1]+o.rc*.3,c[2]],Math.min(q[3]*.55,.085),.012,3,4); }
    } else { line([0,-.2,0],[0,o.h0*.55,0],top,o.rt,o.rt*.80,4,9); P.limb([[0,-.2,0,o.rt*1.75],[0,.18,0,o.rt*1.28],[0,.55,0,o.rt*.99]],9,col);
      const LN=o.limbs, a0=f(0,TAU), limbs=Array.from({length:LN},(_,i)=>({a:a0+i/LN*TAU,c:[]})); for(const c of C0){ const a=Math.atan2(c[2]-top[2],c[0]-top[0]-off*.4); let b=limbs[0], bd=9; for(const l of limbs){ const d=Math.abs(((a-l.a)%TAU+TAU*1.5)%TAU-Math.PI); if(d<bd){ bd=d; b=l; } } b.c.push(c); }
      for(const l of limbs){ if(!l.c.length) continue; const m=[0,1,2].map(k=>l.c.reduce((s,c)=>s+c[k],0)/l.c.length), e=mixV(top,m,.92), w=Math.sqrt(l.c.length/n)*o.rt*1.12; const ctl=[top[0]+(e[0]-top[0])*(o.arch?.38:.55)+f(-.3,.3),top[1]+(e[1]-top[1])*(o.arch?.72:.40),top[2]+(e[2]-top[2])*(o.arch?.38:.55)+f(-.3,.3)];
        const q=line(top,ctl,e,w,w*.34,5,6); for(const c of l.c){ let b=q[1], bd=1e9; for(const s of q.slice(1)){ const d=(s[0]-c[0])**2+(s[1]-c[1])**2*1.6+(s[2]-c[2])**2+(s[1]>c[1]+.3?3:0); if(d<bd){ bd=d; b=s; } } line(b,[b[0]+(c[0]-b[0])*.5+f(-.25,.25),b[1]+(c[1]-b[1])*.72,b[2]+(c[2]-b[2])*.5+f(-.25,.25)],[c[0],c[1]+(o.hang?o.rc*.25:0),c[2]],Math.min(b[3]*.66,.10),.014,3,4); } } }
    for(const c of C0){ const per=Math.max(3,Math.round(o.per*K)); for(let i=0;i<per;i++){ const a=f(0,TAU), h=f(-1,1), q=Math.sqrt(1-h*h), d=Math.cbrt(f(.12,1))*o.rc, m=[c[0]+Math.cos(a)*q*d,Math.max(o.low||2.3,c[1]+h*d*(o.flat||.72)),c[2]+Math.sin(a)*q*d];
        const out=norm((m[0]-mid[0])/rad,(m[1]-mid[1])/(y1-y0)*1.5,(m[2]-mid[2])/rad), loc=[Math.cos(a)*q,h,Math.sin(a)*q], nr=norm(out[0]+loc[0]*.55,out[1]+loc[1]*.55+.28,out[2]+loc[2]*.55);
        const deep=Math.min(1,Math.hypot((m[0]-mid[0])/rad,(m[1]-mid[1])/(y1-y0)*1.7,(m[2]-mid[2])/rad)), sh=(.57+.43*Math.pow(deep,1.3))*(.70+.30*(m[1]-y0)/(y1-y0))*(.86+.14*h)*f(.90,1.08), s=o.size*f(.78,1.22)*.5*(isCoarse?1.35:1); let A,B;
        if(o.hang){ const w=f(0,TAU), ti=f(-.38,.38); A=[Math.cos(w)*s,f(-.16,.16)*s,Math.sin(w)*s]; B=[-Math.sin(w)*Math.sin(ti)*s,Math.cos(ti)*s*1.08,Math.cos(w)*Math.sin(ti)*s]; }
        else { const w=f(0,TAU), ti=f(.25,1.35)*(P.r()<.5?-1:1), b2=f(0,TAU), ux=[Math.cos(w),0,Math.sin(w)], uz=[-Math.sin(w)*Math.cos(ti),Math.sin(ti),Math.cos(w)*Math.cos(ti)]; A=ux.map((v,k)=>(v*Math.cos(b2)+uz[k]*Math.sin(b2))*s); B=ux.map((v,k)=>(-v*Math.sin(b2)+uz[k]*Math.cos(b2))*s); }
        P.card(m,A,B,nr,o.cell,sh,Math.min(.999,(i+P.r())/per),Math.min(1,m[1]*.16)); } }
    return P; }
  // crown shapes
  const dome=(R,y0,y1,inner=.35)=>P=>{ const a=P.f(0,TAU), h=P.f(0,1), d=Math.sqrt(P.f(inner*inner,1)); const r=R*d*Math.sqrt(Math.max(.05,1-Math.pow(Math.abs(h-.32)/.72,2.2))); return [Math.cos(a)*r,y0+(y1-y0)*h,Math.sin(a)*r]; };
  const umbrella=(R,y,th,drop)=>P=>{ const a=P.f(0,TAU), d=Math.sqrt(P.r()); return [Math.cos(a)*R*d,y-drop*d*d+P.f(-th,th)*.5,Math.sin(a)*R*d]; };
  const spire=(R0,y0,y1,pw=1)=>P=>{ const h=P.r(), a=P.f(0,TAU), d=Math.sqrt(P.f(.15,1))*R0*Math.pow(Math.max(.05,Math.sin(Math.PI*Math.min(1,.16+h*.80))),pw); return [Math.cos(a)*d,y0+(y1-y0)*h,Math.sin(a)*d]; };
  const pole=(R0,y0,y1)=>(P,i)=>{ const a=P.f(0,TAU); return [Math.cos(a)*R0*(1-i*.72),y0+(y1-y0)*i,Math.sin(a)*R0*(1-i*.72)]; };
  // R: radius of the crown, H: height, tr: radius of the trunk for bumping into it. leaf: [summer, monsoon, autumn, winter] colours, thin: how many of them are thin in winter
  const KINDS={
    mango:{R:3.9,H:8.3,tr:.34,bark:'dark',leaf:['#42622a','#3f7028','#3c5e29','#344f29'],thin:0,shapes:[
      {H:8.3,h0:1.95,rt:.34,limbs:5,n:38,rc:1.18,per:12,size:1.30,cell:L.mango,hang:1,bark:'dark',env:dome(2.95,3.15,7.5,.45)},{H:7.6,h0:1.75,rt:.36,limbs:4,n:36,rc:1.22,per:12,size:1.32,cell:L.mango,hang:1,bark:'dark',off:.35,env:dome(3.15,3.1,6.7,.45)}]},
    safeda:{R:2.5,H:21,tr:.26,bark:'pale',leaf:['#67784a','#5f7f45','#62744a','#586850'],thin:.25,shapes:[
      {H:21,h0:8.2,rt:.25,mast:1,rise:.95,n:27,rc:1.02,per:8,size:1.55,cell:L.safeda,hang:1,bark:'pale',flat:1.15,bend:.35,env:spire(2.15,9.6,20.4,.8)},{H:20,h0:6.6,rt:.28,mast:1,rise:1.15,n:25,rc:1.06,per:8,size:1.6,cell:L.safeda,hang:1,bark:'pale',flat:1.15,bend:.6,env:spire(2.5,8.4,19.5,.9)}]},
    neem:{R:4.9,H:10.5,tr:.30,bark:'brown',leaf:['#5d7f33','#5c872d','#58762f','#4b6330'],thin:.3,shapes:[
      {H:10.5,h0:2.6,rt:.31,limbs:5,arch:1,n:40,rc:1.28,per:7,size:1.62,cell:L.neem,bark:'brown',off:.9,low:3.1,env:dome(4.1,4.4,9.6,.4)},{H:9.6,h0:2.3,rt:.33,limbs:4,arch:1,n:38,rc:1.30,per:7,size:1.62,cell:L.neem,bark:'brown',off:1.3,low:3.1,env:dome(4.4,4.3,8.7,.4)}]},
    rain:{R:7.8,H:12,tr:.42,bark:'dark',leaf:['#5f8034','#5f8c2e','#597a30','#4a6332'],thin:.25,shapes:[
      {H:12,h0:2.8,rt:.43,limbs:5,arch:1,n:46,rc:1.28,per:5,size:1.85,cell:L.rain,bark:'dark',flat:.62,off:2.0,low:4.4,env:umbrella(6.3,10.2,1.5,2.9)},{H:11,h0:2.5,rt:.45,limbs:4,arch:1,n:44,rc:1.32,per:5,size:1.9,cell:L.rain,bark:'dark',flat:.62,off:2.5,low:4.2,env:umbrella(6.5,9.5,1.6,2.7)}]},
    peepal:{R:5.3,H:13,tr:.48,bark:'grey',leaf:['#5b7c38','#588630','#5f7a34','#4f6735'],thin:.1,shapes:[
      {H:13,h0:3.0,rt:.50,limbs:5,arch:1,n:44,rc:1.42,per:7,size:1.72,cell:L.peepal,bark:'grey',off:.8,low:3.6,env:dome(4.5,4.8,12.2,.45)},{H:12,h0:2.7,rt:.52,limbs:6,arch:1,n:44,rc:1.45,per:7,size:1.72,cell:L.peepal,bark:'grey',off:1.1,low:3.5,env:dome(4.7,4.7,11.1,.45)}]},
    jamun:{R:3.4,H:10.5,tr:.28,bark:'grey',leaf:['#3e6430','#40702b','#3d602c','#33502c'],thin:0,shapes:[
      {H:10.5,h0:2.5,rt:.28,limbs:4,arch:1,n:34,rc:1.12,per:9,size:1.36,cell:L.jamun,bark:'grey',env:dome(2.6,3.6,9.7,.4)},{H:9.4,h0:2.2,rt:.28,limbs:5,arch:1,n:32,rc:1.15,per:9,size:1.36,cell:L.jamun,bark:'grey',off:.3,env:dome(2.8,3.4,8.6,.4)}]},
    gulmohar:{R:5.6,H:7.8,tr:.27,bark:'grey',leaf:['#688c3a','#64952f','#6a8234','#5d6b38'],thin:.75,fl:['#d9401c','#e0561f'],months:[3,5],shapes:[
      {H:7.8,h0:2.5,rt:.27,limbs:5,arch:1,n:34,rc:1.28,per:6,size:1.72,cell:L.gulmohar,bark:'grey',flat:.34,off:.6,low:3.4,env:umbrella(4.6,7.0,.8,1.3)},{H:7.0,h0:2.2,rt:.29,limbs:4,arch:1,n:32,rc:1.30,per:6,size:1.75,cell:L.gulmohar,bark:'grey',flat:.34,off:1.1,low:3.2,env:umbrella(4.8,6.3,.8,1.2)}]},
    ashoka:{R:1.35,H:11.5,tr:.17,bark:'brown',leaf:['#44682c','#3d742a','#40642b','#36532a'],thin:0,shapes:[
      {H:11.5,h0:1.6,rt:.17,mast:1,hidden:1,n:26,rc:.80,per:10,size:1.12,cell:L.ashoka,hang:1,bark:'brown',flat:1.0,low:1.5,bend:.08,env:pole(.66,2.0,11.2)},{H:10,h0:1.5,rt:.18,mast:1,hidden:1,n:24,rc:.86,per:10,size:1.14,cell:L.ashoka,hang:1,bark:'brown',flat:1.0,low:1.5,bend:.12,env:pole(.74,2.0,9.6)}]},
    amaltas:{R:3.0,H:7.4,tr:.19,bark:'grey',leaf:['#6d8d3b','#689631','#6f8537','#5d6f3a'],thin:.45,fl:['#e3bd1d','#edcd34'],months:[3,5],shapes:[
      {H:7.4,h0:2.3,rt:.18,limbs:4,arch:1,n:25,rc:1.02,per:7,size:1.42,cell:L.amaltas,bark:'grey',env:dome(2.35,3.6,6.8,.3)},{H:6.6,h0:2.0,rt:.18,limbs:4,arch:1,n:23,rc:1.04,per:7,size:1.42,cell:L.amaltas,bark:'grey',off:.4,env:dome(2.45,3.3,6.0,.3)}]},
  };
  const NAMES=Object.keys(KINDS);

  /* ---- the look: one material for all leaves, flowers and wood. aT: colour of the leaves and how many of them are there. aF: colour of the flowers and how many.
     aP: a wall that the crown must not reach (direction x, z, distance). aL: a lamp head to stay clear of ---- */
  const LOD=[13,27,45,58], U={uEye:{value:new THREE.Vector3(0,-99,0)},uAt:{value:new THREE.Vector2()},uLod:{value:new THREE.Vector4(...LOD)},uDust:{value:0},uSunL:{value:new THREE.Vector3(0,1,0)},uDayL:skyU.sunVis,uGlow:{value:0}};
  const VPAR=`attribute vec4 aC,aT,aF,aP; attribute vec3 aV,aL; uniform vec3 uEye; uniform vec2 uAt; uniform vec4 uLod; uniform float uTime,uWind; varying vec4 vLf,vFl; varying vec4 vSh; varying vec3 vWl; varying float vGl;\n`;
  const VMAIN=`
    { vec3 w0=instanceMatrix[3].xyz, wc=(instanceMatrix*vec4(aC.xyz,1.)).xyz; float dl=distance(w0.xz,uAt), t=smoothstep(uLod.x,uLod.y,dl), u=smoothstep(uLod.z,uLod.w,dl), rk=aC.w, k=1.;
      vLf=aT; vFl=aF; vSh=vec4(aV,rk); { vec3 e=(instanceMatrix*vec4(position,0.)).xyz-aL; vGl=1./(1.+.16*dot(e,e)); }
      if(rk>=0.){
        #ifndef PLANT
          k=rk<.3333?1.+.62*t:clamp((1.-t)*2.-(rk-.3333)*1.5,0.,1.);
          #ifndef DEPTHPASS
            k*=clamp((1.-u)*2.-fract(rk*7.13),0.,1.);
          #endif
          k*=step(fract(rk*13.7+aC.x*3.1),aT.w);
          k*=1.-smoothstep(aP.z-.55,aP.z-.05,dot(wc.xz-w0.xz,aP.xy));
          k*=smoothstep(1.25,1.9,distance(wc-w0,aL));
        #else
          #ifndef DEPTHPASS
            vMapUv+=aP.xy;
          #endif
          k*=aP.w>0.?1.-smoothstep(aP.w-6.,aP.w,dl):smoothstep(-aP.w-10.,-aP.w-4.,dl);
        #endif
        #ifndef DEPTHPASS
          k*=smoothstep(.75,2.3,distance(wc,uEye));
        #endif
        transformed=aC.xyz+(transformed-aC.xyz)*k;
        float s=uWind*aV.y; transformed.x+=(sin(uTime*1.3+w0.x*.21+aC.y*.5)*.10+sin(uTime*4.1+aC.x*3.+aC.z*2.+w0.z)*.035)*s; transformed.z+=(cos(uTime*1.1+w0.z*.19+aC.y*.4)*.08+sin(uTime*3.7+aC.z*3.+aC.y*2.)*.035)*s;
      } else {
        #ifndef PLANT
          #ifndef DEPTHPASS
            if(u>.55) transformed=vec3(0.);
          #endif
          vec3 ww=(instanceMatrix*vec4(transformed,1.)).xyz-w0; float ov=dot(ww.xz,aP.xy)-aP.z+.3; if(ov>0.||distance(ww,aL)<.5) transformed=mix(vec3(0.,transformed.y,0.),transformed,ov>0.?clamp(aP.z/(ov+aP.z),0.,1.):.0);
        #else
          if(aP.w>0.&&dl>aP.w) transformed=vec3(0.);
        #endif
      } }`;
  const addV=(sh,def,uTime=TIME)=>{ Object.assign(sh.uniforms,U,{uTime,uWind:windU}); sh.vertexShader=def+VPAR+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+VMAIN); };
  const CUT=`vec2 tq=vMapUv*vec2(${COLS*CELL}.,${ROWS*CELL}.); vec2 dx_=dFdx(tq), dy_=dFdy(tq); float lo_=max(0.,.5*log2(max(1e-6,max(dot(dx_,dx_),dot(dy_,dy_))))); tx.a*=1.+lo_*.12;`;      // leaves keep their mass when the picture gets small
  const TAIL=`{ float lf=step(0.,vSh.w); vec3 V=normalize(vWl); float bk=pow(max(dot(V,uSunL),0.),3.);
      outgoingLight=mix(outgoingLight*1.10,outgoingLight*1.42+diffuseColor.rgb*(.03+uDayL*(.30+.60*bk*vSh.x)),lf); outgoingLight+=diffuseColor.rgb*vec3(1.,.84,.52)*(uGlow*clamp(vGl,0.,1.)*5.); outgoingLight=clamp(outgoingLight,vec3(0.),vec3(4.)); }`; nightHooks.push((n,k)=>{ U.uGlow.value=k; });      // light that comes through the leaves, most when you look towards the sun
  const leafMat=(plant)=>{ const def=plant?'#define PLANT\n':'', m=new THREE.MeshLambertMaterial({map:tex,side:THREE.DoubleSide});
    m.onBeforeCompile=sh=>{ addV(sh,def); Object.assign(sh.uniforms,{tEx:{value:exNoise}}); sh.vertexShader=sh.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n vWl=(instanceMatrix*vec4(transformed,1.)).xyz-cameraPosition;');
      // leaves read the shadow once instead of softening it with many readings: nobody sees that on leaves, and it is the largest part of what they cost
      sh.fragmentShader='#undef SHADOWMAP_TYPE_PCF_SOFT\n'+def+'varying vec4 vLf,vFl,vSh; varying vec3 vWl; varying float vGl; uniform float uGlow; uniform sampler2D tEx; uniform vec3 uSunL; uniform float uDayL,uDust;\n'+sh.fragmentShader.replace('#include <map_fragment>',`
        if(vSh.w<0.){ vec3 w=vWl+cameraPosition; vec2 q=vec2(w.x+w.z*.7,w.y); float s=texture2D(tEx,vec2(q.x*1.1,q.y*.16)).b, g=texture2D(tEx,q*.55).r, pale=step(.45,vSh.x); float s2=texture2D(tEx,vec2(q.x*2.7,q.y*.55)).g; diffuseColor.rgb=vSh.rgb*mix((.74+.34*s)*(.72+.42*g)*(.74+.44*s2),.72+.36*texture2D(tEx,q*.21).r,pale);
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.27,.205,.14)*(.7+.5*s),pale*smoothstep(.60,.70,texture2D(tEx,vec2(q.x*.42,q.y*.13)).r)*.85); diffuseColor.rgb*=1.-.25*pale*smoothstep(.55,.8,g); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.15,.12,.085),.5*(1.-smoothstep(.0,.9,w.y))); }      // bark: streaks, or smooth and white with brown patches where it peels
        else { vec4 tx=texture2D(map,vMapUv); ${CUT} tx.a*=smoothstep(.04,.34,abs(dot(normalize(cross(dFdx(vWl),dFdy(vWl))),normalize(vWl)))); if(tx.a<.46) discard; float l=tx.r*vSh.x; vec3 lc=vLf.rgb*l*1.45; lc=mix(lc,dot(lc,vec3(.34,.52,.14))*vec3(1.08,1.0,.80),uDust); diffuseColor.rgb=mix(lc,vFl.rgb*(.30+.85*tx.r)*(.55+.45*vSh.x),step(fract(vSh.w*5.31+.07),vFl.w)*smoothstep(.35,.65,tx.g)); }`)
        .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n normal=vNormal/max(length(vNormal),1e-4);').replace('#include <opaque_fragment>',TAIL+'\n#include <opaque_fragment>'); };
    m.customProgramCacheKey=()=>'ex-flora'+plant; return m; };
  const depthMat=(plant)=>{ const m=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,map:tex,alphaTest:.5}); m.onBeforeCompile=sh=>{ addV(sh,'#define DEPTHPASS\n'+(plant?'#define PLANT\n':'')); sh.fragmentShader='varying vec4 vSh;\n'+sh.fragmentShader.replace('#include <map_fragment>','{ vec4 tx=texture2D(map,vMapUv); '+CUT+' if(vSh.w>=0.&&tx.a<.46) discard; }'); }; m.customProgramCacheKey=()=>'ex-flora-d'+plant; return m; };
  const mats={tree:leafMat(0),plant:leafMat(1),treeD:depthMat(0),plantD:depthMat(1)};
  // many copies of one plant
  // many copies of one plant. All that are near are kept in D; only those in view go to the graphics card, because it has to work on every corner of every plant it gets, also behind you
  // Each list has two blocks of numbers, one for the shape and one for the copies
  const AT=[['aT',4,16],['aF',4,20],['aP',4,24],['aL',3,28]], IN=32, PER=[['position',3],['normal',3],['uv',2],['aC',4],['aV',3]];
  class Many{ constructor(geo,cap,plant,cast=true){ this.g=geo; this.cap=cap; this.n=0; geo.computeBoundingSphere(); geo.dispose(); const nv=geo.attributes.position.count, w=PER.reduce((a,q)=>a+q[1],0), V=new Float32Array(nv*w), vb=new THREE.InterleavedBuffer(V,w); let at=0;
      for(const [k,z] of PER){ const a=geo.attributes[k]; for(let i=0;i<nv;i++) for(let q=0;q<z;q++) V[i*w+at+q]=a.array[i*z+q]; geo.setAttribute(k,new THREE.InterleavedBufferAttribute(vb,z,at)); at+=z; }
      const m=this.m=new THREE.InstancedMesh(geo,plant?mats.plant:mats.tree,1), ib=this.b=new THREE.InstancedInterleavedBuffer(new Float32Array(cap*IN),IN,1); ib.setUsage(THREE.DynamicDrawUsage); m.instanceMatrix=new THREE.InterleavedBufferAttribute(ib,16,0); for(const [k,z,o] of AT) geo.setAttribute(k,new THREE.InterleavedBufferAttribute(ib,z,o)); this.D=new Float32Array(cap*IN);
      m.customDepthMaterial=plant?mats.plantD:mats.treeD; m.castShadow=cast; m.receiveShadow=true; m.frustumCulled=false; m.renderOrder=plant?.55:.5; m.count=0; m.visible=false; scene.add(m); this.c=geo.boundingSphere.center; this.gr=geo.boundingSphere.radius*1.08+.3; this.sp=new Float32Array(cap*4); }
    clear(){ this.n=0; }
    add(M,t,f,p,l){ const i=this.n, D=this.D, e=M.elements, c=this.c; if(i>=this.cap) return false; D.set(e,i*IN); D.set(t,i*IN+16); D.set(f,i*IN+20); D.set(p,i*IN+24); D.set(l,i*IN+28);
      this.sp.set([e[0]*c.x+e[4]*c.y+e[8]*c.z+e[12],e[1]*c.x+e[5]*c.y+e[9]*c.z+e[13],e[2]*c.x+e[6]*c.y+e[10]*c.z+e[14],this.gr*Math.max(Math.hypot(e[0],e[1],e[2]),Math.hypot(e[4],e[5],e[6]),Math.hypot(e[8],e[9],e[10]))],i*4); this.n=i+1; return true; }
    // all: a frame that draws the shadows. Otherwise what stands in view, and a good bit to the sides, so that this is not needed in every frame
    pack(all){ const q=this.sp, n=this.n, D=this.D, B=this.b.array, c=camera.position; let j=0; for(let i=0;i<n;i++){ const o=i*4; if(!all){ const r=q[o+3]+3+.24*Math.hypot(q[o]-c.x,q[o+2]-c.z); let ok=true; for(let k=0;k<5;k++){ const p=PL[k]; if(p.normal.x*q[o]+p.normal.y*q[o+1]+p.normal.z*q[o+2]+p.constant<-r){ ok=false; break; } } if(!ok) continue; }
        const u=j*IN, v=i*IN; for(let k=0;k<IN;k++) B[u+k]=D[v+k]; j++; }
      this.m.count=j; this.m.visible=j>0; if(j){ this.b.clearUpdateRanges(); this.b.addUpdateRange(0,j*IN); this.b.needsUpdate=true; } } }
  const FR=new THREE.Frustum(), PM=new THREE.Matrix4(), PL=FR.planes, cl={p:new THREE.Vector3(1e9,0,0),d:new THREE.Vector3(),v:new THREE.Vector3()};
  let packed=null; function cull(list,all){ camera.updateMatrixWorld(); camera.getWorldDirection(cl.v); if(!all&&cl.v.dot(cl.d)>.985&&camera.position.distanceToSquared(cl.p)<4&&packed===camera.fov) return; if(!all) FR.setFromProjectionMatrix(PM.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
    for(const m of list) m.pack(all); if(all) packed=null; else { packed=camera.fov; cl.d.copy(cl.v); cl.p.copy(camera.position); } }

  /* ---- the trees ---- */
  let sd=0; for(const k of NAMES){ const K=KINDS[k]; K.name=k; K.geo=K.shapes.map(o=>{ const P=tree(o,4100+37*sd++); return {o,full:P.build(),lite:P.build(r=>r<.3333)}; }); K.leafC=K.leaf.map(C); K.flC=(K.fl||['#000']).map(C); }
  // shrubs: 0 low and round, 1 taller with upright leaves (croton), 2 rose or hibiscus
  function shrub(seed,cell,R0,H,n,size,up){ const P=new Plant(seed), f=(a,b)=>P.f(a,b); for(let k=0;k<5;k++){ const a=f(0,TAU), d=R0*.55; P.limb([[0,-.05,0,.022],[Math.cos(a)*d*.6,H*.35,Math.sin(a)*d*.6,.014],[Math.cos(a)*d,H*.72,Math.sin(a)*d,.006]],4,BARK.brown); }
    for(let i=0;i<n;i++){ const a=f(0,TAU), h=Math.pow(f(0,1),.8), q=Math.sqrt(1-h*h*.86)*f(.55,1), m=[Math.cos(a)*q*R0,H*(.16+.70*h)*f(.86,1.06),Math.sin(a)*q*R0], s=size*f(.8,1.2)*.5, w=a+Math.PI/2+f(-.7,.7), ti=up?f(.05,.5):f(-.2,1.1), nr=norm(Math.cos(a)*q,h+.35,Math.sin(a)*q);
      P.card(m,[Math.cos(w)*s,0,Math.sin(w)*s],[-Math.cos(a)*Math.sin(ti)*s*(up?-1:1),Math.cos(ti)*s,-Math.sin(a)*Math.sin(ti)*s*(up?-1:1)],nr,cell,(.55+.45*h)*(.7+.3*q)*f(.9,1.1),i/n,.25); } return P; }

  /* ---- far trees: a flat picture of every shape from four sides, drawn once at the start from the same leaves, so that a tree keeps its outline and its colour ---- */
  const shapes=[]; for(const k of NAMES) KINDS[k].geo.forEach(g=>{ g.id=shapes.length; shapes.push({g:g.full,w:0,h:0}); }); const bushP=shrub(77,L.jamun,.95,1.25,46,.60,0), bushId=shapes.length; shapes.push({g:bushP.build()});
  const AX=12, AY=Math.ceil(shapes.length*4/AX), AC=isCoarse?96:160;
  const atlas=(()=>{ const rt=new THREE.WebGLRenderTarget(AX*AC,AY*AC,{generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter,magFilter:THREE.LinearFilter,depthBuffer:true}); rt.texture.anisotropy=4;
    const m=new THREE.ShaderMaterial({uniforms:{map:{value:tex}},side:THREE.DoubleSide,vertexShader:'attribute vec4 aC; attribute vec3 aV; varying vec2 vU; varying vec4 vS; varying float vR; void main(){ vU=uv; vS=vec4(aV,aC.w); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader:'uniform sampler2D map; varying vec2 vU; varying vec4 vS; void main(){ if(vS.w<0.){ gl_FragColor=vec4(.5,0.,1.,1.); return; } vec4 t=texture2D(map,vU); if(t.a<.42) discard; gl_FragColor=vec4(t.r*vS.x,smoothstep(.35,.65,t.g),0.,1.); }'});
    const sc=new THREE.Scene(), cam=new THREE.OrthographicCamera(-1,1,1,-1,.1,100), old=renderer.getRenderTarget(), ac=renderer.autoClear, cc=renderer.getClearColor(new THREE.Color()), ca=renderer.getClearAlpha(), auto=renderer.shadowMap.autoUpdate; renderer.autoClear=false; renderer.setRenderTarget(rt); renderer.setClearColor(0,0); renderer.clear();
    shapes.forEach((s,i)=>{ s.g.computeBoundingBox(); const b=s.g.boundingBox; s.w=Math.max(-b.min.x,b.max.x,-b.min.z,b.max.z)*1.01; s.h=b.max.y*1.01; const o=new THREE.Mesh(s.g,m); o.frustumCulled=false; sc.add(o); cam.left=-s.w; cam.right=s.w; cam.bottom=0; cam.top=s.h; cam.updateProjectionMatrix();
      for(let v=0;v<4;v++){ const a=v*Math.PI/2, c=i*4+v, px=c%AX*AC, py=(c/AX|0)*AC; cam.position.set(Math.sin(a)*40,0,Math.cos(a)*40); cam.lookAt(0,0,0); rt.viewport.set(px+2,py+2,AC-4,AC-4); rt.scissor.set(px,py,AC,AC); rt.scissorTest=true; renderer.setRenderTarget(rt); renderer.render(sc,cam); } sc.remove(o); });
    renderer.setRenderTarget(old); renderer.autoClear=ac; renderer.setClearColor(cc,ca); renderer.shadowMap.autoUpdate=auto; m.dispose(); return rt.texture; })();
  const farU={uDim2:{value:.80}};
  const farMat=new THREE.MeshLambertMaterial({side:THREE.DoubleSide}); farMat.onBeforeCompile=sh=>{ Object.assign(sh.uniforms,U,{tAt:{value:atlas}},farU); sh.vertexShader='attribute vec4 aB,aI,aT,aF; attribute vec3 aW; uniform vec2 uAt; uniform vec4 uLod; varying vec4 vLf,vFl,vUv2; varying vec3 vWd,vWl,vK;\n'+sh.vertexShader
      .replace('#include <beginnormal_vertex>',`vec2 tc=normalize(cameraPosition.xz-aB.xz+1e-4); vec3 rt_=vec3(tc.y,0.,-tc.x); vec3 objectNormal=normalize(rt_*position.x*.95+vec3(0.,(position.y-.35)*1.5+.25,0.)+vec3(tc.x,0.,tc.y)*.55);`)
      .replace('#include <begin_vertex>',`float dl=distance(aB.xz,uAt), u_=aI.z>0.?smoothstep(uLod.z,uLod.w,dl):smoothstep(34.,42.,dl); vec3 transformed=aB.xyz+(rt_*position.x*aB.w+vec3(0.,position.y*abs(aI.z),0.))*step(.001,u_); vWl=transformed-cameraPosition;
        float an=(atan(tc.x,tc.y)-aI.y)/1.5707963+8., v0=floor(an), fr=an-v0; vec2 q=vec2(position.x*.5+.5,position.y); q=(q*${(AC-4)}.+2.)/${AC}.; float c0=aI.x*4.+mod(v0,4.), c1=aI.x*4.+mod(v0+1.,4.); vec2 S=vec2(${AX}.,${AY}.); vUv2=vec4((vec2(mod(c0,S.x),floor(c0/S.x))+q)/S,(vec2(mod(c1,S.x),floor(c1/S.x))+q)/S); vK=vec3(smoothstep(.30,.70,fr),u_,aI.w); vLf=aT; vFl=aF; vWd=aW;`);
    sh.fragmentShader='varying vec4 vLf,vFl,vUv2; varying vec3 vWd,vWl,vK; uniform sampler2D tAt; uniform vec3 uSunL; uniform float uDayL,uDust,uDim2;\n'+sh.fragmentShader.replace('#include <map_fragment>',`vec4 tx=mix(texture2D(tAt,vUv2.xy),texture2D(tAt,vUv2.zw),vK.x); if(tx.a<mix(.96,.40+.12*(1.-vLf.w),vK.y)) discard; tx.rgb/=tx.a;
        vec3 lc=vLf.rgb*tx.r*1.45; lc=mix(lc,dot(lc,vec3(.34,.52,.14))*vec3(1.08,1.0,.80),uDust); lc=mix(lc,vFl.rgb*(.30+.85*tx.r),tx.g*vFl.w); diffuseColor.rgb=mix(lc,vWd*.9,smoothstep(.35,.75,tx.b));`)
      .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n normal=vNormal/max(length(vNormal),1e-4);').replace('#include <opaque_fragment>',`{ vec3 V=normalize(vWl); float bk=pow(max(dot(V,uSunL),0.),3.), lf=1.-tx.b; outgoingLight=(outgoingLight*mix(1.1,1.42,lf)+diffuseColor.rgb*lf*(.03+uDayL*(.30+.60*bk*tx.r)))*uDim2; outgoingLight=clamp(outgoingLight,vec3(0.),vec3(4.)); }\n#include <opaque_fragment>`); };
  farMat.customProgramCacheKey=()=>'ex-flora-far';
  class Far{ constructor(cap){ this.cap=cap; this.n=0; const g=this.g=new THREE.InstancedBufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute([-1,0,0,1,0,0,1,1,0,-1,0,0,1,1,0,-1,1,0],3)); g.setAttribute('normal',new THREE.Float32BufferAttribute(Array.from({length:18},(_,i)=>i%3===1?1:0),3)); this.at={}; for(const [k,s] of [['aB',4],['aI',4],['aT',4],['aF',4],['aW',3]]) g.setAttribute(k,this.at[k]=new THREE.InstancedBufferAttribute(new Float32Array(cap*s),s)); g.instanceCount=0; const m=this.m=new THREE.Mesh(g,farMat); m.frustumCulled=false; m.visible=false; m.renderOrder=.6; scene.add(m); }
    // base, shape, turn, scale of width and height; bush: it takes over nearer than a tree
    add(x,y,z,id,yaw,sw,sh,t,f,wood,bush){ const i=this.n; if(i>=this.cap) return; const s=shapes[id], A=this.at; A.aB.setXYZW(i,x,y,z,s.w*sw); A.aI.setXYZW(i,id,yaw,(bush?-1:1)*s.h*sh,0); A.aT.array.set(t,i*4); A.aF.array.set(f,i*4); A.aW.array.set(wood,i*3); this.n=i+1; }
    clear(){ this.n=0; } done(){ this.g.instanceCount=this.n; this.m.visible=this.n>0; for(const k in this.at){ const a=this.at[k]; a.clearUpdateRanges(); a.addUpdateRange(0,this.n*a.itemSize); a.needsUpdate=true; } } }

  /* ---- which kind grows where ---- */
  const halls=hallWall.rings.filter(q=>q.h.gates).map(q=>({n:q.h.n,r:q.r})), h14=data.areas.find(a=>a.t==='resid'&&pip(-963,123,toPts(a.r[0]))); if(h14) halls.push({n:'Hall 14',r:toPts(h14.r[0])}); for(const h of halls){ h.x0=Math.min(...h.r.map(p=>p[0])); h.x1=Math.max(...h.r.map(p=>p[0])); h.z0=Math.min(...h.r.map(p=>p[1])); h.z1=Math.max(...h.r.map(p=>p[1])); }
  const hallAt=(x,z)=>halls.find(h=>x>h.x0&&x<h.x1&&z>h.z0&&z<h.z1&&pip(x,z,h.r))||null;
  const MC=16, mg=new Map(), mk=(i,j)=>i*4096+j; if(street) for(const r of street.roads) if(r.main) for(let i=1;i<r.pts.length;i++){ const a=r.pts[i-1], b=r.pts[i], s=[...a,...b,r.hw,r.id], pd=r.hw+8; for(let u=Math.floor((Math.min(a[0],b[0])-pd)/MC);u<=Math.floor((Math.max(a[0],b[0])+pd)/MC);u++) for(let v=Math.floor((Math.min(a[1],b[1])-pd)/MC);v<=Math.floor((Math.max(a[1],b[1])+pd)/MC);v++){ const k=mk(u,v); (mg.get(k)||mg.set(k,[]).get(k)).push(s); } }
  const mainAt=(x,z)=>{ let best=null,bd=7; for(const s of mg.get(mk(Math.floor(x/MC),Math.floor(z/MC)))||[]){ const dx=s[2]-s[0],dz=s[3]-s[1],t=Math.max(0,Math.min(1,((x-s[0])*dx+(z-s[1])*dz)/(dx*dx+dz*dz||1))), px=s[0]+dx*t, pz=s[1]+dz*t, d=Math.hypot(x-px,z-pz)-s[4]; if(d<bd){ bd=d; best={d,px,pz,hw:s[4],id:s[5],along:Math.abs(dx)>Math.abs(dz)?px:pz}; } } return best; };
  const pick=(h,list)=>{ for(const [k,p] of list){ if(h<p) return k; h-=p; } return list[0][0]; }, hx=(t,q)=>hash2(Math.round(t.x*10)+q*7919,Math.round(t.z*10)-q*104729);
  // metres to the nearest tall thing, and which way it is
  const DIR=[...Array(16)].map((_,a)=>[Math.cos(a*Math.PI/8),Math.sin(a*Math.PI/8)]);
  const wallBy=(x,z,max)=>{ for(let d=1;d<=max;d+=.75) for(const [c,s] of DIR) if(surfAt(x+c*d,z+s*d)&2) return [c,s,d]; return null; };
  const orchard=(x,z)=>Math.hypot(x-119,z+955)<70;
  for(const t of treeKit.trees){ const h=hx(t,1), hall=t.hall=hallAt(t.x,t.z), m=hall?null:mainAt(t.x,t.z); let k;
    if(hall) k=pick(h,[['mango',.50],['safeda',.25],['neem',.06],['jamun',.06],['ashoka',.04],['gulmohar',.05],['amaltas',.04]]);
    else if(m){ const row=hash2(m.id*31+Math.floor(m.along/42),77); k=row<.09?'ashoka':pick(h,[['rain',.38],['neem',.28],['peepal',.10],['gulmohar',.13],['safeda',.11]]); t.road=m; }
    else if(orchard(t.x,t.z)) k=h<.92?'mango':'jamun';
    else k=vnoise(t.x/42+9,t.z/42-5)>.66?(h<.8?'safeda':'neem'):pick(h,[['neem',.27],['mango',.14],['jamun',.13],['peepal',.09],['rain',.08],['gulmohar',.09],['amaltas',.09],['safeda',.07],['ashoka',.04]]);
    const small=!hall&&!m&&t.type===2; if(small&&/rain|peepal|neem/.test(k)) k=h<.5?'jamun':'amaltas';
    // not enough room for a wide crown: a slim tree
    const w=wallBy(t.x,t.z,3); t.wall=w; if(w&&w[2]<2.4&&!/safeda|ashoka/.test(k)) k=w[2]<1.6||hx(t,8)<.35?'ashoka':hx(t,8)<.7?'safeda':'amaltas'; else if(w&&/rain|peepal|gulmohar/.test(k)) k=hx(t,8)<.5?'jamun':'neem';
    t.kind=k; t.tr=KINDS[k].tr*Math.min(1.15,.55+.45*t.s); }
  // size, direction and what the crown must stay clear of: worked out when one first comes near the tree
  const E=new THREE.Euler(), Q=new THREE.Quaternion(), S=new THREE.Vector3(), P=new THREE.Vector3();
  function ready(t){ if(t.M) return t; if(t.young){ t.sh=0; t.yaw=1.1; t.sw=.29; t.sy=.56; t.M=new THREE.Matrix4().compose(P.set(t.x,0,t.z),Q.setFromEuler(E.set(.03,1.1,.02)),S.set(.29,.56,.29)); t.P=[0,0,99,1]; t.L=[0,-99,0]; for(const l of gateWork.lamps) if(Math.hypot(l[0]-t.x,l[2]-t.z)<9) t.L=[l[0]-t.x,l[1],l[2]-t.z]; t.v=1.5; t.warm=.3; return t; } const K=KINDS[t.kind], a=hx(t,2), b=hx(t,3), c=hx(t,4), base=.72+.28*t.s; t.sh=a<.5?0:1; let sw=base*(.90+.22*b), sy=base*(.90+.20*c); const g=K.geo[t.sh];
    if(t.kind==='safeda'){ sy=THREE.MathUtils.clamp(.87+.33*c,.86,1.19); sw=.85+.3*b; } if(t.road&&/rain|neem|peepal|gulmohar/.test(t.kind)){ sw=(t.kind==='rain'?1.10:1.26)+.16*b; sy=1.02+.16*c; }      // over the main roads the crowns meet (photo 04)
   
    t.yaw=hx(t,5)*TAU; let lean=.045*hx(t,6), dir=hx(t,7)*TAU; if(t.road){ t.yaw=Math.atan2(-(t.road.pz-t.z),t.road.px-t.x)+(b-.5)*.7; lean+=.02; dir=Math.atan2(t.road.pz-t.z,t.road.px-t.x); }
    const reach=K.R*sw+(g.o.off||0)*sw, w=t.wall||wallBy(t.x,t.z,Math.min(10,reach+1)); t.P=[0,0,99,1]; if(w){ if(!t.road){ t.yaw=Math.atan2(w[1],-w[0])+(b-.5)*.8; dir=Math.atan2(-w[1],-w[0]); } const room=Math.max(1,w[2]-.55); sw*=Math.max(.62,Math.min(1,(room+1.3)/reach)); t.P=[w[0],w[1],room,1]; }      // away from the wall; what still sticks out is cut
    t.L=[0,-99,0]; for(const l of lamps) if(Math.abs(l[0]-t.x)<9&&Math.abs(l[1]-t.z)<9){ t.L=[l[0]-t.x,6.05,l[1]-t.z]; break; } if(t.L[1]<0) for(const l of gateWork.lamps) if(Math.hypot(l[0]-t.x,l[2]-t.z)<9){ t.L=[l[0]-t.x,l[1],l[2]-t.z]; break; }
    E.set(Math.sin(dir)*lean,t.yaw,-Math.cos(dir)*lean); Q.setFromEuler(E); S.set(sw,sy,sw); P.set(t.x,0,t.z); t.sw=sw; t.sy=sy; t.M=new THREE.Matrix4().compose(P,Q,S); t.v=.84+.32*hx(t,9); t.warm=hx(t,10)-.5; return t; }
  const SI={summer:0,monsoon:1,autumn:2,winter:3}; let sea=3, month=0;
  function tint(t){ const K=KINDS[t.kind], c=K.leafC[sea], v=t.v, w=t.warm*.16; t.T=[c.r*v*(1+w),c.g*v,c.b*v*(1-w),sea===3&&hx(t,11)<K.thin?.55+.25*hx(t,12):sea===0&&hx(t,11)<K.thin*.4?.75:1]; const f=K.flC[hx(t,13)<.5?0:K.flC.length-1], on=K.months&&(seasonMode==='auto'?month>=K.months[0]&&month<=K.months[1]:sea===0)&&hx(t,14)<.8; t.F=[f.r,f.g,f.b,on?.35+.6*hx(t,15):0]; t.sea=sea*100+(on?1:0); return t; }
  // called before the plants are put in place again. True if the season has changed
  function season(){ const s=SI[curSeason()], m=istParts(simMs).m, o=sea*100+month+(seasonMode==='auto'?0:50); sea=s; month=m; U.uDust.value=[.30,0,.14,.36][s]; return o!==sea*100+month+(seasonMode==='auto'?0:50); }
  return { L, tex, Plant, Many, Far, KINDS, NAMES, BARK, U, LOD, mats, cull, shrub, bushP, bushId, norm, hallAt, halls, ready, tint, season, get sea(){ return sea; }, hx, uvOf, shapes, atlas };
})();
