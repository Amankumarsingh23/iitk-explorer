// Explorer: what makes the view feel alive while walking and cycling. game.js puts the camera in its place, then calls walkCam.step(), which only adds small things on top:
// the camera follows a little late, leans into bends, sees a little wider at speed, and trembles slightly on rough ground. Turning with the mouse is never softened.
// With "reduce motion" switched on in the system there is no lean, sway, tremble or widening.
/* ================= EXPLORER · CAMERA ================= */
const walkCam=(()=>{ const calm=matchMedia('(prefers-reduced-motion: reduce)'), S=THREE.MathUtils.smoothstep, C1=THREE.MathUtils.clamp, POS=.15, LOOK=.08, LAG=.75; let x=null,z=0,turn=0,h=0,lean=0,wide=0,shake=0,kerb=0,y=0,rough=0;
  return { step(dt,now,back){      // back: 0 in first person, 1 behind you
      if(x===null||Math.hypot(wk.x-x,wk.z-z)>5||you.intro){ x=wk.x; z=wk.z; turn=lean=wide=shake=kerb=0; h=you.h; y=you.gy; }
      // late by 0.15 s, but never by more than 75 cm, and never through a wall
      const k=1-Math.exp(-dt/POS); x+=(wk.x-x)*k; z+=(wk.z-z)*k; let lx=x-wk.x, lz=z-wk.z; const l=Math.hypot(lx,lz); if(l>LAG){ lx*=LAG/l; lz*=LAG/l; x=wk.x+lx; z=wk.z+lz; }
      const p=camera.position; if(back>.01&&l>.004){ let q=back; while(q>.1&&solid.wall(p.x+lx*q,p.z+lz*q,.16)) q*=.5; if(q>.1){ p.x+=lx*q; p.z+=lz*q; } }
      const dh=angDiff(h,you.h); h=you.h; turn=you.ride?C1((turn-dh)*Math.exp(-dt/LOOK),-.14,.14):0; camera.rotation.y+=turn*(calm.matches?0:1);      // only the turning of the cycle is softened
      const v=you.ride?Math.abs(you.sp):0, on=calm.matches?0:1; lean+=((you.ride?C1(-you.roll*.11,-.032,.032):0)*on-lean)*Math.min(1,dt*5); wide+=((S(v,3,SPRINT_V)*6+S(v,SPRINT_V,BOOST_V)*6)*on-wide)*Math.min(1,dt*1.8);
      if(you.ride&&now-rough>120){ rough=now; shake=surfAt(wk.x,wk.z)===0?1:0; } if(!you.ride) shake=0; kerb=Math.max(kerb*Math.exp(-dt*7),you.ride&&v>1?Math.min(1,Math.abs(gndY(wk.x,wk.z)-y)/.08):0); y=gndY(wk.x,wk.z);
      const a=(shake*Math.min(1,v/5)*.5+kerb)*on, t=now*.001; if(a>.01){ p.y+=(vnoise(t*13,2.5)-.5)*.022*a; camera.rotation.x+=(vnoise(t*11,7.5)-.5)*.005*a; }
      if(!you.ride&&on&&back>.5){ const s=Math.min(1,you.amp); p.y+=Math.cos(you.ph*2)*.007*s; p.x+=Math.cos(wk.yaw)*Math.sin(you.ph)*.010*s; p.z-=Math.sin(wk.yaw)*Math.sin(you.ph)*.010*s; }
      camera.rotation.z=lean; if(Math.abs(camera.fov-WALK_FOV-wide)>.02){ camera.fov=WALK_FOV+wide; camera.updateProjectionMatrix(); } },
    get state(){ return {lean,wide,turn,shake,kerb,lag:Math.hypot(x-wk.x,z-wk.z)}; } }; })();
