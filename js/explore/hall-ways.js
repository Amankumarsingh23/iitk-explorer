// Explorer: where people walk inside the halls. The covered corridors are on the map as buildings, not as paths, so nobody used them. Here their middle lines join the
// network that students follow: corridor of a block, covered corridor, mess, and the paths that touch them. Nothing is drawn, and no building, road or path is changed.
/* ================= EXPLORER · WAYS INSIDE THE HALLS ================= */
// where no corridor leads on: short ways over open ground, found by tools/hall_ways.py. One that is no longer free is left out, with a warning
const HALL_DETOURS=[
  [[-628.5,449.75],[-621.6,449.2],[-621.1,434.7],[-626.1,433.2],[-628.5,433.27]],
  [[-594.6,437.2],[-607.1,433.7],[-619.1,433.7],[-621.1,434.7]],
  [[-280.55,751.85],[-281.5,750.7],[-284,750.54]],
  [[-243.55,725.5],[-247.5,724.7],[-275,725.2],[-276.24,728.35]],
  [[-219.7,708.1],[-219.5,714.7],[-221,715.2],[-243.55,714.64]],
  [[-316.25,714.7],[-316.5,710.2],[-313.5,707.7],[-284,707.58]],
  [[-358.5,435.2],[-356.97,436.38]],
  [[-228,389.1],[-225.1,387.2],[-222.01,387.05]],
  [[-505.4,490.03],[-507.3,491.8],[-507.3,500.8],[-505.8,501.8],[-503.45,500.95]],
  [[-449.5,503.18],[-476.3,501.8],[-499,501.79]],
  [[-548.6,590.7],[-499,590.96]],
  [[-438.45,597.7],[-452.3,560.8],[-451.98,554.2]],
  [[-419.5,556],[-441.3,504.8],[-442.75,503.18]],
  [[-402,553.8],[-419.5,556]],
  [[-837.9,809.7],[-888.9,787.7],[-890.4,762.2],[-890.4,725.2],[-889.4,724.2],[-878.95,724.55]],
  [[-840.19,832.15],[-840.1,831.4]],
  [[-833.4,909.2],[-883.25,909.15]],
  [[-840.35,868.97],[-841,864.2]],
  [[-615.5,740.3],[-654.8,693.4],[-654.8,681.9],[-687.3,653.9],[-694.3,653.9],[-706.45,666.65]],
  [[-461.25,279.1],[-460.4,276.9],[-473.4,268.9],[-498.6,269.07]],
  [[-440.55,357.75],[-440.4,359.4],[-453.9,359.9],[-500.9,359.4],[-501.4,358.4],[-501.4,347.4],[-499.9,346.9],[-498.6,347.6]],
  [[-784.5,576.7],[-784.7,577.9],[-785.8,578.8]],
  [[-819.8,604.6],[-820.2,603.9],[-823.25,604.01]],
  [[-857.65,578.75],[-855.7,578.4],[-854.3,580.09]],
  [[-767,583.1],[-768.7,579.4],[-784.7,577.9]],
  [[-789.25,549.89],[-823.25,549.44]],
  [[-857.5,549.36],[-823.25,549.44]],
  [[-709.2,212.8],[-709.6,218.5]],
  [[-727.46,205.07],[-714.3,206.5],[-713.8,207.5],[-713.8,212.5],[-714.2,212.8]],
  [[-827.7,280],[-828.4,285.7]],
  [[-789.9,275.1],[-790.4,290.6],[-794.4,291.6],[-828.4,291.61]],
  [[-932.3,25.1],[-896,45.1],[-893.5,46.1],[-881,80.1],[-881.5,120.6],[-885.5,122.6],[-887.5,123.1],[-888.2,124.7]],
];
const hallWays=(()=>{ const hyp=Math.hypot, lines=[], polys=[], slabs=[], V=p=>p.map(v=>Math.round(v*100)/100), key=p=>Math.round(p[0]*20)+','+Math.round(p[1]*20);
  const free=(a,b,r=.27)=>{ const n=Math.max(1,Math.ceil(hyp(b[0]-a[0],b[1]-a[1])/.2)); for(let i=0;i<=n;i++) if(!solid.clear(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n,r)) return false; return true; };
  const line=(a,b,o)=>{ const L=hyp(b[0]-a[0],b[1]-a[1]), u=[(b[0]-a[0])/L,(b[1]-a[1])/L]; const l={a,b,L,u,on:[],...o}; l.at=t=>[a[0]+u[0]*t,a[1]+u[1]*t]; l.t=p=>(p[0]-a[0])*u[0]+(p[1]-a[1])*u[1]; l.near=p=>Math.max(l.m,Math.min(L-l.m,l.t(p))); l.add=t=>{ const q=l.on.find(s=>Math.abs(s-t)<.7); if(q!==undefined) return l.at(q); l.on.push(t); return l.at(t); }; lines.push(l); return l; };
  for(const c of window.__h13cor||[]){ const [x0,x1,z0,z1,,k]=c, w=x1-x0, d=z1-z0, W=Math.min(w,d); if(k==='c'||W<1.5||Math.max(w,d)<2) continue; if(k==='b') slabs.push(c); const mx=(x0+x1)/2, mz=(z0+z1)/2; line(w>d?[x0,mz]:[mx,z0],w>d?[x1,mz]:[mx,z1],{c,m:.7,w:Math.max(.5,Math.min(2.2,W-1.2))}); }
  const cors=lines.slice(); for(const f of footways) if(f.gal) line(f.pts[0],f.pts[1],{gal:1,m:0,w:f.w});
  // a line of l that is free: the part inside a mess or behind a wall is cut off
  const ok=(l,t)=>solid.clear(...l.at(t),.27);
  for(const l of cors){ let run=null, best=null; for(let t=l.m;t<=l.L-l.m+.01;t+=.25){ if(ok(l,t)&&!mess.at(...l.at(t))){ run=run||[t,t]; run[1]=t; if(!best||run[1]-run[0]>best[1]-best[0]) best=run; } else run=null; } l.r=best; } for(const l of lines) if(l.gal) l.r=[0,l.L];
  // two lines that touch: the end of the shorter one goes on to the middle of the longer one
  const gap=(p,c)=>hyp(Math.max(c[0]-p[0],0,p[0]-c[1]),Math.max(c[2]-p[1],0,p[1]-c[3])), ext=[];
  const reach=(p,m,far)=>{ const t0=Math.max(m.r[0],Math.min(m.r[1],m.t(p))); for(const d of [0,.5,-.5,1,-1,1.5,-1.5,2,-2]){ const t=t0+d; if(t<m.r[0]||t>m.r[1]) continue; const q=m.at(t); if(hyp(q[0]-p[0],q[1]-p[1])<far&&free(p,q)) return t; } return null; };
  for(const s of lines) for(const m of cors){ if(s===m||!s.r||!m.r||(!s.gal&&(s.L>m.L||s.L===m.L&&lines.indexOf(s)<lines.indexOf(m)))) continue; const c=m.c;
    if(s.c&&(s.c[0]>c[1]+.9||s.c[1]<c[0]-.9||s.c[2]>c[3]+.9||s.c[3]<c[2]-.9)) continue;
    const ends=[0,1].map(e=>({e,p:s.at(s.r[e])})).map(o=>({...o,g:gap(o.p,c)})).sort((p,q)=>p.g-q.g); let done=false; for(const o of ends.slice(0,s.gal?2:1)){ if(o.g>(s.gal?1.6:2.6)) continue; const t=reach(o.p,m,s.gal?4:6.5); if(t!==null){ ext.push([s,o.e,m.add(t)]); done=true; break; } }
    if(!done&&s.c){ const t=s.near(m.at(m.near(s.at(s.L/2)))), p=s.at(Math.max(s.r[0],Math.min(s.r[1],t))), q=reach(p,m,6.5); if(q!==null) polys.push({pts:[s.add(s.t(p)),m.add(q)],w:.6}); } }
  // the paths and roads that end at a corridor, or cross one
  const joined=[]; for(const net of [footNet,bikeNet]) for(const p of net.polys.slice()){ if(footways.some(f=>f.gal&&f.pts===p.pts)) continue;
    for(const m of cors){ if(!m.r) continue; const c=m.c; if(!p.pts.some((q,i)=>i&&Math.min(q[0],p.pts[i-1][0])<c[1]+3&&Math.max(q[0],p.pts[i-1][0])>c[0]-3&&Math.min(q[1],p.pts[i-1][1])<c[3]+3&&Math.max(q[1],p.pts[i-1][1])>c[2]-3)) continue;
      for(const q of [p.pts[0],p.pts.at(-1)]) if(gap(q,c)<2.6){ const t=reach(q,m,5); if(t!==null) joined.push([net,[q,m.add(t)]]); }
      for(let i=1;i<p.pts.length;i++){ const a=p.pts[i-1], b=p.pts[i], A=m.at(m.r[0]), B=m.at(m.r[1]), D=(b[0]-a[0])*(B[1]-A[1])-(b[1]-a[1])*(B[0]-A[0]); if(Math.abs(D)<1e-6) continue; const s=((A[0]-a[0])*(B[1]-A[1])-(A[1]-a[1])*(B[0]-A[0]))/D, v=((A[0]-a[0])*(b[1]-a[1])-(A[1]-a[1])*(b[0]-a[0]))/D; if(s<=.01||s>=.99||v<0||v>1) continue;
        const q=m.add(m.r[0]+v*(m.r[1]-m.r[0])); p.pts=[...p.pts.slice(0,i),q,...p.pts.slice(i)]; i++; } } }
  // paths of a hall that cross each other get a corner there
  for(const net of [footNet,bikeNet]){ const P=net.polys.filter(p=>p.foot&&p.pts.length===2&&p.w===2.2); for(const p of P) for(const q of P){ if(p===q) continue; const [a,b]=[p.pts[0],p.pts.at(-1)], [c,d]=[q.pts[0],q.pts.at(-1)], D=(b[0]-a[0])*(d[1]-c[1])-(b[1]-a[1])*(d[0]-c[0]); if(Math.abs(D)<1e-6) continue; const s=((c[0]-a[0])*(d[1]-c[1])-(c[1]-a[1])*(d[0]-c[0]))/D, v=((c[0]-a[0])*(b[1]-a[1])-(c[1]-a[1])*(b[0]-a[0]))/D; if(s<.01||s>.99||v<.01||v>.99) continue; const x=[a[0]+(b[0]-a[0])*s,a[1]+(b[1]-a[1])*s]; p.pts=[a,x,b]; q.pts=[c,x,d]; } }
  // the door of a mess beside a corridor or a path: people of the mess come and go here (js/explore/mess-life.js)
  const doors=new Map(); for(const M of mess.list){ if(M.shut) continue; let best=null; for(const m of cors){ if(!m.r) continue; const t=reach(M.doors[0].out,m,7); if(t===null) continue; const q=m.at(t), d=hyp(q[0]-M.doors[0].out[0],q[1]-M.doors[0].out[1]); if(!best||d<best.d) best={d,m,t}; } if(best) doors.set(M,V(best.m.add(best.t))); }
  const detours=[]; for(const pts of HALL_DETOURS){ if(pts.some((p,i)=>i&&!free(pts[i-1],p,.25))){ console.warn('hall way not free',pts[0]); continue; } const o=pts.slice(); for(const e of [0,-1]){ const p=o.at(e); for(const m of cors) if(m.r&&gap(p,m.c)<.5){ const t=reach(p,m,4.5); if(t!==null){ const q=m.add(t); e?o.push(q):o.unshift(q); } break; } } detours.push(o); polys.push({pts:o,w:.8}); }
  for(const M of mess.list){ if(M.shut||doors.has(M)) continue; const q=detours.flatMap(p=>[p[0],p.at(-1)]).find(p=>hyp(p[0]-M.doors[0].out[0],p[1]-M.doors[0].out[1])<1.5); if(q) doors.set(M,V(q)); }
  // cut the lines where something joins them, because people can only turn off at the end of a piece
  for(const l of cors){ if(!l.r) continue; const e=[0,1].map(i=>ext.filter(x=>x[0]===l&&x[1]===i)), ts=[...new Set([...l.r,...l.on.filter(t=>t>l.r[0]&&t<l.r[1])])].sort((a,b)=>a-b).filter((t,i,a)=>!i||t-a[i-1]>.05); if(!l.on.length&&!e[0].length&&!e[1].length&&l.L<5) continue;
    for(let i=1;i<ts.length;i++){ const pts=[l.at(ts[i-1]),l.at(ts[i])]; if(i===1&&e[0].length===1) pts.unshift(e[0][0][2]); if(i===ts.length-1&&e[1].length===1) pts.push(e[1][0][2]); polys.push({pts,w:l.w}); } for(const q of e) if(q.length>1) for(const x of q) polys.push({pts:[l.at(l.r[x[1]]),x[2]],w:l.w}); }
  for(const [s,e,q] of ext) if(s.gal) for(const net of [footNet,bikeNet]) for(const p of net.polys) if(p.pts.length<4&&p.pts.some(v=>v===s.a)&&p.pts.some(v=>v===s.b)) p.pts=e?[...p.pts,q]:[q,...p.pts];
  for(const p of polys) p.pts=p.pts.map(V); const galPolys=footNet.polys.filter(p=>lines.some(l=>l.gal&&p.pts.includes(l.a)&&p.pts.includes(l.b)));
  // into the networks
  for(const net of [footNet,bikeNet]){ for(const p of polys) if(net===footNet||p.w>1) net.polys.push({pts:p.pts,w:p.w,foot:true,hall:1}); const seen=new Set(); for(const [n,pts] of joined) if(n===net){ const q=pts.map(V), k=q.map(key).join('|'); if(hyp(q[0][0]-q[1][0],q[0][1]-q[1][1])<.05||seen.has(k)) continue; seen.add(k); net.polys.push({pts:[pts[0],q[1]],w:.8,foot:true,hall:1}); }
    for(const p of net.polys) if(galPolys.some(g=>g.pts[0]===p.pts[0]||g.pts.includes(p.pts[1])&&p.w===.8&&!p.hall)) p.hall=1;
    net.total=0; net.idx.clear(); net.polys.forEach((p,pi)=>{ const cum=[0]; for(let i=1;i<p.pts.length;i++) cum.push(cum[i-1]+hyp(p.pts[i][0]-p.pts[i-1][0],p.pts[i][1]-p.pts[i-1][1])); p.cum=cum; p.len=cum.at(-1); p.wt??=p.len; net.total+=p.wt; p.pts.forEach((q,vi)=>{ const k=net.key(q); (net.idx.get(k)||net.idx.set(k,[]).get(k)).push([pi,vi]); }); }); }
  // the ways from the blocks to a mess: shortest paths along the lines that people walk on, [from the far end ... to the spot outside the door]
  function routes(M,max=115){ const end=doors.get(M); if(!end) return []; const N=new Map(), K=footNet.key, put=(a,b)=>{ const d=hyp(a[0]-b[0],a[1]-b[1]), ka=K(a), kb=K(b); if(ka===kb) return; for(const [k,p,q] of [[ka,a,kb],[kb,b,ka]]){ const e=N.get(k)||N.set(k,{p,l:new Map()}).get(k); if(d<(e.l.get(q)??1e9)) e.l.set(q,d); } };
    for(const p of footNet.polys) if(p.foot) for(let i=1;i<p.pts.length;i++) if(hyp(p.pts[i][0]-end[0],p.pts[i][1]-end[1])<max+40){ const a=p.pts[i-1], b=p.pts[i], n=p.hall?Math.max(1,Math.round(hyp(b[0]-a[0],b[1]-a[1])/15)):1, at=k=>k?k===n?b:[a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n]:a; for(let k=0;k<n;k++) put(at(k),at(k+1)); }      // blocks stand all along a corridor: somebody may step into it anywhere
    const s=K(end), D=new Map([[s,0]]), from=new Map(), open=[s]; if(!N.has(s)) return []; while(open.length){ open.sort((a,b)=>D.get(b)-D.get(a)); const k=open.pop(); for(const [q,d] of N.get(k).l){ const e=D.get(k)+d; if(e<max&&e<(D.get(q)??1e9)){ D.set(q,e); from.set(q,k); if(!open.includes(q)) open.push(q); } } }
    const o=[]; for(const [k,d] of [...D].sort((p,q)=>q[1]-p[1])){ const e=N.get(k), end=e.l.size===1; if(d<(end?14:30)||o.some(q=>hyp(q.pts[0][0]-e.p[0],q.pts[0][1]-e.p[1])<12)) continue; const w=[e.p]; let q=k; while(from.has(q)){ q=from.get(q); w.push(N.get(q).p); } o.push({d,pts:w}); }
    return o; }
  return { lines, polys, doors, detours, joined, galPolys, routes, free,
    on:(x,z,d=1.15)=>footNet.polys.some(p=>p.hall&&p.pts.some((b,i)=>{ if(!i) return false; const a=p.pts[i-1], dx=b[0]-a[0], dz=b[1]-a[1], t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1))); return hyp(x-a[0]-dx*t,z-a[1]-dz*t)<d; })),      // is this on one of the ways? No cycle is parked there
    y(x,z){ for(const c of slabs) if(x>c[0]&&x<c[1]&&z>c[2]&&z<c[3]) return .15; return 0; } };
})();
