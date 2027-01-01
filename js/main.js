// IIT Kanpur in 3D: start-up.
// Loads three.js, the map data and every code file listed in index.html (<link ... data-part>), all at the same time,
// then runs the code files in that order as one program (so functions in any file can call functions in any other file).
import * as THREE from 'three';
import { MapControls } from 'three/addons/controls/MapControls.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

window.__t={main:performance.now()};   // load timings, for checking speed (open the console and type __t)
// If loading fails, try once more with a fresh copy of the page. Right after an update, a phone can briefly hold the old
// page together with some new files (GitHub keeps copies for up to 10 minutes); a fresh copy fixes that mix.
const fail=e=>{ console.error(e); const m=document.getElementById('lmsg');
  let tried=false; try{ const last=+sessionStorage.getItem('iitk3d.retry')||0; tried=Date.now()-last<30000; sessionStorage.setItem('iitk3d.retry',String(Date.now())); }catch(_){ tried=true; }
  if(!tried){ if(m) m.textContent='Updating to the latest version…'; const u=new URL(location.href); u.searchParams.set('r',Date.now().toString(36)); location.replace(u); return; }
  if(m) m.textContent='Something went wrong while loading. Please refresh.'; };
const grab=(url,n=3)=>fetch(url,{credentials:'same-origin'}).catch(e=>{ if(n<=1) throw e; return new Promise(r=>setTimeout(r,250)).then(()=>grab(url,n-1)); });   // a small local server can refuse a connection when many files are asked for at once
const get=(url,json)=>grab(url).then(r=>{ if(!r.ok) throw new Error(url+' '+r.status); return json?r.json():r.text(); });
const files=[...document.querySelectorAll('link[data-part]')].map(l=>l.getAttribute('href'));
let CAMPUS,STYLES,codes;
try{ [CAMPUS,STYLES,...codes]=await Promise.all([get('campus.json?v=20261129',1),get('data/styles.json?v=20261127b',1),...files.map(f=>get(f))]); }catch(e){ fail(e); throw e; }
__t.fetched=performance.now();
const src=files.map((f,i)=>'// ===== '+f.replace(/\?.*/,'')+' =====\n__t['+JSON.stringify(f.replace(/\?.*/,''))+']=performance.now();\n'+codes[i]).join('\n');
const AsyncFunction=Object.getPrototypeOf(async function(){}).constructor;
const app=new AsyncFunction('THREE','MapControls','EffectComposer','RenderPass','UnrealBloomPass','OutputPass','CAMPUS','STYLES',"'use strict';\n"+src+'\n//# sourceURL=iitk3d-app.js');
app(THREE,MapControls,EffectComposer,RenderPass,UnrealBloomPass,OutputPass,CAMPUS,STYLES).then(()=>{ try{ sessionStorage.removeItem('iitk3d.retry'); const u=new URL(location.href); if(u.searchParams.has('r')){ u.searchParams.delete('r'); history.replaceState(null,'',u); } }catch(_){} }).catch(fail);
