"""The workshop behind tools/fauna.py: blended volumes -> one skin, tubes, feathers, weights, soft shade, three sizes, one small file."""
import json, struct, numpy as np
import fast_simplification
from skimage.measure import marching_cubes

V = lambda *a: np.array(a, float)
unit = lambda v: v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-12)
FUR, EYE, HORN, EAR, PLUME, NECK, BAR, TRAIN, BARE = range(9)          # what a point is made of; the shader in js/explore/fauna.js uses the same numbers
CH_NONE, CH_WING, CH_TAIL, CH_TRAIN, CH_EAR = range(5)                 # which slider turns a feather round its quill
ALWAYS, FOLDED, OPEN = range(3)                                        # wing pieces that only show on a closed or an open wing

class Body:
    def __init__(s, name, bones):                                       # bones: [(name, parent, (x, y, z))], parents first
        s.name = name; s.bones = bones; s.ix = {b[0]: i for i, b in enumerate(bones)}; s.pr = []; s.extra = []
    def head(s, n): return V(*s.bones[s.ix[n]][2])
    # a cone with round ends from a to b. sc squeezes it along x, y, z
    def cone(s, a, b, ra, rb, bone, k=.02, sc=(1, 1, 1), tag='', mirror=False, grp='body'):
        s.pr.append(dict(a=V(*a), b=V(*b), ra=ra, rb=rb, bone=s.ix[bone], k=k, sc=V(*sc), tag=tag or bone, grp=grp))
        if mirror: f = V(-1, 1, 1); s.pr.append(dict(a=V(*a) * f, b=V(*b) * f, ra=ra, rb=rb, bone=s.ix[bone[:-1] + 'R' if bone[-1] == 'L' else bone], k=k, sc=V(*sc), tag=tag or bone, grp=grp + 'R' if grp != 'body' else grp))
    def ball(s, a, r, bone, k=.02, **q): s.cone(a, np.array(a, float) + [0, 1e-5, 0], r, r, bone, k, **q)
    @staticmethod
    def _one(q, P):
        p = (P - q['a']) / q['sc']; ba = (q['b'] - q['a']) / q['sc']; m = q['sc'].min(); r1, r2 = q['ra'] / m, q['rb'] / m
        r1, r2 = q['ra'], q['rb']; l2 = ba @ ba; rr = r1 - r2; a2 = l2 - rr * rr
        if a2 <= 1e-12: return (np.linalg.norm(p, axis=1) - r1) * m
        il2 = 1 / l2; y = p @ ba; z = y - l2; x2 = ((p * l2 - np.outer(y, ba)) ** 2).sum(1); y2 = y * y * l2; z2 = z * z * l2
        kk = np.sign(rr) * rr * rr * x2; out = (np.sqrt(x2 * a2 * il2) + y * rr) * il2 - r1
        c1 = np.sign(z) * a2 * z2 > kk; c2 = np.sign(y) * a2 * y2 < kk
        out = np.where(c2, np.sqrt(x2 + y2) * il2 - r1, out); out = np.where(c1, np.sqrt(x2 + z2) * il2 - r2, out); return out * m
    def each(s, P): return np.stack([s._one(q, P) for q in s.pr])
    def sdf(s, P, D=None):
        D = s.each(P) if D is None else D; gs = {}
        for q, d in zip(s.pr, D):                                       # blend inside a group first, then the groups with each other
            g = q['grp']
            if g not in gs: gs[g] = d
            else: k = q['k']; h = np.maximum(k - np.abs(gs[g] - d), 0) / k; gs[g] = np.minimum(gs[g], d) - h * h * h * k / 6
        out = None
        for g, d in gs.items():
            if out is None: out = d
            else: k = s.join; h = np.maximum(k - np.abs(out - d), 0) / k; out = np.minimum(out, d) - h * h * h * k / 6
        return out
    join = .03
    def grad(s, P, e):
        g = np.stack([s.sdf(P + d) - s.sdf(P - d) for d in np.eye(3) * e], 1); return unit(g)
    def onto(s, P, e, n=3):
        P = P.copy()
        for _ in range(n): P -= s.grad(P, e) * s.sdf(P)[:, None]
        return P
    def skin(s, res, targets, sigma, paint, smooth=None):               # paint(P, N, tag weights) -> rgb, part
        lo = np.min([np.minimum(q['a'], q['b']) - max(q['ra'], q['rb']) * q['sc'].max() for q in s.pr], 0) - 3 * res; hi = np.max([np.maximum(q['a'], q['b']) + max(q['ra'], q['rb']) * q['sc'].max() for q in s.pr], 0) + 3 * res
        ax = [np.arange(lo[i], hi[i], res) for i in range(3)]; vol = np.empty([len(a) for a in ax], np.float32); yz = np.stack(np.meshgrid(ax[1], ax[2], indexing='ij'), -1).reshape(-1, 2)
        for i, x in enumerate(ax[0]): vol[i] = s.sdf(np.c_[np.full(len(yz), x), yz]).reshape(vol.shape[1:])
        v, f, _, _ = marching_cubes(vol, 0); v = v * res + lo; out = []
        for t in targets:
            a, b = (v.astype(np.float32), f.astype(np.int32))
            g = 3
            while len(b) > t * 1.15 and g < 9: a, b = fast_simplification.simplify(a, b, target_count=t, agg=g); g += 2
            a = a.astype(float)
            a = s.onto(a, res * .3, 2 if t > 900 else 1); N = s.grad(a, res * .5)
            tri = a[b]; n = np.cross(tri[:, 1] - tri[:, 0], tri[:, 2] - tri[:, 0]); keep = np.linalg.norm(n, axis=1) > 1e-12; b = b[keep]; n = n[keep]
            flip = (n * N[b].sum(1)).sum(1) < 0; b[flip] = b[flip][:, ::-1]
            D = s.each(a); E = np.exp(-(D - D.min(0)) / sigma); W = np.zeros((len(a), len(s.bones)))
            for q, e in zip(s.pr, E): W[:, q['bone']] += e
            tags = {}
            for q, e in zip(s.pr, E): tags[q['tag']] = tags.get(q['tag'], 0) + e / E.sum(0)
            axd = sum(unit(q['b'] - q['a'])[None] * e[:, None] for q, e in zip(s.pr, E)); axd = unit(axd - N * (axd * N).sum(1, keepdims=True))
            rgb, part, uv = paint(a, N, tags); out.append(dict(p=a, n=N, t=axd, w=W, c=rgb, part=part, uv=uv, ao=s.shade(a, N, res), f=b, ch=np.zeros(len(a), int), vis=np.zeros(len(a), int), card=np.zeros(len(a), int), q=np.zeros((len(a), 4))))
        return out
    def shade(s, P, N, res):                                            # how much sky a point sees past the rest of the body
        rnd = np.random.default_rng(1).normal(size=(28, 3)); rnd = unit(rnd); size = np.ptp(P, 0).max(); acc = np.zeros(len(P))
        for d in rnd:
            dd = np.where((N @ d)[:, None] < 0, -d, d); dd = unit(dd + N * .25); vis = np.ones(len(P))
            for h in (.03, .07, .13, .22): vis = np.minimum(vis, np.clip(s.sdf(P + N * res * .6 + dd * h * size) / (h * size * .30), 0, 1))
            acc += vis * (.72 + .28 * dd[:, 1])
        return np.clip(acc / len(rnd) / .78, 0, 1)

def merge(ms):
    o = 0; F = []
    for m in ms: F.append(m['f'] + o); o += len(m['p'])
    return {k: (np.concatenate(F) if k == 'f' else np.concatenate([m[k] for m in ms])) for k in ms[0]}
def piece(body, p, n, f, c, part, w=None, bone=None, uv=None, ao=1., ch=0, vis=0, q=None, t=None, card=0):
    m = len(p); p = np.asarray(p, float); W = np.zeros((m, len(body.bones))) if w is None else w
    if bone is not None: W[:, body.ix[bone]] = 1
    full = lambda a, d: np.broadcast_to(np.asarray(a, d), (m,)).copy()
    return dict(p=p, n=unit(np.asarray(n, float)), t=np.tile(V(0, 0, -1), (m, 1)) if t is None else t, w=W, c=np.broadcast_to(np.asarray(c, float), (m, 3)).copy(), part=full(part, int), uv=np.zeros((m, 2)) if uv is None else np.asarray(uv, float), ao=full(ao, float), f=np.asarray(f, int).reshape(-1, 3), ch=full(ch, int), vis=full(vis, int), card=full(card, int), q=np.zeros((m, 4)) if q is None else np.broadcast_to(np.asarray(q, float), (m, 4)).copy())
def flip(body, m):                                                      # the same piece on the other side
    r = {k: v.copy() for k, v in m.items()}
    for k in ('p', 'n', 't'): r[k][:, 0] *= -1
    r['q'][:, 0] *= -1; r['q'][:, 3] *= -1; r['f'] = r['f'][:, ::-1]; W = np.zeros_like(m['w'])
    for i, b in enumerate(body.bones): n = b[0]; W[:, body.ix[n[:-1] + 'R'] if n.endswith('L') and n[:-1] + 'R' in body.ix else i] += m['w'][:, i]
    r['w'] = W; return r
def sphere(body, c, r, bone, col, part, seg=10, **k):
    p = []; f = []; rows = max(4, seg * 2 // 3)
    for i in range(rows + 1):
        for j in range(seg): a = np.pi * i / rows; b = 2 * np.pi * j / seg; p.append([np.sin(a) * np.cos(b), np.cos(a), np.sin(a) * np.sin(b)])
    for i in range(rows):
        for j in range(seg): a, b, c0, d = i * seg + j, i * seg + (j + 1) % seg, (i + 1) * seg + j, (i + 1) * seg + (j + 1) % seg; f += [[a, b, c0], [b, d, c0]]
    p = np.array(p); return piece(body, V(*c) + p * r, p, f, col, part, bone=bone, **k)
# rings = [(centre, half width, half height, {bone: weight})]; a closed tube through them
def tube(body, rings, seg, col, part, up=(0, 1, 0), **k):
    P = []; N = []; Wt = np.zeros((len(rings) * seg, len(body.bones))); F = []; C = [V(*r[0]) for r in rings]
    for i, (c, a, b, w) in enumerate(rings):
        d = unit(C[min(i + 1, len(C) - 1)] - C[max(0, i - 1)]); u0 = V(*up); 
        if abs(d @ u0) > .95: u0 = V(0, 0, 1)
        x = unit(np.cross(u0, d)); y = np.cross(d, x); j0 = len(P)
        for j in range(seg): q = 2 * np.pi * j / seg; P.append(C[i] + x * np.cos(q) * a + y * np.sin(q) * b); N.append(x * np.cos(q) * b + y * np.sin(q) * a + 1e-9 * y)
        for n, v in w.items(): Wt[j0:j0 + seg, body.ix[n]] = v
        if i:
            for j in range(seg): A, B = j0 - seg + j, j0 - seg + (j + 1) % seg; F += [[A, B, A + seg], [B, B + seg, A + seg]]
    F += [[len(P) - seg, len(P) - seg + j, len(P) - seg + j + 1] for j in range(1, seg - 1)]; c = np.asarray(col, float); c = np.repeat(c, seg, 0) if c.ndim == 2 else c
    return piece(body, P, N, F, c, part, w=Wt, **k)
# one feather: a strip from the quill along d, flat side towards n. cell = (u0, v0, u1, v1) in the feather picture, v runs from quill to tip
def feather(body, base, d, n, L, w, cell, col, bones, part=PLUME, segs=2, droop=0., cup=0., ch=0, phi=0., vis=0, ao=(.55, 1.), quill=None, eye=0):
    d = unit(V(*d)); n = V(*n); n = unit(n - d * (n @ d)); s = np.cross(n, d); base = V(*base); P = []; N = []; U = []; A = []; F = []; W = np.zeros(((segs + 1) * 2, len(body.bones)))
    e0 = 1 - eye * w / L; ts = [(i / (segs - 1) * e0, i / (segs - 1) * (1 - eye)) for i in range(segs)] + [(1, 1)] if eye else [(i / segs, i / segs) for i in range(segs + 1)]      # eye: the top part of the picture keeps its true shape, only the thread below it is long
    for i, (t, v) in enumerate(ts):
        c = base + d * L * t - n * L * droop * t * t
        for j in (-1, 1): P.append(c + s * j * w / 2 - n * cup * w); N.append(n + s * j * .25 + d * droop * 2 * t); U.append([cell[0] if j < 0 else cell[2], cell[1] + (cell[3] - cell[1]) * v]); A.append(ao[0] + (ao[1] - ao[0]) * t)
        bw = bones(t, c) if callable(bones) else bones
        for b, v in bw.items(): W[i * 2:i * 2 + 2, body.ix[b]] = v
        if i: a = i * 2 - 2; F += [[a, a + 1, a + 2], [a + 1, a + 3, a + 2]]
    return piece(body, P, N, F, col, part, w=W, uv=U, ao=A, ch=ch, vis=vis, card=1, q=[*(base if quill is None else quill), phi], t=np.tile(d, (len(P), 1)))

def save(path, body, lods, info):
    """header length, header (JSON), then for each size: positions, quills, uv, normals, fur direction, bones, weights, colours, info, triangles"""
    out = b''; L = []; lo = np.min([l['p'].min(0) for l in lods], 0); hi = np.max([l['p'].max(0) for l in lods], 0); size = (hi - lo).max()
    i8 = lambda a: np.c_[np.round(np.clip(a, -1, 1) * 127), np.zeros(len(a))].astype(np.int8).tobytes()
    for l in lods:
        W = l['w']; o = np.argsort(-W, 1)[:, :4]; w = np.take_along_axis(W, o, 1); w = w / w.sum(1, keepdims=True); wi = np.round(w * 255).astype(int); wi[:, 0] += 255 - wi.sum(1)
        n = len(l['p']); assert n < 65536; at = len(out)
        out += np.c_[np.round((l['p'] - lo) / size * 65535), np.zeros(n)].astype('<u2').tobytes()
        qq = np.round((l['q'][:, :3] - lo) / size * 65535).clip(0, 65535); qq[l['ch'] == 0] = 0
        out += np.c_[qq, np.round(np.clip(l['q'][:, 3], -3.9, 3.9) * 8192 + 32768)].astype('<u2').tobytes() + np.round(np.clip(l['uv'] + 1, 0, 7.9) * 8192).astype('<u2').tobytes() + i8(l['n']) + i8(l['t']) + o.astype('u1').tobytes() + wi.astype('u1').tobytes()
        out += np.c_[np.round(np.clip(l['c'], 0, 1) * 255), np.round(l['ao'] * 255)].astype('u1').tobytes() + np.c_[l['part'], l['ch'], l['vis'], l['card']].astype('u1').tobytes()
        out += l['f'].astype('<u2').tobytes(); out += b'\0' * (-len(out) % 4); L.append(dict(at=at, n=n, tri=len(l['f']), skin=int(l.get('skin', 0))))
    h = json.dumps(dict(name=body.name, lo=lo.round(5).tolist(), size=round(float(size), 6), bones=[[n, body.ix[p] if p else -1, [round(float(c), 5) for c in h]] for n, p, h in body.bones], lods=L, **info), separators=(',', ':')).encode(); h += b' ' * (-len(h) % 4)
    open(path, 'wb').write(struct.pack('<I', len(h)) + h + out); return len(h) + len(out) + 4, [l['tri'] for l in L], [l['n'] for l in L]
