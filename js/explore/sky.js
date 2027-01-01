// Explorer: the sky at street level. Soft drifting clouds drawn in the sky itself, fog that thickens with distance, winter morning mist,
// warmer low sun, and stars that don't bloom into squares. Everything follows uEx (walking), so the map view keeps its own look.
/* ================= EXPLORER · SKY AND FOG ================= */
const AIR={uFilm:{value:0},uCloud:{value:0},uVeil:{value:0},uCT:{value:0},uNight:{value:0}, mist:0, far:2600};
{ // --- clouds
  Object.assign(skyMat.uniforms,AIR.uCloud&&{uFilm:AIR.uFilm,uCloud:AIR.uCloud,uVeil:AIR.uVeil,uCT:AIR.uCT,uNight:AIR.uNight,uExS:EX.uEx,tEx:{value:exNoise}});
  const mark='if(d.y<0.) c='; if(!skyMat.fragmentShader.includes(mark)) console.warn('explorer: sky shader changed, clouds are off');
  skyMat.fragmentShader=`uniform float uFilm,uCloud,uVeil,uCT,uNight,uExS; uniform sampler2D tEx;
    float cl(vec2 p){ vec2 w=vec2(texture2D(tEx,p*.021+.3).r,texture2D(tEx,p.yx*.019+.7).r)-.5; p+=w*2.2;
      return texture2D(tEx,p*.028+vec2(uCT*.0011,0.)).r*.50+texture2D(tEx,p.yx*.063+vec2(0.,uCT*.0016)).r*.27+texture2D(tEx,p*.151-vec2(uCT*.0021,0.)).r*.15+texture2D(tEx,p.yx*.37).r*.08; }
  `+skyMat.fragmentShader.replace(mark,`if(uExS>.001&&d.y>.005&&uCloud>.001){
        vec2 p=d.xz/(d.y+.10)*2.6+vec2(uCT*.012,uCT*.005); float cov=mix(.61,.20,uCloud), soft=mix(.17,.26,uCloud);
        float a=cl(p), b=cl(p+sh*.55), k=smoothstep(cov,cov+soft,a);
        float lit=clamp(.62+(a-b)*3.4-(a-cov)*uCloud*1.1,0.,1.);
        vec3 hi=mix(vec3(1.),sunCol,.55)*mix(1.02,.80,uCloud)*mix(1.,.16,uNight), lo=mix(hor,top,.45)*mix(.82,.62,uCloud);
        vec3 cc=mix(lo,hi,lit); cc+=sunCol*pow(sd,14.)*(1.-k)*.55*sunVis;                      // bright rims near the sun
        k*=smoothstep(.015,.17,d.y)*mix(.90,.97,uCloud); c=mix(c,cc,k*uExS); }
      c=mix(c,hor,uVeil*uExS*(1.-.35*smoothstep(.25,1.,h)));
      `+mark).replace('gl_FragColor=vec4(c,1.);','c=mix(c,pow(max(c,0.),vec3(1.28))*.80,uFilm); gl_FragColor=vec4(c,1.);');   // a deeper sky, as a camera set for the ground sees it
  skyMat.needsUpdate=true;
  stars.material.color.set(0x8f99ad); stars.material.size=1.8;      // just under the night glow's threshold
}
// --- fog: the map uses fog from a near to a far distance. A negative near distance switches to natural, steadily thickening fog
THREE.ShaderChunk.fog_fragment=THREE.ShaderChunk.fog_fragment.replace('float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );',
  'float fogFactor = fogNear < 0. ? 1. - exp( -3. * pow( vFogDepth / fogFar, 1.15 ) ) : smoothstep( fogNear, fogFar, vFogDepth );');

// called by applyAtmos: the weather as it feels on the ground. Winter mornings get mist by themselves and it burns off by about 10
function airAt(w,e){ if(!EX.uEx.value){ AIR.mist=0; return w; }
  const S=THREE.MathUtils.smoothstep, am=istParts(simMs).min<720; AIR.mist=curSeason()==='winter'&&am?S(e,-14,-3)*(1-S(e,9,28))*(1-w.gray):0;
  const m=AIR.mist; return {...w,sun:w.sun*(1-.35*m),gray:Math.max(w.gray,m*.62),haze:Math.max(w.haze,m*.8)}; }
function airLook(w,e,n){ const S=THREE.MathUtils.smoothstep, on=EX.uEx.value, fogW=S(wxCur.haze,.6,.95)*(1-wxCur.rain), m=AIR.mist;
  AIR.uCloud.value=Math.min(1,wxCur.clouds/80)*(1-fogW); AIR.uNight.value=n; AIR.uVeil.value=Math.max(fogW*.97,m*.62,wxCur.rain*.25);
  const winter=curSeason()==='winter'; const L=[Math.log(winter?1700:2600)]; const mix=(far,k)=>{ L[0]+=(Math.log(far)-L[0])*k; };
  mix(1500,wxCur.gray*(1-fogW)); mix(360,m); mix(650,wxCur.rain); mix(88,fogW); AIR.far=Math.exp(L[0]);
  if(!on) return; const low=S(e,-5,1)*(1-S(e,7,20))*(1-w.gray);                          // sun near the horizon
  sun.color.lerp(C('#ff8f3c'),.30*low); sun.intensity*=1+.22*low; skyU.glowAmt.value*=1+.55*low; skyU.hor.value.lerp(C('#ffb878'),.30*low); scene.fog.color.copy(skyU.hor.value);
  hemi.intensity*=1+.45*n; }
// a button for the classic Kanpur winter morning
{ const b=document.createElement('button'); b.textContent='Foggy morning'; document.getElementById('quick').appendChild(b);
  b.onclick=e=>{ e.stopPropagation(); document.querySelector('#wx [data-w=fog]').click(); goTime(dayEvents(istDay0(simMs)).rise+35); }; }
