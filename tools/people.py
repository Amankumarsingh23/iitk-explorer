"""Pictures of the line-up: the same 16 people in plain light, from the front, the side and the back, walking and cycling.

  python tools/people.py --out lineup                 five sheets in tools/shots/lineup/: front, side, back, walk, cycle
  python tools/people.py --out x --rows front,back    only some rows
  python tools/people.py --out x --hour 21 --weather rain --season monsoon      what they wear at another time
  python tools/people.py --out x --same                also checks that nobody changes when the hour, the rain or the crowd size changes
  python tools/people.py --out x --browser /path/to/chrome --three ../three-0.160.0/package      without Google Chrome or a graphics chip

The line-up is the game opened with ?people=1 (js/explore/lineup.js). Needs the same as tools/views.py."""
import argparse, functools, http.server, json, pathlib, threading
from PIL import Image
from playwright.sync_api import sync_playwright
import views

HERE = pathlib.Path(__file__).resolve().parent
WAIT = 'n=>new Promise(r=>{ const f=()=>n-->0?requestAnimationFrame(f):r(); f(); })'
# who is who in the normal game, whatever copy draws them: taken before and after the hour, the weather and the crowd size change
WHO = '''()=>{ const c=__api.crowd; return c.who?c.who():null; }'''

def pair(l, r):
    s = Image.new('RGB', (l.width, l.height // 2)); s.paste(l.resize((l.width // 2, l.height // 2)), (0, 0)); s.paste(r.resize((l.width // 2, l.height // 2)), (l.width // 2, 0)); return s

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--out', default='lineup'); ap.add_argument('--root', default=str(HERE.parent)); ap.add_argument('--rows', default='front,side,back,walk,cycle')
    ap.add_argument('--hour', type=float, default=0); ap.add_argument('--weather', default=''); ap.add_argument('--season', default=''); ap.add_argument('--same', action='store_true')
    ap.add_argument('--close', default='', help='also close pictures of these people, four at a time: 0,4,8,12'); ap.add_argument('--sport', action='store_true', help='the sixteen sport outfits instead of everyday clothes'); ap.add_argument('--strips', default='', help='eight moments of an action: BOWL,DRIVE,HIGH,SPIKE,SHOOT, with :who and :turn as in BOWL:4:0'); ap.add_argument('--browser', default=''); ap.add_argument('--three', default=''); ap.add_argument('--frames', type=int, default=8); a = ap.parse_args()
    out = HERE / 'shots' / a.out; out.mkdir(parents=True, exist_ok=True); errors = []
    class H(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *q): pass
        def end_headers(self): self.send_header('Cache-Control', 'no-store'); super().end_headers()
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=a.root)); threading.Thread(target=srv.serve_forever, daemon=True).start()
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=a.browser, args=views.SOFT) if a.browser else p.chromium.launch(channel='chrome', headless=False)
        def page(url, w, h):
            pg = b.new_page(viewport=dict(width=w, height=h)); pg.add_init_script(views.CLOCK)
            if a.three: pg.route('https://cdn.jsdelivr.net/npm/three@0.160.0/**', lambda r: r.fulfill(path=str(pathlib.Path(a.three) / r.request.url.split('three@0.160.0/')[1]), content_type='text/javascript', headers={'Access-Control-Allow-Origin': '*'}))
            pg.on('console', lambda m: errors.append(m.text) if m.type == 'error' and 'favicon' not in (m.location or {}).get('url', '') and 'ERR_' not in m.text else None); pg.on('pageerror', lambda e: errors.append(str(e)))
            pg.goto(f'http://127.0.0.1:{srv.server_port}/{url}'); pg.wait_for_function('window.__ready', timeout=90000)
            pg.add_style_tag(content='body.shots>*:not(#c):not(#vig){visibility:hidden!important}'); pg.evaluate("document.body.classList.add('shots'); __api.sharp.k=1; __api.renderer.setPixelRatio(devicePixelRatio); Object.defineProperty(__api.sharp,'t',{get:()=>0,set(){}}); document.getElementById('goPlay').click()")
            return pg
        pg = page('?people=1&lite=0', 1600, 560); pg.evaluate(WAIT, 3)
        if a.season: pg.evaluate('s=>__api.setSeason(s)', a.season)
        if a.hour: pg.evaluate('h=>__api.setTime(h)', a.hour)
        if a.weather: pg.evaluate('w=>__api.setWeather(w)', a.weather)
        if a.sport: pg.evaluate('__people.sport(true)')
        for q in [q for q in a.strips.split(',') if q]:
            c, who, turn = (q.split(':') + ['3', '1.5708'])[:3]; pg.evaluate('([c,w,t])=>__people.strip(c,+w,+t)', [c, who, turn]); pg.evaluate(WAIT, a.frames); pg.screenshot(path=str(out / f'strip-{c}.png')); print('saved', out / f'strip-{c}.png', flush=True)
        if a.strips: pg.evaluate("__people.show('front',0,16)")
        for row in a.rows.split(','):
            n = 4 if row == 'cycle' else 8; strips = []
            for i0 in range(0, 16, n):
                pg.evaluate('([r,i,n])=>__people.show(r,i,n)', [row, i0, n]); pg.evaluate(WAIT, a.frames); f = out / f'_{row}{i0}.png'; pg.screenshot(path=str(f)); strips.append(Image.open(f).convert('RGB')); f.unlink()
            if row == 'cycle': strips = [pair(strips[k], strips[k + 1]) for k in (0, 2)]
            sheet = Image.new('RGB', (strips[0].width, sum(s.height for s in strips))); y = 0
            for s in strips: sheet.paste(s, (0, y)); y += s.height
            sheet.save(out / f'{row}.png'); print('saved', out / f'{row}.png', flush=True)
        for i0 in [int(q) for q in a.close.split(',') if q]:
            for row in a.rows.split(','):
                pg.evaluate('([r,i,n])=>__people.show(r,i,n)', [row, i0, 2 if row == 'cycle' else 4]); pg.evaluate(WAIT, a.frames); pg.screenshot(path=str(out / f'close-{row}-{i0}.png'))
        t = pg.evaluate('(()=>{ const I=__api.renderer.info.render; return [I.triangles,I.calls]; })()'); print('line-up frame:', t[0], 'triangles,', t[1], 'draw calls')
        pg.close()
        if a.same:      # the normal game: note who everyone is, change the hour, the rain and the season's crowd, and compare
            pg = page('?lite=0', 800, 450); pg.evaluate(WAIT, 6); before = pg.evaluate(WHO)
            if before is None: print('same people: this version of the game cannot tell who is who (crowd.who is missing)')
            else:
                bad = sum(v['drawn'] != v['own'] for v in before.values()); sizes = [len(before)]; checked = len(before)
                for h, w in [(2, 'clear'), (8.7, 'rain'), (13, 'clear'), (21, 'fog'), (9, 'clear')]:
                    pg.evaluate('([h,w])=>{ __api.setTime(h); __api.setWeather(w); }', [h, w]); pg.evaluate(WAIT, 6); now = pg.evaluate(WHO); sizes.append(len(now)); checked += len(now)
                    bad += sum(v['drawn'] != v['own'] for v in now.values()) + sum(k in before and before[k]['own'] != v['own'] for k, v in now.items())      # a copy shows another person's look, or somebody changed without leaving
                print(f'same people: crowd sizes {sizes}, {checked} looks checked, {bad} wrong')
            pg.close()
        b.close()
    print('console errors:', errors or 'none')

if __name__ == '__main__': main()
