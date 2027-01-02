"""Builds the animals of the game: assets/fauna/<name>.bin. Only needed when a body changes; the game loads the finished files.

  python tools/fauna.py                 all of them, about a minute
  python tools/fauna.py dog peacock     only some

Needs: pip install numpy scikit-image fast-simplification. Everything here is our own work: no scans, no pictures, no downloaded models.
Sizes in metres, z is forward, y up, x to the animal's left. The body stands on y = 0 with straight, level spine; the game bends it."""
import pathlib, sys
from multiprocessing import Pool
from fauna_kit import *

OUT = pathlib.Path(__file__).resolve().parent.parent / 'assets' / 'fauna'
hexc = lambda h: V(*[int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)])
mixc = lambda a, b, t: a + (b - a) * np.asarray(t)[..., None]
ss = lambda x, a, b: (lambda t: t * t * (3 - 2 * t))(np.clip((np.asarray(x, float) - a) / (b - a), 0, 1))
def noise(P, f):                                                        # soft, even noise in space
    p = P * f; return (np.sin(p[:, 0] * 1.7 + p[:, 1] * 2.3 + np.sin(p[:, 2] * 1.9)) + np.sin(p[:, 2] * 2.1 - p[:, 0] * 1.3 + np.sin(p[:, 1] * 2.7 + 1)) + np.sin(p[:, 1] * 1.9 + p[:, 2] * 1.1 + 2)) / 3

# ---------------------------------------------------------------- four legs
def quad(name, J, shape, lod, res, sigma, paint, info, ears, eyes, claws, join=.03):
    b = ['hip', 'sp1', 'sp2', 'chest', 'nk1', 'nk2', 'head', 'jaw']; par = [None, 'hip', 'sp1', 'sp2', 'chest', 'nk1', 'nk2', 'head']
    B = [(n, p, J[n]) for n, p in zip(b, par)] + [('earL', 'head', J['ear']), ('earR', 'head', J['ear'] * V(-1, 1, 1))]
    for i, p in enumerate(J['tail'][:-1]): B.append((f't{i+1}', 'hip' if i == 0 else f't{i}', p))
    for s in 'LR':
        m = V(1 if s == 'L' else -1, 1, 1)
        for leg, root, ns in (('f', 'chest', ('sca', 'hum', 'rad', 'pas', 'toe')), ('h', 'hip', ('fem', 'tib', 'met', 'tof'))):
            prev = root
            for n, p in zip(ns, J[leg]): B.append((n + s, prev, V(*p) * m)); prev = n + s
    M = Body(name, B); M.join = join; shape(M, J); M.J = J
    ms = M.skin(res, lod, sigma, paint)
    for i, m in enumerate(ms):
        k = len(m['f']); add = []
        for hr in info.get('hair', [0, 0, 0])[i:i + 1]:                     # long hair standing off the tail, so that it is a brush and not a tube
            rng = np.random.default_rng(3); tp = [V(*q) for q in J['tail']]
            for q in range(hr): u = (q + .5) / hr * 4.9; j = int(u); f = u - j; c = tp[j] + (tp[j + 1] - tp[j]) * f; a = q * 2.399; sd = V(np.cos(a) * 1.25, np.sin(a) * .8, 0); add.append(feather(M, c - V(0, 0, -.002), unit(sd + V(0, 0, -1.05)), unit(np.cross(sd, V(0, 0, 1)) + sd * .2), .021 - .0012 * abs(u - 2.5), .020 * [1, 1.7, 3][i], CELL['hair'], V(0, 0, 0), {f't{j+1}': 1}, segs=1, ao=(.55, 1)))
        for side in (1, -1):
            e = [sphere(M, M.onto(V(*eyes['at'])[None], res * .3)[0] - M.grad(V(*eyes['at'])[None], res * .5)[0] * eyes['r'] * eyes['in'], eyes['r'], 'head', hexc(eyes['col']), EYE, [12, 7, 4][i])] if i < 2 else []
            e += [ear(M, ears, [7, 4, 2][i], [8, 4, 2][i])]
            if i < 2:
                for c, d, r, bone in claws: e.append(tube(M, [(V(*c), r, r, {bone: 1}), (V(*c) + V(*d) * .6, r * .8, r * .8, {bone: 1}), (V(*c) + V(*d) + V(0, -abs(d[2]) * .35, 0), r * .2, r * .2, {bone: 1})], 4 if i else 5, hexc('#2a2522'), HORN))
            add += e if side == 1 else [flip(M, q) for q in e]
        m = ms[i] = merge([m] + add); m['skin'] = k
    return M, ms, info
def ear(M, E, nu, nv):                                                  # a cupped leaf standing on the head. Its upper half can fold forward (quill channel 4)
    o = V(*E['at']); up = unit(V(*E['up'])); out = unit(V(*E['out'])); out = unit(out - up * (up @ out)); fw = np.cross(out, up); P = []; N = []; U = []; A = []; Q = []; F = []
    for i in range(nv + 1):
        v = i / nv; w = E['w'] * ((1 - v ** E['tip']) ** .8 * (1 - .10 * (1 - v)) + .004); c = o + up * E['h'] * (v * 1.06 - .06) + out * E['h'] * E.get('lean', .1) * v * v
        for j in range(nu + 1): u = j / nu * 2 - 1; a = u * E['cup'] * (1 - .55 * v); r = w / 2 / max(np.sin(E['cup'] * (1 - .55 * v)), .2); P.append(c + fw * np.sin(a) * r - out * (np.cos(a) - 1) * r * 1.0 * -1); N.append(out * np.cos(a) + fw * np.sin(a)); U.append((u * .5 + .5, v)); A.append(.55 + .45 * v); Q.append([*(o + up * E['h'] * .5), E['fold'] * np.clip((v - .45) / .3, 0, 1)])
    for i in range(nv):
        for j in range(nu): a = i * (nu + 1) + j; F += [[a, a + 1, a + nu + 1], [a + 1, a + nu + 2, a + nu + 1]]
    return piece(M, P, N, F, V(0, .3, 0), EAR, bone='earL', uv=U, ao=A, ch=CH_EAR, q=Q, t=np.tile(up, (len(P), 1)))

def dog():
    J = dict(hip=(0, .455, -.20), sp1=(0, .46, -.11), sp2=(0, .46, -.01), chest=(0, .455, .09), nk1=(0, .465, .185), nk2=(0, .545, .262), head=(0, .625, .325), jaw=(0, .606, .358), ear=V(.036, .682, .318),
        tail=[(0, .485, -.262), (0, .497, -.325), (0, .505, -.385), (0, .510, -.445), (0, .512, -.50), (0, .512, -.55)],
        f=[(.045, .485, .135), (.056, .385, .205), (.060, .290, .125), (.057, .107, .137), (.058, .030, .158)], h=[(.045, .435, -.215), (.064, .290, -.158), (.058, .140, -.276), (.058, .030, -.252)])
    def shape(m, J):
        c, b = m.cone, m.ball
        c((0, .452, -.235), (0, .445, -.15), .060, .064, 'hip', .05, (.88, 1, 1)); c((0, .447, -.14), (0, .435, -.05), .061, .066, 'sp1', .05, (.80, 1, 1)); c((0, .435, -.05), (0, .425, .03), .066, .080, 'sp2', .05, (.80, 1.02, 1))
        c((0, .422, .02), (0, .405, .135), .083, .095, 'chest', .05, (.74, 1.05, 1)); c((0, .345, .035), (0, .335, .15), .050, .056, 'chest', .05, (.74, 1, 1), tag='keel'); c((0, .385, .17), (0, .395, .20), .062, .050, 'chest', .05, (.85, 1, 1))
        c((0, .487, -.22), (0, .488, -.10), .024, .022, 'hip', .04); c((0, .488, -.10), (0, .490, .05), .022, .026, 'sp2', .04); c((0, .492, .06), (0, .497, .15), .030, .032, 'chest', .05)
        c((0, .392, -.13), (0, .368, -.03), .030, .040, 'sp1', .05, (.8, 1, 1), tag='belly'); c((0, .368, -.03), (0, .350, .05), .040, .050, 'sp2', .05, (.8, 1, 1), tag='belly')
        c((0, .440, .150), (0, .545, .262), .078, .052, 'nk1', .05, (.82, 1, 1)); c((0, .545, .262), (0, .618, .318), .052, .045, 'nk2', .04, (.88, 1, 1))
        b((0, .644, .338), .050, 'head', .03, sc=(.98, .92, 1.08)); c((.020, .652, .366), (.026, .640, .380), .026, .017, 'head', .025, mirror=True, tag='brow'); c((.026, .618, .352), (.020, .613, .388), .028, .019, 'head', .03, mirror=True, tag='cheek')
        c((0, .631, .385), (0, .620, .468), .0275, .0185, 'head', .03, (.92, .92, 1), tag='muzzle'); c((0, .643, .40), (0, .634, .472), .013, .012, 'head', .02, tag='muzzle'); b((0, .631, .487), .0118, 'head', .004, sc=(1.1, .9, .9), tag='nose')
        c((0, .601, .372), (0, .600, .455), .0195, .0120, 'jaw', .009, (.95, .8, 1), tag='jaw'); c((0, .594, .33), (0, .596, .37), .030, .022, 'nk2', .03)
        for i in range(5): c(J['tail'][i], J['tail'][i + 1], .0235 - .0022 * i, .0213 - .0022 * i, f't{i+1}', .02)
        f = dict(mirror=True)
        c((.040, .475, .130), (.055, .390, .195), .038, .040, 'scaL', .04, (.60, 1, 1), grp='f', **f); c((.055, .385, .195), (.060, .296, .132), .040, .029, 'humL', .03, (.68, 1, 1), grp='f', **f); c((.060, .302, .112), (.060, .285, .125), .021, .024, 'radL', .02, (.8, 1, 1), grp='f', **f)
        c((.060, .280, .128), (.057, .115, .137), .0250, .0145, 'radL', .02, (.86, 1, 1), grp='f', **f); b((.057, .106, .139), .0168, 'pasL', .012, grp='f', **f); c((.057, .098, .138), (.058, .040, .155), .0142, .0140, 'pasL', .012, grp='f', **f); c((.058, .0215, .158), (.058, .0190, .178), .0200, .0170, 'toeL', .012, (1.05, 1, 1), grp='f', **f)
        for x, z in ((-.0165, .186), (-.0058, .196), (.0058, .196), (.0165, .186)): c((.058 + x * .8, .020, z - .014), (.058 + x, .0115, z), .0092, .0092, 'toeL', .004, grp='f', tag='toe', **f)
        c((.040, .435, -.215), (.062, .315, -.170), .066, .040, 'femL', .04, (.56, 1, 1), grp='h', **f); c((.042, .425, -.245), (.060, .300, -.205), .046, .027, 'femL', .03, (.60, 1, 1), grp='h', **f); b((.064, .293, -.160), .0290, 'tibL', .02, sc=(.8, 1, 1), grp='h', **f)
        c((.063, .280, -.172), (.058, .155, -.266), .0320, .0140, 'tibL', .02, (.72, 1, 1), grp='h', **f); b((.058, .146, -.284), .0135, 'metL', .010, sc=(.9, 1, 1), grp='h', **f); c((.058, .136, -.277), (.058, .040, -.254), .0142, .0135, 'metL', .012, grp='h', **f); c((.058, .0205, -.250), (.058, .0185, -.232), .0188, .0160, 'tofL', .012, grp='h', **f)
        for x, z in ((-.0155, -.223), (-.0055, -.213), (.0055, -.213), (.0155, -.223)): c((.058 + x * .8, .019, z - .014), (.058 + x, .0110, z), .0086, .0086, 'tofL', .004, grp='h', tag='toe', **f)
    def paint(P, N, t):                                                 # red: pale parts, green: dark back, blue: bare black skin
        z = np.zeros(len(P)); g = lambda k: t.get(k, z); leg = sum(g(k) for k in ('humL', 'radL', 'pasL', 'toeL', 'toe', 'femL', 'tibL', 'metL', 'tofL', 'scaL')); inner = ss(-N[:, 0] * np.sign(P[:, 0]), .1, .8) * leg
        pale = np.maximum.reduce([ss(-N[:, 1], .15, .8) * (1 - .4 * leg), inner * .8, ss(.16 - P[:, 1], 0, .08) * .55, g('muzzle') * .45 * ss(.626 - P[:, 1], -.01, .01), g('jaw') * .9, ss(P[:, 2], .15, .2) * ss(.50 - P[:, 1], 0, .08) * (1 - leg) * .8, g('cheek') * .4])
        dark = ss(N[:, 1], .15, .95) * (1 - leg) * ss(P[:, 1], .42, .50) * (1 - ss(P[:, 2], .33, .40)) + g('muzzle') * ss(N[:, 1], -.2, .8) * .5
        rim = np.exp(-(np.linalg.norm(np.c_[np.abs(P[:, 0]), P[:, 1:]] - V(.0325, .6435, .398), axis=1) / .0125) ** 2)
        lip = np.exp(-((P[:, 1] - .6115) / .0035) ** 2) * ss(P[:, 2], .385, .41); skin = np.maximum.reduce([ss(g('nose'), .35, .6), np.clip(lip, 0, 1), np.clip(rim * 1.2, 0, 1), ss(-N[:, 1], .7, .95) * ss(.008 - P[:, 1], 0, .005)])
        return np.c_[pale, np.clip(dark, 0, 1), skin], np.zeros(len(P), int), np.zeros((len(P), 2))
    claws = [((.058 + x * 1.04, .0095, z + .006), (0, -.002, .0085), .0032, 'toeL') for x, z in ((-.0165, .186), (-.0058, .196), (.0058, .196), (.0165, .186))] + [((.058 + x * 1.04, .0090, z + .005), (0, -.002, .0078), .0030, 'tofL') for x, z in ((-.0155, -.223), (-.0055, -.213), (.0055, -.213), (.0155, -.223))]
    return quad('dog', J, shape, (5200, 1300, 260), .0048, .0085, paint, dict(h=.52), dict(at=(.0315, .679, .322), up=(.30, 1, -.05), out=(.62, .1, .9), w=.050, h=.076, cup=1.15, tip=1.9, lean=.10, fold=1.9), dict(at=(.0325, .6435, .402), r=.0088, **{'in': .55}, col='#3a2212'), claws)

def leopard(plan=False):
    J = dict(hip=(0, .535, -.36), sp1=(0, .545, -.21), sp2=(0, .545, -.03), chest=(0, .54, .15), nk1=(0, .555, .30), nk2=(0, .60, .385), head=(0, .645, .465), jaw=(0, .618, .50), ear=V(.060, .718, .455),
        tail=[(0, .55, -.47), (0, .525, -.63), (0, .475, -.78), (0, .425, -.93), (0, .385, -1.08), (0, .365, -1.24)],
        f=[(.070, .57, .215), (.085, .455, .325), (.090, .345, .205), (.085, .125, .222), (.086, .040, .245)], h=[(.070, .505, -.375), (.092, .345, -.285), (.084, .170, -.445), (.084, .040, -.412)])
    def shape(m, J):
        c, b = m.cone, m.ball
        c((0, .53, -.42), (0, .525, -.27), .092, .100, 'hip', .08, (.88, 1, 1)); c((0, .525, -.26), (0, .51, -.09), .100, .108, 'sp1', .08, (.84, 1, 1)); c((0, .51, -.09), (0, .50, .07), .108, .120, 'sp2', .08, (.84, 1, 1)); c((0, .50, .05), (0, .485, .24), .122, .130, 'chest', .08, (.80, 1, 1))
        c((0, .415, .05), (0, .41, .25), .078, .080, 'chest', .08, (.82, 1, 1), tag='keel'); c((0, .425, -.22), (0, .405, .04), .060, .075, 'sp1', .08, (.9, 1, 1), tag='belly'); c((0, .47, .28), (0, .49, .34), .092, .075, 'chest', .08, (.9, 1, 1)); c((0, .59, .12), (0, .60, .25), .042, .044, 'chest', .08)
        c((0, .54, .27), (0, .605, .39), .110, .086, 'nk1', .07, (.92, 1, 1)); c((0, .605, .39), (0, .645, .455), .086, .078, 'nk2', .06, (.95, 1, 1))
        b((0, .663, .480), .080, 'head', .05, sc=(.98, .88, 1.05)); c((.030, .675, .525), (.038, .662, .545), .038, .026, 'head', .04, mirror=True, tag='brow'); c((.046, .628, .492), (.034, .618, .545), .045, .030, 'head', .04, mirror=True, tag='cheek')
        c((0, .643, .545), (0, .630, .598), .0420, .0330, 'head', .04, (1.05, .85, 1), tag='muzzle'); c((.017, .624, .585), (.016, .622, .602), .0220, .0190, 'head', .02, mirror=True, tag='muzzle'); 
        c((0, .662, .55), (0, .651, .610), .020, .017, 'head', .03, tag='muzzle'); b((0, .645, .626), .0135, 'head', .006, sc=(1.25, .8, .8), tag='nose'); c((0, .606, .515), (0, .598, .588), .033, .021, 'jaw', .012, (1, .8, 1), tag='jaw'); c((0, .595, .45), (0, .60, .50), .052, .038, 'nk2', .05)
        for i in range(5): c(J['tail'][i], J['tail'][i + 1], .036 - .0035 * i, .0330 - .0030 * i, f't{i+1}', .03)
        f = dict(mirror=True)
        c((.060, .560, .205), (.080, .46, .310), .066, .066, 'scaL', .06, (.62, 1, 1), grp='f', **f); c((.082, .455, .310), (.090, .350, .215), .066, .050, 'humL', .05, (.72, 1, 1), grp='f', **f); c((.090, .358, .186), (.090, .335, .205), .034, .040, 'radL', .03, (.85, 1, 1), grp='f', **f)
        c((.090, .335, .208), (.085, .135, .222), .0430, .0270, 'radL', .03, (.88, 1, 1), grp='f', **f); b((.085, .124, .224), .029, 'pasL', .02, grp='f', **f); c((.085, .115, .223), (.086, .050, .242), .0265, .0270, 'pasL', .02, grp='f', **f); c((.086, .034, .246), (.086, .030, .280), .0360, .0310, 'toeL', .02, (1.10, .90, 1), grp='f', **f)
        for x, z in ((-.029, .292), (-.0105, .309), (.0105, .309), (.029, .292)): c((.086 + x * .8, .032, z - .024), (.086 + x, .0185, z), .0155, .0155, 'toeL', .006, grp='f', tag='toe', **f)
        c((.062, .505, -.37), (.088, .375, -.300), .104, .064, 'femL', .06, (.60, 1, 1), grp='h', **f); c((.064, .490, -.42), (.084, .355, -.355), .076, .046, 'femL', .05, (.62, 1, 1), grp='h', **f); b((.091, .350, -.288), .046, 'tibL', .03, sc=(.82, 1, 1), grp='h', **f)
        c((.090, .335, -.305), (.084, .190, -.430), .0500, .0245, 'tibL', .03, (.76, 1, 1), grp='h', **f); b((.084, .178, -.452), .0235, 'metL', .016, sc=(.9, 1, 1), grp='h', **f); c((.084, .165, -.446), (.084, .052, -.414), .0250, .0245, 'metL', .02, grp='h', **f); c((.084, .032, -.410), (.084, .028, -.378), .0330, .0285, 'tofL', .02, (1.08, .92, 1), grp='h', **f)
        for x, z in ((-.027, -.366), (-.010, -.350), (.010, -.350), (.027, -.366)): c((.084 + x * .8, .030, z - .022), (.084 + x, .0175, z), .0145, .0145, 'tofL', .006, grp='h', tag='toe', **f)
    def paint(P, N, t):
        z = np.zeros(len(P)); g = lambda k: t.get(k, z); leg = sum(g(k) for k in ('humL', 'radL', 'pasL', 'toeL', 'toe', 'femL', 'tibL', 'metL', 'tofL', 'scaL')); inner = ss(-N[:, 0] * np.sign(P[:, 0]), .1, .8) * leg
        pale = np.maximum.reduce([ss(-N[:, 1], .1, .75) * (1 - .4 * leg), inner * .9, g('muzzle') * ss(.642 - P[:, 1], -.006, .012), g('jaw'), g('cheek') * ss(.632 - P[:, 1], -.01, .02) * .8, ss(P[:, 2], .24, .32) * ss(.54 - P[:, 1], 0, .1) * (1 - leg) * .9])
        solid = np.maximum(ss(P[:, 2], .36, .44) * (P[:, 1] > .5), np.clip(ss(.40 - P[:, 1], 0, .12) * leg, 0, 1))      # where the marks are small solid spots, not rosettes
        rim = np.exp(-(np.linalg.norm(np.c_[np.abs(P[:, 0]), P[:, 1:]] - V(.0435, .668, .563), axis=1) / .019) ** 2); lip = np.exp(-((P[:, 1] - .6085) / .0045) ** 2) * ss(P[:, 2], .53, .56)
        return np.c_[pale, np.clip(solid, 0, 1), np.maximum.reduce([ss(g('nose'), .35, .6), np.clip(lip, 0, 1) * .9, np.clip(rim * 1.2, 0, 1)])], np.zeros(len(P), int), np.zeros((len(P), 2))
    if plan: return J, shape, paint
    return quad('leopard', J, shape, (5200, 1300, 260), .0078, .0135, paint, dict(h=.62), dict(at=(.054, .712, .462), up=(.42, 1, -.15), out=(.45, .05, .9), w=.058, h=.050, cup=1.1, tip=3.2, lean=.05, fold=0), dict(at=(.0435, .668, .570), r=.0135, **{'in': .55}, col='#a8913a'), [], join=.045)

KZ = V(1, 1, .84)                                                       # a house cat is shorter from nose to tail than the big cat
class Scaled:                                                           # the same shape calls, made k times smaller, each part slimmer or fuller by its bone or tag
    def __init__(s, m, k, fat): s.m, s.k, s.f = m, k, fat
    def q(s, bone, o): return s.f.get(o.get('tag'), s.f.get(bone, 1)) * s.k
    def cone(s, a, b, r0, r1, bone, join, *x, **o): r = s.q(bone, o); s.m.cone(tuple(V(*a) * KZ * s.k), tuple(V(*b) * KZ * s.k), r0 * r, r1 * r, bone, join * s.k, *x, **o)
    def ball(s, a, r, bone, join, *x, **o): s.m.ball(tuple(V(*a) * KZ * s.k), r * s.q(bone, o), bone, join * s.k, *x, **o)
def cat():                                                              # a slim street cat: the plan of the big cat, 0.43 as big, with a short small muzzle, tall ears and thin legs
    k = .43; L = leopard(plan=True); J0, shape0, paint0 = L; J = {a: ([tuple(V(*p) * KZ * k) for p in b] if isinstance(b, list) else tuple(V(*b) * KZ * k)) for a, b in J0.items()}; J['ear'] = V(.0235, .3110, .1660)
    fat = dict(muzzle=.74, cheek=.90, jaw=.78, nose=.72, keel=.86, belly=.92, sp1=.88, sp2=.86, chest=.84, hip=.86, nk1=.74, nk2=.80, humL=.76, radL=.70, pasL=.70, toeL=.78, toe=.80, femL=.88, tibL=.80, metL=.74, tofL=.78, scaL=.84, head=1.07)
    def shape(m, j): shape0(Scaled(m, k, fat), J0)
    def paint(P, N, t): c, a, b = paint0(P / k / KZ, N, t); return c, a, b
    return quad('cat', J, shape, (3600, 950, 200), .0036, .0062, paint, dict(h=.255), dict(at=(.0215, .3095, .1670), up=(.34, 1, -.08), out=(.40, .05, .9), w=.032, h=.035, cup=1.15, tip=1.35, lean=.05, fold=0), dict(at=(.0180, .2885, .2050), r=.0074, **{'in': .78}, col='#9a9a3c'), [], join=.02)
def monkey():                                                           # rhesus macaque on all fours: long arms, flat hands and feet, a bare pink face, a short hanging tail
    J = dict(hip=(0, .420, -.170), sp1=(0, .430, -.090), sp2=(0, .436, .000), chest=(0, .440, .085), nk1=(0, .470, .165), nk2=(0, .505, .205), head=(0, .540, .240), jaw=(0, .520, .268), ear=V(.052, .566, .236),
        tail=[(0, .450, -.222), (0, .440, -.268), (0, .410, -.305), (0, .372, -.328), (0, .334, -.340), (0, .298, -.345)],
        f=[(.048, .465, .125), (.074, .400, .150), (.084, .240, .100), (.080, .052, .130), (.081, .018, .172)], h=[(.050, .410, -.180), (.088, .262, -.078), (.078, .052, -.215), (.080, .018, -.125)])
    def shape(m, J):
        c, b = m.cone, m.ball
        c((0, .425, -.195), (0, .425, -.11), .074, .078, 'hip', .06, (.92, 1, 1)); c((0, .425, -.11), (0, .420, -.02), .077, .082, 'sp1', .06, (.90, 1, 1)); c((0, .420, -.02), (0, .420, .06), .083, .090, 'sp2', .06, (.90, 1, 1)); c((0, .420, .05), (0, .428, .135), .092, .086, 'chest', .06, (.90, 1, 1)); c((0, .385, -.08), (0, .380, .06), .062, .066, 'sp1', .06, (.95, 1, 1), tag='belly')
        c((0, .450, .135), (0, .498, .198), .082, .064, 'nk1', .05, (.96, 1, 1)); c((0, .498, .198), (0, .535, .235), .064, .060, 'nk2', .05)
        b((0, .562, .250), .0600, 'head', .03, sc=(.95, .93, 1.02)); c((-.022, .572, .300), (.022, .572, .300), .0125, .0125, 'head', .012, tag='brow'); c((.028, .540, .280), (.022, .532, .302), .0270, .0200, 'head', .03, mirror=True, tag='cheek')
        c((0, .538, .290), (0, .527, .333), .0330, .0250, 'head', .025, (.98, .86, 1), tag='muzzle'); b((0, .541, .345), .0105, 'head', .008, sc=(1.25, .6, .8), tag='nose'); c((0, .511, .280), (0, .508, .322), .0250, .0190, 'jaw', .010, (1, .8, 1), tag='jaw')
        for i in range(5): c(J['tail'][i], J['tail'][i + 1], .0185 - .0016 * i, .0170 - .0014 * i, f't{i+1}', .02)
        f = dict(mirror=True)
        c((.050, .455, .120), (.072, .405, .145), .050, .044, 'scaL', .04, (.72, 1, 1), grp='f', **f); c((.074, .398, .148), (.084, .250, .104), .038, .028, 'humL', .03, (.86, 1, 1), grp='f', **f); c((.084, .238, .102), (.080, .066, .128), .0285, .0165, 'radL', .02, (.92, 1, 1), grp='f', **f); c((.080, .054, .130), (.081, .020, .160), .0150, .0130, 'pasL', .012, (1.15, .8, 1), grp='f', tag='hand', **f); c((.081, .0150, .160), (.081, .0125, .186), .0160, .0125, 'toeL', .010, (1.25, .62, 1), grp='f', tag='hand', **f)
        for x, z in ((-.016, .212), (-.0055, .221), (.0055, .220), (.016, .211)): c((.081 + x * .8, .0095, z - .030), (.081 + x, .0070, z), .0062, .0050, 'toeL', .003, grp='f', tag='hand', **f)
        c((.050, .405, -.170), (.084, .285, -.092), .068, .042, 'femL', .04, (.70, 1, 1), grp='h', **f); b((.088, .262, -.080), .0310, 'tibL', .02, sc=(.85, 1, 1), grp='h', **f); c((.087, .250, -.090), (.079, .070, -.208), .0330, .0160, 'tibL', .02, (.84, 1, 1), grp='h', **f); c((.078, .034, -.218), (.080, .020, -.140), .0185, .0155, 'metL', .012, (1.1, .9, 1), grp='h', tag='hand', **f); c((.080, .0150, -.135), (.080, .0125, -.105), .0165, .0130, 'tofL', .010, (1.25, .65, 1), grp='h', tag='hand', **f)
        for x, z in ((-.016, -.084), (-.0055, -.074), (.0055, -.075), (.016, -.086)): c((.080 + x * .8, .0095, z - .028), (.080 + x, .0070, z), .0062, .0050, 'tofL', .003, grp='h', tag='hand', **f)
    def paint(P, N, t):                                                 # red: pale grey front, green: gold-brown back and haunch, blue: bare pink skin
        z = np.zeros(len(P)); g = lambda q: t.get(q, z); leg = sum(g(q) for q in ('humL', 'radL', 'femL', 'tibL', 'scaL')); pale = np.maximum.reduce([ss(-N[:, 1], .1, .8) * (1 - .4 * leg), ss(-N[:, 0] * np.sign(P[:, 0]), .1, .8) * leg * .8, ss(P[:, 2], .20, .25) * ss(.53 - P[:, 1], 0, .04) * .7])
        gold = np.clip(ss(.08 - P[:, 2], 0, .22) * (.35 + .65 * ss(N[:, 1], -.4, .5)), 0, 1); face = ss(P[:, 2], .283, .301) * ss(.592 - P[:, 1], 0, .010) * (P[:, 1] > .47); rump = np.exp(-((P - V(0, .405, -.268)) ** 2 @ V(1 / .05 ** 2, 1 / .032 ** 2, 1 / .024 ** 2)))
        return np.c_[pale, gold, np.maximum.reduce([face, ss(g('hand'), .4, .7) * ss(.05 - P[:, 1], 0, .02), np.clip(rump * 1.3, 0, 1) * .9])], np.zeros(len(P), int), np.zeros((len(P), 2))
    return quad('monkey', J, shape, (4200, 1100, 230), .0050, .0085, paint, dict(h=.50), dict(at=(.0530, .558, .240), up=(.10, 1, -.10), out=(.9, .05, .5), w=.032, h=.038, cup=.9, tip=3.2, lean=.10, fold=0), dict(at=(.0190, .5610, .3060), r=.0066, **{'in': .5}, col='#6a4420'), [], join=.03)

def squirrel():                                                         # measured in real size: 13 cm of body, 13 cm of tail
    J = dict(hip=(0, .046, -.030), sp1=(0, .050, -.015), sp2=(0, .050, .002), chest=(0, .046, .019), nk1=(0, .046, .034), nk2=(0, .049, .041), head=(0, .052, .048), jaw=(0, .0485, .055), ear=V(.0085, .0625, .0505),
        tail=[(0, .043, -.044), (0, .043, -.068), (0, .044, -.092), (0, .046, -.116), (0, .048, -.142), (0, .049, -.172)],
        f=[(.0095, .046, .023), (.0120, .034, .034), (.0140, .0235, .022), (.0135, .0085, .030), (.0135, .0032, .035)], h=[(.0100, .040, -.032), (.0165, .028, -.018), (.0150, .0115, -.038), (.0150, .0032, -.024)])
    def shape(m, J):
        c, b = m.cone, m.ball
        c((0, .040, -.036), (0, .0405, -.018), .0165, .0175, 'hip', .012, (.98, 1, 1)); c((0, .0405, -.018), (0, .0405, .002), .0175, .0168, 'sp1', .012, (.95, 1, 1)); c((0, .0405, .002), (0, .0405, .018), .0165, .0152, 'sp2', .012, (.92, 1, 1)); c((0, .040, .016), (0, .042, .031), .0152, .0125, 'chest', .012, (.92, 1, 1))
        c((0, .043, .030), (0, .049, .043), .0125, .0112, 'nk1', .01); c((0, .049, .042), (0, .051, .048), .0110, .0108, 'nk2', .008)
        b((0, .0535, .0530), .0112, 'head', .008, sc=(.94, .95, 1.1)); c((0, .0515, .0600), (0, .0490, .0715), .0080, .0042, 'head', .008, (.95, .95, 1), tag='muzzle'); c((.0045, .0490, .0585), (.0035, .0480, .0650), .0055, .0040, 'head', .006, mirror=True, tag='cheek')
        b((0, .0500, .0757), .0017, 'head', .001, tag='nose'); c((0, .0460, .0590), (0, .0455, .0680), .0038, .0022, 'jaw', .003, tag='jaw')
        r = [.0062, .0100, .0118, .0122, .0110, .0045]
        for i in range(5): c(J['tail'][i], J['tail'][i + 1], r[i], r[i + 1], f't{i+1}', .01, (1.1, .78, 1))
        f = dict(mirror=True)
        c((.0085, .043, .022), (.0115, .035, .031), .0085, .0075, 'scaL', .008, (.7, 1, 1), grp='f', **f); c((.0115, .034, .031), (.0138, .0250, .0235), .0072, .0052, 'humL', .006, (.8, 1, 1), grp='f', **f); c((.0138, .0240, .0230), (.0135, .0095, .0295), .0047, .0027, 'radL', .004, grp='f', **f); c((.0135, .0085, .0300), (.0135, .0042, .0345), .0025, .0025, 'pasL', .003, grp='f', **f); c((.0135, .0030, .0350), (.0135, .0024, .0390), .0026, .0022, 'toeL', .003, (1.1, .9, 1), grp='f', **f)
        for x, z in ((-.0030, .0420), (-.0010, .0440), (.0010, .0440), (.0030, .0420)): c((.0135 + x * .6, .0022, z - .004), (.0135 + x, .0012, z), .0010, .0009, 'toeL', .0008, grp='f', tag='toe', **f)
        c((.0085, .040, -.032), (.0155, .0300, -.0205), .0145, .0100, 'femL', .01, (.74, 1, 1), grp='h', **f); c((.0165, .0285, -.0200), (.0152, .0130, -.0360), .0082, .0032, 'tibL', .006, (.8, 1, 1), grp='h', **f); c((.0150, .0095, -.0380), (.0150, .0036, -.0250), .0030, .0028, 'metL', .003, grp='h', **f); c((.0150, .0028, -.0240), (.0150, .0024, -.0175), .0030, .0026, 'tofL', .003, (1.1, .8, 1), grp='h', **f)
        for x, z in ((-.0035, -.0138), (-.0012, -.0115), (.0012, -.0115), (.0035, -.0138)): c((.0150 + x * .6, .0022, z - .004), (.0150 + x, .0012, z), .0011, .0009, 'tofL', .0008, grp='h', tag='toe', **f)
    def paint(P, N, t):                                                 # red: pale belly, green: how clearly the three stripes show, blue: bare skin
        z = np.zeros(len(P)); g = lambda k: t.get(k, z); leg = sum(g(k) for k in ('humL', 'radL', 'pasL', 'toeL', 'toe', 'femL', 'tibL', 'metL', 'tofL', 'scaL')); tail = sum(g(f't{i}') for i in range(1, 6))
        pale = np.clip(ss(-N[:, 1], .05, .7) * (1 - .3 * leg) * (1 - tail * .7) + ss(.0495 - P[:, 1], -.001, .003) * ss(P[:, 2], .045, .05), 0, 1); stripe = ss(P[:, 2], -.046, -.038) * (1 - ss(P[:, 2], .040, .047)) * (1 - ss(leg, .2, .8)) * ss(N[:, 1], -.05, .35)
        rim = np.exp(-(np.linalg.norm(np.c_[np.abs(P[:, 0]), P[:, 1:]] - V(.0093, .0545, .0585), axis=1) / .0036) ** 2)
        return np.c_[pale, stripe, np.maximum(ss(g('nose'), .35, .6), rim * .5)], np.where(tail > .5, BARE, FUR), np.zeros((len(P), 2))
    claws = [((.0135 + x, .0013, z + .0006), (0, -.0004, .0016), .0005, 'toeL') for x, z in ((-.0030, .0420), (-.0010, .0440), (.0010, .0440), (.0030, .0420))]
    return quad('squirrel', J, shape, (1700, 560, 150), .00092, .0019, paint, dict(h=.055, hair=[84, 34, 10]), dict(at=(.0078, .0612, .0508), up=(.45, 1, -.25), out=(.7, .1, .6), w=.0095, h=.0085, cup=1.1, tip=3.2, lean=.05, fold=0), dict(at=(.0095, .0545, .0590), r=.0028, **{'in': .35}, col='#120c08'), claws, join=.008)

# ---------------------------------------------------------------- birds
CELL = {k: (i % 4 / 4 + .004, 1 - (i // 4 + 1) / 4 + .004, i % 4 / 4 + .246, 1 - (i // 4) / 4 - .004) for i, k in enumerate(('flight', 'barred', 'soft', 'eye', 'fish', 'crest', 'plain', 'tail', 'hair'))}      # squares of the feather picture painted in js/explore/fauna.js
def bird(name, p):
    """p: see BIRDS below. Lengths in metres. The trunk lies level; the game tilts it."""
    H, TL, TW, TD = p['hip'], p['len'], p['wide'], p['deep']; nk = [V(0, H + y * TL, z * TL) for y, z in p['neck']]; leg = p['leg']; s0 = V(TW * .36, H + TD * .30, TL * .20)
    W = p['wing']; h, u, w = W['arm']; el = s0 + V(h, 0, -h * .18); wr = el + V(u, 0, u * .16); tipw = wr + V(w, 0, -w * .10)
    hx = TW * p.get('hipx', .26); kn = V(hx, H - TD * .30, TL * .04); an = V(hx, leg[1], -TL * .07); to = V(hx, leg[2], an[2] + p.get('shin', .10) * leg[1])
    tl0 = V(0, H + TD * .12, -TL * .47); B = [('body', None, (0, H, 0)), ('n1', 'body', nk[0]), ('n2', 'n1', nk[1]), ('n3', 'n2', nk[2]), ('n4', 'n3', nk[3]), ('head', 'n4', nk[4]), ('jaw', 'head', nk[4] + V(0, -p['skull'] * .25, p['skull'] * .7)), ('tail', 'body', tl0)]
    for q in 'LR':
        m = V(1 if q == 'L' else -1, 1, 1); B += [('hu' + q, 'body', s0 * m), ('fo' + q, 'hu' + q, el * m), ('ha' + q, 'fo' + q, wr * m)]
    for q in 'LR':
        m = V(1 if q == 'L' else -1, 1, 1); B += [('tb' + q, 'body', kn * m), ('ta' + q, 'tb' + q, an * m), ('to' + q, 'ta' + q, to * m)]
    T = p.get('train')
    if T: t0 = V(0, H + TD * .25, -TL * .34); B += [(f'tr{i+1}', 'body' if i == 0 else f'tr{i}', t0 - V(0, 0, i * T['L'] * .24)) for i in range(4)]
    if p.get('crest'): B.append(('crest', 'head', nk[4] + V(0, p['skull'] * .9, -p['skull'] * .1)))
    M = Body(name, B); M.join = TD * .18; c, b = M.cone, M.ball; k = TD * .30; fx = TW / TD
    c((0, H + TD * .02, TL * .20), (0, H + TD * .04, -TL * .10), TD * .46, TD * .47, 'body', k, (fx, 1, 1)); c((0, H + TD * .04, -TL * .10), (0, H + TD * .12, -TL * .42), TD * .45, TD * .20, 'body', k, (fx, 1, 1)); c((0, H - TD * .06, TL * .30), (0, H + TD * .10, TL * .38), TD * .36, TD * .30, 'body', k, (fx, 1, 1)); c((0, H + TD * .10, -TL * .40), tl0 - V(0, 0, TL * .10), TD * .20, TD * .11, 'tail', k, (1.3, .8, 1))
    for i in range(4): r0, r1 = p['nr'][i], p['nr'][i + 1]; c(nk[i], nk[i + 1], r0, r1, f'n{i+1}', k * .6 if i < 2 else r1 * .8, (.95, 1, 1))
    sk = p['skull']; hd = nk[4] + V(0, sk * .12, sk * .28); b(hd, sk, 'head', sk * .6, sc=(.84, .88, 1.10)); c(hd + V(0, -sk * .05, sk * .45), hd + V(0, -sk * .10, sk * 1.0), sk * .62, sk * .36, 'head', sk * .5, (.84, .9, 1), tag='face')
    c((hx * .85, H - TD * .12, TL * .02), (hx, H - TD * .46, TL * .01), TD * .26, TD * .15, 'tbL', k * .6, (.75, 1, 1.1), grp='leg', mirror=True, tag='thigh'); c((hx, H - TD * .44, TL * .01), tuple(kn + (an - kn) * p.get('bare', .62)), TD * .15, p['shank'] * 1.5, 'tbL', k * .4, (.8, 1, 1), grp='leg', mirror=True, tag='thigh')
    def paint(P, N, t):
        z = np.zeros(len(P)); g = lambda q: t.get(q, z); neck = sum(g(f'n{i}') for i in (1, 2, 3, 4)); q = dict(P=P, N=N, neck=neck, head=np.clip(g('head') + g('face'), 0, 1), n1=g('n1'), n2=g('n2'), up=N[:, 1], thigh=g('thigh'), s=(P - [0, H, 0]) / TL, tail=g('tail'), h=(P - hd) / sk)
        rgb, part = p['paint'](q); cy = P[:, 1] - np.interp(P[:, 2], [-TL * .5, 0, TL * .3], [H + TD * .1, H, H]); ang = np.abs(np.arctan2(P[:, 0], cy)) * TD * .5; d = (hd - nk[0]); d = d / np.linalg.norm(d); al = P @ V(0, 0, 1) * (1 - neck) + P @ d * neck * 1.0
        along = np.where(neck + q['head'] > .5, (P - nk[0]) @ d, P[:, 2]); na = np.abs(np.arctan2(P[:, 0], (P - nk[0]) @ V(0, d[2], -d[1]))) * p['nr'][2]; return rgb, part, np.c_[np.where(neck + q['head'] > .5, na, ang), along] / TL
    big = TL > .4; ms = M.skin(min(TD / 30, sk / 7), p['lod'], TD * .05, paint); out = []; fc = p['feather']
    for lv, m in enumerate(ms):
        nskin = len(m['f']); add = []; side = []; n3 = [10, 7, 4][lv]
        # beak and eyes
        e = M.onto(np.array([hd + V(sk * .80, sk * .16, sk * .42)]), sk * .05, 4)[0]; en = M.grad(e[None], sk * .05)[0]
        if lv < 2:
            side.append(sphere(M, e - en * p['eye'] * .45, p['eye'], 'head', hexc(p['iris']), EYE, [9 if big else 7, 6][lv]))
            if p.get('patch'): side.append(patch(M, e, en, p['eye'] * 1.55, hexc(p['patch'])))
        add += beak(M, hd + V(0, -sk * .08, sk * 1.10), p, lv)
        # legs: shank, foot, four toes with claws
        sh = p['shank']; lc = hexc(p['legs']); ls = [6 if big else 5, 4, 3][lv]; up0 = kn + (an - kn) * p.get('bare', .62) * .85; w1 = lambda b: {b: 1}
        if lv < 2 or p.get('longleg'): side.append(tube(M, [(up0, sh * 1.25, sh * 1.25, w1('tbL')), (an + (kn - an) * .08, sh * 1.15, sh * 1.15, {'tbL': .7, 'taL': .3}), (an, sh * 1.35, sh * 1.45, {'tbL': .5, 'taL': .5}), (an + (to - an) * .12, sh * 1.0, sh * 1.1, {'taL': 1}), (an + (to - an) * .9, sh * .9, sh * .95, {'taL': 1}), (to, sh * 1.25, sh * 1.1, {'taL': .5, 'toL': .5})], ls, lc * V(1, 1, 1), HORN, up=(1, 0, 0)))
        if lv < 2:
            tl = p['toe']
            for a, L in ((.0, 1.), (-.42, .78), (.45, .82), (3.14, .5)): 
                d = V(np.sin(a), 0, np.cos(a)); q = [(to + V(0, -leg[2] * .25, 0), sh * .95, sh * .8, w1('toL')), (to * V(1, 0, 1) + d * tl * L * .45 + V(0, sh * 1.0, 0), sh * .80, sh * .75, w1('toL')), (to * V(1, 0, 1) + d * tl * L * .86 + V(0, sh * .72, 0), sh * .62, sh * .60, w1('toL')), (to * V(1, 0, 1) + d * tl * L * 1.08 + V(0, sh * .15, 0), sh * .12, sh * .12, w1('toL'))]; side.append(tube(M, q if lv == 0 else [q[0], q[2], q[3]], [5 if big else 3, 3][lv], lc, HORN))
        side += wings(M, p, s0, el, wr, tipw, lv, H, TL, TW, TD); add += tail(M, p, tl0, lv, TD)
        if T: add += train(M, p, t0, lv)
        if p.get('crest') and lv < 2: add += crest(M, p, nk[4] + V(0, sk * .92, -sk * .15), lv)
        for q in side: add += [q, flip(M, q)]
        r = merge([m] + add); r['skin'] = nskin; out.append(r)
    return M, out, dict(h=H, bird=1)
def patch(M, e, n, r, col):
    p = [e + n * r * .18]; a = unit(np.cross(n, V(0, 1, 0))); b = np.cross(n, a); ring = [M.onto((e + a * np.cos(t) * r * 1.25 + b * np.sin(t) * r * .8)[None], r * .1)[0] + n * r * .05 for t in np.linspace(0, 2 * np.pi, 9)[:-1]]; f = [[0, i + 1, (i + 1) % 8 + 1] for i in range(8)]; f = np.array(f)
    q = np.array(p + ring); 
    if np.cross(q[2] - q[1], q[3] - q[1]) @ n < 0 and np.cross(q[1] - q[0], q[2] - q[0]) @ n < 0: f = f[:, ::-1]
    return piece(M, q, np.tile(n, (9, 1)), f, col, HORN, bone='head')
def beak(M, o, p, lv):
    k = p['bill']; L, w, h, hook = k['L'], k['w'], k['h'], k.get('hook', 0); n = [6 if p['len'] > .4 else 4, 4, 2][lv]; sg = [8 if p['len'] > .4 else 6, 5, 3][lv]; up = []; lo = []
    for i in range(n + 1):
        t = i / n; r = (1 - t ** k.get('blunt', 1.6)) * .96 + .04; y = -hook * h * t * t * 1.4; up.append((o + V(0, h * .16 * (1 - t * .7) + y, L * (t * 1.15 - .15)), w * .5 * r, h * .36 * r + .0001, {'head': 1}))
        if t < .96 or not hook: lo.append((o + V(0, -h * .20 * (1 - t * .8) + y * .4, L * (t * (1.04 if not hook else .8) - .15)), w * .42 * r, h * .22 * r + .0001, {'jaw': 1}))
    c = hexc(k['col']); return [tube(M, up, sg, c, HORN)] + ([tube(M, lo, sg, hexc(k.get('low', k['col'])) * .92, HORN)] if lv < 2 else [])
def wings(M, p, s0, el, wr, tip, lv, H, TL, TW, TD):
    W = p['wing']; fc = p['feather']; out = []; np_, ns = [(10, W.get('ns', 11)), (6, 6), (3, 3)][lv]; wide = [1, 1.65, 2.9][lv]; seg = [3 if TL > .4 else 2, 1, 1][lv]; A = unit(el - s0); up = V(0, 1, 0); a0 = W.get('tip', 78)
    col = lambda kind, t: hexc(fc[kind]) if isinstance(fc[kind], str) else fc[kind](t)
    d_of = lambda a: V(np.sin(np.radians(a)), 0, -np.cos(np.radians(a))); acc = []
    # primaries on the hand, secondaries on the forearm, tertials on the upper arm
    for i in range(np_):
        t = (i + .5) / np_; a = 14 + (a0 - 14) * t ** 1.05; L = W['prim'](t); b = wr + (tip - wr) * (.05 + .95 * t); acc.append(feather(M, b - up * .0006 * i * TL * 8, d_of(a), up, L, W['pw'] * wide * (1 - .25 * t), CELL['flight'], col('prim', t), {'haL': 1}, segs=seg, droop=.05, ch=CH_WING, phi=np.radians(a - 86 + t * 5), vis=OPEN, cup=.03, part=fc.get('ppart', PLUME)))
    for i in range(ns):
        t = (i + .5) / ns; a = 2 + 12 * t; b = el + (wr - el) * t; acc.append(feather(M, b + up * TL * .004, d_of(a), up, W['sec'], W['pw'] * 1.12 * wide, CELL['flight'], col('sec', t), {'foL': 1}, segs=seg, droop=.07, ch=CH_WING, phi=np.radians(a + 62 + 8 * t), vis=OPEN, cup=.03, part=fc.get('spart', PLUME)))
    for i in range([4, 2, 1][lv]):
        t = (i + .5) / [4, 2, 1][lv]; b = s0 + (el - s0) * t; acc.append(feather(M, b + up * TL * .005, d_of(-4 + 6 * t), up, W['sec'] * .96, W['pw'] * 1.35 * wide, CELL['soft'], col('ter', t), {'huL': 1}, segs=seg, droop=.07, ch=CH_WING, phi=np.radians(-68 + 6 * t), vis=OPEN, part=fc.get('tpart', PLUME)))
    # the small feathers over them, in rows, above and below
    rows = [[(.60, 12), (.42, 11), (.26, 10)], [(.52, 6), (.28, 5)], [(.5, 3)]][lv]
    for r, (k, n) in enumerate(rows):
        for i in range(n):
            t = (i + .5) / n * 3; j = int(t); f = t - j; A0, B0, bone = ((s0, el, 'huL'), (el, wr, 'foL'), (wr, tip, 'haL'))[j]; a = (-2 + 4 * f, 2 + 12 * f, 16 + (a0 - 20) * f)[j]; phi = (-68 + 6 * f, a + 62 + 8 * f, a - 84 + 4 * f)[j]
            b = A0 + (B0 - A0) * f + V(0, TL * (.008 + .005 * r), TL * .012 * r); L = W['sec'] * k * (1 if j < 2 else 1.05); acc.append(feather(M, b, d_of(a), up, L, W['pw'] * 1.6 * wide * (1 if lv else 1.05), CELL['soft'], col('cov', (r + f) / 3), {bone: 1}, segs=1 if lv or TL < .4 else 2, droop=.10, ch=CH_WING, phi=np.radians(phi), vis=OPEN, part=fc.get('cpart', PLUME)))
            if r == 0 and lv < 2: acc.append(feather(M, b - up * TL * .018, d_of(a), -up, L * .9, W['pw'] * 1.7 * wide, CELL['soft'], col('under', f), {bone: 1}, segs=1, droop=-.04, ch=CH_WING, phi=-np.radians(phi) * -1, vis=OPEN))
    r = TD * .07; acc.append(tube(M, [(s0 - V(TW * .08, 0, 0), r * 1.5, r * 1.3, {'huL': 1}), (s0 + (el - s0) * .6, r * 1.2, r * 1.0, {'huL': 1}), (el, r, r * .9, {'huL': .5, 'foL': .5}), (wr, r * .8, r * .8, {'foL': .5, 'haL': .5}), (tip, r * .25, r * .3, {'haL': 1})], [6, 4, 3][lv], col('cov', .9), fc.get('cpart', PLUME), vis=OPEN, uv=np.tile([.62, .12], (5 * [6, 4, 3][lv], 1))))      # the arm itself
    # the closed wing: a smooth shield on the side of the body, with the long feathers stepping out of it behind
    a = V(TW * .36, H + TD * .27, TL * .24); bk = W['closed'] * TL; e = V(TW * .22, H + TD * .30, TL * .24 - bk); nu, nv = [(9, 7), (5, 4), (3, 3)][lv]; P = []; N = []; U = []; C = []; A_ = []; PT = []
    hgt = TD * W.get('shield', .66); cols = fc['closed']
    def side(u, v, off=0.):                                             # u from the bend of the wing to its end, v from the back edge (0) to the lower edge (1)
        z = a[2] - bk * u * .70; y0 = H + TD * (.47 - .16 * u); prof = (np.sin(np.pi * min(1, (u * .94 + .06) * 1.0) ** .55) ** .55 * (1 - .15 * u)); y = y0 - hgt * v * prof * (1 - .42 * u); q = V(TW * .9, y, z)
        for _ in range(7): d = M.sdf(q[None])[0]; g = M.grad(q[None], TD * .02)[0]; g = unit(g * V(1, .25, .25)); q = q - g * d * .9
        q[1] = y; g = M.grad(q[None], TD * .02)[0]; g = unit(V(max(g[0], .25), g[1], 0)); return q + g * (TD * .030 * np.sin(np.pi * np.clip(v, .03, .97)) ** .4 + off), g
    for i in range(nu + 1):
        for j in range(nv + 1): u, v = i / nu, j / nv; q, g = side(u, v); P.append(q); edge = min(1, 4 * min(v, 1 - v) + .2); N.append(unit(g + V(0, (.5 - v) * .5, 0))); U.append((v * hgt * 1.0 / TL + .3, u * bk / TL)); cc, pt = cols(u, v); C.append(cc); PT.append(pt); A_.append(.62 + .38 * edge)
    F = []
    for i in range(nu):
        for j in range(nv): q = i * (nv + 1) + j; F += [[q, q + nv + 1, q + 1], [q + 1, q + nv + 1, q + nv + 2]]
    F = np.array(F); P = np.array(P); N = np.array(N); n = np.cross(P[F[:, 1]] - P[F[:, 0]], P[F[:, 2]] - P[F[:, 0]])
    if (n * N[F[:, 0]]).sum() < 0: F = F[:, ::-1]
    acc.append(piece(M, P, N, F, np.array(C), PT, bone='body', uv=U, ao=A_, vis=FOLDED))
    rows = [[(.20, 5, .30), (.44, 6, .36), (.66, 6, .44)], [(.45, 4, .55)], [(.5, 2, .6)]][lv]; L0 = bk
    for r, (u0, n, k) in enumerate(rows):                               # layered feathers on the shield: this is what makes the edge ragged and real
        for i in range(n):
            v = .10 + .80 * (i + .5) / n; q, g = side(u0, v, TL * .003 * (r + 1)); q2, _ = side(min(1, u0 + .25), v * .9, 0); d = unit(q2 - q); cc, pt = cols(min(1, u0 + k * .5), v); acc.append(feather(M, q, d, g, L0 * k * (1 - .25 * v), hgt * 1.75 / n, CELL['soft'], cc, {'body': 1}, segs=2 if lv == 0 and TL > .4 else 1, droop=.06, vis=FOLDED, part=pt, ao=(.75, 1)))
    for i in range([7, 3, 2][lv]):                                      # tips of the flight feathers over the tail
        n = [7, 3, 2][lv]; t = i / max(1, n - 1); q, g = side(.72 - .12 * t, .25 + .5 * t, -TL * .002); d = unit(V(-.10 - .02 * t, -.05 + .05 * t, -1)); acc.append(feather(M, q, d, unit(g + V(0, .5, 0)), W['past'] * TL * (1 - .55 * t), W['pw'] * (1.5 if lv < 2 else 2.4), CELL['flight'], col('prim', .2 + .6 * t), {'body': 1}, segs=2 if lv == 0 else 1, droop=.02, vis=FOLDED, part=fc.get('ppart', PLUME)))
    return acc
def tail(M, p, o, lv, TD):
    T = p['tail']; n = [T.get('n', 12), 6, 4][lv]; out = []
    for i in range(n):
        x = (i / (n - 1)) * 2 - 1; L = T['L'](abs(x)); cl = T.get('shut', 3) * x; w = T['w'] * [1, 1.8, 2.6][lv]; d = V(np.sin(np.radians(cl)), T.get('drop', -.02), -np.cos(np.radians(cl))); out.append(feather(M, o + V(x * TD * .07, TD * (.05 - .05 * abs(x)) - .0004 * i * 0, -TD * .05), d, V(0, 1, 0), L, w, CELL[T.get('cell', 'tail')], T['col'](abs(x)), {'tail': 1}, segs=[3, 1, 1][lv], droop=T.get('droop', .04), ch=CH_TAIL, phi=np.radians(-x * T['open'] + 0), part=T.get('part', PLUME), cup=.02))
    for i in range([6, 3, 0][lv]):                                      # short feathers above and below its root
        x = (i + .5) / [6, 3, 0][lv] * 2 - 1
        for s in (1, -1): out.append(feather(M, o + V(x * TD * .10, TD * (.10 if s > 0 else -.03), TD * .12), V(x * .2, -.02 * s, -1), V(0, s, 0), T['L'](0) * .42, T['w'] * 1.5 * [1, 1.8][lv], CELL['soft'], hexc(p['feather']['rump' if s > 0 else 'vent']), {'tail': 1}, segs=1, droop=.04, ch=CH_TAIL, phi=np.radians(-x * T['open'] * .7 * s * s), part=p['feather'].get('cpart2', PLUME)))
    return out
def train(M, p, o, lv):                                                 # rows of long feathers, each with its eye, over the back and far behind
    T = p['train']; n = [96, 40, 16][lv]; out = []; rng = np.random.default_rng(5); LT = T['L']
    def chain(t, c): z = np.clip((o[2] - c[2]) / (LT * .24), 0, 3.99); i = int(z); f = z - i; f = f * f * (3 - 2 * f); w = {f'tr{i+1}': 1 - f * .5 if i < 3 else 1.}; w.update({f'tr{i+2}': f * .5} if i < 3 else {}); return w
    for i in range(n):
        g = i * .618034 % 1; row = i / n; x = g * 2 - 1; L = LT * (.30 + .70 * (1 - row) ** .8) * (1 - .05 * abs(x)); fish = row < .12 and lv < 2
        b = o + V(x * .075 * (1 - .2 * row), .030 * (1 - x * x) + .016 * row, .02 * row); cl = x * (6.5 - 2 * row) + rng.normal() * .8; w = (.150 if not fish else .165) * [1, 1.4, 2.1][lv] * (.75 + .25 * (1 - row)); d = V(np.sin(np.radians(cl)), -.012 - .035 * abs(x) + .012 * row, -np.cos(np.radians(cl)))
        out.append(feather(M, b, d, V(x * .35, 1, 0), L, w, CELL['fish' if fish else 'eye'], V(1, 1, 1), chain, part=TRAIN, segs=[7, 4, 3][lv], eye=.60, droop=.0, ch=CH_TRAIN, phi=np.radians(-x * 112 + cl), ao=(.45, 1), cup=.03))
    m = [26, 12, 6][lv]
    for i in range(m):                                                  # small bronze scales that cover the root of the train
        x = (i * .618 % 1) * 2 - 1; r = i / m; b = o + V(x * .07, .034 * (1 - x * x) + .016, .10 * (1 - r)); out.append(feather(M, b, V(x * .25, -.03, -1), V(x * .5, 1, 0), .13 + .10 * r, .060 * [1, 1.6, 2.4][lv], CELL['soft'], hexc('#5d7a2c'), {'tr1': 1}, part=NECK, segs=2, droop=.05, ch=CH_TRAIN, phi=np.radians(-x * 80), ao=(.6, 1)))
    for i in range([18, 9, 4][lv]):                                     # the stiff brown tail that holds the fan up from behind
        k = [18, 9, 4][lv]; x = (i / (k - 1)) * 2 - 1; out.append(feather(M, o + V(x * .05, -.030, .0), V(np.sin(x * .07), -.012, -1), V(0, 1, 0), .38, .075 * [1, 1.8, 3][lv], CELL['tail'], hexc('#5b4431'), {'tr1': 1}, segs=2, droop=.02, ch=CH_TRAIN, phi=-x * 1.45))
    return out
def crest(M, p, o, lv):
    k = p['crest']; out = []; n = [18, 8][lv]
    for i in range(n): x = i / (n - 1) * 2 - 1; d = V((i % 3 - 1) * .07, np.cos(x * .62 + .28), -np.sin(x * .62 + .28)); out.append(feather(M, o + V(0, 0, -x * .006), d, V(1, 0, 0), k['L'] * (1 - .12 * abs(x)), k['L'] * [.24, .42][lv], CELL['crest'], hexc(k['col']), {'crest': 1}, segs=1, part=NECK if k.get('shine') else PLUME, ao=(.8, 1)))
    return out

def plain(c, part=BARE): return lambda u, v: (hexc(c), part)
def tone(*stops): return lambda t: hexc(stops[min(len(stops) - 1, int(t * len(stops)))])
def peafowl(male):
    s = 1. if male else .86
    def paint(q):
        h, N, P = q['h'], q['N'], q['P']; n = len(P); s_ = q['s']; nb = np.clip(q['neck'] + q['head'], 0, 1); ax = np.abs(h[:, 0])
        if male:
            c = np.tile(hexc('#0d2f5e'), (n, 1)); part = np.full(n, NECK); c = mixc(c, hexc('#123f9a'), ss(nb, .3, .9)); c = mixc(c, hexc('#0d3a33'), ss(-N[:, 1], .2, .9) * (1 - nb)); back = ss(N[:, 1], .2, .8) * ss(-s_[:, 2], -.20, .0) * (1 - nb); c = mixc(c, hexc('#6c8a34'), back); th = q['thigh'] > .5; c[th] = hexc('#a08a68'); part[th] = BARE
        else:
            c = np.tile(hexc('#7d6a52'), (n, 1)); part = np.full(n, BARE); c = mixc(c, hexc('#cfc3ab'), ss(-N[:, 1], .0, .8) * (1 - nb)); g = ss(nb, .5, .9); c = mixc(c, hexc('#2c5a3c'), g * .85); part[g > .55] = NECK; top = ss(h[:, 1], .2, .5) * ss(q['head'], .5, .9); c = mixc(c, hexc('#6b4326'), top); part[top > .5] = BARE; c = mixc(c, hexc('#d9cfb9'), ss(q['n3'] if 'n3' in q else q['n2'], .6, .9) * 0)
        hd = q['head'] > .45; w = hd & (ax > .30) & (((h[:, 1] > .30) & (h[:, 1] < .62) & (h[:, 2] > -.4) & (h[:, 2] < 1.1)) | ((h[:, 1] < -.02) & (h[:, 1] > -.55) & (h[:, 2] > -.35) & (h[:, 2] < .75))); c[w] = hexc('#ece9e0'); part[w] = BARE; return c, part
    fc = dict(prim=tone('#8a4f26', '#8f5529', '#7d4722') if male else tone('#5a4634', '#4f3d2e'), sec=tone('#22303a') if male else tone('#6c5843'), ter='#cbbda0' if male else '#75614b', cov='#c9bb9d' if male else '#7f6b54', under='#7d6a55', rump='#55702c' if male else '#6f5c47', vent='#3b2f27' if male else '#cfc4af', tpart=BAR if male else PLUME, cpart=BAR if male else PLUME)
    def closed(u, v):
        if not male: return mixc(hexc('#85705a'), hexc('#5f4c3a'), u), BARE
        if u < .07: return hexc('#14365f'), NECK
        if u > .60 and v > .45: return hexc('#8a5228'), BARE
        return (hexc('#173f6e'), NECK) if u < .16 and v > .3 or (u > .46 and v > .5) else (hexc('#d2c4a6'), BAR)
    fc['closed'] = closed
    p = dict(hip=.405 * s, len=.46 * s, wide=.185 * s, deep=.215 * s, neck=[(.16, .36), (.38, .50), (.64, .53), (.88, .525), (1.075, .56)], nr=[.066 * s, .046 * s, .034 * s, .027 * s, .0235 * s], skull=.0265 * s, leg=[0, .165 * s, .020 * s], shin=.28, hipx=.27, shank=.0072 * s, toe=.070 * s, bare=.72, legs='#7b6f63', eye=.0068 * s, iris='#3a1f12', lod=(3000 if male else 3400, 800, 130),
        bill=dict(L=.036 * s, w=.016 * s, h=.019 * s, hook=.35, col='#8c8578'), wing=dict(arm=(.115 * s, .135 * s, .105 * s), prim=lambda t: .30 * s * (1 - .30 * abs(t - .55)), sec=.235 * s, pw=.062 * s, tip=74, closed=1.02, past=.34, shield=.74), tail=dict(n=10, L=lambda x: (.13 if male else .36) * s * (1 - .25 * x), w=.055 * s, open=38, col=lambda x: hexc('#5b4431' if male else '#5d4a38'), drop=-.10),
        crest=dict(L=.056 * s, col='#1746a8' if male else '#5d5a34', shine=1), feather=fc, paint=paint)
    if male: p['train'] = dict(L=1.30)
    return bird('peacock' if male else 'peahen', p)

def small(name, scale, **o):                                            # crow, myna, pigeon and the others: one plan, other numbers (given for a body 1 long)
    L = scale; f = lambda k, d: o.get(k, d)
    p = dict(hip=f('hip', .52) * L, len=L, wide=f('wide', .44) * L, deep=f('deep', .46) * L, neck=f('neck', [(.10, .36), (.17, .42), (.24, .47), (.31, .51), (.37, .56)]), nr=[L * r for r in f('nr', (.175, .155, .140, .130, .120))], skull=f('skull', .125) * L, leg=[0, f('ankle', .20) * L, .022 * L], shin=f('shin', .35), hipx=.28, shank=f('shank', .0135) * L, toe=f('toe', .16) * L, bare=f('bare', .60), legs=f('legs', '#1b1b1c'), eye=f('eye', .026) * L, iris=f('iris', '#1a0f0a'), patch=o.get('patch'), lod=f('lod', (430, 170, 60)), longleg=f('longleg', 0),
        bill=dict(L=f('bl', .22) * L, w=f('bw', .075) * L, h=f('bh', .095) * L, hook=f('hook', .2), blunt=f('blunt', 1.6), col=f('bill', '#161616'), low=f('low', f('bill', '#161616'))), wing=dict(arm=[L * a for a in f('arm', (.24, .30, .24))], prim=lambda t: L * f('pl', .74) * f('pf', lambda t: 1 - .32 * abs(t - .62))(t), sec=f('sl', .52) * L, pw=f('pw', .135) * L, tip=f('tipa', 76), closed=f('closed', 1.12), past=f('past', .46), shield=f('shield', .70)),
        tail=dict(n=f('tn', 10), L=lambda x: L * f('tl', .62) * f('tf', lambda x: 1 - .08 * x * x)(x), w=f('tw', .13) * L, open=f('topen', 32), shut=f('tshut', 2.5), col=f('tcol', lambda x: hexc('#17181c'))), feather=o['feather'], paint=o['paint'])
    return bird(name, p)
def paintby(fn):
    def g(q): c = np.tile(V(0, 0, 0), (len(q['P']), 1)); part = np.full(len(c), BARE); fn(q, c, part); return c, part
    return g
def put(c, m, col): c[:] = mixc(c, hexc(col), np.asarray(m, float))

def crow():
    def f(q, c, part): put(c, np.ones(len(c)), '#141519'); nape = ss(q['neck'], .25, .6) * (1 - ss(q['head'], .55, .85)); put(c, nape, '#837b72'); put(c, ss(q['s'][:, 2], .18, .36) * (1 - ss(q['head'], .4, .7)) * (1 - nape), '#67615b'); put(c, ss(q['h'][:, 2], -.55, -1.0) * ss(q['head'], .3, .6) * .7, '#837b72')
    k = '#15161a'; return small('crow', .225, feather=dict(prim=tone(k), sec=tone(k), ter=k, cov='#1a1b20', under='#1d1d20', rump=k, vent='#222226', closed=plain('#17181d')), paint=paintby(f), bl=.20, bh=.105, bw=.075, hook=.30, tl=.72, skull=.108, nr=(.170, .142, .120, .108, .100), pl=.86)
def myna():
    def f(q, c, part): put(c, np.ones(len(c)), '#6b4630'); put(c, ss(-q['N'][:, 1], .2, .9) * ss(-q['s'][:, 2], -.05, .2), '#d9cfc2'); put(c, ss(q['neck'] + q['head'], .35, .7), '#191718'); put(c, ss(q['s'][:, 2], .25, .36) * .5 * (1 - ss(q['head'], .1, .3)), '#2c2422')
    return small('myna', .135, feather=dict(prim=lambda t: hexc('#211a17'), sec=tone('#3a2a20'), ter='#6a4731', cov=lambda t: hexc('#ece8df') if t > .88 else hexc('#5f402d'), under='#d8cfc4', rump='#6b4630', vent='#e4ddd2', closed=lambda u, v: (hexc('#efece4') if u > .55 and v > .78 else hexc('#6c4832') if u < .6 else hexc('#33251e'), BARE)), paint=paintby(f), bill='#e3a51f', legs='#dfa92a', patch='#e8b81e', bl=.19, bh=.085, bw=.065, tl=.50, tcol=lambda x: hexc('#1c1614' if x < .8 else '#3a302a'), skull=.130, shank=.017, toe=.19, iris='#5a2c18', hip=.56, ankle=.23)
def pigeon():
    def f(q, c, part): put(c, np.ones(len(c)), '#8d949e'); nb = ss(q['neck'] + q['head'], .25, .6); put(c, nb, '#4e5a68'); part[(q['neck'] > .45) & (q['head'] < .5)] = NECK; put(c, ss(q['head'], .5, .8), '#5a6673'); put(c, ss(q['N'][:, 1], .5, .9) * ss(-q['s'][:, 2], .18, .3), '#c9ced4')
    def cl(u, v): return (hexc('#2b2e34') if (.50 < u < .60 or .74 < u < .84) and v > .12 else hexc('#a3aab3') if u < .9 else hexc('#555a62')), BARE
    return small('pigeon', .20, feather=dict(prim=tone('#6b7078', '#5d6168'), sec=tone('#83898f'), ter='#a3aab3', cov=lambda t: hexc('#a7aeb7'), under='#d7dade', rump='#c3c8ce', vent='#8a9099', closed=cl), paint=paintby(f), bill='#3a3a3e', legs='#b2483f', bl=.105, bh=.055, bw=.05, skull=.098, nr=(.19, .155, .125, .110, .098), wide=.50, deep=.50, hip=.44, ankle=.155, tl=.50, tcol=lambda x: hexc('#737981'), shank=.017, toe=.15, iris='#c25a1e', pl=.84, pf=lambda t: .62 + .44 * t, tipa=84)
def parakeet():
    def f(q, c, part):
        put(c, np.ones(len(c)), '#6fae35'); put(c, ss(-q['N'][:, 1], .1, .8), '#9ac552'); put(c, ss(q['neck'] + q['head'], .3, .7), '#74b83a'); r = ss(q['neck'], .3, .6) * np.exp(-((q['h'][:, 2] * .8 + q['h'][:, 1] * .9 + 1.25) / .28) ** 2); put(c, np.clip(r, 0, 1), '#d8647c'); put(c, ss(-q['h'][:, 1], .45, .7) * ss(q['h'][:, 2], .0, .3) * ss(q['head'], .4, .7), '#15180f')
    g = '#62a02f'; return small('parakeet', .155, feather=dict(prim=tone('#3f7030', '#37642c'), sec=tone('#4f8a30'), ter=g, cov='#74b23c', under='#a9c95a', rump='#5fa63c', vent='#9ac552', closed=lambda u, v: (hexc('#6cab36') if u < .6 else hexc('#3f7030'), BARE)), paint=paintby(f), bill='#c62a22', legs='#8f8a76', bl=.095, bh=.15, bw=.09, hook=.55, blunt=2.2, tl=1.55, tf=lambda x: 1 - .68 * x ** .8, tw=.085, tn=8, topen=16, tshut=1.5, tcol=lambda x: hexc('#5aa06a' if x < .4 else '#6fae35'), skull=.135, hip=.40, ankle=.12, iris='#2a1a10', pl=.92, pf=lambda t: .58 + .48 * t, tipa=86, wide=.40, deep=.42)
def egret():
    def f(q, c, part): put(c, np.ones(len(c)), '#efeee8')
    w = '#efeee8'; return small('egret', .245, feather=dict(prim=tone(w), sec=tone(w), ter=w, cov=w, under='#e4e3dc', rump=w, vent=w, closed=plain(w)), paint=paintby(f), hip=.98, ankle=.46, shin=.10, bare=.50, longleg=1, neck=[(.12, .36), (.34, .52), (.56, .42), (.80, .40), (1.00, .50)], nr=(.130, .080, .058, .052, .052), skull=.066, bill='#d9a526', bl=.27, bh=.055, bw=.045, hook=0, legs='#2a2c27', shank=.0135, toe=.24, tl=.36, tcol=lambda x: hexc(w), iris='#d8c04a', eye=.017, wide=.34, deep=.38, pl=.86, sl=.62, pw=.17, arm=(.32, .42, .26), tipa=70, closed=1.25)
def kite():
    def f(q, c, part): put(c, np.ones(len(c)), '#5d4530'); put(c, ss(q['head'], .3, .7) * .6, '#8a725a'); put(c, ss(-q['N'][:, 1], .2, .9) * .5, '#6e5036')
    return small('kite', .30, feather=dict(prim=lambda t: hexc('#2b211a'), sec=tone('#3d2f24'), ter='#5d4531', cov=lambda t: hexc('#7a5f44') if t < .5 else hexc('#5a4330'), under='#6a4f38', rump='#5d4530', vent='#7a5a3c', closed=lambda u, v: (hexc('#5c4430') if u < .55 else hexc('#33271e'), BARE)), paint=paintby(f), bill='#23211f', bl=.15, bh=.11, bw=.08, hook=1.3, legs='#c9a640', hip=.40, ankle=.13, arm=(.42, .56, .34), pl=1.05, pf=lambda t: 1 - .42 * abs(t - .55), sl=.66, pw=.17, tipa=70, tl=.86, tf=lambda x: .62 + .38 * x ** 1.2, tw=.16, topen=24, tshut=2.5, tcol=lambda x: hexc('#57402d'), skull=.118, wide=.40, deep=.40, past=.75, closed=1.35)

def sparrow():                                                          # house sparrow, cock: grey crown, chestnut sides, black bib
    def f(q, c, part): put(c, np.ones(len(c)), '#70502f'); st = np.sin(q['P'][:, 0] * 900) * .5 + .5; put(c, ss(q['N'][:, 1], .2, .8) * st * .6, '#3a2c20'); put(c, ss(-q['N'][:, 1], -.2, .5), '#c9c2b4'); h = q['head']; put(c, ss(h, .3, .6), '#b9b2a4'); put(c, ss(h, .3, .6) * ss(q['h'][:, 1], .25, .6), '#77756f'); put(c, ss(h, .3, .6) * ss(-q['h'][:, 2], .0, .5) * ss(q['h'][:, 1], -.3, .1) * (1 - ss(q['h'][:, 1], .5, .7)), '#7a3e20'); put(c, np.maximum(ss(h, .4, .7) * ss(-q['h'][:, 1], .30, .55) * ss(q['h'][:, 2], -.1, .3), ss(q['neck'], .3, .6) * ss(-q['N'][:, 1] + q['N'][:, 2], .5, 1.0) * (1 - ss(h, .5, .8))), '#1d1a18')
    return small('sparrow', .088, feather=dict(prim=tone('#3b2e24'), sec=tone('#4b3828'), ter='#8a5f38', cov=lambda t: hexc('#e6dfd0') if t > .86 else hexc('#85522c'), under='#b5ada0', rump='#8b8378', vent='#cfc8ba', closed=lambda u, v: (hexc('#e6dfd0') if .30 < u < .36 else hexc('#8a5430') if u < .30 else hexc('#8a6a45') if int(u * 14) % 2 else hexc('#3a2d22'), BARE)), paint=paintby(f), bill='#2a2724', legs='#a5826a', bl=.14, bh=.13, bw=.11, hook=.1, blunt=1.5, tl=.56, tcol=lambda x: hexc('#40332a'), skull=.155, nr=(.20, .19, .175, .165, .155), neck=[(.10, .34), (.15, .38), (.20, .42), (.25, .45), (.30, .48)], hip=.44, ankle=.17, shank=.017, toe=.20)
def bulbul():                                                           # red-vented bulbul: black head with a short crest, scaly brown back, red under the tail
    def f(q, c, part): put(c, np.ones(len(c)), '#5d4a3c'); sc = .5 + .5 * np.sin(q['P'][:, 2] * 700 + 2 * np.sin(q['P'][:, 0] * 600)); put(c, sc * .35, '#a08f7c'); put(c, ss(-q['N'][:, 1], .2, .8) * ss(-q['s'][:, 2], -.1, .2), '#c9bfb0'); put(c, ss(q['neck'] + q['head'], .5, .85), '#151314')
    k = '#4a3a30'; return small('bulbul', .112, feather=dict(prim=tone(k), sec=tone('#54433a'), ter='#6a5646', cov='#6b5747', under='#a59a8c', rump='#cfc6b8', vent='#c4261c', closed=plain('#57463a')), paint=paintby(f), bill='#141314', legs='#2a2422', bl=.15, bh=.065, bw=.06, hook=.25, tl=.78, tcol=lambda x: hexc('#231d1b' if x < .86 else '#d8d0c4'), skull=.140, nr=(.19, .165, .150, .140, .135), neck=[(.10, .36), (.17, .41), (.23, .45), (.30, .49), (.36, .53)], hip=.42, ankle=.15, shank=.015, toe=.17)
def babbler():                                                          # jungle babbler: untidy grey-brown, yellow beak, a pale angry eye
    def f(q, c, part): put(c, np.ones(len(c)), '#8b8072'); put(c, (noise(q['P'], 260) * .5 + .5) * .4, '#6c6155'); put(c, ss(-q['N'][:, 1], .1, .8) * .7, '#b0a594')
    return small('babbler', .135, feather=dict(prim=tone('#6b6054'), sec=tone('#786c5e'), ter='#8b8072', cov='#857a6b', under='#a59a8a', rump='#9a8f80', vent='#a89c8a', closed=plain('#7d7264')), paint=paintby(f), bill='#e0b94a', legs='#d9bd6a', bl=.17, bh=.095, bw=.07, hook=.5, tl=.92, tw=.15, tcol=lambda x: hexc('#7a6f62'), skull=.138, nr=(.21, .18, .160, .148, .140), neck=[(.09, .35), (.15, .40), (.21, .44), (.27, .48), (.33, .52)], iris='#e9e4cf', eye=.030, hip=.48, ankle=.20, shank=.018, toe=.20, wide=.48, deep=.50)
def dove():                                                             # spotted dove: pinkish front, a black patch with white dots on the neck, spotted brown back
    def f(q, c, part):
        put(c, np.ones(len(c)), '#a88d7c'); up = ss(q['N'][:, 1], .1, .7); sp = (np.sin(q['P'][:, 0] * 420) * np.sin(q['P'][:, 2] * 420) > .25) * 1.; put(c, up, '#7d6a59'); put(c, up * sp * .6, '#c9ae94'); put(c, ss(q['neck'] + q['head'], .4, .8), '#b49c96'); put(c, ss(q['head'], .5, .8) * .6, '#a5a1a4'); nk = ss(q['neck'], .4, .7) * (1 - ss(q['head'], .4, .6)) * ss(np.abs(q['N'][:, 0]) - 1.1 * np.abs(q['N'][:, 2]), .1, .5); put(c, nk, '#1c1a1b'); put(c, nk * (np.sin(q['P'][:, 1] * 900) * np.sin(q['P'][:, 2] * 900) > .15) * .9, '#e6e1da')
    return small('dove', .165, feather=dict(prim=tone('#55493f'), sec=tone('#6a5c50'), ter='#8d7865', cov=lambda t: hexc('#a3a4a8') if t > .8 else hexc('#8a7462'), under='#8f8a88', rump='#7d6c5c', vent='#b9a89c', closed=lambda u, v: (hexc('#c4a88e') if int(u * 13) % 3 == 0 and v > .5 else hexc('#8a7360') if u < .75 else hexc('#54483e'), BARE)), paint=paintby(f), bill='#3a3634', legs='#a5504a', bl=.10, bh=.045, bw=.042, skull=.092, nr=(.18, .140, .110, .096, .090), hip=.40, ankle=.14, tl=.76, tcol=lambda x: hexc('#5d5148' if x < .7 else '#cdc6be'), shank=.016, toe=.15, iris='#b0603a', pl=.84, tipa=84, wide=.46, deep=.46)
def kingfisher():                                                       # white-throated kingfisher: brown head, white bib, blue back, a big red beak
    def f(q, c, part): put(c, np.ones(len(c)), '#5d2f1c'); put(c, ss(q['N'][:, 1], .3, .8) * (1 - ss(q['neck'] + q['head'], .2, .6)), '#1aa6c4'); fr = ss(q['N'][:, 2] - .4 * q['N'][:, 1], .35, .75); put(c, fr * np.maximum(ss(q['neck'], .2, .6) * (1 - ss(q['h'][:, 1], -.5, -.2) * ss(q['head'], .4, .7)), ss(q['s'][:, 2], .22, .34) * (1 - q['head'])), '#f2efe8')
    b = '#128fb4'; return small('kingfisher', .130, feather=dict(prim=lambda t: hexc('#e9ecec') if t < .45 else hexc('#1b1d22'), sec=tone(b), ter='#17a0c0', cov=lambda t: hexc('#17181c') if .35 < t < .8 else hexc('#5d2f1c') if t <= .35 else hexc(b), under='#7a4a30', rump='#35c4dc', vent='#5d2f1c', closed=lambda u, v: (hexc('#5a2d1a') if v > .82 else hexc('#17181c') if v > .68 else hexc('#15a0c4') if u < .82 else hexc('#1b1d22'), BARE)), paint=paintby(f), bill='#c4321e', legs='#c4402a', bl=.50, bh=.14, bw=.105, hook=0, blunt=1.2, skull=.185, nr=(.20, .19, .185, .18, .18), neck=[(.12, .34), (.18, .37), (.25, .40), (.32, .42), (.38, .45)], hip=.34, ankle=.10, shank=.016, toe=.14, tl=.60, tcol=lambda x: hexc('#1590b4'), eye=.030)
def lapwing():                                                          # red-wattled lapwing: black hood and bib, white stripe and belly, bronze back, long yellow legs
    def f(q, c, part): put(c, np.ones(len(c)), '#efece4'); put(c, ss(q['N'][:, 1], .0, .5), '#8d7a62'); n = ss(q['neck'] + q['head'], .35, .7); put(c, n, '#151517'); side = ss(np.abs(q['N'][:, 0]), .55, .85) * ss(-q['h'][:, 2], .2, .7) * n; put(c, side, '#efece4'); put(c, ss(q['s'][:, 2], .28, .38) * ss(q['N'][:, 2], .4, .8) * (1 - n), '#151517'); put(c, ss(q['head'], .5, .8) * np.exp(-(((q['h'] - V(0, .0, .95)) ** 2).sum(1)) / .12) * (np.abs(q['h'][:, 0]) > .2), '#c8281c')
    return small('lapwing', .165, feather=dict(prim=tone('#18181a'), sec=lambda t: hexc('#efece4') if t < .5 else hexc('#1c1c1e'), ter='#8d7a62', cov=lambda t: hexc('#efece4') if t > .7 else hexc('#8d7a62'), under='#efece4', rump='#efece4', vent='#efece4', closed=lambda u, v: (hexc('#8d7a62') if u < .74 else hexc('#1a1a1c'), BARE)), paint=paintby(f), bill='#c8281c', legs='#d9b22c', bl=.20, bh=.055, bw=.05, hook=0, skull=.105, patch='#c8281c', nr=(.17, .125, .105, .098, .095), neck=[(.12, .36), (.22, .42), (.32, .45), (.41, .48), (.49, .53)], hip=.86, ankle=.44, shin=.06, bare=.50, longleg=1, shank=.0155, toe=.17, tl=.52, tcol=lambda x: hexc('#efece4' if x < .55 or x > .9 else '#17171a'), iris='#7a1a14')

ALL = dict(dog=dog, leopard=leopard, squirrel=squirrel, peacock=lambda: peafowl(1), peahen=lambda: peafowl(0), crow=crow, myna=myna, pigeon=pigeon, parakeet=parakeet, egret=egret, kite=kite, cat=cat, monkey=monkey, sparrow=sparrow, bulbul=bulbul, babbler=babbler, dove=dove, kingfisher=kingfisher, lapwing=lapwing)
def make(n):
    M, lods, info = ALL[n](); OUT.mkdir(exist_ok=True); b, t, v = save(OUT / f'{n}.bin', M, lods, info); return f'{n:10s} {b/1024:6.0f} KB  triangles {t}  points {v}  bones {len(M.bones)}'
if __name__ == '__main__':
    with Pool(4) as p:
        for r in p.imap_unordered(make, sys.argv[1:] or sorted(ALL, key=lambda n: -len(n))): print(r, flush=True)
