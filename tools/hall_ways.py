"""Finds the short ways over open ground that join the corridors, the mess door, the paths and the gate of every hall (HALL_DETOURS in js/explore/hall-ways.js).

  python tools/hall_ways.py            prints the list, and what is joined in each hall
  python tools/hall_ways.py --write    also writes it into js/explore/hall-ways.js
  python tools/hall_ways.py --check    only checks: is every corridor and mess door joined?

Run it again after a change to gardens, walls or corridors. Needs: pip install playwright, and Google Chrome."""
import argparse, functools, http.server, json, pathlib, re, threading
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent; FILE = ROOT / 'js/explore/hall-ways.js'
HOOK = '\n;window.__hw={footNet,hallWays,mess,solid,hallWall,data,gardens,roadAt};\n'
JS = '''write=>{ const D=__hw, net=D.footNet, H=Math.hypot, out=[], log=[]; const halls=__api.labels.filter(l=>/^(Girls )?Hall \\d+$/.test(l.name));
 const par=net.polys.map((_,i)=>i), root=i=>{ while(par[i]!==i) i=par[i]; return i; }; for(const l of net.idx.values()) for(const e of l) par[root(e[0])]=root(l[0][0]);
 for(const h of halls){ const ring=D.hallWall.rings.find(r=>__api.pip(h.x,h.z,r.r))?.r, inn=p=>ring?__api.pip(p[0],p[1],ring):H(p[0]-h.x,p[1]-h.z)<110, M=D.mess.list.find(m=>m.hall===h.name&&!m.shut), q=.5, N=640, x0=h.x-160, z0=h.z-160, st=new Int8Array(N*N);
  const ok=k=>{ if(!st[k]){ const x=x0+(k%N)*q, z=z0+(k/N|0)*q; st[k]=D.solid.clear(x,z,.45)&&!D.gardens?.at(x,z)?1:2; } return st[k]===1; }, cell=p=>{ const i=Math.round((p[0]-x0)/q), j=Math.round((p[1]-z0)/q); for(let d=0;d<4;d++) for(let a=-d;a<=d;a++) for(let b=-d;b<=d;b++){ const u=i+a,v=j+b; if(Math.max(Math.abs(a),Math.abs(b))===d&&u>0&&v>0&&u<N-1&&v<N-1&&ok(v*N+u)) return v*N+u; } return -1; };
  const comp=new Map(); net.polys.forEach((p,i)=>{ const v=p.pts.filter(inn); if(!v.length) return; const r=root(i), c=comp.get(r)||comp.set(r,{v:[],L:0,hall:0}).get(r); c.v.push(...v); c.L+=p.len; if(p.hall){ c.hall+=p.len; for(let i=1;i<p.pts.length;i++){ const a=p.pts[i-1], b=p.pts[i], n=Math.ceil(H(b[0]-a[0],b[1]-a[1])/1.5); if(p.w>1) for(let k=1;k<n;k++) c.v.push([a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n]); } } });
  let C=[...comp.values()].filter(c=>c.L>=3); if(M&&!D.hallWays.doors.has(M)) C.push({v:[M.doors[0].out],L:0,hall:1,door:1}); if(!C.length){ log.push(h.name+': nothing to join'); continue; }
  C.sort((a,b)=>b.hall-a.hall||b.L-a.L); let main=C.shift(), added=0; const left=[], name=c=>(c.door?'DOOR ':'')+c.v[0].map(v=>v.toFixed(0))+' '+c.L.toFixed(0)+' m';
  while(C.length){ const from=new Map(), Q=[], src=new Map(); for(const p of main.v){ const k=cell(p); if(k>=0&&!from.has(k)){ from.set(k,-1); src.set(k,p); Q.push(k); } } const goal=new Map(); for(const c of C) for(const p of c.v){ const k=cell(p); if(k>=0&&!goal.has(k)) goal.set(k,[c,p]); }
   let hit=-1; const dist=new Map(Q.map(k=>[k,0])), B=[Q.slice()]; const push=(d,k)=>{ const i=Math.round(d*4); (B[i]||=[]).push(k); };      // a shortest path that may go diagonally
   for(let i=0;i<B.length&&hit<0;i++) for(const k of B[i]||[]){ if(Math.round(dist.get(k)*4)!==i) continue; if(goal.has(k)){ hit=k; break; } if(dist.get(k)>230) break; for(const [s,w] of [[1,.5],[-1,.5],[N,.5],[-N,.5],[N+1,.75],[N-1,.75],[1-N,.75],[-1-N,.75]]){ const u=k+s; if(u<N||u>=N*N-N||u%N===0||u%N===N-1||!ok(u)) continue; const e=dist.get(k)+w; if(e<(dist.get(u)??1e9)){ dist.set(u,e); from.set(u,k); push(e,u); } } }
   if(hit<0){ left.push(name(main)); main=C.shift(); if(!C.length) break; continue; }
   const [c,end]=goal.get(hit), w=[]; let k=hit; while(k>=0){ w.push([x0+(k%N)*q,z0+(k/N|0)*q]); if(from.get(k)<0) w.push(src.get(k)); k=from.get(k); } w.unshift(end);
   const see=(a,b)=>{ const n=Math.ceil(H(b[0]-a[0],b[1]-a[1])/.2); for(let i=0;i<=n;i++){ const x=a[0]+(b[0]-a[0])*i/n, z=a[1]+(b[1]-a[1])*i/n; if(!D.solid.clear(x,z,.33)||D.gardens?.at(x,z)) return false; } return true; };
   const o=[w[0]]; let i=0; while(i<w.length-1){ let m=w.length-1; while(m>i+1&&!see(w[i],w[m])) m--; o.push(w[m]); i=m; } out.push(o.map(p=>p.map(v=>+v.toFixed(2)))); added++; main.v.push(...c.v,...o); C=C.filter(x=>x!==c); }
  log.push(h.name+': '+(M?'mess':'no mess')+', '+added+' ways added'+(left.length?', NOT JOINED: '+left.join('; '):', all joined')); }
 return {out,log}; }'''

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--write', action='store_true'); ap.add_argument('--check', action='store_true'); a = ap.parse_args(); src = FILE.read_text(encoding='utf8')
    if not a.check: src = re.sub(r'const HALL_DETOURS=\[.*?\];\n', 'const HALL_DETOURS=[];\n', src, count=1, flags=re.S)
    class Q(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *q): pass
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=str(ROOT))); threading.Thread(target=srv.serve_forever, daemon=True).start(); warn = []
    with sync_playwright() as p:
        b = p.chromium.launch(channel='chrome', headless=True); pg = b.new_page(); pg.on('console', lambda m: warn.append(m.text) if 'hall way' in m.text else None); pg.on('pageerror', lambda e: warn.append(str(e)))
        pg.route('**/js/core/loop.js*', lambda r: r.fulfill(body=(ROOT / 'js/core/loop.js').read_text(encoding='utf8') + HOOK, content_type='text/javascript')); pg.route('**/js/explore/hall-ways.js*', lambda r: r.fulfill(body=src, content_type='text/javascript'))
        pg.goto(f'http://127.0.0.1:{srv.server_port}/?lite=0'); pg.wait_for_function('window.__ready', timeout=60000); r = pg.evaluate(JS); b.close()
    print('\n'.join(r['log'])); print('warnings:', warn or 'none')
    if a.check: return
    text = 'const HALL_DETOURS=[\n' + ''.join('  ' + json.dumps(o, separators=(',', ':')) + ',\n' for o in r['out']) + '];\n'; print(text)
    if a.write: FILE.write_text(src.replace('const HALL_DETOURS=[];\n', text, 1), encoding='utf8', newline='\n')
if __name__ == '__main__': main()
