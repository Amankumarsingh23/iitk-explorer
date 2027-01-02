"""Pictures and numbers from fixed viewpoints, to compare the game before and after a change.

  python tools/views.py --out before                 all eight views at 9 AM, and three of them at sunset, in fog, in rain and at night
  python tools/views.py --out after --only day       only the 9 AM pictures (or --only mood)
  python tools/views.py --out x --views hall1,cars   only some views
  python tools/views.py --out x --views ground       close looks at road edge, footpath, lawn, junction... (main,ground: all of them)
  python tools/views.py --out x --views walls        hall fronts, library glass, L20, boundary wall (main,walls: both)
  python tools/views.py --out x --views garden       avenue canopy, mango, safeda, hall gardens (main,garden: both)
  python tools/views.py --out x --views animals      dogs, peacock, display, squirrel, birds, kites, leopard. Every animal by itself: open the game with ?fauna=1
  python tools/views.py --out x --season monsoon     another season (winter, summer, monsoon, autumn)
  python tools/views.py --out x --quick              pictures only, about 20 s; fps is not reliable here
  python tools/views.py --out x --uncapped           no 60 fps limit: shows the real cost of a change (no pictures, sharpness held at 1)
  python tools/views.py --out x --root ../old-copy   test another copy of the game
  python tools/views.py --out x --views people       students close up, staged and held still: the same people in the same step every time
  python tools/views.py --out x --browser /path/to/chrome --three ../three-0.160.0/package --frames 12
                                                     without Google Chrome, a graphics chip or the three.js download (a cloud machine): no fps there

Needs: pip install playwright pillow, and Google Chrome. Pictures go to tools/shots/<out>/ (kept out of git).
bright: average brightness 0 to 1. white: part of the picture that is pure white. dark: part darker than 0.2. p5/p95: darkest and brightest 5 %.
tris, calls: thousands of triangles and draw calls in one frame; tris_sh, calls_sh: in a frame that also redraws the shadows.
k: picture sharpness that the game chose to hold its speed (0.75 to 1). Close other heavy programs before comparing fps."""
import argparse, functools, http.server, json, pathlib, threading, time
from PIL import Image
from playwright.sync_api import sync_playwright

HERE = pathlib.Path(__file__).resolve().parent
# name: where you stand (x, z), what you look at (x, z), head tilt, and on a cycle or not
VIEWS = {
    'start':    None,                                             # the start screen as it opens
    'hall1':    dict(at=(-212, 441), to=(-262, 428), pitch=.06),
    'cycling':  dict(at=(-199, 470), to=(-199, 400), pitch=-.05, ride=True),
    'trees':    dict(at=(-36, 88), to=(-24, 62), pitch=.0),
    'cars':     dict(at=(-178.5, 409), to=(-180.5, 380), pitch=-.10),
    'students': dict(at=(-191.5, 387.5), to=(-188, 381), pitch=-.05, group=True),
    'library':  dict(at=(-118, 128), to=(-80, 108), pitch=.08),
    'l20':      dict(at=(-76, 322), to=(-47, 282), pitch=.05),
}
GROUND = {                                                         # close looks at the ground: --views ground
    'roadedge': dict(at=(-197.2, 462), to=(-198.6, 452), pitch=-.30),
    'footpath': dict(at=(-199.3, 505), to=(-199.3, 490), pitch=-.26),
    'lawn':     dict(at=(-330, 482), to=(-300, 470), pitch=-.16),
    'junction': dict(at=(-392, 345), to=(-380, 322), pitch=-.14),
    'avenue':   dict(at=(-199.4, 560), to=(-196.5, 530), pitch=-.06),      # stands like photo 04
    'lane':     dict(at=(400, 384), to=(430, 384.5), pitch=-.12),
    'parking':  dict(at=(-166, 356), to=(-166, 340), pitch=-.18),
    'court2':   dict(at=(-189.5, 522), to=(-172, 530), pitch=-.14),
    'track':    dict(at=(-225, 314.8), to=(-260, 314.6), pitch=-.12),       # stands like photo 05
    'track2':   dict(at=(-60, 318), to=(-95, 313.8), pitch=-.10),
}
EXTRA = {                                                          # only when named with --views: close looks
    'corridor': dict(at=(-291.3, 440), to=(-291.3, 400), pitch=-.06),                # Hall 1 covered corridor
    'corridor2': dict(at=(-290.6, 470), to=(-292.4, 463), pitch=-.25),    # its floor and a pillar, close
    'corridor3': dict(at=(-287.6, 452), to=(-292.5, 440), pitch=-.02),               # from outside
    'gate':     dict(at=(-386.2, 435.2), to=(-313, 434), pitch=-.05),
    'court':    dict(at=(-238, 350), to=(-220, 362), pitch=-.16),
    'boundary': dict(at=(-205.8, 436), to=(-203.6, 425), pitch=-.05),
    'backgate': dict(at=(-197, 413), to=(-206, 408), pitch=-.03),
    'outside':  dict(at=(-387.2, 462), to=(-385.2, 440), pitch=-.04),
    'wall':     dict(at=(-240, 441), to=(-262, 428), pitch=-.12),
    'gupta':    dict(at=(-196.5, 456), to=(-211, 448), pitch=-.03),
    'aagate1':  dict(at=(64, 41), to=(54, 32), pitch=-.03),
    'aagate2':  dict(at=(14, 328), to=(8, 314), pitch=-.03),
    'aagate3':  dict(at=(-268, 327), to=(-276, 312), pitch=-.03),
    'aagate4':  dict(at=(-396, 114), to=(-398, 98), pitch=-.03),
    'aagate5':  dict(at=(8, -183), to=(-6, -180), pitch=-.03),
    'aasouth':  dict(at=(-160, 318), to=(-120, 312), pitch=-.04),
    'aashut':   dict(at=(66, 156), to=(54, 148), pitch=-.03),
    'aanorth':  dict(at=(-407, -511), to=(-401, -498), pitch=-.03),
    'h1in': dict(at=(-380, 435), to=(-340, 436), pitch=-.03),
    'h2': dict(at=(-395, 302), to=(-405, 310), pitch=-.03),
    'h3': dict(at=(-393, 549), to=(-404, 557), pitch=-.03),
    'h4': dict(at=(-395, 690), to=(-386, 699), pitch=-.03),
    'h5': dict(at=(-557, 405), to=(-568, 412), pitch=-.03),
    'h7': dict(at=(-573, 759), to=(-584, 767), pitch=-.03),
    'h8': dict(at=(-574, 922), to=(-584, 934), pitch=-.03),
    'h9': dict(at=(-742, 572), to=(-753, 582), pitch=-.03),
    'h10': dict(at=(-742, 789), to=(-752, 798), pitch=-.03),
    'h11': dict(at=(-742, 891), to=(-750, 900), pitch=-.03),
    'h12': dict(at=(-706, 331), to=(-715, 319), pitch=-.03),
    'h13': dict(at=(-816, 394), to=(-826, 380), pitch=-.03),
    'gh1': dict(at=(-163, 594), to=(-171, 606), pitch=-.03),
    'gh6': dict(at=(-10, 976), to=(-18, 964), pitch=-.03),
    'parked':   dict(at=(-180.5, 399), to=(-184, 392), pitch=-.22),
}
WALLS = {                                                          # walls and windows: --views walls
    'front01':  dict(at=(-329, 479.5), to=(-329.5, 491), pitch=.16),              # Hall 1 block, window side, stands like photo 01
    'lawnup':   dict(at=(-353, 480), to=(-353.6, 471), pitch=.26),                # its corridors upstairs, seen from the lawn
    'roofline': dict(at=(-470, 395), to=(-500, 345), pitch=.10),                # Hall 2, against the sky
    'acwall':   dict(at=(45, 90), to=(40, 102), pitch=.20),                     # an academic wall (Faculty Building Annexe)
    'entrance': dict(at=(-399, 308.7), to=(-440, 308.7), pitch=.06),                # into Hall 2
    'block02':  dict(at=(-466, 393), to=(-470, 358), pitch=.05),                # Hall 2 Block E, stands like photo 02
    'block1':   dict(at=(-318, 386), to=(-338, 396), pitch=.10),  
    'beside':   dict(at=(-330, 502.6), to=(-336, 499.4), pitch=.02),            # along a hall wall, for the depth of the windows
    'libglass': dict(at=(-104, 121), to=(-84, 110), pitch=.02),
    'l20win':   dict(at=(-91, 310), to=(-78, 304), pitch=.10),
    'wall08':   dict(at=(-231, 314.9), to=(-237, 312.6), pitch=-.05),            # stands like photo 08
    'gal1':     dict(at=(-334, 482), to=(-322, 491), pitch=.08),                # the corridor side of a Hall 1 block
    'gal2':     dict(at=(-356, 403.0), to=(-320, 402.5), pitch=-.04),           # inside its ground floor corridor, stands like photo 09
    'gal3':     dict(at=(-377, 403.0), to=(-340, 402.6), pitch=-.02),           # the path that leads into it
}
TREES = {                                                          # trees and hall gardens: --views garden
    'canopy':   dict(at=(-586, 176.3), to=(-620, 172.5), pitch=.10),            # under the crowns of 62nd Street, stands like photo 04
    'canopy6':  dict(at=(-392.9, 655), to=(-393.1, 610), pitch=.14, ride=True), # 6th Avenue, on the cycle
    'mango':    dict(at=(-360.5, 422), to=(-369.3, 415.5), pitch=.12),            # a mango in Hall 1, close
    'safeda':   dict(at=(-712, 668), to=(-745, 652), pitch=.20),                # a group of safeda
    'garden1':  dict(at=(-357.3, 436.2), to=(-345, 433.6), pitch=-.03),         # Hall 1 round garden, stands like photo 12
    'garden2':  dict(at=(-404, 312), to=(-414, 324), pitch=-.12),               # front garden of Hall 2
    'garden5':  dict(at=(-584, 407.5), to=(-587, 395), pitch=-.12),               # front garden of Hall 5
}
ANIMALS = {                                                        # animals, held still or in one movement: --views animals
    'dogsleep': dict(at=(-388.9, 427.6), to=(-387.5, 425.2), pitch=-.5, pin="[['dog',-387.6,425.6,{act:'side',pose:'side',h:1.2}],['dog',-387.3,428.2,{act:'curl',pose:'curl',h:.2,coat:2}]]"),
    'puppies':  dict(at=(-328.3, 480.8), to=(-326.4, 478.9), pitch=-.42, pin="[['dog',-326.2,478.6,{pose:'stand',h:.6}],['dog',-326.9,479.3,{pup:true,s:.42,soft:1,h:1.2}],['dog',-326.5,479.7,{pup:true,s:.40,soft:1,coat:2,pose:'bow',h:-2}],['dog',-327.3,479.0,{pup:true,s:.44,soft:1,coat:1,pose:'sit',h:-.6}]]"),
    'quarrel':  dict(at=(-329, 481.3), to=(-326.4, 478.9), pitch=-.26, pin="[['dog',-326.8,478.6,{pose:'rear',h:.95}],['dog',-326.2,479.0,{pose:'threat',h:-2.2,coat:2}]]"),
    'dogtrot':  dict(at=(-328.6, 481), to=(-326.4, 478.9), pitch=-.36, pin="[['dog',-326.4,478.9,{v:2.4,h:-2.4,coat:3,loop:1}]]"),
    'peacock':  dict(at=(-328, 480.9), to=(-325, 478.5), pitch=-.30, pin="[['peacock',-325.5,478.6,{h:.6,pose:'scan',trainK:1}],['peahen',-323.5,480.2,{h:2.2,pose:'peck'}]]"),
    'display':  dict(at=(-330, 482), to=(-325, 478.5), pitch=-.06, season='monsoon', pin="[['peacock',-325.5,478.6,{h:-.95,pose:'display',display:true,trainK:1,shiver:1}],['peahen',-323.9,481,{h:-2,pose:'alert'}]]"),
    'squirrel': dict(at=(-386.1, 444.5), to=(-387.41, 445.58), pitch=-.16, pin="[['squirrel',-387.41,445.58,{trunk:1.35,h:0,pose:'flat',u:-.75}],['squirrel',-387.41,445.58,{trunk:1.25,h:3.14,u:-.25}]]"),
    'flyup':    dict(at=(-330, 482), to=(-326, 478.5), pitch=.02, pin="[['crow',-327.4,479.2,{h:1.6,till:.75,fly:[-318,6,473]}],['crow',-326.4,480.4,{h:1.5,till:.3,fly:[-318,6,478]}],['crow',-325.2,478.2,{h:1.9,till:1.1,fly:[-312,7,474]}],['myna',-325.8,479.6,{h:2.2,till:.5,fly:[-318,7,470]}],['pigeon',-325.0,479.2,{h:2,till:.65,fly:[-316,7,472]}]]"),
    'kites':    dict(at=(-330, 482), to=(-310, 470), pitch=.56, pin="[['kite',-318,475,{y:0,air:1,orb:{r:3,w:.3,a:1,y:10,dx:0,dz:0}}],['kite',-299,463,{y:0,air:1,orb:{r:5,w:-.3,a:3,y:27,dx:0,dz:0}}],['kite',-280,458,{y:0,air:1,orb:{r:8,w:.3,a:5,y:40,dx:0,dz:0}}]]"),
    'monkeys':  dict(at=(-238.7, 483.13), to=(-241.6, 482.8), pitch=-.38, season='winter', pin="[['monkey',-241.6,483.2,{h:.6,pose:'eat'}],['monkey',-242.9,482.9,{h:2.8,pose:'carry',s:.9}]]"),
    'messdoor': dict(at=(-834.26, 871.08), to=(-841.0, 869.2), pitch=-.10, hour=13.2, pin="[['dog',-838.6,868.4,{h:-1.4,pose:'sit'}],['cat',-839.8,871.9,{h:1,pose:'sit'}]]"),
    'leopard':  dict(at=(110, -950), to=(119, -955), pitch=-.03, pin="[['leopard',118,-955,{h:-2.2,pose:'stand'}]]"),
}
PIN = '''v=>{ const A=__api; if(!A.faunaLife) return; if(v.season) A.setSeason(v.season); A.you.third=!v.pin; A.faunaLife.pin(v.pin?eval(v.pin):null); }'''
# cast: who stands where. [walker w, cyclist y or talking group g, which one, metres ahead, metres to the right, heading ahead, heading right, point in the step]
PEOPLE = {                                                         # students close up: --views people
    'group2m':   dict(at=(-199.4, 560), to=(-196.5, 530), pitch=-.05, first=True, look=2.6, cast=[['g', 0, 7, 0, 1, 0, 1.2]]),
    'walkfront': dict(at=(-199.4, 560), to=(-196.5, 530), pitch=-.06, first=True, cast=[['w', 0, 3.2, -.4, -1, 0, .9], ['w', 1, 4.6, .9, -1, 0, 2.6], ['w', 2, 7.5, -.2, -1, 0, 4.1]]),
    'walkback':  dict(at=(-199.4, 560), to=(-196.5, 530), pitch=-.06, first=True, cast=[['w', 0, 3.2, -.4, 1, 0, .9], ['w', 1, 4.6, .9, 1, 0, 2.6], ['w', 2, 7.5, -.2, 1, 0, 4.1]]),
    'cycleside': dict(at=(-186.2, 545), to=(-199, 545), pitch=-.10, first=True, cast=[['y', 0, 7, -2.4, 0, 1, .6], ['y', 1, 7, 1.2, 0, 1, 2.2], ['y', 2, 12, -.6, 0, -1, 3.9], ['w', 3, 13.2, 2.6, 0, 1, 1.5]]),
    'classtime': dict(at=(-199.4, 560), to=(-196.5, 530), pitch=-.06, hour=8.8, cast=[['w', i, 5 + i * 2.7, (i % 3 - 1) * 1.1, i % 2 * 2 - 1, 0, i * 1.7] for i in range(12)] + [['y', i, 7 + i * 4.3, (i % 2 - .5) * 2.4, 1 - i % 2 * 2, 0, i * 1.3] for i in range(8)]),
    'guard1':    dict(at=(-382.3, 437.3), to=(-382.7, 440.7), pitch=-.12, first=True),                 # the guard at the desk inside the front gate of Hall 1
    'guard1b':   dict(at=(-381.2, 433.6), to=(-383.5, 430.9), pitch=-.10, first=True),                 # and the one across the drive
    'guard2':    dict(at=(-406.9, 304.6), to=(-404.4, 303.7), pitch=-.08, first=True),                 # Hall 2, at the window of the guard room
    'lampnight': dict(at=(-387.2, 462), to=(-385.2, 440), pitch=-.04, hour=20.5, cast=[['w', 0, 5, -.5, -1, 0, .9], ['w', 1, 9, .8, 1, 0, 2.6], ['w', 2, 13, 0, -1, 0, 4.1], ['y', 0, 16, 1.5, -1, 0, .6]]),
}
SPORT = {                                                          # games, shops and traffic: --views sport
    'cricket1': dict(at=(-240, 348), to=(-222, 362), pitch=-.10, hour=17.6),                 # cricket on the Hall 1 court
    'volley':   dict(at=(-499, 221), to=(-485, 230), pitch=-.08, hour=17.6),                 # a hall volleyball court
    'stadium':  dict(at=(-143, 470), to=(-110, 474), pitch=-.06, hour=17.6),                 # the stadium from the track
    'bball':    dict(at=(-189, 513), to=(-172, 528), pitch=-.08, hour=17.6),                 # a stadium basketball court
    'mtmarket': dict(at=(-404, 136), to=(-417, 129), pitch=-.04, hour=17.6),
    'shake':    dict(at=(-198, 453), to=(-213, 449), pitch=-.04, hour=17.6),                 # Gupta Shake
    'canteen':  dict(at=(-353, 436.5), to=(-338, 434), pitch=-.03, hour=17.6),               # the Hall 1 canteen
    'mainroad': dict(at=(-196.6, 585), to=(-196.2, 540), pitch=-.05, hour=17.6),             # a main road with traffic
}
MOODS = {'sunset': (17.35, 'clear'), 'fog': (8, 'fog'), 'rain': (11, 'rain'), 'night': (20.5, 'clear')}
MOOD_VIEWS = ['hall1', 'cycling', 'cars', 'corridor', 'canopy', 'garden1']

CLOCK = '''(()=>{ const t0=Date.UTC(2027,0,1,3,30), n=()=>t0+performance.now(), D=Date; const F=function(...a){ return a.length?new D(...a):new D(n()); };
  F.prototype=D.prototype; F.UTC=D.UTC; F.parse=D.parse; F.now=n; window.Date=F; let s=7; Math.random=()=>{ s=(s*16807)%2147483647; return s/2147483647; }; })();'''   # always 1 January 2027, 9 AM in Kanpur
GO = '''v=>{ const A=__api, w=A.wk, y=A.you; document.body.classList.toggle('shots',true);
  if(y.ride!==!!v.ride){ if(v.ride){ w.x=y.bike.x; w.z=y.bike.z; } y.sp=0; A.useBike(); }
  w.x=v.at[0]; w.z=v.at[1]; w.yaw=Math.atan2(-(v.to[0]-w.x),-(v.to[1]-w.z)); w.pitch=v.pitch; y.h=w.yaw+Math.PI; w.vx=w.vz=0; w.keys={};
  if(v.group) A.crowd.G.slice(0,3).forEach((g,i)=>{ g.pi=995; g.s=[6,2,10][i]; g.dir=1; g.n=[4,2,3][i]; g.kx=null; });
  y.third=!v.first; if(v.hour) A.setTime(v.hour); A.controls.target.set(w.x,A.controls.target.y,w.z); const c=A.crowd, f=[-Math.sin(w.yaw),-Math.cos(w.yaw)], r=[-f[1],f[0]], set=[];      // the rest: people placed by hand and then held still
  if(!c._s){ c._s=c.step; c.step=(dt,u)=>{ if(c._hold>0) c._hold--; else { dt=0; if(c._after){ c._after(); c._after=null; } } return c._s(dt,u); }; } c._hold=v.cast||v.look?6:1e9; c._after=null;
  const near=(net,x,z)=>{ let b=null; net.polys.forEach((p,pi)=>{ for(let i=0;i<p.pts.length-1;i++){ const a=p.pts[i], q=p.pts[i+1], L=p.cum[i+1]-p.cum[i]||1, t=Math.max(0,Math.min(1,((x-a[0])*(q[0]-a[0])+(z-a[1])*(q[1]-a[1]))/L/L)), d=Math.hypot(a[0]+(q[0]-a[0])*t-x,a[1]+(q[1]-a[1])*t-z); if(!b||d<b.d) b={d,pi,s:p.cum[i]+L*t,ux:(q[0]-a[0])/L,uz:(q[1]-a[1])/L}; } }); return b; };
  for(const [k,i,ah,lat,hf,hr,ph] of v.cast||[]){ const a=(k==='w'?c.W.filter(q=>!q.pal):k==='g'?c.G:c.Y)[i], b=near(a.net,w.x+f[0]*ah+r[0]*lat,w.z+f[1]*ah+r[1]*lat); a.pi=b.pi; a.s=b.s; a.seg=0; if(k==='g'){ a.n=4; a.kx=null; } a.dir=b.ux*(f[0]*hf+r[0]*hr)+b.uz*(f[1]*hf+r[1]*hr)>=0?1:-1; a.x=1e6; a.h=null; a.v1=a.v1||a.v0; a.v=a.v0=0; a.same=1; set.push([a,ph]); }
  c._after=()=>{ for(const [a,ph] of set){ a.ph=ph; a.v=a.v0=a.v1; } if(v.look){ const g=c.G[0], d=Math.hypot(g.x-w.x,g.z-w.z); w.x=g.x+(w.x-g.x)/d*v.look; w.z=g.z+(w.z-g.z)/d*v.look; w.yaw=Math.atan2(w.x-g.x,w.z-g.z); } }; }'''
SOFT = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']      # draw without a graphics chip
FPS = '''ms=>new Promise(r=>{ let n=0,t0=0,l=0,bad=0; const f=t=>{ if(!t0) t0=t; else { n++; if(t-l>34) bad++; } l=t; if(t-t0<ms) requestAnimationFrame(f); else r([n*1000/(t-t0),bad]); }; requestAnimationFrame(f); })'''

# thousands of triangles and the number of draw calls in one frame: with the shadows redrawn, and without
TRIS = '''()=>new Promise(r=>{ const R=__api.renderer, I=R.info.render, o=[]; R.info.autoReset=false; let k=0; const f=()=>{ if(k) o.push(Math.round(I.triangles/1000),I.calls); if(k===2){ R.info.autoReset=true; r(o); return; } R.info.reset(); if(k===0) R.shadowMap.needsUpdate=true; k++; requestAnimationFrame(f); }; requestAnimationFrame(f); })'''

def numbers(path):
    im = Image.open(path).convert('RGB'); n = im.width * im.height
    h = im.convert('L').histogram()
    small = im.resize((im.width // 2, im.height // 2), Image.NEAREST); white = sum(c for c, p in small.getcolors(1 << 24) if min(p) >= 250) / (small.width * small.height)
    def pct(q):
        s = 0
        for i, v in enumerate(h):
            s += v
            if s >= q * n: return i / 255
    return dict(bright=sum(i * v for i, v in enumerate(h)) / n / 255, white=white * 100, dark=sum(h[:51]) / n * 100, p5=pct(.05), p95=pct(.95))

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--out', default='now'); ap.add_argument('--root', default=str(HERE.parent)); ap.add_argument('--only', choices=['day', 'mood'])
    ap.add_argument('--views', default=''); ap.add_argument('--uncapped', action='store_true'); ap.add_argument('--secs', type=float, default=2); ap.add_argument('--quick', action='store_true'); ap.add_argument('--season', default=''); ap.add_argument('--browser', default=''); ap.add_argument('--three', default=''); ap.add_argument('--frames', type=int, default=0); a = ap.parse_args()
    out = HERE / 'shots' / a.out; out.mkdir(parents=True, exist_ok=True); pick = [w for v in a.views.split(',') if v for w in (GROUND if v == 'ground' else WALLS if v == 'walls' else TREES if v == 'garden' else SPORT if v == 'sport' else PEOPLE if v == 'people' else ANIMALS if v == 'animals' else VIEWS if v == 'main' else [v])] or list(VIEWS)
    class H(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *q): pass
        def end_headers(self): self.send_header('Cache-Control', 'no-store'); super().end_headers()
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=a.root)); threading.Thread(target=srv.serve_forever, daemon=True).start()
    flags = ['--disable-backgrounding-occluded-windows', '--disable-renderer-backgrounding', '--window-position=0,0'] + (['--disable-frame-rate-limit', '--disable-gpu-vsync'] if a.uncapped else [])
    rows = []; errors = []; T = time.time()
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=a.browser, args=flags + SOFT) if a.browser else p.chromium.launch(channel='chrome', headless=False, args=flags); pg = b.new_page(viewport=dict(width=1366, height=768)); pg.add_init_script(CLOCK)
        if a.three: pg.route('https://cdn.jsdelivr.net/npm/three@0.160.0/**', lambda r: r.fulfill(path=str(pathlib.Path(a.three) / r.request.url.split('three@0.160.0/')[1]), content_type='text/javascript', headers={'Access-Control-Allow-Origin': '*'}))
        pg.on('console', lambda m: errors.append(m.text) if m.type == 'error' and 'favicon' not in (m.location or {}).get('url', '') else None); pg.on('pageerror', lambda e: errors.append(str(e)))
        pg.goto(f'http://127.0.0.1:{srv.server_port}/?lite=0'); pg.wait_for_function("window.__ready || /went wrong/.test(document.getElementById('lmsg')?.textContent)", timeout=60000)
        if not pg.evaluate('!!window.__ready'): b.close(); raise SystemExit('the game did not start: ' + ' | '.join(errors))
        print(f'loaded in {time.time()-T:.0f} s')
        pg.add_style_tag(content='body.shots>*:not(#c):not(#vig){visibility:hidden!important}')
        if a.uncapped or a.browser: pg.evaluate("Object.defineProperty(__api.sharp,'t',{get:()=>0,set(){}})" + ("; __api.sharp.k=1; __api.renderer.setPixelRatio(devicePixelRatio)" if a.browser else ''))      # hold the sharpness at 1, so that two runs draw the same number of pixels
        def shot(name, settle=1500, secs=a.secs):
            if a.quick: settle, secs = 450, .2
            pg.wait_for_timeout(settle); a.frames and pg.evaluate('n=>new Promise(r=>{ const f=()=>n-->0?requestAnimationFrame(f):r(); f(); })', a.frames); fps, bad = pg.evaluate(FPS, secs * 1000); k = pg.evaluate('__api.sharp.k'); r = dict(view=name, fps=round(fps, 1), slow=bad, k=k, lite=pg.evaluate('__api.lite()')); t = pg.evaluate(TRIS); r.update(tris=t[2], calls=t[3], tris_sh=t[0], calls_sh=t[1])
            if not a.uncapped: f = out / f'{name}.png'; pg.screenshot(path=str(f)); r.update({q: round(v, 3) for q, v in numbers(f).items()})
            rows.append(r); print('  '.join(f'{q} {v}' for q, v in r.items()), flush=True)
        if a.season: pg.evaluate('s=>__api.setSeason(s)', a.season)
        if a.only != 'mood':
            pg.evaluate('__api.setTime(9)')
            if 'start' in pick: shot('start', 2500)
        pg.evaluate("document.getElementById('goPlay').click()"); pg.wait_for_timeout(300)
        if a.only != 'mood':
            for v in pick:
                if v in ANIMALS: pg.evaluate(GO, ANIMALS[v]); pg.wait_for_timeout(1200); pg.evaluate(PIN, ANIMALS[v]); shot(v, int(ANIMALS[v].get('wait', 1.2) * 1000)); pg.evaluate(PIN, {}); continue
                if (q := VIEWS.get(v) or GROUND.get(v) or WALLS.get(v) or TREES.get(v) or PEOPLE.get(v) or SPORT.get(v) or EXTRA.get(v)): pg.evaluate(GO, q); shot(v); q.get('hour') and pg.evaluate('__api.setTime(9)')
        if a.only != 'day' and not a.uncapped:
            for m, (h, w) in MOODS.items():
                pg.evaluate('([h,w])=>{ __api.setTime(h); __api.setWeather(w); }', [h, w])
                for v in MOOD_VIEWS:
                    if v in pick: pg.evaluate(GO, VIEWS.get(v) or WALLS.get(v) or TREES.get(v) or EXTRA[v]); shot(f'{v}-{m}', 1200, 1)
        b.close()
    (out / 'numbers.json').write_text(json.dumps(rows, indent=1)); day = [r for r in rows if '-' not in r['view'] and 'bright' in r]
    if day: print(f"day average: bright {sum(r['bright'] for r in day)/len(day):.3f}  fps {sum(r['fps'] for r in day)/len(day):.1f}  k {sum(r['k'] for r in day)/len(day):.2f}")
    if rows: print(f"all {len(rows)} views: fps {sum(r['fps'] for r in rows)/len(rows):.1f}  k {sum(r['k'] for r in rows)/len(rows):.2f}  tris {sum(r['tris'] for r in rows)/len(rows):.0f}k  with shadows {sum(r['tris_sh'] for r in rows)/len(rows):.0f}k")
    print('console errors:', errors or 'none'); print(f'{time.time()-T:.0f} s, pictures in {out}')

if __name__ == '__main__': main()
