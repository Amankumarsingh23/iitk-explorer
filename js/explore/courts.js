// Explorer: what stands on the courts and grounds, for walk mode only. The courts themselves are those of the map: nothing is moved, added or removed.
// Hall basketball courts: hoops on red and white posts and floodlights (Aman's photo 07), and the wickets of the cricket that is really played there (Aman).
// Stadium: a worn cricket pitch with stumps inside the running track, no boundary line, and lane lines on the track. Nets, posts and correct lines for volleyball,
// tennis and badminton (lines scaled down where the court on the map is smaller), goals and markings for football and hockey.
// Posts are solid and nets stop the walker. One mesh per court, shown only near the walker. Sizes of real equipment; where things stand is a guess (see the report).
/* ================= EXPLORER · COURTS AND GROUNDS ================= */
const courts=(()=>{ const list=[], group=new THREE.Group(), lampAt=[], pools=[], stumpAt=[]; group.visible=false;
  const RED=C('#b5352f'), WHITE=C('#e4e2da'), GLASS=C('#b7c6cc'), STEEL=C('#8f9497'), CONC=C('#9a978e'), WOOD=C('#c4a56c'), DARK=C('#2b2e31'), ORANGE=C('#c8602c'), CHALK=C('#d9d6cc'), PLAST=C('#3f6fa8');
  const plainM=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide});
  const netM=(()=>{ const c=document.createElement('canvas'); c.width=c.height=64; const x=c.getContext('2d'); x.clearRect(0,0,64,64); x.strokeStyle='rgba(255,255,255,1)'; x.lineWidth=5; for(let i=0;i<=64;i+=16){ x.beginPath(); x.moveTo(i,0); x.lineTo(i,64); x.moveTo(0,i); x.lineTo(64,i); x.stroke(); }
    const t=new THREE.CanvasTexture(c); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.generateMipmaps=false; t.minFilter=THREE.LinearFilter; return new THREE.MeshLambertMaterial({map:t,alphaTest:.12,side:THREE.DoubleSide,vertexColors:true}); })();
  // the long and the short direction of a court, as paintCourt() in js/world/ground.js finds them: u along the court, v across
  const frame=r=>{ const b=r.length===4?r:courtBox(r), d=(a,c)=>Math.hypot(a[0]-c[0],a[1]-c[1]), q=d(b[0],b[1])>d(b[1],b[2])?b:[b[1],b[2],b[3],b[0]], L=d(q[0],q[1]), W=d(q[1],q[2]), [cx,cz]=centroid(b), ux=(q[1][0]-q[0][0])/L, uz=(q[1][1]-q[0][1])/L;
    return {L,W,cx,cz,ux,uz,ang:Math.atan2(uz,ux),P:(u,v)=>[cx+ux*u-uz*v,cz+uz*u+ux*v]}; };
  const bx=(g,F,u,v,w,d,y,h,col)=>box(g,...F.P(u,v),w,d,y,h,F.ang,col), ln=(g,F,pts,col,w=.07,y=.215)=>ribbon(g,pts.map(p=>F.P(p[0],p[1])),w,y,col,false);
  const rect=(g,F,a,b,col,w,y)=>ln(g,F,[[-a,-b],[a,-b],[a,b],[-a,b],[-a,-b]],col,w,y), arc=(u,v,r,a0,a1,n=20)=>Array.from({length:n+1},(_,i)=>{ const a=a0+(a1-a0)*i/n; return [u+Math.cos(a)*r,v+Math.sin(a)*r]; });
  const patch=(g,F,u0,u1,v0,v1,col,y)=>{ const q=[F.P(u0,v0),F.P(u1,v0),F.P(u1,v1),F.P(u0,v1)]; g.flat(...q[0],...q[1],...q[2],y,col); g.flat(...q[0],...q[2],...q[3],y,col); };
  // a net between two places: a band of mesh that sags a little in the middle, with a white tape along the top
  const net=(g,gp,F,a,b,y0,y1,sag=.04)=>{ const n=6, len=Math.hypot(a[0]-b[0],a[1]-b[1]); for(let i=0;i<n;i++){ const t0=i/n, t1=(i+1)/n, A=F.P(a[0]+(b[0]-a[0])*t0,a[1]+(b[1]-a[1])*t0), B=F.P(a[0]+(b[0]-a[0])*t1,a[1]+(b[1]-a[1])*t1), s0=sag*4*t0*(1-t0), s1=sag*4*t1*(1-t1), nx=B[1]-A[1], nz=A[0]-B[0], l=Math.hypot(nx,nz)||1, k=len/.1;
      const V=(P,y,u,v)=>g.v(P[0],y,P[1],nx/l,0,nz/l,WHITE,u,v); V(A,y0,t0*k,0); V(B,y0,t1*k,0); V(B,y1-s1,t1*k,(y1-y0)/.1); V(A,y0,t0*k,0); V(B,y1-s1,t1*k,(y1-y0)/.1); V(A,y1-s0,t0*k,(y1-y0)/.1);
      box(gp,(A[0]+B[0])/2,(A[1]+B[1])/2,len/n,.025,y1-(s0+s1)/2-.03,.06,Math.atan2(B[1]-A[1],B[0]-A[0]),WHITE); }
    for(let t=0;t<=len;t+=.32){ const P=F.P(a[0]+(b[0]-a[0])*t/len,a[1]+(b[1]-a[1])*t/len); solid.add(P[0],P[1],.14); } };
  const post=(g,F,u,v,h,w,col)=>{ bx(g,F,u,v,w,w,0,h,col); solid.add(...F.P(u,v),Math.max(.1,w*.8)); };
  const free=(x,z)=>solid.clear(x,z,.5)&&!(surfAt(x,z)&8)&&!(gardens&&gardens.at(x,z));
  const lampPole=(g,F,u,v,h=8)=>{ const [x,z]=F.P(u,v); if(!free(x,z)) return; box(g,x,z,.7,.7,0,.6,F.ang,CONC); box(g,x,z,.13,.13,.6,h-.6,F.ang,STEEL); const c=F.P(u*.82,v*.7), a=Math.atan2(c[1]-z,c[0]-x); box(g,x+Math.cos(a)*.25,z+Math.sin(a)*.25,.55,.3,h-.05,.16,a,DARK); solid.add(x,z,.4); lampAt.push([x+Math.cos(a)*.3,h-.1,z+Math.sin(a)*.3]); pools.push([x+Math.cos(a)*5,z+Math.sin(a)*5]); };
  const hoops=(g,F,hl)=>{ for(const s of [-1,1]){ const up=s*(hl+.55), ub=s*(hl-1.2), uh=s*(hl-1.575);
      for(let k=0;k<7;k++) bx(g,F,up,0,.17,.17,k*.5,.5,k%2?WHITE:RED); solid.add(...F.P(up,0),.16);      // the striped post, an arm, the clear board, the ring and its net
      bx(g,F,(up+ub)/2,0,Math.abs(up-ub)+.1,.09,3.38,.09,RED); bx(g,F,(up+ub)/2+s*.2,0,Math.abs(up-ub)*.6,.05,3.05,.05,RED); bx(g,F,ub,0,.035,1.8,2.9,1.05,GLASS);
      for(const [v,y,w,h] of [[0,2.9,1.8,.04],[0,3.91,1.8,.04],[-.88,2.9,.04,1.05],[.88,2.9,.04,1.05],[0,3.0,.6,.03],[0,3.42,.6,.03],[-.29,3.0,.03,.45],[.29,3.0,.03,.45]]) bx(g,F,ub-s*.025,v,.02,w,y,h,WHITE);
      for(let k=0;k<12;k++){ const a=k/12*6.2832; bx(g,F,uh+Math.cos(a)*.225,Math.sin(a)*.225,.05,.05,3.035,.022,ORANGE); if(k%2===0) bx(g,F,uh+Math.cos(a)*.19,Math.sin(a)*.19,.012,.012,2.64,.4,WHITE); if(k%2) bx(g,F,uh+Math.cos(a)*.16,Math.sin(a)*.16,.012,.012,2.6,.2,WHITE); } } };
  const worn=c=>WHITE.clone().lerp(c,.35);
  const goal=(g,gn,F,u,s,w,h,deep)=>{ for(const v of [-w/2,w/2]) post(g,F,u,v,h,.11,WHITE); bx(g,F,u,0,.11,w+.11,h-.05,.1,WHITE); for(const v of [-w/2,w/2]){ bx(g,F,u+s*deep/2,v,deep,.05,h*.55,.05,STEEL); bx(g,F,u+s*deep,v,.05,.05,0,h*.6,STEEL); }
    const N=(a,b,y0,y1)=>{ const A=F.P(...a), B=F.P(...b), nx=B[1]-A[1], nz=A[0]-B[0], l=Math.hypot(nx,nz)||1, k=Math.hypot(B[0]-A[0],B[1]-A[1])/.12, V=(P,y,uu,vv)=>gn.v(P[0],y,P[1],nx/l,0,nz/l,WHITE,uu,vv); V(A,y0,0,0); V(B,y0,k,0); V(B,y1,k,(y1-y0)/.12); V(A,y0,0,0); V(B,y1,k,(y1-y0)/.12); V(A,y1,0,(y1-y0)/.12); };
    N([u+s*deep,-w/2],[u+s*deep,w/2],0,h*.6); N([u,-w/2],[u+s*deep,-w/2],0,h*.75); N([u,w/2],[u+s*deep,w/2],0,h*.75); };
  // which hall a court belongs to, and which courts belong to the stadium
  const hallOf=(x,z)=>{ let b=null, bd=170; for(const h of HALL_WALLS){ const d=Math.hypot(h.at[0]-x,h.at[1]-z); if(d<bd){ bd=d; b=h.n; } } return b; };
  const STADIUM=[[-172,528],[-172,564],[-41,557]];      // the third is a guess
  function add(sport,ring,extra){ const F=frame(ring), g=new Geo(), gn=new Geo(), co={sport,F,x:F.cx,z:F.cz,r:Math.hypot(F.L,F.W)/2,hall:hallOf(F.cx,F.cz),stadium:STADIUM.some(p=>Math.hypot(p[0]-F.cx,p[1]-F.cz)<10),own:[],...extra}, base=courtCols[sport]?C(courtCols[sport]):C('#86c65b');
    if(sport==='basketball'){ const hl=co.hl=Math.min(14,F.L/2-1); hoops(g,F,hl); for(const s of [-1,1]) for(const t of [-1,1]) if((s*t>0)||co.stadium) lampPole(g,F,s*(F.L/2+1.3),t*(F.W/2+1.6));
      if(!co.stadium){ const k=Math.round(F.cx*3+F.cz*7), s0=hash2(k,3)<.5?1:-1, kind=(hash2(k,9)*4)|0, uw=s0*(hl-2.6), len=Math.min(17.5,2*hl-6), ub=uw-s0*len, sd=hash2(k,5)<.5?1:-1;      // cricket: wickets in front of one hoop, the bowler comes from the other end
        co.cricket={s0,kind,uw,ub,len,sd}; ln(g,F,[[uw-s0*1.2,-1.3],[uw-s0*1.2,1.3]],CHALK,.05); ln(g,F,[[ub,-.6],[ub,.6]],CHALK,.05); ln(g,F,[[ub,-.6],[ub+s0*.5,-.6]],CHALK,.04); ln(g,F,[[ub,.6],[ub+s0*.5,.6]],CHALK,.04);
        if(kind===0){ co.stumps=stumpAt.length; stumpAt.push([...F.P(uw,0),F.ang+(s0>0?0:Math.PI),1]); bx(g,F,uw,0,.12,.34,0,.05,WOOD); }      // three stumps on a small stand
        else if(kind===1){ for(const a of [-.17,.17]) for(const b of [-.17,.17]) bx(g,F,uw+a,b,.035,.035,0,.42,PLAST); bx(g,F,uw,0,.42,.42,.42,.035,PLAST); bx(g,F,uw+s0*.19,0,.035,.42,.45,.38,PLAST); }      // a plastic chair
        else if(kind===2){ bx(g,F,uw,0,.3,.42,0,.28,C('#a8452e')); bx(g,F,uw,0,.3,.42,.28,.28,C('#3d6a4a')); }      // two crates
        else for(let i=0;i<7;i++) bx(g,F,uw+(i%2?.03:-.02),(i%3-1)*.02,.11,.23,i*.075,.075,C(i%2?'#a5533b':'#b05f44'));      // a few bricks
        solid.add(...F.P(uw,0),.2);
        const side=sd*(F.W/2+.5); for(let i=0;i<5;i++){ const u=-4+i*1.1+hash2(k,20+i)*.6, c=C(['#3a3d44','#2b4a7a','#7a2229','#d8d2c2','#1c1d21'][i]); if(i<3){ bx(g,F,u,side,.27,.1,0,.03,c); bx(g,F,u+.07,side+sd*.16,.27,.1,0,.03,c); } else if(i===3) bx(g,F,u,side,.08,.08,0,.24,C('#6fa3c4')); else bx(g,F,u,side+sd*.2,.42,.3,0,.34,C('#1f2c4f')); } } }
    else if(sport==='volleyball'||sport==='tennis'||sport==='badminton'){ const S={volleyball:[18,9,2.43,1.0,2.55,.6],tennis:[23.77,10.97,1.07,1.07,1.1,.914],badminton:[13.4,6.1,1.55,.76,1.58,.25]}[sport], k=Math.min(1,(F.L-1)/S[0],(F.W-.6)/S[1]), hl=S[0]/2*k, hw=S[1]/2*k, wl=worn(base), pv=hw+S[5]*k;
      co.hl=hl; co.hw=hw; co.k=k; patch(g,F,-F.L/2+.5,F.L/2-.5,-F.W/2+.5,F.W/2-.5,base,.2);      // the court colour again, over the circle that does not belong there
      rect(g,F,hl,hw,wl); if(sport==='volleyball'){ ln(g,F,[[0,-hw],[0,hw]],wl); for(const s of [-1,1]) ln(g,F,[[s*3*k,-hw],[s*3*k,hw]],wl); }
      else if(sport==='tennis'){ const sv=6.4*k, si=4.115*k; for(const s of [-1,1]){ ln(g,F,[[-hl,s*si],[hl,s*si]],wl); ln(g,F,[[s*sv,-si],[s*sv,si]],wl); } ln(g,F,[[-sv,0],[sv,0]],wl); }
      else { const ss=1.98*k, lb=(6.7-.76)*k, si=(3.05-.46)*k; for(const s of [-1,1]){ ln(g,F,[[s*ss,-hw],[s*ss,hw]],wl,.05); ln(g,F,[[s*lb,-hw],[s*lb,hw]],wl,.05); ln(g,F,[[-hl,s*si],[hl,s*si]],wl,.05); ln(g,F,[[s*ss,0],[s*hl,0]],wl,.05); } }
      for(const s of [-1,1]) post(g,F,0,s*pv,S[4],sport==='tennis'?.09:.07,sport==='volleyball'?STEEL:DARK); net(gn,g,F,[0,-pv],[0,pv],S[2]-S[3],S[2],sport==='tennis'?.156:.04);
      if(sport==='volleyball'&&!co.stadium) for(const s of [-1,1]) lampPole(g,F,s*(F.L/2+1.2),-s*(F.W/2+1.4),7); }
    else if(sport==='soccer'||sport==='field_hockey'){ const soc=sport==='soccer', k=Math.min(1,F.W/(soc?64:55)), hl=F.L/2-.4, hw=F.W/2-.4, gw=(soc?7.32:3.66)*Math.max(.68,k), gh=soc?2.44*Math.max(.8,k):2.14, wl=WHITE.clone().lerp(C('#86c65b'),.25); co.hl=hl; co.hw=hw; co.gw=gw;
      ln(g,F,[[0,-hw],[0,hw]],wl,.1,.2); if(soc){ ln(g,F,arc(0,0,9.15*k,0,6.2832,28),wl,.1,.2); for(const s of [-1,1]){ const a=16.5*k, b=20.16*k, c=5.5*k, e=9.16*k; ln(g,F,[[s*hl,-b],[s*(hl-a),-b],[s*(hl-a),b],[s*hl,b]],wl,.1,.2); ln(g,F,[[s*hl,-e],[s*(hl-c),-e],[s*(hl-c),e],[s*hl,e]],wl,.1,.2);
            for(const t of [-1,1]){ const [x,z]=F.P(s*hl,t*hw); box(g,x,z,.03,.03,0,1.5,0,WHITE); box(g,x+.15,z,.3,.01,1.25,.22,F.ang,C('#c8a02c')); } } }
      else for(const s of [-1,1]){ ln(g,F,[[s*(hl-22.9*k),-hw],[s*(hl-22.9*k),hw]],wl,.08,.2); ln(g,F,arc(s*hl,0,14.63*k,s>0?Math.PI/2:-Math.PI/2,s>0?Math.PI*1.5:Math.PI/2,20),wl,.08,.2); }
      for(const s of [-1,1]) goal(g,gn,F,s*hl,s,gw,gh,soc?1.6:1.2); }
    const M=(geo,mat)=>{ if(!geo.p.length) return; const m=new THREE.Mesh(geo.build(),mat); m.receiveShadow=true; m.castShadow=mat===plainM; co.own.push(m); group.add(m); }; M(g,plainM); M(gn,netM); for(const m of co.own) m.visible=false; list.push(co); return co; }
  for(const a of data.areas) if(a.t.startsWith('pitch:')){ const sp=a.t.split(':')[1]; if(['basketball','volleyball','tennis','badminton','soccer','field_hockey'].includes(sp)) add(sp,toPts(a.r[0])); }
  /* ---- the stadium: a cricket pitch inside the running track, and lane lines on the track ---- */
  let ground=null; { const a=data.areas.find(q=>q.t==='track'); if(a){ const ring=toPts(a.r[0]), X=ring.map(p=>p[0]), Z=ring.map(p=>p[1]), cx=(Math.min(...X)+Math.max(...X))/2, cz=(Math.min(...Z)+Math.max(...Z))/2, alongZ=Math.max(...Z)-Math.min(...Z)>Math.max(...X)-Math.min(...X), inner=offsetRing(ring,9);
      const L=alongZ?Math.max(...Z)-Math.min(...Z):Math.max(...X)-Math.min(...X), W=alongZ?Math.max(...X)-Math.min(...X):Math.max(...Z)-Math.min(...Z), ux=alongZ?0:1, uz=alongZ?1:0, F={L:L-18,W:W-18,cx,cz,ux,uz,ang:Math.atan2(uz,ux),P:(u,v)=>[cx+ux*u-uz*v,cz+uz*u+ux*v]}, g=new Geo(), PITCH=C('#c6b68c'), EARTH=C('#9c8a68'), TRK=C('#b9573c');
      fillPoly(g,[inner],.155,(x,z)=>C('#7f7d50').lerp(C('#8c8a5c'),fbm(x/9,z/9)));      // the ground inside the track: in walk mode the map's green field is not drawn, and the track colour would show
      patch(g,F,-11.3,11.3,-1.5,1.5,PITCH,.17); for(const s of [-1,1]){ patch(g,F,s*11.3,s*23,-1.1,1.1,EARTH,.165); patch(g,F,s*8.4,s*10.3,-.9,.9,EARTH.clone().lerp(PITCH,.4),.175);      // the pitch, worn at the creases, and bare earth where the bowlers run in
        const st=s*10.06, pc=s*(10.06-1.22); ln(g,F,[[st,-1.32],[st,1.32]],CHALK,.05,.18); ln(g,F,[[pc,-1.5],[pc,1.5]],CHALK,.05,.18); for(const t of [-1,1]) ln(g,F,[[pc,t*1.32],[st+s*1.2,t*1.32]],CHALK,.05,.18);
        stumpAt.push([...F.P(st,0),F.ang+(s>0?0:Math.PI),0]); solid.add(...F.P(st,0),.16); }
      for(const d of [1.1,3.3,5.5,7.7]){ const r=offsetRing(ring,d); ribbon(g,r.concat([r[0]]),.06,.21,WHITE.clone().lerp(TRK,d<4?.55:.3),false); }      // lane lines between those of the map, worn in the inner lanes
      { const rs=[0,1.1,2.2,3.3,4.4,5.5,6.6,7.7,8.8].map(d=>offsetRing(ring,d+.05)), n=ring.length; let i0=0, bl=0; for(let i=0;i<n;i++){ const p=ring[i], q=ring[(i+1)%n], l=Math.hypot(q[0]-p[0],q[1]-p[1]); if(l>bl){ bl=l; i0=i; } }      // start marks, staggered, on the longest straight
        for(let k=0;k<8;k++){ const t=.12+k*.018, A=rs[k][i0], B=rs[k][(i0+1)%n], A2=rs[k+1][i0], B2=rs[k+1][(i0+1)%n]; if(A&&A2) ribbon(g,[[A[0]+(B[0]-A[0])*t,A[1]+(B[1]-A[1])*t],[A2[0]+(B2[0]-A2[0])*t,A2[1]+(B2[1]-A2[1])*t]],.09,.215,WHITE,false); } }
      for(const s of [-1,1]) for(const u of [-6,6]){ const v=s*(F.W/2-2.2); bx(g,F,u,v,1.8,.36,.42,.05,WOOD); for(const e of [-.8,.8]) bx(g,F,u+e,v,.06,.3,0,.42,STEEL); }      // benches at the sides
      ground={sport:'cricket',F,x:cx,z:cz,r:L/2,ring,inner,stumps:[stumpAt.length-2,stumpAt.length-1],own:[],stadium:true}; const m=new THREE.Mesh(g.build(),plainM); m.receiveShadow=true; m.visible=false; ground.own.push(m); group.add(m); list.push(ground); } }
  /* ---- stumps: one shape drawn for every wicket; they lean back when somebody is bowled ---- */
  const stumps=(()=>{ const o=kit3.make(); for(const v of [-.114,0,.114]) kit3.tube(o,[v,0,0],[v,.71,0],.019,.019,0,0,5); for(const v of [-.057,.057]) kit3.add(o,new THREE.BoxGeometry(.11,.016,.016),0,0,v,.718,0);
    const m=new THREE.InstancedMesh(kit3.build(o),new THREE.MeshLambertMaterial({color:0xcaa566}),Math.max(1,stumpAt.length)); m.count=stumpAt.length; m.frustumCulled=false; m.castShadow=true; group.add(m); return m; })();
  const setStumps=(i,lean=0)=>{ const [x,z,a,hall]=stumpAt[i]; _E.set(-lean,-a+Math.PI/2,0,'YXZ'); _Q.setFromEuler(_E); _P.set(x,hall?.05:0,z); _S.setScalar(hall?.86:1); _M.compose(_P,_Q,_S); stumps.setMatrixAt(i,_M); stumps.instanceMatrix.needsUpdate=true; };
  stumpAt.forEach((q,i)=>setStumps(i));
  /* ---- floodlights: a glow at the lamp and a soft pool on the ground, no real lights ---- */
  const poolM=new THREE.MeshBasicMaterial({map:glowTexture('rgba(255,236,200,.8)'),transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false}), glowM=new THREE.PointsMaterial({map:glowTexture('rgba(255,244,220,1)'),size:5,sizeAttenuation:true,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false});
  if(lampAt.length){ const pg=new THREE.PlaneGeometry(16,16); pg.rotateX(-Math.PI/2); const m=new THREE.InstancedMesh(pg,poolM,pools.length), M=new THREE.Matrix4(); pools.forEach(([x,z],i)=>m.setMatrixAt(i,M.makeTranslation(x,.26,z))); m.renderOrder=13; m.frustumCulled=false; group.add(m);
    const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(lampAt.flat(),3)); const q=new THREE.Points(g,glowM); q.renderOrder=14; q.frustumCulled=false; group.add(q); }
  nightHooks.push((n,k)=>{ poolM.opacity=k*.42; glowM.opacity=k*.95; });
  scene.add(group); let lx=1e9, lz=1e9;
  return { list, ground, lampAt, stumpAt, setStumps, group,
    show(on){ group.visible=on; if(!on) lx=1e9; },
    step(x,z){ if(Math.hypot(x-lx,z-lz)<8) return; lx=x; lz=z; for(const c of list){ const v=Math.hypot(c.x-x,c.z-z)<c.r+150; for(const m of c.own) m.visible=v; } } };
})();
crowdHooks.push((dt,you,on)=>{ if(on!==courts.group.visible) courts.show(on); if(on) courts.step(you.x,you.z); }); crowd.courts=courts;
