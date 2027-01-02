// Explorer: sound, all generated in code (no audio files). Wind and leaves, rain, crickets, birds by time of day, and footsteps. M turns it on or off.
/* ================= EXPLORER · SOUND ================= */
const sound=(()=>{ let A=null, out, bus={}, noise, muted=false, birdT=0, feet=0, rs=null; const r=(a,b)=>a+(b-a)*Math.random(), S=THREE.MathUtils.smoothstep;
  try{ muted=localStorage.getItem('iitk3d.mute')==='1'; }catch(e){}
  function build(){ A=new (window.AudioContext||window.webkitAudioContext)(); out=A.createGain(); out.gain.value=0; const cmp=A.createDynamicsCompressor(); cmp.threshold.value=-14; cmp.ratio.value=4; out.connect(cmp).connect(A.destination);
    noise=A.createBuffer(1,A.sampleRate*5,A.sampleRate); const d=noise.getChannelData(0); for(let i=0;i<d.length;i++) d[i]=Math.random()*2-1; { const n=4000; for(let i=0;i<n;i++) d[d.length-n+i]=d[d.length-n+i]*(1-i/n)+d[i]*(i/n); }
    const loop=(name,filters,rate=1,pan=0)=>{ const s=A.createBufferSource(); s.buffer=noise; s.loop=true; s.playbackRate.value=rate; let n=s; const F=[]; for(const [t,f,q] of filters){ const b=A.createBiquadFilter(); b.type=t; b.frequency.value=f; b.Q.value=q; n.connect(b); n=b; F.push(b); }
      const g=A.createGain(); g.gain.value=0; const p=A.createStereoPanner(); p.pan.value=pan; n.connect(g).connect(p).connect(out); s.start(0,Math.random()*4); bus[name]={g,F}; };
    loop('windL',[['lowpass',340,.4],['highpass',60,.3]],.7,-.55); loop('windR',[['lowpass',420,.4],['highpass',60,.3]],.8,.55);
    loop('leafL',[['bandpass',3600,.5]],.9,-.5); loop('leafR',[['bandpass',4700,.5]],1,.5); loop('rainL',[['highpass',900,.3],['lowpass',7500,.3]],.95,-.6); loop('rainR',[['highpass',1100,.3],['lowpass',8500,.3]],1.1,.6);
    // crickets: short trills at slightly different pitches, left, right and behind
    [[4300,.9,-.7],[4750,1.13,.6],[3900,1.37,.1]].forEach(([f,len,pan],i)=>{ const b=A.createBuffer(1,A.sampleRate*len,A.sampleRate), c=b.getChannelData(0), sr=A.sampleRate; for(let k=0;k<c.length;k++){ const t=k/sr, u=t%(1/19); c[k]=t<len*.42?Math.sin(6.28318*f*t)*Math.max(0,Math.sin(Math.min(1,u*19/.62)*Math.PI))*Math.sin(Math.PI*t/(len*.42)):0; }
      const s=A.createBufferSource(); s.buffer=b; s.loop=true; const g=A.createGain(), p=A.createStereoPanner(); g.gain.value=0; p.pan.value=pan; s.connect(g).connect(p).connect(out); s.start(); bus['cricket'+i]={g}; }); }
  const set=(k,v)=>bus[k].g.gain.setTargetAtTime(v,A.currentTime,.35);
  // one sung note: glide from f0 to f1, with optional warble
  function note(dst,t,len,f0,f1,v,type='sine',wob=0,wr=30){ const o=A.createOscillator(), g=A.createGain(); o.type=type; o.frequency.setValueAtTime(f0,t); o.frequency.exponentialRampToValueAtTime(f1,t+len); if(wob){ const l=A.createOscillator(), lg=A.createGain(); l.frequency.value=wr; lg.gain.value=wob; l.connect(lg).connect(o.frequency); l.start(t); l.stop(t+len+.05); }
    g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(v,t+Math.min(.03,len*.3)); g.gain.setTargetAtTime(0,t+len*.6,len*.16); o.connect(g).connect(dst); o.start(t); o.stop(t+len+.25); return t+len; }
  const BIRD={
    sparrow(d,t){ for(let i=0,n=r(3,8)|0;i<n;i++) t=note(d,t,r(.05,.09),r(3600,4600),r(2900,3900),.9)+r(.09,.22); return t; },
    bulbul(d,t){ for(let k=0;k<(r(1,3)|0);k++){ const b=r(1900,2300); for(const [m,l] of [[1,.10],[1.28,.12],[1.08,.10],[1.42,.17]]) t=note(d,t,l,b*m,b*m*r(.9,1.12),.5)+.045; t+=r(.3,.7); } return t; },
    dove(d,t){ for(let k=0;k<(r(2,4)|0);k++){ t=note(d,t,.16,430,470,.55)+.07; t=note(d,t,.15,450,480,.5)+.08; t=note(d,t,.42,500,420,.7,'sine',16,26)+.45; } return t; },
    myna(d,t){ for(let i=0,n=r(3,6)|0;i<n;i++) t=note(d,t,r(.08,.16),r(1300,2300),r(1100,2600),.28,'triangle',r(20,140),r(40,90))+r(.05,.18); return t; },
    koel(d,t){ for(let k=0;k<5;k++){ const b=820+k*55; t=note(d,t,.20,b,b*1.12,.45)+.04; t=note(d,t,.36,b*1.35,b*1.72,.4+.06*k)+.55; } return t; },
    crow(d,t){ const f=A.createBiquadFilter(); f.type='bandpass'; f.frequency.value=1350; f.Q.value=1.1; f.connect(d); for(let i=0,n=r(2,5)|0;i<n;i++) t=note(f,t,r(.20,.30),r(520,600),r(430,480),1.1,'sawtooth',60,75)+r(.12,.3); return t; },
    // the animals of js/explore/fauna-life.js
    peacock(d,t){ const f=A.createBiquadFilter(); f.type='bandpass'; f.frequency.value=1500; f.Q.value=.8; f.connect(d); for(let i=0,n=r(2,5)|0;i<n;i++){ const b=r(560,640); for(const k of [1,2,3.02]) { note(f,t,.20,b*k,b*1.62*k,.75/k,'sawtooth',14,40); note(f,t+.17,.46,b*1.66*k,b*.98*k,.95/k,'sawtooth',18,34); } t+=r(.85,1.15); } return t; },
    parakeet(d,t){ for(let i=0,n=r(2,4)|0;i<n;i++) t=note(d,t,r(.08,.13),r(3000,3500),r(2500,2900),.42,'sawtooth',r(220,420),r(90,130))+r(.05,.12); return t; },
    squirrel(d,t){ for(let i=0,n=r(5,14)|0;i<n;i++) t=note(d,t,.035,r(5200,5900),r(3900,4300),.55)+r(.10,.15); return t; },
    bark(d,t){ const f=A.createBiquadFilter(); f.type='bandpass'; f.frequency.value=820; f.Q.value=.9; f.connect(d); for(let i=0,n=r(1,5)|0;i<n;i++){ const b=r(300,360); note(f,t,.13,b*1.25,b*.72,1.5,'sawtooth',45,70); air(f,t,.09,1100,.7,.9); t+=r(.26,.6); } return t; },
    wings(d,t){ for(let i=0;i<7;i++){ air(d,t,.05,r(900,1500),.8,.75*(1-i*.11)); t+=.085; } return t; },
    wingsBig(d,t){ for(let i=0;i<9;i++){ air(d,t,.13,r(260,420),.7,1.5*(1-i*.08)); t+=.185; } return t; } };
  function air(d,t,len,f,q,v){ const s=A.createBufferSource(), b=A.createBiquadFilter(), g=A.createGain(); s.buffer=noise; b.type='bandpass'; b.frequency.value=f; b.Q.value=q; g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(v,t+len*.35); g.gain.exponentialRampToValueAtTime(.0005,t+len); s.connect(b).connect(g).connect(d); s.start(t,r(0,4)); s.stop(t+len+.02); }      // a puff of air
  function sing(kind,at,v=1){ const dist=at?Math.max(1,Math.hypot(at[0]-wk.x,(at[1]-1.6)*1.2,at[2]-wk.z)):r(10,55), a=r(0,6.283), side=at?((at[0]-wk.x)*Math.cos(wk.yaw)-(at[2]-wk.z)*Math.sin(wk.yaw))/Math.max(4,dist):Math.sin(a), g=A.createGain(), p=A.createStereoPanner(), lp=A.createBiquadFilter(); g.gain.value=.26*v*Math.min(1,12/dist); p.pan.value=THREE.MathUtils.clamp(side,-1,1)*.85; lp.type='lowpass'; lp.frequency.value=Math.max(900,9000-dist*70);
    lp.connect(g).connect(p).connect(out); const end=BIRD[kind](lp,A.currentTime+.05); setTimeout(()=>p.disconnect(),(end-A.currentTime+1)*1000); }
  const pick=w=>{ let t=Object.values(w).reduce((a,b)=>a+b,0)*Math.random(); for(const k in w) if((t-=w[k])<=0) return k; };
  // the calls come from a bird you can see, if there is one (js/explore/fauna-life.js)
  function birds(now){ if(now<birdT) return; const e=sunAlt, dawn=S(e,-7,0)*(1-S(e,12,30)), day=S(e,-4,4), se=curSeason(), q=(1-wxCur.rain*.95)*(1-S(wxCur.haze,.6,.95)*.45); const act=Math.max(dawn,day*.45)*q; if(act<.03){ birdT=now+2500; return; }
    const kind=pick({sparrow:3,bulbul:3,dove:2,myna:2.5,crow:dawn>.3?2:1,koel:se==='summer'||se==='monsoon'?2:0}), at=faunaLife?.singer(kind); sing(kind,at); birdT=now+r(900,4200)/Math.max(.2,act); }
  function footstep(run,hard){ if(!A||muted) return; const t=A.currentTime, v=(run?.85:.55)*r(.8,1.15), side=(feet++&1)?.16:-.16, p=A.createStereoPanner(); p.pan.value=side; p.connect(out); setTimeout(()=>p.disconnect(),600);
    const hit=(type,f,q,len,g0,del=0)=>{ const s=A.createBufferSource(), b=A.createBiquadFilter(), g=A.createGain(); s.buffer=noise; b.type=type; b.frequency.value=f*r(.88,1.12); b.Q.value=q; g.gain.setValueAtTime(0,t+del); g.gain.linearRampToValueAtTime(g0*v,t+del+.006); g.gain.exponentialRampToValueAtTime(.0005,t+del+len); s.connect(b).connect(g).connect(p); s.start(t+del,r(0,4)); s.stop(t+del+len+.02); };
    if(hard){ hit('lowpass',230,.8,.10,2.4); hit('bandpass',1500,.9,.05,.55); hit('bandpass',2600,.6,.08,.20,.05); }
    else { hit('lowpass',170,.7,.11,1.7); hit('bandpass',2300,.5,.15,.30,.01); hit('bandpass',4200,.6,.12,.20,.05); } }
  const ping=(f,v,len,del=0)=>{ const t=A.currentTime+del, o=A.createOscillator(), g=A.createGain(); o.frequency.value=f; g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(v,t+.004); g.gain.exponentialRampToValueAtTime(.0004,t+len); o.connect(g).connect(out); o.start(t); o.stop(t+len+.02); };
  const puff=(f,q,v,len)=>{ const t=A.currentTime, s=A.createBufferSource(), b=A.createBiquadFilter(), g=A.createGain(); s.buffer=noise; b.type='bandpass'; b.frequency.value=f; b.Q.value=q; g.gain.setValueAtTime(v,t); g.gain.exponentialRampToValueAtTime(.0004,t+len); s.connect(b).connect(g).connect(out); s.start(t,r(0,4)); s.stop(t+len+.02); };
  const api={ footstep, rush:0, at(kind,x,y,z,v=1){ if(A&&!muted&&A.state==='running') sing(kind,[x,y,z],v); },
    bell(){ if(!api.on) return; for(let i=0;i<7;i++){ ping(2380,.10*(1-i*.08),.5,i*.055); ping(3890,.05,.35,i*.055); } },      // tring-tring
    tick(v=.1){ if(api.on) puff(3200,3,v*1.6,.018); }, bump(){ if(api.on) puff(160,1,1.3,.16); },
    chime(){ if(!api.on) return; [523,659,784,1047].forEach((f,i)=>ping(f,.10,1.1,i*.11)); }, get on(){ return !!A&&!muted; },
    start(){ try{ if(!A) build(); clearTimeout(rs); A.resume().catch(()=>{}); out.gain.cancelScheduledValues(A.currentTime); out.gain.setTargetAtTime(muted?0:.9,A.currentTime,.6); birdT=performance.now()+1200; }catch(e){ console.warn('sound is off:',e); A=null; } },
    stop(){ if(!A) return; out.gain.cancelScheduledValues(A.currentTime); out.gain.setTargetAtTime(0,A.currentTime,.25); clearTimeout(rs); rs=setTimeout(()=>A.suspend(),1500); },
    toggle(){ muted=!muted; try{ localStorage.setItem('iitk3d.mute',muted?'1':'0'); }catch(e){} if(wk.on) api.start(); ui(); showHint(muted?'Sound off · M to turn on':'Sound on · M to turn off',2500); },
    step(now){ if(!A||muted||A.state!=='running') return; const t=now/1000, rain=wxCur.rain, gust=.35+.65*S(vnoise(t*.13,3.7)*.7+vnoise(t*.5,9.1)*.3,.25,.8), w=(windU.value*.75)*gust; windU.now=gust;
      if(now-(api.q||0)<200) return; api.q=now; let near=0; for(const tr of nature.near(wk.x,wk.z,22)) near+=1/(4+Math.hypot(tr.x-wk.x,tr.z-wk.z)); near=Math.min(1,near*1.3);
      const calm=1-S(wxCur.haze,.6,.95)*(1-rain)*.6; set('windL',.62*w*calm+.50*api.rush*api.rush); set('windR',.54*w*calm*(.7+.6*vnoise(t*.2,40))+.50*api.rush*api.rush); set('leafL',.11*w*near*calm); set('leafR',.095*w*near*calm); set('rainL',.15*rain); set('rainR',.13*rain);
      const cr=nightN*(1-rain*.9)*(curSeason()==='winter'?.7:1); for(let i=0;i<3;i++) set('cricket'+i,cr*[.075,.060,.048][i]); birds(now); },
    // for tests
    debug:{ get ctx(){ return A; }, get out(){ return out; }, sing:k=>sing(k), kinds:Object.keys(BIRD) } };
  // button next to the time
  const b=document.createElement('button'); b.id='bSound'; b.title='Sound (M)'; b.setAttribute('aria-label','Sound on or off'); const pill=document.createElement('div'); pill.className='pill round'; pill.id='soundPill'; pill.appendChild(b); document.getElementById('dock').appendChild(pill);
  function ui(){ b.classList.toggle('on',!muted); b.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/>'+(muted?'<path d="M16 9.5l5 5M21 9.5l-5 5"/>':'<path d="M15.5 9a4.5 4.5 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/>')+'</svg>'; } ui();
  b.onclick=()=>{ api.toggle(); b.blur(); }; addEventListener('keydown',e=>{ if(wk.on&&e.code==='KeyM'&&!e.repeat&&e.target.tagName!=='INPUT') api.toggle(); });
  document.addEventListener('visibilitychange',()=>{ if(!A||!wk.on) return; if(document.hidden) A.suspend(); else A.resume().catch(()=>{}); });
  return api; })();
