// Explorer, for development only: the same 16 people side by side in plain light, to judge bodies, faces, clothes and movement.
// Open the game with ?people=1 and start walking. Keys: 1 front, 2 side, 3 back, 4 walking, 5 cycling · O sport outfits · 0 all sixteen, 9 the next four · L near or real detail.
// Nothing in this file runs in the normal game.
/* ================= EXPLORER · LINE-UP (development) ================= */
const lineUp=(()=>{ let on=false; try{ on=new URLSearchParams(location.search).has('people'); }catch(e){}
  const N=16, AT=[-117,471], ROWS=['front','side','back','walk','cycle'], st={row:'front',i0:0,n:N,fov:18,v:1.4};      // v: walking speed in the walking row · hold: a fixed point in the step · talk: hands and heads as in a group if(!on) return {on,N};
  let grp=null, h0=0, y0=0, t=0;
  // a grey floor and a grey wall, turned so that the morning sun falls on the people from the front left
  function stage(){ live=false; timeAnim=null; simMs=istDay0(simMs)+10.5*3600000; atmosDirty=true; updateSun(); h0=Math.atan2(LIGHT_DIR.x,LIGHT_DIR.z)+.6; y0=gndY(AT[0],AT[1])+.3; grp=new THREE.Group();
    const floor=new THREE.Mesh(new THREE.PlaneGeometry(70,18).rotateX(-Math.PI/2),new THREE.MeshLambertMaterial({color:0x8e8d88})), wall=new THREE.Mesh(new THREE.PlaneGeometry(70,3.6),new THREE.MeshLambertMaterial({color:0xb4b2ac}));
    floor.receiveShadow=wall.receiveShadow=true; wall.position.set(0,1.8,-2.4); grp.add(floor,wall); grp.position.set(AT[0],y0,AT[1]); grp.rotation.y=h0; scene.add(grp); peopleLod.k=0; }
  addEventListener('keydown',e=>{ const k=ROWS[+e.key-1]; if(e.code==='KeyO'){ st.sport=!st.sport; crowd.lineSport(st.sport); } if(k) st.row=k; else if(e.key==='0'){ st.i0=0; st.n=N; } else if(e.key==='9'){ st.i0=st.n===4?(st.i0+4)%N:0; st.n=4; } else if(e.code==='KeyL') peopleLod.k=peopleLod.k?0:1; });
  return window.__people={ on, N, st, show(row,i0=0,n=N){ Object.assign(st,{row,i0,n}); }, sport(v){ st.sport=v; crowd.lineSport(v); }, strip(clip,who=3,turn=Math.PI/2){ crowd.lineSport(true); Object.assign(st,{row:'clip',clip,who,turn,i0:0,n:8}); },
    step(dt){ if(!grp) stage(); t+=dt; const f=[Math.sin(h0),Math.cos(h0)], u=[f[1],-f[0]], ride=st.row==='cycle', sp=ride?2.15:.95, turn=st.row==='front'?0:st.row==='back'?Math.PI:Math.PI/2;
      wk.x=AT[0]; wk.z=AT[1]; const hw=st.n*sp/2+.5, tf=Math.tan(st.fov*Math.PI/360), d=Math.max(hw/(tf*camera.aspect),1.12/tf); if(camera.fov!==st.fov){ camera.fov=st.fov; camera.updateProjectionMatrix(); }
      camera.position.set(AT[0]+f[0]*d,y0+.98,AT[1]+f[1]*d); camera.lookAt(AT[0],y0+.98,AT[1]);
      for(let k=0;k<st.n;k++){ const i=st.i0+k, o=(k-(st.n-1)/2)*sp; if(st.row==='clip'){ const c=sports.clips[st.clip]||sports.clips.BOWL, q=sports.sample(c,c.dur*k/Math.max(1,st.n-1)); poseTex.set(100+k,q); crowd.cast(k,st.who,AT[0]+u[0]*o,y0+q[22]*0,AT[1]+u[1]*o,h0+(st.turn??Math.PI/2),[0,4,0,0],null,100+k); continue; }      // one person, eight moments of one action
        const P=crowd.line[i], g=P?crowd.gait(st.v,P.legK,P.gait[0]):{amp:1,D:1.6}; crowd.cast(k,i,AT[0]+u[0]*o,y0,AT[1]+u[1]*o,h0+turn,st.row==='walk'?[st.hold??(t*st.v*6.2832/g.D+i*.7),0,g.amp,0]:ride?[t*3.4+i,1,0,0]:[i*1.3,0,0,st.talk||0],ride?t*9:null); }
      crowd.castEnd(st.n,ride?st.n:0); } };
})();
