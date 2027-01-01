// Explorer: the room blocks of Hall 1 as on Aman's photos, for walk mode only. Window side (photos 01, 02): cream pillar, dark slit, brick, window, brick, dark slit.
// Corridor side (photo 09, Hall 2): one row of rooms, and in front of them on every floor an open corridor with pillars, a low wall, a flat rail and a deep beam.
// The ground floor corridors can be walked and cycled: they have no railing, so one can step in and out between any two pillars (Aman). The map view keeps its own look.
/* ================= EXPLORER · HALL BLOCKS ================= */
const hallBlocks=(()=>{ const GAL=2.2, FL=3.3, BAY=4.2, TOP=.14, BAND=.9, ROOMS=16, N0=ROOMS+2;      // Aman: 16 rooms on a floor, bathrooms in the middle: 8 rooms, 2 bays of bathrooms, 8 rooms. Every corridor is on the right as you stand at the front gate: south
  const nBay=L=>L>40?N0:Math.max(1,Math.round(L/BAY)), bath=(k,n)=>n===N0&&(k===ROOMS/2||k===ROOMS/2+1);
  const P=[],N=[],Q=[],K=[], segs=new Map(), gals=[], wins=[];
  const CREAM=0, BRICK=1, WIN=2, SLIT=3, FLOOR=4, CEIL=5, DOOR=6, TUBE=7, ROOM=8, CONC=9;
  // a frame on a wall: t metres along it, o metres out of it. u and n always have the same handedness, which the shader relies on
  const frame=(p,q,out)=>{ let a=p,b=q, L=Math.hypot(b[0]-a[0],b[1]-a[1]), u=[(b[0]-a[0])/L,(b[1]-a[1])/L], n=[u[1],-u[0]]; if(n[0]*out[0]+n[1]*out[1]<0){ a=q; b=p; u=[-u[0],-u[1]]; n=[-n[0],-n[1]]; } return {a,b,L,u,n,at:(t,o)=>[a[0]+u[0]*t+n[0]*o,a[1]+u[1]*t+n[1]*o]}; };
  const quad4=(p,n,q,k,s)=>{ const e=[0,1,2].map(i=>p[1][i]-p[0][i]), f=[0,1,2].map(i=>p[2][i]-p[0][i]), d=(e[1]*f[2]-e[2]*f[1])*n[0]+(e[2]*f[0]-e[0]*f[2])*n[1]+(e[0]*f[1]-e[1]*f[0])*n[2]; for(const i of d>0?[0,1,2,0,2,3]:[0,2,1,0,3,2]){ P.push(...p[i]); N.push(...n); Q.push(...q[i]); K.push(k,s); } };
  const V=(F,t,o,y)=>{ const [x,z]=F.at(t,o); return [x,y,z]; };
  const fr=(F,t0,t1,y0,y1,o,k,d=0,s=1)=>{ if(t1-t0<.01||y1-y0<.01) return; quad4([V(F,t0,o,y0),V(F,t1,o,y0),V(F,t1,o,y1),V(F,t0,o,y1)],[F.n[0]*s,0,F.n[1]*s],[[t0,y0,0,d],[t1,y0,0,d],[t1,y1,0,d],[t0,y1,0,d]],k,0); };
  const sd=(F,t,o0,o1,y0,y1,s,k,d=0)=>quad4([V(F,t,o0,y0),V(F,t,o1,y0),V(F,t,o1,y1),V(F,t,o0,y1)],[F.u[0]*s,0,F.u[1]*s],[[o0,y0,0,d],[o1,y0,0,d],[o1,y1,0,d],[o0,y1,0,d]],k,0);
  const hz=(F,t0,t1,o0,o1,y,s,k,d=0)=>quad4([V(F,t0,o0,y),V(F,t1,o0,y),V(F,t1,o1,y),V(F,t0,o1,y)],[0,s,0],[[t0,o0,0,d],[t1,o0,0,d],[t1,o1,0,d],[t0,o1,0,d]],k,0);
  const glass=(F,t0,t1,y0,y1,o,k,s)=>{ const w=(t1-t0)/2,h=(y1-y0)/2; quad4([V(F,t0,o,y0),V(F,t1,o,y0),V(F,t1,o,y1),V(F,t0,o,y1)],[F.n[0],0,F.n[1]],[[-w,-h,w,h],[w,-h,w,h],[w,h,w,h],[-w,h,w,h]],k,s); };
  const bar=(F,t0,t1,o0,o1,y0,y1,k,faces='fbtlr',d=0)=>{ if(faces.includes('f')) fr(F,t0,t1,y0,y1,o1,k,d); if(faces.includes('i')) fr(F,t0,t1,y0,y1,o0,k,d,-1); if(faces.includes('t')) hz(F,t0,t1,o0,o1,y1,1,k,d); if(faces.includes('b')) hz(F,t0,t1,o0,o1,y0,-1,k,d); if(faces.includes('l')) sd(F,t0,o0,o1,y0,y1,-1,k,d); if(faces.includes('r')) sd(F,t1,o0,o1,y0,y1,1,k,d); };
  const seed=(F,t,f)=>hash2(Math.round(F.at(t,0)[0]*7),Math.round(F.at(t,0)[1]*7)+f*131);
  const roofBand=(F,H)=>{ bar(F,-.24,F.L+.24,0,.24,H-BAND,H,CREAM,'fblr'); hz(F,-.24,F.L+.24,-.12,.24,H,1,CREAM); };
  // the side with the windows
  function windows(F,fl,H){ const L=F.L, n=nBay(L), b=L/n, IN=-.25, high=k=>bath(k,n); wins.push({F,fl,H,n,b,high}); roofBand(F,H);
    for(let k=0;k<=n;k++){ const t=Math.min(L-.18,Math.max(.18,k*b)); bar(F,t-.18,t+.18,IN,.26,0,H-BAND,CREAM,'flr'); }
    for(let f=1;f<fl;f++) bar(F,0,L,IN,.09,f*FL-.14,f*FL+.12,CREAM,'ftb'); bar(F,0,L,0,.06,0,.35,CREAM,'ft');
    for(let k=0;k<n;k++){ const c=(k+.5)*b, A=Math.max(.36,k*b+.18), Z=Math.min(L-.36,(k+1)*b-.18);
      for(let f=0;f<fl;f++){ const y=f*FL, y0=f?y+.12:.35, last=f===fl-1, y1=last?H-BAND:y+FL-.14;
        if(high(k)){ const yb=y1-.62, m=4, w=(Z-A)/m; fr(F,A,Z,y0,yb,0,BRICK); hz(F,A,Z,IN,0,yb,1,CREAM); fr(F,A,Z,y1-.12,y1,-.03,CREAM); hz(F,A,Z,IN,-.03,y1-.12,-1,CREAM);
          for(let i=0;i<m;i++){ glass(F,A+i*w+.07,A+(i+1)*w-.07,yb,y1-.12,IN,SLIT,seed(F,c+i,f)); } for(let i=0;i<=m;i++) bar(F,A+i*w-.07,A+i*w+.07,IN,-.04,yb,y1-.12,CREAM,'flr'); continue; }
        const ys=y+1, yt=last?y1:y+2.5, a=A+.32, z=Z-.32, l=c-.56, r=c+.56;
        for(const [p,q] of [[a,l],[r,z]]){ fr(F,p,q,y0,y1,0,BRICK); sd(F,p,IN,0,y0,y1,-1,BRICK); sd(F,q,IN,0,y0,y1,1,BRICK); }
        for(const [p,q] of [[A,a],[z,Z]]){ bar(F,p,q,IN,-.07,y0,ys,CREAM,'ft'); glass(F,p,q,ys,y1,IN,SLIT,seed(F,c,f)); }
        bar(F,l,r,IN,-.05,y0,ys,CREAM,'ft'); glass(F,l,r,ys,yt,IN,WIN,seed(F,c,f)); if(!last){ bar(F,l,r,IN,-.05,yt,y1,CREAM,'fb'); bar(F,c-.78,c+.78,0,.46,yt+.02,yt+.13,CREAM); fr(F,l,r,yt+.02,yt+.13,0,CREAM); } } } }
  // a side without windows: brick in a cream frame (a guess). g: this much at the start of it is the open end of the corridor
  function plain(F,fl,H,g=0,hasGal=false){ const L=F.L, w=L-g, n=Math.max(1,Math.round(w/BAY)), b=w/n; roofBand(F,H);
    for(let k=0;k<=n;k++){ const t=Math.min(L-.18,Math.max(g+.18,g+k*b)); bar(F,t-.18,t+.18,-.02,.20,0,H-BAND,CREAM,'flr'); }
    for(let f=1;f<fl;f++) bar(F,g,L,0,.09,f*FL-.14,f*FL+.12,CREAM,'ftb'); bar(F,g,L,0,.06,0,.35,CREAM,'ft'); fr(F,g,L,.3,H-BAND+.05,0,BRICK); }
  function corridor(F,fl,H,closed){ const L=F.L, n=nBay(L), b=L/n, I=-GAL; roofBand(F,H);
    for(let k=0;k<=n;k++){ const t=Math.min(L-.18,Math.max(.18,k*b)); bar(F,t-.18,t+.18,-.36,.05,0,H-BAND,CREAM,'filr',.3); }
    for(let f=0;f<fl;f++){ const y=f?f*FL:TOP, B=f*FL, yc=f===fl-1?H-BAND+.02:B+FL-.16;
      hz(F,0,L,I,0,y,1,FLOOR,1); hz(F,0,L,I,0,yc,-1,CEIL,1); if(f) bar(F,0,L,-.05,.09,B-.18,B+.03,CREAM,'ftb'); else fr(F,0,L,0,TOP,0,CONC);
      for(let k=0;k<n;k++){ const t0=Math.max(.36,k*b+.18), t1=Math.min(L-.36,(k+1)*b-.18), c=(k+.5)*b;
        if(closed[k]) fr(F,k*b,(k+1)*b,y,yc,-.04,ROOM,.6,-1);
        else { if(f){ bar(F,t0,t1,-.24,-.04,y,B+.44,CREAM,'fit',.25); bar(F,t0,t1,-.33,.03,B+.82,B+.97,CREAM,'fitb',.2); }
          bar(F,t0,t1,-.17,-.03,B+2.2,B+2.60,CREAM,'fitb',.25); bar(F,t0,t1,-.20,0,B+2.9,yc,CREAM,'fib',.4); }
        // the wall of the rooms: one door to a room, set back, with a slatted vent over it
        const p=c-.58, q=c+.58, h=B+2.62; if(bath(k,n)&&bath(k-1,n)) fr(F,k*b,(k+1)*b,y,yc,I,ROOM,GAL); else { fr(F,k*b,p,y,yc,I,ROOM,GAL); fr(F,q,(k+1)*b,y,yc,I,ROOM,GAL); fr(F,p,q,h,yc,I,ROOM,GAL); sd(F,p,I-.18,I,y,h,1,ROOM,GAL); sd(F,q,I-.18,I,y,h,-1,ROOM,GAL); hz(F,p,q,I-.18,I,h,-1,ROOM,GAL); glass(F,p,q,y,h,I-.18,DOOR,seed(F,c,f)); }
        if(k%2===0) bar(F,c-.6,c+.6,I/2-.035,I/2+.035,yc-.06,yc,TUBE,'filrb'); }
      bar(F,0,L,I,I+.03,B+2.76,B+2.79,CONC,'ftb',GAL); } }
  for(const b of bInfo){ if(!b.blk) continue; const o=b.outer, H=b.H, fl=Math.max(1,Math.round((H-.7)/FL)), S=[], E=o.map((p,i)=>{ const q=o[(i+1)%o.length], L=Math.hypot(q[0]-p[0],q[1]-p[1]), u=[(q[0]-p[0])/L,(q[1]-p[1])/L]; let n=[u[1],-u[0]]; if(pip((p[0]+q[0])/2+n[0]*.3,(p[1]+q[1])/2+n[1]*.3,o)) n=[-n[0],-n[1]]; return {p,q,L,u,n,i}; });
    const main=E.slice().sort((p,q)=>q.L-p.L)[0], want=main.n[1]>0?1:-1, gn=[main.n[0]*want,main.n[1]*want], dot=(a,b)=>a[0]*b[0]+a[1]*b[1];
    const along=E.filter(e=>dot(e.n,gn)>.9), base=along.reduce((a,e)=>e.L>a.L?e:a), off=e=>dot([e.p[0]-base.p[0],e.p[1]-base.p[1]],gn), flat=along.filter(e=>Math.abs(off(e))<1.3), pts=flat.flatMap(e=>[e.p,e.q]).sort((a,c)=>dot(a,base.u)-dot(c,base.u));
    const G=frame(pts[0],pts.at(-1),gn), n=nBay(G.L), bw=G.L/n, tOf=p=>dot([p[0]-G.a[0],p[1]-G.a[1]],G.u); const closed=[];
    for(let k=0;k<n;k++){ let cover=0; for(const e of along) if(!flat.includes(e)){ const t=[tOf(e.p),tOf(e.q)].sort((x,y)=>x-y); cover+=Math.max(0,Math.min(t[1],(k+1)*bw)-Math.max(t[0],k*bw)); } closed[k]=cover>bw*.25; }
    corridor(G,fl,H,closed); gals.push({b,F:G,fl,H,n,bw,closed,bath:k=>bath(k,n)});
    for(const e of E){ if(flat.includes(e)||e.L<.3) continue; const F=frame(e.p,e.q,e.n), end=Math.abs(dot(e.n,gn))<.5&&[e.p,e.q].find(p=>Math.hypot(p[0]-G.a[0],p[1]-G.a[1])<.5||Math.hypot(p[0]-G.b[0],p[1]-G.b[1])<.5);
      if(end){ const first=Math.hypot(F.a[0]-end[0],F.a[1]-end[1])<.5, far=first?F.b:F.a, r=[end[0]-gn[0]*GAL,end[1]-gn[1]*GAL]; plain(frame(r,far,e.n),fl,H); roofBand(F,H); S.push([...r,...far]);      // the open end of the corridor: railings on the upper floors
        const R=frame(end,r,e.n); for(let f=1;f<fl;f++){ const B=f*FL; bar(R,.1,R.L,-.24,-.04,B,B+.44,CREAM,'fit',.25); bar(R,.1,R.L,-.33,.03,B+.82,B+.97,CREAM,'fitb',.2); bar(R,0,R.L,-.05,.09,B-.18,B+.03,CREAM,'ftb'); } fr(R,0,R.L,0,TOP,0,CONC); for(let f=0;f<fl;f++) bar(R,0,R.L,-.20,0,f*FL+2.75,(f+1)*FL-.14,CREAM,'fib',.3); }
      else { (dot(e.n,gn)<-.9&&e.L>12?windows:plain)(F,fl,H); S.push([...e.p,...e.q]); } }
    S.push([...G.at(0,-GAL),...G.at(G.L,-GAL)]);
    for(let k=0;k<n;k++) if(closed[k]) S.push([...G.at(k*bw,-.14),...G.at((k+1)*bw,-.14)]); for(let k=0;k<=n;k++){ const t=Math.min(G.L-.18,Math.max(.18,k*bw)); S.push([...G.at(t-.17,-.16),...G.at(t+.17,-.16)],[...G.at(t,-.33),...G.at(t,.02)]); }
    segs.set(b,S); footways.push({pts:[G.at(.4,-GAL/2-.05),G.at(G.L-.4,-GAL/2-.05)],w:.8,t:'footway',gal:1}); }      // students use the corridors too
  const inside=(x,z,m=0)=>gals.some(({F})=>{ const dx=x-F.a[0], dz=z-F.a[1], t=dx*F.u[0]+dz*F.u[1], o=dx*F.n[0]+dz*F.n[1]; return t>-m&&t<F.L+m&&o>-GAL-m&&o<m; });
  if(!gals.length) return null;
  for(const [x,z,t0,t1] of corPosts) if(inside(x,z,.75)) walkSkip.dg.push([t0,t1]);      // pillars of the covered walkways that would stand in the way
  // --- the look
  const uK={value:0}; nightHooks.push((n,k)=>{ uK.value=k; });
  const mat=new THREE.MeshLambertMaterial({shadowSide:THREE.DoubleSide});
  mat.onBeforeCompile=sh=>{ sh.uniforms.uDim=CATU.uDim; sh.uniforms.uNK=uK; sh.vertexShader='attribute vec4 aQ; attribute vec2 aK; varying vec4 vQ; varying vec2 vK;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vQ=aQ; vK=aK;');
    sh.fragmentShader='varying vec4 vQ; varying vec2 vK; uniform float uDim,uNK;\n'+sh.fragmentShader; };
  const COL=`
  float u=vQ.x, v=vXw.y, far=smoothstep(14.,70.,vFogDepth), b=texture2D(tEx,vec2(u+vXw.x*.37,v)/6.3).r, g=texture2D(tEx,vec2(u,v)/.9).g, s=texture2D(tEx,vec2(u/3.1+vXw.z*.013,v/19.)).b; vec3 c;
  float pl=${WT?'mix(texture2D(tPl,vec2(u,vQ.y)/2.).g*2.72,1.,far*.8)':'(.84+.32*g)'};
  if(vK.x<.5||vK.x>7.5){                                    // cream paint, and the wall of the rooms
    bool room=vK.x>7.5&&vK.x<8.5; c=(vK.x>8.5?vec3(.30,.285,.25):room?vec3(.68,.645,.53):vec3(.665,.590,.420))*(.45+.55*pl)*(.86+.20*b);
    if(room){ float y=mod(v-.01,3.3); c=mix(c,vec3(.20,.17,.13),.55*(1.-smoothstep(.02,.16,y-.10*b))+.30*(1.-smoothstep(.3,1.3,y))*smoothstep(.45,.75,b)); }
    else { float up=smoothstep(.0,.5,exN.y), st=smoothstep(.46,.80,s)*(.35+.65*smoothstep(.35,.65,b)), top=max(smoothstep(6.2,10.4,v),.55*smoothstep(1.3,.0,abs(mod(v,3.3)-2.9)));
      c*=mix(vec3(1.),vec3(.42,.39,.34),st*top*.52); c=mix(c,vec3(.105,.095,.070),up*(.35+.45*b));                                      // rain washes soot down from the roof band and the ledges
      c=mix(c,vec3(.16,.135,.095),.50*(1.-smoothstep(.02,.34,v-.25*b))); }
  } else if(vK.x<1.5){                                          // deep maroon painted brick, 23 x 7.5 cm
    vec2 q=vec2(u/.23,v/.075); float row=floor(q.y); q.x+=.5*mod(row,2.); vec2 fw=fwidth(vec2(u/.23,v/.075)), f=fract(q), e=min(f,1.-f);
    float near=1.-smoothstep(.25,.9,fw.y), h=fract(sin(dot(vec2(floor(q.x),row),vec2(12.99,78.23)))*43758.5);
    float jn=1.-smoothstep(.012,.035+fw.x,e.x)*smoothstep(.04,.11+fw.y,e.y); c=vec3(.168,.040,.037)*(.80+.28*b+.14*g);
    c*=mix(1.,(.80+.34*h)*(1.-.46*jn),near); c=mix(c,vec3(.25,.11,.075)*(.7+.5*g),.20*smoothstep(.62,.86,b*.6+g*.4)); c*=1.-.30*smoothstep(.5,.85,s)*smoothstep(.4,.7,b); c=mix(c,vec3(.15,.11,.075),.45*(1.-smoothstep(.3,1.0,v-.4*b)));
  } else if(vK.x<3.5){                                          // window: dark frame and grille, and a dim room behind it
    vec2 m=vQ.xy, hs=vQ.zw, d=hs-abs(m), fw=fwidth(m); float w=max(fw.x,fw.y), big=step(vK.x,2.5), cl=1.-smoothstep(.02,.10,w);
    float fm=1.-smoothstep(.045,.05+w,min(d.x,d.y)); if(big>.5){ fm=max(fm,1.-smoothstep(.022,.027+w,abs(m.x))); fm=max(fm,1.-smoothstep(.018,.023+w,abs(m.y-hs.y*.36))); }
    float gy=.155, gx=hs.x*.5; float gr=max(1.-smoothstep(.007,.010+w,abs(fract(m.y/gy)-.5)*gy),big*(1.-smoothstep(.006,.009+w,abs(abs(m.x)-gx))))*mix(.30,1.,cl);
    vec3 R=normalize(vXw-cameraPosition), t=vec3(-exN.z,0.,exN.x); vec3 r=vec3(dot(R,t),R.y,max(-dot(R,exN),.02)); vec3 o=vec3(m,0.);
    vec2 lo=vec2(-1.9,-1.75), hi=vec2(1.9,1.35); vec2 k2=(mix(lo,hi,step(0.,r.xy))-o.xy)/(r.xy+sign(r.xy+1e-5)*1e-4); float kz=3.6/r.z, kk=min(kz,min(k2.x,k2.y)); vec3 hp=o+r*kk;
    float sh=kk==kz?.62:(kk==k2.y?(r.y>0.?1.:.34):.80); sh*=mix(1.,.45,clamp(hp.z/3.6,0.,1.)); float seed=vK.y, cu=big*step(.52,fract(seed*7.3))*smoothstep(-.02,.02,hs.x*(fract(seed*31.7)*1.5-.35)-m.x*(fract(seed*3.1)<.5?1.:-1.));
    vec3 rm=vec3(.075,.068,.054)*sh, ct=mix(vec3(.10,.085,.065),vec3(.060,.080,.095),step(.5,fract(seed*17.1)))*(.72+.30*sin(m.x*52.+seed*9.)); rm=mix(rm,ct,cu*.85); rm=mix(rm,vec3(.030,.029,.026),far*.7);
    float fx=max(fm,gr*.85); c=mix(rm,vec3(.050,.042,.036),fx); exGlass=(1.-fx)*mix(.50,.9,far);
    float on=step(big>.5?.60:.72,fract(seed*5.7)); vec3 wm=mix(vec3(1.,.66,.32),vec3(.80,.92,1.),step(.62,fract(seed*23.9))); exLit=wm*on*(1.-fx*.9)*mix(sh*1.15,.50,cu*.7)*uNK;
  } else if(vK.x<4.5){                                          // corridor floor: smooth dark cement with thin joints (photo 09)
    float a=texture2D(tEx,vXw.xz/3.7).r, g2=texture2D(tEx,vXw.zx/1.3).g, j=1.-smoothstep(.003,.007+fwidth(u),abs(fract(u/2.1)-.5)*2.1); c=vec3(.125,.115,.102)*(.66+.55*a+.16*g2); c=mix(c,vec3(.20,.185,.155),j*.45*(1.-far)); c=mix(c,vec3(.17,.14,.10),.35*smoothstep(.55,.85,a*.5+g2*.5)); exG=.75+.5*a-.5*g2;
  } else if(vK.x<5.5) c=vec3(.60,.59,.55)*(.86+.16*b);
  else if(vK.x<6.5){                                            // blue-grey door with a slatted vent over it, in a painted frame
    vec2 m=vQ.xy, hs=vQ.zw; float y=m.y+hs.y, w=fwidth(y)+fwidth(m.x), x=abs(m.x); float dk=fract(vK.y*37.7)*6.; c=(dk<1.?vec3(.190,.290,.400):dk<2.?vec3(.125,.290,.190):dk<3.?vec3(.340,.090,.070):dk<4.?vec3(.560,.500,.370):dk<5.?vec3(.160,.245,.345):vec3(.310,.185,.090))*(.74+.28*b+.12*g);      // every door has its own colour (Aman): faded blue-grey as in photo 09, green, maroon, cream, brown
    c=mix(c,c*.45+vec3(.10,.085,.06),.45*smoothstep(.45,.0,y+.25*b)); vec3 dc=c;
    float vent=step(2.06,y); c=mix(c,c*(.35+.9*fract(y/.055)),vent*step(x,hs.x-.14)*(1.-smoothstep(.02,.05,w)));
    float ln=max(1.-smoothstep(.008,.012+w,abs(x-hs.x+.11)),1.-smoothstep(.02,.025+w,abs(y-2.03))); c*=1.-.55*ln; float fo=1.-smoothstep(.055,.060+w,min(hs.x-x,2.*hs.y-y)); c=mix(c,dc*.72+vec3(.03),fo);      // the frame round it
    float pn=max(abs(x-.0)-(hs.x-.24),abs(y-.55)-.34), p2=max(x-(hs.x-.24),abs(y-1.45)-.42); c*=1.-.34*(1.-smoothstep(.0,.012+w,abs(min(pn,p2))));      // two sunk panels
    vec2 bo=vec2(m.x-hs.x+.26,y-1.14); float st_=(1.-smoothstep(.0,w+.002,max(abs(bo.x)-.13,abs(bo.y)-.012))); c=mix(c,vec3(.42,.41,.39),st_);      // sliding bolt, and on the doors of those who are out, a padlock
    vec2 pk=bo-vec2(-.02,-.065); float lk=step(.45,fract(vK.y*91.3)); c=mix(c,fract(vK.y*13.7)<.5?vec3(.40,.29,.10):vec3(.30,.31,.33),lk*(1.-smoothstep(.0,w+.002,max(abs(pk.x)-.030,abs(pk.y)-.032))));
  } else c=vec3(.85,.87,.84);
  diffuseColor.rgb=c*mix(1.,.62,uDim);`;
  const LIGHT=`
  if(uEx>.001){ float d=vK.x>1.5&&vK.x<3.5?0.:vQ.w; if(vK.x>5.5&&vK.x<6.5) d=2.2; vec3 ind=reflectedLight.indirectDiffuse, i0=ind; if(vK.x>5.5&&vK.x<6.5){ vec3 al=max(diffuseColor.rgb,vec3(.004)); ind=mix(ind,al*dot(ind/al,vec3(.3,.6,.1))*vec3(1.12,1.,.84),.80); } else if(d>.1) ind=mix(ind,dot(ind,vec3(.3,.6,.1))*vec3(1.12,1.,.84),.80);      // the light loses its green, but a door keeps its own paint
  outgoingLight+=ind-i0; float day=d>.9&&d<1.1?clamp(1.-.20*max(-vQ.y,0.),.52,1.):mix(1.,.70,clamp(d/2.2,0.,1.)); outgoingLight-=ind*(1.-day); if(d>.1) outgoingLight+=ind*.62*day;      // light thrown back by the pale walls and floor of the corridor

    if(vK.x>4.5&&vK.x<5.5) outgoingLight+=ind*1.25*day; if(d>.1) outgoingLight+=diffuseColor.rgb*vec3(1.,.93,.80)*uNK*(d>.5?.34:.11); if(vK.x>6.5&&vK.x<7.5) outgoingLight=vec3(1.,.97,.9)*mix(.5,1.8,uNK); outgoingLight+=exLit*.62;
    if(vK.x>3.5&&vK.x<4.5){ vec3 V=normalize(vXw-cameraPosition); float fz=.05+.60*pow(1.-max(-V.y,0.),4.); vec3 sk=mix(uSkyH,uSkyT,.3)*mix(.18,.75,smoothstep(-2.2,-.2,vQ.y)); outgoingLight=mix(outgoingLight,sk,fz*clamp(exG,0.,1.)*.85); } }`+GLASS_LIGHT;
  exPatch(mat,'hallblock',COL,LIGHT); { const inner=mat.onBeforeCompile; mat.onBeforeCompile=(sh,r)=>{ inner(sh,r); sh.fragmentShader=sh.fragmentShader.replace('float exGlass=0.,','float exG=0.; vec3 exLit=vec3(0.); float exGlass=0.,'); }; }
  const geo=new THREE.BufferGeometry(); for(const [k,a,s] of [['position',P,3],['normal',N,3],['aQ',Q,4],['aK',K,2]]) geo.setAttribute(k,new THREE.Float32BufferAttribute(a,s)); geo.computeBoundingSphere();
  const mesh=new THREE.Mesh(geo,mat); mesh.name='hallblocks'; mesh.castShadow=mesh.receiveShadow=true; mesh.visible=false;      // js/explore/tiles.js cuts it into tiles and shows them while walking
  return { mesh, gals, wins, GAL, FL, TOP, inside, segs:b=>segs.get(b), tris:P.length/9, y:(x,z)=>inside(x,z)?TOP:0 };
})();
