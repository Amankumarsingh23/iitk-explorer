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
    babbler(d,t){ for(let i=0,n=r(8,20)|0;i<n;i++) t=note(d,t,r(.05,.09),r(2100,2700),r(1500,1900),.34,'sawtooth',r(120,260),r(50,80))+r(.03,.10); return t; },
    lapwing(d,t){ for(let k=0,n=r(1,3)|0;k<n;k++){ for(const [a,b,l] of [[1750,2250,.10],[2000,2300,.07],[2250,2000,.07],[2050,2750,.17]]) t=note(d,t,l,a,b,.55,'triangle',30,60)+.05; t+=r(.25,.5); } return t; },
    kingfisher(d,t){ const b=r(3000,3400); for(let i=0,n=r(9,16)|0;i<n;i++) t=note(d,t,.055,b*(1-i*.012),b*.72,.5,'triangle',180,70)+.035; return t; },
    meow(d,t){ const f=A.createBiquadFilter(); f.type='bandpass'; f.Q.value=1.6; f.frequency.setValueAtTime(900,t); f.frequency.linearRampToValueAtTime(1900,t+.22); f.frequency.linearRampToValueAtTime(900,t+.6); f.connect(d); const b=r(520,680); note(f,t,.20,b*.86,b*1.25,1.1,'sawtooth',6,22); return note(f,t+.18,.42,b*1.25,b*.82,1.1,'sawtooth',6,18); },
    hiss(d,t){ air(d,t,.7,4300,.7,.9); return t+.8; },
    monkey(d,t){ const f=A.createBiquadFilter(); f.type='bandpass'; f.frequency.value=1700; f.Q.value=.9; f.connect(d); for(let i=0,n=r(3,8)|0;i<n;i++) t=note(f,t,r(.07,.16),r(700,1100),r(480,1500),1.0,'sawtooth',r(60,160),r(40,70))+r(.04,.16); return t; },
    frog(d,t){ for(let i=0,n=r(3,8)|0;i<n;i++) t=note(d,t,.13,r(330,360),r(250,290),.7,'sawtooth',70,48)+r(.14,.3); return t; },
    owl(d,t){ for(let i=0,n=r(4,9)|0;i<n;i++) t=note(d,t,r(.10,.16),r(1100,1700),r(1500,2400),.4,'triangle',r(100,260),45)+r(.05,.2); return t; },
    squirrel(d,t){ for(let i=0,n=r(5,14)|0;i<n;i++) t=note(d,t,.035,r(5200,5900),r(3900,4300),.55)+r(.10,.15); return t; },
    ...Object.fromEntries(['bark','yip','growl','snarl','yelp','howl','whine'].map(k=>[k,(d,t,pitch=1)=>dog(k,d,t,pitch)])),
    wings(d,t){ for(let i=0;i<7;i++){ air(d,t,.05,r(900,1500),.8,.75*(1-i*.11)); t+=.085; } return t; },
    wingsBig(d,t){ for(let i=0;i<9;i++){ air(d,t,.13,r(260,420),.7,1.5*(1-i*.08)); t+=.185; } return t; } };
  /* ---- the voice of a dog. Each sound is worked out once, sample by sample: a rough voice (f0) through three hollows of the mouth (the formants), which open and close, with breath in it.
     Each dog then plays it at its own pitch. f0: [moment 0 to 1, Hz], mouth: how far it is open over time, rough: how much the voice breaks, breath: how much air */
  const VOICE={ bark:{n:5,len:[.15,.23],f0:[[0,300],[.22,520],[.55,455],[1,250]],form:[620,1380,2700],mouth:.55,rough:.45,breath:.42,at:.05,end:.45}, yip:{n:3,len:[.09,.13],f0:[[0,620],[.3,900],[1,520]],form:[900,2100,3600],mouth:.4,rough:.12,breath:.22,at:.08,end:.4},
    growl:{n:2,len:[1.1,1.7],f0:[[0,82],[.4,96],[1,78]],form:[330,880,2100],mouth:.1,rough:.9,breath:.5,at:.15,end:.7,flut:27}, snarl:{n:3,len:[.35,.6],f0:[[0,170],[.35,260],[1,150]],form:[620,1550,2800],mouth:.5,rough:1,breath:.75,at:.06,end:.6,flut:34},
    yelp:{n:3,len:[.20,.34],f0:[[0,800],[.25,1500],[1,720]],form:[1000,2200,3700],mouth:.3,rough:.05,breath:.10,at:.05,end:.5}, howl:{n:2,len:[2.4,3.5],f0:[[0,330],[.16,560],[.7,545],[1,370]],form:[560,1050,2500],mouth:.1,rough:.03,breath:.07,at:.10,end:.72},
    whine:{n:2,len:[.5,.8],f0:[[0,900],[.4,1250],[1,820]],form:[1100,2400,3800],mouth:.05,rough:.02,breath:.05,at:.2,end:.6} }, kept={};
  function makeVoice(k,sr){ const q=VOICE[k], len=r(...q.len), N=len*sr|0, o=new Float32Array(N), pit=r(.94,1.06), F=q.form.map(f=>({f:f*r(.93,1.07),l:0,b:0})), amp=[1,.62,.30]; let dc=0, ph=0, jit=0, hold=0, lp=0, top=0;
    for(let i=0;i<N;i++){ const u=i/N; let j=1; while(j<q.f0.length-1&&q.f0[j][0]<u) j++; const A0=q.f0[j-1],B0=q.f0[j], t=(u-A0[0])/(B0[0]-A0[0]), f=(A0[1]+(B0[1]-A0[1])*t*t*(3-2*t))*pit; if(!(i%160)) hold=r(-1,1); jit+=(hold-jit)*.01; ph+=f*(1+jit*(.02+.22*q.rough))/sr;
      const c=ph%1, half=(ph*.5)%1<.5?1:1-q.rough*.55, flut=q.flut?.55+.45*Math.sin(6.2832*q.flut*i/sr+jit*3):1, v=(c<.38?1-Math.cos(c/.38*6.2832):0)*.5-.19, n=r(-1,1); lp+=(n-lp)*.5; const src=(v*2*half*(1-q.breath*.5)+lp*q.breath*(.35+.65*(c<.5?1:0)))*flut, open=1+q.mouth*(Math.sin(Math.PI*Math.min(1,u*1.15))-.4); let y=src*.16;
      F.forEach((b,m)=>{ const g=2*Math.sin(Math.PI*Math.min(.16,b.f*(m<2?open:1)/sr)), h=src-b.l-b.b*.24; b.b+=g*h; b.l+=g*b.b; y+=b.b*amp[m]; }); const e=Math.min(1,u/q.at)*(u<q.end?1:Math.pow(Math.cos((u-q.end)/(1-q.end)*Math.PI/2),1.6)); dc+=(y-dc)*.02; y=Math.tanh((y-dc)*1.5)*e; o[i]=y; top=Math.max(top,Math.abs(y)); }
    for(let i=0;i<N;i++) o[i]*=.9/top; return o; }
  const voiceOf=(k,more)=>{ const l=kept[k]=kept[k]||[]; if(!l.length||more){ const o=makeVoice(k,A.sampleRate), b=A.createBuffer(1,o.length,A.sampleRate); b.copyToChannel(o,0); l.push(b); return b; } return l[Math.random()*l.length|0]; };
  // all voices are made ready one after the other just after the start, so that no bark makes the game stutter
  function prepare(){ const q=[]; for(let i=0;i<5;i++) for(const k in VOICE) if(i<VOICE[k].n) q.push(k); const one=()=>{ if(!q.length) return; if(wk.on&&A) voiceOf(q.shift(),true); setTimeout(one,160); }; setTimeout(one,300); }
  function dog(k,d,t,pitch){ const s=A.createBufferSource(), b=voiceOf(k), v=pitch*r(.96,1.04); s.buffer=b; s.playbackRate.value=v; const e=A.createDelay(.3), g=A.createGain(); e.delayTime.value=r(.07,.13); g.gain.value=.13; s.connect(d); s.connect(e).connect(g).connect(d); s.start(t); return t+b.duration/v+.2; }      // with a faint echo from the walls
  function air(d,t,len,f,q,v){ const s=A.createBufferSource(), b=A.createBiquadFilter(), g=A.createGain(); s.buffer=noise; b.type='bandpass'; b.frequency.value=f; b.Q.value=q; g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(v,t+len*.35); g.gain.exponentialRampToValueAtTime(.0005,t+len); s.connect(b).connect(g).connect(d); s.start(t,r(0,4)); s.stop(t+len+.02); }      // a puff of air
  function sing(kind,at,v=1,pitch){ const dist=at?Math.max(1,Math.hypot(at[0]-wk.x,(at[1]-1.6)*1.2,at[2]-wk.z)):r(10,55), a=r(0,6.283), side=at?((at[0]-wk.x)*Math.cos(wk.yaw)-(at[2]-wk.z)*Math.sin(wk.yaw))/Math.max(4,dist):Math.sin(a), g=A.createGain(), p=A.createStereoPanner(), lp=A.createBiquadFilter(); g.gain.value=.26*v*Math.min(1,12/dist); p.pan.value=THREE.MathUtils.clamp(side,-1,1)*.85; lp.type='lowpass'; lp.frequency.value=Math.max(900,9000-dist*70);
    lp.connect(g).connect(p).connect(out); const end=BIRD[kind](lp,A.currentTime+.03,pitch); setTimeout(()=>p.disconnect(),(end-A.currentTime+1)*1000); }
  const pick=w=>{ let t=Object.values(w).reduce((a,b)=>a+b,0)*Math.random(); for(const k in w) if((t-=w[k])<=0) return k; };
  // the calls come from a bird you can see, if there is one (js/explore/fauna-life.js)
  function birds(now){ if(now<birdT) return; const e=sunAlt, dawn=S(e,-7,0)*(1-S(e,12,30)), day=S(e,-4,4), se=curSeason(), q=(1-wxCur.rain*.95)*(1-S(wxCur.haze,.6,.95)*.45); const act=Math.max(dawn,day*.45)*q; if(act<.03){ birdT=now+2500; return; }
    const kind=pick({sparrow:3,bulbul:3,babbler:1.2,dove:2,myna:2.5,crow:dawn>.3?2:1,koel:se==='summer'||se==='monsoon'?2:0}), at=faunaLife?.singer(kind); sing(kind,at); birdT=now+r(900,4200)/Math.max(.2,act); }
  function footstep(run,hard){ if(!A||muted) return; const t=A.currentTime, v=(run?.85:.55)*r(.8,1.15), side=(feet++&1)?.16:-.16, p=A.createStereoPanner(); p.pan.value=side; p.connect(out); setTimeout(()=>p.disconnect(),600);
    const hit=(type,f,q,len,g0,del=0)=>{ const s=A.createBufferSource(), b=A.createBiquadFilter(), g=A.createGain(); s.buffer=noise; b.type=type; b.frequency.value=f*r(.88,1.12); b.Q.value=q; g.gain.setValueAtTime(0,t+del); g.gain.linearRampToValueAtTime(g0*v,t+del+.006); g.gain.exponentialRampToValueAtTime(.0005,t+del+len); s.connect(b).connect(g).connect(p); s.start(t+del,r(0,4)); s.stop(t+del+len+.02); };
    if(hard){ hit('lowpass',230,.8,.10,2.4); hit('bandpass',1500,.9,.05,.55); hit('bandpass',2600,.6,.08,.20,.05); }
    else { hit('lowpass',170,.7,.11,1.7); hit('bandpass',2300,.5,.15,.30,.01); hit('bandpass',4200,.6,.12,.20,.05); } }
  const ping=(f,v,len,del=0)=>{ const t=A.currentTime+del, o=A.createOscillator(), g=A.createGain(); o.frequency.value=f; g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(v,t+.004); g.gain.exponentialRampToValueAtTime(.0004,t+len); o.connect(g).connect(out); o.start(t); o.stop(t+len+.02); };
  const puff=(f,q,v,len)=>{ const t=A.currentTime, s=A.createBufferSource(), b=A.createBiquadFilter(), g=A.createGain(); s.buffer=noise; b.type='bandpass'; b.frequency.value=f; b.Q.value=q; g.gain.setValueAtTime(v,t); g.gain.exponentialRampToValueAtTime(.0004,t+len); s.connect(b).connect(g).connect(out); s.start(t,r(0,4)); s.stop(t+len+.02); };
  // a full mess: the murmur of many voices, and now and then a plate or a spoon
  let crowdG=null, clinkT=0; function hall(k){ if(!A||muted||A.state!=='running') return; if(!crowdG){ if(!k) return; crowdG=A.createGain(); crowdG.gain.value=0; crowdG.connect(out); for(const [f,q,v] of [[420,1.1,.55],[760,1.5,.34],[1500,1.8,.13]]){ const s=A.createBufferSource(), b=A.createBiquadFilter(), g=A.createGain(), l=A.createOscillator(), m=A.createGain(); s.buffer=noise; s.loop=true; b.type='bandpass'; b.frequency.value=f; b.Q.value=q; g.gain.value=v; l.frequency.value=2.7+f/500; m.gain.value=v*.35; l.connect(m).connect(g.gain); s.connect(b).connect(g).connect(crowdG); s.start(0,r(0,4)); l.start(); } } const now=A.currentTime; if(now-(hall.t||0)>.25){ hall.t=now; crowdG.gain.setTargetAtTime(k*.34,now,.5); } if(k>.1&&now>clinkT){ clinkT=now+r(.15,1.3)/k; const v=r(.006,.028); ping(r(2600,5200),v,r(.10,.35)); if(r(0,1)<.4) ping(r(3000,6000),v*.6,.2,r(.03,.09)); } }
  const api={ footstep:(run,hard)=>{ if(smallLife.flood.at(wk.x,wk.z)&&A&&!muted){ puff(620,.7,.30,.20); puff(1900,.8,.16,.28); } footstep(run,hard); }, hall, rush:0, at(kind,x,y,z,v=1,pitch){ if(A&&!muted&&A.state==='running') sing(kind,[x,y,z],v,pitch); },
    bell(v=1){ if(!api.on) return; for(let i=0;i<7;i++){ ping(2380,.10*v*(1-i*.08),.5,i*.055); ping(3890,.05*v,.35,i*.055); } },      // tring-tring
    tick(v=.1){ if(api.on) puff(3200,3,v*1.6,.018); }, bump(){ if(api.on) puff(160,1,1.3,.16); },
    chime(){ if(!api.on) return; [523,659,784,1047].forEach((f,i)=>ping(f,.10,1.1,i*.11)); }, get on(){ return !!A&&!muted; },
    start(){ try{ if(!A){ build(); prepare(); } clearTimeout(rs); A.resume().catch(()=>{}); out.gain.cancelScheduledValues(A.currentTime); out.gain.setTargetAtTime(muted?0:.9,A.currentTime,.6); birdT=performance.now()+1200; }catch(e){ console.warn('sound is off:',e); A=null; } },
    stop(){ if(!A) return; out.gain.cancelScheduledValues(A.currentTime); out.gain.setTargetAtTime(0,A.currentTime,.25); clearTimeout(rs); rs=setTimeout(()=>A.suspend(),1500); },
    toggle(){ muted=!muted; try{ localStorage.setItem('iitk3d.mute',muted?'1':'0'); }catch(e){} if(wk.on) api.start(); ui(); showHint(muted?'Sound off · M to turn on':'Sound on · M to turn off',2500); },
    step(now){ if(!A||muted||A.state!=='running') return; const t=now/1000, rain=wxCur.rain, gust=.35+.65*S(vnoise(t*.13,3.7)*.7+vnoise(t*.5,9.1)*.3,.25,.8), w=(windU.value*.75)*gust; windU.now=gust;
      if(now-(api.q||0)<200) return; api.q=now; let near=0; for(const tr of nature.near(wk.x,wk.z,22)) near+=1/(4+Math.hypot(tr.x-wk.x,tr.z-wk.z)); near=Math.min(1,near*1.3);
      const calm=1-S(wxCur.haze,.6,.95)*(1-rain)*.6; set('windL',.62*w*calm+.50*api.rush*api.rush); set('windR',.54*w*calm*(.7+.6*vnoise(t*.2,40))+.50*api.rush*api.rush); set('leafL',.11*w*near*calm); set('leafR',.095*w*near*calm); set('rainL',.15*rain); set('rainR',.13*rain);
      const cr=nightN*(1-rain*.9)*(curSeason()==='winter'?.7:1); for(let i=0;i<3;i++) set('cricket'+i,cr*[.075,.060,.048][i]); birds(now); },
    // for tests
    debug:{ get ctx(){ return A; }, get out(){ return out; }, sing:k=>sing(k), voice:makeVoice, kinds:Object.keys(BIRD) } };
  // button next to the time
  const b=document.createElement('button'); b.id='bSound'; b.title='Sound (M)'; b.setAttribute('aria-label','Sound on or off'); const pill=document.createElement('div'); pill.className='pill round'; pill.id='soundPill'; pill.appendChild(b); document.getElementById('dock').appendChild(pill);
  function ui(){ b.classList.toggle('on',!muted); b.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/>'+(muted?'<path d="M16 9.5l5 5M21 9.5l-5 5"/>':'<path d="M15.5 9a4.5 4.5 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/>')+'</svg>'; } ui();
  b.onclick=()=>{ api.toggle(); b.blur(); }; addEventListener('keydown',e=>{ if(wk.on&&e.code==='KeyM'&&!e.repeat&&e.target.tagName!=='INPUT') api.toggle(); });
  document.addEventListener('visibilitychange',()=>{ if(!A||!wk.on) return; if(document.hidden) A.suspend(); else A.resume().catch(()=>{}); });
  return api; })();
