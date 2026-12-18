# =====================================================================
#  VAELGRIM, la Flamme du Néant — boss final d'Unsung Vale (MELEC-MTNE)
#  Modélisation Blender (bpy 5.x) d'après le dessin de référence :
#  chevalier en armure noire-violette, heaume couronné de pointes et de
#  cornes, yeux violets, épaulières en lames bordées d'or rose, cape en
#  lambeaux, épée géante dentelée à la lame lumineuse, éclats de cristal.
#
#  Ce fichier construit le maillage, le squelette et les poids.
#  vaelgrim_anim.py y ajoute les animations, vaelgrim_build.py exporte.
#  Unités : mètres, personnage tourné vers -Y (Blender) = +Z (glTF / jeu).
# =====================================================================
import bpy, math, random
from mathutils import Vector, Matrix, Quaternion

R = random.Random(1987)
MATS = ['armor_dark', 'armor_mid', 'trim', 'cloth', 'leather', 'glow', 'blade', 'blade_edge', 'crystal', 'inner', 'stone', 'stone_dark', 'rune', 'page']
MI = {n: i for i, n in enumerate(MATS)}
V = Vector

# ---------------------------------------------------------------------
#  squelette (tête, queue, parent) — pose de repos : bras légèrement écartés
# ---------------------------------------------------------------------
BONES = [
    ('root',       (0, 0, 0),           (0, 0, .25),          None),
    ('hips',       (0, 0, 1.10),        (0, 0, 1.34),         'root'),
    ('spine',      (0, 0, 1.34),        (0, .01, 1.56),       'hips'),
    ('chest',      (0, .01, 1.56),      (0, .02, 1.84),       'spine'),
    ('neck',       (0, .03, 1.84),      (0, .0, 2.00),        'chest'),
    ('head',       (0, 0, 2.00),        (0, 0, 2.30),         'neck'),
]
for s, X in (('L', 1), ('R', -1)):
    BONES += [
        ('clav.' + s,     (X * .10, .02, 1.80),  (X * .40, .04, 1.86),   'chest'),
        ('upperarm.' + s, (X * .46, .04, 1.84),  (X * .64, .06, 1.44),   'clav.' + s),
        ('forearm.' + s,  (X * .64, .06, 1.44),  (X * .76, -.02, 1.08),  'upperarm.' + s),
        ('hand.' + s,     (X * .76, -.02, 1.08), (X * .80, -.06, .94),   'forearm.' + s),
        ('thigh.' + s,    (X * .17, 0, 1.06),    (X * .21, -.02, .60),   'hips'),
        ('shin.' + s,     (X * .21, -.02, .60),  (X * .23, .04, .12),    'thigh.' + s),
        ('foot.' + s,     (X * .23, .04, .12),   (X * .24, -.20, .03),   'shin.' + s),
    ]
# l'épée : tenue dans la main droite, pointée vers l'avant au repos
BONES += [('sword', (-.80, -.06, .94), (-.80, -.80, .94), 'hand.R')]
# cape : trois chaînes de trois os dans le dos
for c, X in (('L', .30), ('C', 0.0), ('R', -.30)):
    BONES += [
        ('cape.%s1' % c, (X * .9, .30, 1.82), (X * 1.05, .40, 1.30), 'chest'),
        ('cape.%s2' % c, (X * 1.05, .40, 1.30), (X * 1.25, .48, .75), 'cape.%s1' % c),
        ('cape.%s3' % c, (X * 1.25, .48, .75), (X * 1.45, .56, .12), 'cape.%s2' % c),
    ]
BH = {b[0]: (V(b[1]), V(b[2]), b[3]) for b in BONES}

# ---------------------------------------------------------------------
#  pièces de maillage
# ---------------------------------------------------------------------
class Part:
    def __init__(self, name, bone, flat=False, smooth=38):
        self.name, self.bone, self.flat, self.smooth = name, bone, flat, smooth
        self.v, self.f, self.m, self.w = [], [], [], []

    def vert(self, p, w=None):
        self.v.append(V(p)); self.w.append(w); return len(self.v) - 1

    def face(self, idx, mat):
        self.f.append(list(idx)); self.m.append(MI[mat])


PARTS = []


def part(name, bone, **kw):
    p = Part(name, bone, **kw); PARTS.append(p); return p


def basis(axis, up_hint=V((0, 0, 1))):
    a = V(axis).normalized()
    h = V(up_hint) if abs(V(up_hint).normalized().dot(a)) < .95 else V((1, 0, 0))
    u = (h - a * h.dot(a)).normalized()
    v = a.cross(u)
    return u, v, a


def ring(c, axis, rx, ry, n, rot=0.0, hint=V((1, 0, 0)), fn=None):
    u, v, a = basis(axis, hint)
    pts = []
    for i in range(n):
        t = rot + i / n * 2 * math.pi
        k = fn(t) if fn else 1.0
        pts.append(V(c) + u * (math.cos(t) * rx * k) + v * (math.sin(t) * ry * k))
    return pts


def loft(P, rings, mat, cap0=True, cap1=True, w=None):
    n = len(rings[0]); b = len(P.v)
    for r in rings:
        for p in r: P.vert(p, w)
    for ri in range(len(rings) - 1):
        for i in range(n):
            a = b + ri * n + i; bb = b + ri * n + (i + 1) % n
            P.face([a, bb, bb + n, a + n], mat)
    if cap0:
        c = P.vert(sum(rings[0], V()) / n, w)
        for i in range(n): P.face([c, b + (i + 1) % n, b + i], mat)
    if cap1:
        last = b + (len(rings) - 1) * n
        c = P.vert(sum(rings[-1], V()) / n, w)
        for i in range(n): P.face([c, last + i, last + (i + 1) % n], mat)
    return b


def tube(P, pts, radii, n, mat, tip=True, hint=V((1, 0, 0)), squash=1.0, cap0=True):
    """tube le long d'une ligne brisée, cadres transportés ; rayon 0 au bout = pointe"""
    pts = [V(p) for p in pts]
    rings = []
    prev_u = None
    for i, p in enumerate(pts):
        if i == 0: t = pts[1] - pts[0]
        elif i == len(pts) - 1: t = pts[-1] - pts[-2]
        else: t = (pts[i + 1] - pts[i - 1])
        t.normalize()
        if prev_u is None:
            u, v, a = basis(t, hint)
        else:
            u = (prev_u - t * prev_u.dot(t)).normalized(); v = t.cross(u)
        prev_u = u
        r = radii[i]
        rings.append([p + u * (math.cos(k / n * 6.2832) * r) + v * (math.sin(k / n * 6.2832) * r * squash) for k in range(n)])
    if tip and radii[-1] <= 1e-4:
        b = len(P.v)
        for r in rings[:-1]:
            for q in r: P.vert(q)
        for ri in range(len(rings) - 2):
            for i in range(n):
                a = b + ri * n + i; bb = b + ri * n + (i + 1) % n
                P.face([a, bb, bb + n, a + n], mat)
        t_ = P.vert(pts[-1]); last = b + (len(rings) - 2) * n
        for i in range(n): P.face([last + i, last + (i + 1) % n, t_], mat)
        if cap0:
            c = P.vert(pts[0])
            for i in range(n): P.face([c, b + (i + 1) % n, b + i], mat)
        return b
    return loft(P, rings, mat, cap0=cap0, cap1=True)


def spike(P, base, d, L, r, mat, n=4, bend=None, rot=0.0):
    d = V(d).normalized(); base = V(base)
    b = bend if bend is not None else V((0, 0, 0))
    mid = base + d * (L * .5) + b * .5
    end = base + d * L + b
    return tube(P, [base, mid, end], [r, r * .55, 0.0], n, mat, hint=V((math.cos(rot), math.sin(rot), .3)))


def offset_poly(pts, d):
    n = len(pts); out = []
    for i in range(n):
        p0 = V(pts[i - 1]); p1 = V(pts[i]); p2 = V(pts[(i + 1) % n])
        e1 = (p1 - p0).normalized(); e2 = (p2 - p1).normalized()
        n1 = V((-e1.y, e1.x)); n2 = V((-e2.y, e2.x))
        bsc = n1 + n2
        if bsc.length < 1e-6: bsc = n1
        bsc.normalize()
        cosh = max(.45, bsc.dot(n1))
        out.append(p1 + bsc * (d / cosh))
    return out


def plate(P, outline, O, U, Vv, cu=0.0, cv=0.0, thick=.03, trim=.022, core='armor_dark', rim='trim',
          sink=.006, twist=0.0, w=None, bulge=0.0, arc=0.0):
    """plaque d'armure : coeur sombre légèrement enfoncé, liseré d'or rose, épaisseur, courbure"""
    U = V(U).normalized(); Vv = V(Vv).normalized(); N = U.cross(Vv).normalized(); O = V(O)
    outer = [V(p) for p in outline]
    # orientation CCW
    area = sum(outer[i - 1].x * outer[i].y - outer[i].x * outer[i - 1].y for i in range(len(outer)))
    if area < 0: outer.reverse()
    inner = offset_poly(outer, trim)
    cx = sum((p.x for p in outer)) / len(outer); cy = sum((p.y for p in outer)) / len(outer)
    rad = max((p - V((cx, cy))).length for p in outer) or 1

    def M(p, wv):
        u, v = p.x, p.y
        dd = ((u - cx) ** 2 + (v - cy) ** 2) / (rad * rad)
        h = wv + cu * u * u + cv * v * v + bulge * (1 - min(1, dd))
        tw = twist * v
        uu = u * math.cos(tw); hh = h + u * math.sin(tw)
        return O + U * uu + Vv * (v + arc * u * u) + N * hh

    n = len(outer); b = len(P.v)
    for p in outer: P.vert(M(p, 0.0), w)          # b .. b+n   bord avant
    for p in inner: P.vert(M(p, 0.0), w)          # b+n        liseré intérieur
    for p in inner: P.vert(M(p, -sink), w)        # b+2n       coeur
    for p in outer: P.vert(M(p, -thick), w)       # b+3n       dos
    for i in range(n):
        j = (i + 1) % n
        P.face([b + i, b + j, b + n + j, b + n + i], rim)                 # liseré
        P.face([b + n + i, b + n + j, b + 2 * n + j, b + 2 * n + i], rim) # marche
        P.face([b + 3 * n + i, b + 3 * n + j, b + j, b + i], rim)         # tranche
    P.face([b + 2 * n + i for i in range(n)], core)
    P.face([b + 3 * n + i for i in reversed(range(n))], 'inner')
    return N


def chevron(width, height, notch, tipy=None):
    """plaque en V qui pointe vers le bas"""
    w = width / 2
    t = -height if tipy is None else tipy
    return [(-w, 0), (0, notch), (w, 0), (w * .82, -height * .55), (0, t), (-w * .82, -height * .55)]


def blade_outline(L, w0, w1, teeth, seed):
    rr = random.Random(seed)
    right = []
    n = teeth
    for i in range(n + 1):
        t = i / n
        y = t * L
        wd = (w0 + (w1 - w0) * t) / 2
        if t > .82: wd *= max(.0, (1 - t) / .18) ** .8
        right.append((wd, y))
        if i < n and t < .86:
            # dent : pointe vers le haut-extérieur puis creux
            y2 = y + L / n * .55
            wd2 = (w0 + (w1 - w0) * (y2 / L)) / 2
            right.append((wd2 + .035 + rr.random() * .03, y2 + .02))
            right.append((wd2 - .012, y2 + .05))
    right[-1] = (0.0, L * 1.02)
    left = [(-x * (.96 + .08 * rr.random()), y + .01 * (rr.random() - .5)) for (x, y) in reversed(right[:-1])]
    return right + left


# =====================================================================
#  CORPS
# =====================================================================
def build():
    # ---------------- bassin / torse ----------------
    T = part('torso', 'chest')
    def torso_w(z):
        # poids : hanches -> colonne -> poitrine
        if z < 1.30: return {'hips': 1.0}
        if z < 1.42: k = (z - 1.30) / .12; return {'hips': 1 - k, 'spine': k}
        if z < 1.56: return {'spine': 1.0}
        if z < 1.66: k = (z - 1.56) / .10; return {'spine': 1 - k, 'chest': k}
        return {'chest': 1.0}
    prof = [  # z, demi-largeur, demi-profondeur, avance (y)
        (1.00, .29, .21, .02), (1.10, .32, .22, .01), (1.22, .29, .2, 0), (1.34, .28, .19, -.01),
        (1.46, .34, .23, -.02), (1.58, .44, .27, -.04), (1.70, .49, .29, -.045), (1.80, .46, .27, -.02),
        (1.88, .29, .2, .02), (1.93, .13, .13, .03)]
    rings = []
    for z, wx, wy, yo in prof:
        rg = ring((0, yo, z), (0, 0, 1), wx, wy, 14, rot=math.pi / 14,
                  fn=lambda t: 1 + .08 * math.cos(2 * t) * (1 if True else 0))
        rings.append(rg)
    b0 = len(T.v)
    loft(T, rings, 'armor_dark')
    for i in range(b0, len(T.v)): T.w[i] = torso_w(T.v[i].z)

    # plastron : chevrons empilés bordés d'or (devant = -Y)
    for k, (z, wd, ht) in enumerate([(1.82, .74, .24), (1.68, .66, .22), (1.54, .54, .2), (1.41, .44, .17), (1.29, .36, .14)]):
        Pp = part('chest_ch%d' % k, 'chest' if z > 1.6 else 'spine', flat=True)
        plate(Pp, chevron(wd, ht, -.07), (0, -.29 + (1.8 - z) * .1 - .01 * k, z), (1, 0, 0), (0, -.25, 1),
              cu=.9, cv=0, thick=.03, trim=.02, core='armor_mid' if k % 2 else 'armor_dark', bulge=.025)
    # col / gorgerin en pointes
    G = part('gorget', 'chest', flat=True)
    for i in range(9):
        a = (i / 8 - .5) * 2.4
        base = V((math.sin(a) * .2, -math.cos(a) * .14 + .02, 1.86))
        spike(G, base, (math.sin(a) * .5, -math.cos(a) * .3, 1), .16 + .05 * (1 - abs(i - 4) / 4), .035, 'armor_dark', n=4)
    # gemme du plexus
    Gm = part('gem_chest', 'chest', flat=True)
    tube(Gm, [(0, -.33, 1.62), (0, -.37, 1.66), (0, -.33, 1.72)], [.0001, .045, .0001], 6, 'glow', tip=False)
    # ceinture + boucle
    Bt = part('belt', 'hips', flat=False)
    loft(Bt, [ring((0, .01, z), (0, 0, 1), .30 + d, .22 + d, 16) for z, d in ((1.07, .01), (1.13, .015), (1.17, .005))], 'leather')
    Bk = part('buckle', 'hips', flat=True)
    plate(Bk, [(-.08, .05), (.08, .05), (.06, -.05), (0, -.09), (-.06, -.05)], (0, -.245, 1.13), (1, 0, 0), (0, 0, 1),
          thick=.03, trim=.018, core='armor_mid')
    tube(Bk, [(0, -.262, 1.13), (0, -.285, 1.13)], [.022, .0001], 5, 'glow', tip=True)

    # jupe d'armure : tassettes en chevrons devant/côtés/derrière (suivent les cuisses)
    for side, X in (('L', 1), ('R', -1)):
        for row in range(3):
            z = 1.05 - row * .14
            Pt = part('tasset_%s%d' % (side, row), 'thigh.' + side, flat=True)
            ang = math.radians(28 + row * 4)
            O = V((X * (.15 + row * .015), -.23 - row * .02, z))
            plate(Pt, chevron(.30 - row * .03, .22, .03), O, (math.cos(ang) * X, -math.sin(ang) * .3, 0), (0, -.12, 1),
                  cu=.7, thick=.025, trim=.018, core='armor_mid' if row == 1 else 'armor_dark', bulge=.012)
        for row in range(2):
            z = 1.06 - row * .16
            Pt = part('tside_%s%d' % (side, row), 'thigh.' + side, flat=True)
            plate(Pt, chevron(.26, .26, .02), (X * (.31 + row * .03), .0, z), (0, X * -1, 0), (X * .25, 0, 1),
                  cu=.6, thick=.025, trim=.018, core='armor_dark', bulge=.01)
    for row in range(2):
        Pb = part('tback%d' % row, 'hips', flat=True)
        plate(Pb, chevron(.46, .3, .02), (0, .23 + row * .02, 1.04 - row * .15), (-1, 0, 0), (0, .2, 1),
              cu=.8, thick=.025, trim=.018, core='armor_dark')

    # ---------------- jambes ----------------
    for side, X in (('L', 1), ('R', -1)):
        th_h, th_t, _ = BH['thigh.' + side]; sh_h, sh_t, _ = BH['shin.' + side]; ft_h, ft_t, _ = BH['foot.' + side]
        Lg = part('leg_' + side, 'thigh.' + side)
        rings = []; ws = []
        for i in range(6):
            t = i / 5; c = th_h.lerp(th_t, t); r = .18 - .04 * t
            rings.append(ring(c, th_t - th_h, r, r * .95, 12)); ws.append({'thigh.' + side: 1.0} if t < .85 else {'thigh.' + side: .5, 'shin.' + side: .5})
        b = loft(Lg, rings, 'armor_dark')
        for i in range(b, len(Lg.v)):
            Lg.w[i] = ws[min(5, (i - b) // 12)] if (i - b) < 72 else ws[0 if i == len(Lg.v) - 2 else 5]
        Sh = part('shin_' + side, 'shin.' + side)
        rings = []
        for i in range(6):
            t = i / 5; c = sh_h.lerp(sh_t, t); r = .14 - .035 * t + (.025 if 0.1 < t < .5 else 0)
            rings.append(ring(c, sh_t - sh_h, r, r * 1.05, 12))
        loft(Sh, rings, 'armor_dark')
        # genouillère à pointe
        Kn = part('knee_' + side, 'shin.' + side, flat=True)
        plate(Kn, [(-.11, .08), (0, .14), (.11, .08), (.1, -.08), (0, -.16), (-.1, -.08)], sh_h + V((0, -.14, .02)), (1, 0, 0), (0, -.2, 1),
              cu=2.5, cv=.6, thick=.03, trim=.02, core='armor_mid', bulge=.03)
        spike(Kn, sh_h + V((0, -.19, .04)), (0, -1, .35), .17, .045, 'trim', n=4)
        # jambières : chevrons empilés (comme sur le dessin)
        for k in range(5):
            z = .50 - k * .085
            Pc = part('greave_%s%d' % (side, k), 'shin.' + side, flat=True)
            plate(Pc, chevron(.22 - k * .012, .12, .025), V((X * (.215 + k * .004), -.115 - .012 * k, z)), (1, 0, 0), (0, -.15, 1),
                  cu=3.0, thick=.022, trim=.016, core='armor_dark' if k % 2 else 'armor_mid', bulge=.008)
        # ailettes latérales sur la cuisse
        for k in range(3):
            Pc = part('thighfin_%s%d' % (side, k), 'thigh.' + side, flat=True)
            z = .95 - k * .12
            plate(Pc, chevron(.16, .16, .02), V((X * (.33 - k * .02), -.02, z)), (0, -X * 1, 0), (X * .3, 0, 1),
                  cu=1.5, thick=.02, trim=.015, core='armor_dark')
        # solerets pointus
        Ft = part('foot_' + side, 'foot.' + side, flat=True)
        c0 = ft_h + V((0, .06, -.06)); c1 = ft_h + V((0, -.12, -.07)); c2 = ft_t + V((0, -.08, -.0))
        tube(Ft, [c0, c1, c2, c2 + V((0, -.12, .01))], [.11, .1, .06, 0.0], 6, 'armor_dark', squash=.65, hint=V((1, 0, 0)))
        for k in range(3):
            plate(Ft, chevron(.15 - k * .02, .09, .02), ft_h + V((0, -.08 - k * .07, .0 - k * .015)), (1, 0, 0), (0, -1, .45),
                  cu=4, thick=.015, trim=.012, core='armor_mid')

    # ---------------- bras ----------------
    for side, X in (('L', 1), ('R', -1)):
        ua_h, ua_t, _ = BH['upperarm.' + side]; fa_h, fa_t, _ = BH['forearm.' + side]; hd_h, hd_t, _ = BH['hand.' + side]
        Ua = part('uarm_' + side, 'upperarm.' + side)
        loft(Ua, [ring(ua_h.lerp(ua_t, t), ua_t - ua_h, .15 - .025 * t, .145 - .025 * t, 10) for t in (0, .35, .7, 1.0)], 'armor_dark')
        for i in range(len(Ua.v)):
            d = (Ua.v[i] - ua_h).dot((ua_t - ua_h).normalized()) / (ua_t - ua_h).length
            Ua.w[i] = {'upperarm.' + side: 1.0} if d < .82 else {'upperarm.' + side: .5, 'forearm.' + side: .5}
        # coude à pointe
        El = part('elbow_' + side, 'forearm.' + side, flat=True)
        spike(El, fa_h + V((X * .03, .1, 0)), (X * .3, 1, .2), .2, .05, 'trim', n=4)
        # avant-bras / canon d'avant-bras évasé
        Fa = part('farm_' + side, 'forearm.' + side)
        loft(Fa, [ring(fa_h.lerp(fa_t, t), fa_t - fa_h, r, r, 10) for t, r in ((0, .12), (.4, .14), (.85, .165), (1, .12))], 'armor_dark')
        for k in range(3):  # lames sur l'extérieur de l'avant-bras
            base = fa_h.lerp(fa_t, .25 + k * .25) + V((X * .11, .05, 0))
            spike(El, base, (X * .7, .5, .6), .16 - k * .03, .035, 'armor_mid', n=4)
        Vb = part('vambrace_' + side, 'forearm.' + side, flat=True)
        ax = (fa_t - fa_h).normalized()
        plate(Vb, [(-.07, .2), (.07, .2), (.09, -.15), (0, -.22), (-.09, -.15)], fa_h.lerp(fa_t, .5) + V((0, -.12, 0)),
              (1, 0, 0), ax, cu=3.5, thick=.02, trim=.015, core='armor_mid', bulge=.015)
        # gantelet
        Hd = part('hand_' + side, 'hand.' + side, flat=True)
        c = hd_h.lerp(hd_t, .5)
        tube(Hd, [hd_h + V((0, 0, .02)), c, hd_t + V((0, -.02, -.04))], [.085, .095, .06], 7, 'armor_dark', squash=.8)
        for k in range(4):
            fb = c + V((X * .02 - X * .03 * k + X * .03, -.08, -.03 - .01 * k))
            spike(Hd, fb, (0, -1, -.6), .09, .025, 'armor_mid', n=4)
        spike(Hd, hd_h + V((X * .06, -.04, 0)), (X * .4, -.6, .5), .1, .03, 'trim', n=4)

    # ---------------- épaulières (le signe du dessin) ----------------
    for side, X in (('L', 1), ('R', -1)):
        cl_h, cl_t, _ = BH['clav.' + side]
        bone = 'clav.' + side
        S = part('pauldron_' + side, bone, flat=True)
        base = cl_t + V((X * .12, .0, .0))
        # dôme massif
        loft(S, [ring(base + V((X * dx, 0, dz)), (X * 1, 0, -.35), r, r * .95, 12, hint=V((0, 0, 1)))
                 for dx, dz, r in ((-.16, .02, .14), (-.06, .05, .2), (.06, .03, .21), (.16, -.04, .17), (.22, -.12, .08))], 'inner')
        for k in range(4):
            Vd = V((X * (.45 + k * .12), 0, -.85)).normalized()
            Ud = V((0, -1, 0)) if X > 0 else V((0, 1, 0))
            O = base + V((X * (-.06 + .075 * k), 0, .2 - .105 * k))
            hw = .25 + k * .015
            plate(S, [(-hw, .02), (-hw * .55, .07), (0, .09), (hw * .55, .07), (hw, .02), (hw * .9, -.1), (0, -.13), (-hw * .9, -.1)], O, Ud, -Vd,
                  cu=-2.4, cv=-.6, thick=.03, trim=.02, core='armor_dark' if k % 2 == 0 else 'armor_mid', bulge=.02)
        # grandes lames en croissant, de face, qui montent vers l'extérieur (3 couches, de l'arrière vers l'avant)
        for k in range(3):
            L = .78 - k * .13
            ang = math.radians(38 + k * 17)
            U = V((math.cos(ang) * X, 0, math.sin(ang)))        # long de la lame
            Wd = V((-math.sin(ang) * X, 0, math.cos(ang)))      # largeur (vers le haut-intérieur)
            O = base + V((X * (-.02 + k * .03), .10 - k * .085, .02 - k * .07))
            wmax = .27 - k * .03
            pts = []
            for i in range(9):
                u = i / 8 * L
                pts.append((u, wmax * (1 - (u / L) ** 1.4) * (.55 + .45 * math.sin(min(1, u / L * 1.8) * 1.5708))))
            pts.append((L * 1.03, -.02))
            for i in range(8, -1, -1):
                u = i / 8 * L
                pts.append((u * .97, -.07 * (1 - u / L) - .02))
            if X < 0: pts = [(u, -v) for (u, v) in pts]
            plate(S, pts, O, U, Wd * X, cu=-.18, cv=0, thick=.035, trim=.03,
                  core='armor_mid' if k == 1 else 'armor_dark', bulge=.03, arc=.55 * X)
        # écailles basses vers le bras
        for k in range(3):
            O = base + V((X * (.15 + k * .035), -.04, -.13 - k * .1))
            plate(S, chevron(.34 - k * .05, .17, .03), O, (0, -1, 0), (X * .7, 0, 1),
                  cu=1.6, thick=.025, trim=.02, core='armor_dark' if k % 2 else 'armor_mid', bulge=.014)
        # crocs vers l'avant et gemme
        spike(S, base + V((X * .08, -.2, .02)), (X * .35, -.7, .55), .26, .045, 'trim', n=4)
        spike(S, base + V((X * .2, -.14, -.06)), (X * .6, -.6, .2), .18, .035, 'trim', n=4)
        tube(S, [base + V((X * .03, -.215, -.06)), base + V((X * .04, -.255, -.04)), base + V((X * .05, -.215, -.0))],
             [.0001, .034, .0001], 5, 'glow', tip=False)

    # ---------------- heaume ----------------
    H = part('helm', 'head', flat=False, smooth=30)
    hc = V((0, -.01, 2.13))
    rings = []
    for z, rx, ry, yo in [(1.96, .10, .12, 0), (2.02, .15, .17, -.01), (2.10, .165, .19, -.015), (2.18, .16, .185, -.01),
                          (2.26, .13, .16, .0), (2.32, .07, .1, .01)]:
        rings.append(ring((0, yo, z), (0, 0, 1), rx, ry, 14, rot=math.pi / 14))
    loft(H, rings, 'armor_dark')
    # masque facial anguleux : large au front, menton en pointe
    Fm = part('faceplate', 'head', flat=True)
    plate(Fm, [(-.16, .09), (-.06, .11), (0, .085), (.06, .11), (.16, .09), (.14, -.02), (.07, -.12), (.025, -.2), (0, -.235),
               (-.025, -.2), (-.07, -.12), (-.14, -.02)],
          (0, -.19, 2.10), (1, 0, 0), (0, -.1, 1), cu=3.8, cv=-.3, thick=.03, trim=.01, core='armor_dark', bulge=.025, sink=.003)
    # arcade sourcilière en V (regard furieux)
    Br = part('brow', 'head', flat=True)
    plate(Br, [(-.17, .03), (0, -.02), (.17, .03), (.15, -.02), (0, -.065), (-.15, -.02)], (0, -.226, 2.19), (1, 0, 0), (0, -.35, 1),
          cu=3.2, thick=.03, trim=.008, core='armor_mid', sink=.002)
    # yeux : fentes obliques sous l'arcade
    for X in (1, -1):
        Ey = part('eye_%d' % X, 'head', flat=True)
        pts = [(-.04, -.012), (.045, .006), (.05, .016), (-.035, .008)]
        if X < 0: pts = [(-u, v) for (u, v) in pts]
        plate(Ey, pts, (X * .064, -.233, 2.152), (1, 0, -.05 * X), (0, -.12, 1), cu=2, thick=.012, trim=.004, core='glow', rim='glow', sink=0)
    # grille de la bouche : trois fentes sombres lumineuses au fond
    Mo = part('mouth', 'head', flat=True)
    for k in range(3):
        plate(Mo, [(-.008, .045), (.008, .045), (.006, -.045), (-.006, -.045)], (-.04 + k * .04, -.236, 2.04 - abs(k - 1) * .015),
              (1, 0, 0), (0, -.1, 1), thick=.008, trim=.002, core='glow', rim='inner', sink=0)
    # crête centrale et couronne de pointes
    Cr = part('crown', 'head', flat=True)
    tube(Cr, [(0, -.17, 2.24), (0, -.13, 2.36), (0, -.05, 2.46), (0, .06, 2.52)], [.035, .03, .02, 0.0], 4, 'armor_dark')
    for i, (a, L, up) in enumerate([(-.9, .26, .9), (-.5, .3, 1.0), (.5, .3, 1.0), (.9, .26, .9), (-1.3, .22, .6), (1.3, .22, .6)]):
        base = V((math.sin(a) * .13, -math.cos(a) * .1 + .02, 2.28))
        spike(Cr, base, (math.sin(a) * .45, .35, up), L, .03, 'armor_dark', n=4, bend=V((0, .06, 0)))
    # mèches de flamme pétrifiée vers l'arrière
    for i in range(7):
        a = (i / 6 - .5) * 2.0
        base = V((math.sin(a) * .12, .1, 2.2 + .04 * math.cos(a)))
        spike(Cr, base, (math.sin(a) * .5, 1, .55 - abs(a) * .1), .34 - abs(a) * .06, .035, 'armor_mid' if i % 2 else 'armor_dark',
              n=4, bend=V((0, .05, .1)))
    # cornes : partent des tempes, montent en s'écartant, pointe vers l'avant
    for X in (1, -1):
        Hn = part('horn_%d' % X, 'head', flat=False, smooth=50)
        pts = [(X * .13, -.02, 2.2), (X * .24, .0, 2.3), (X * .32, .02, 2.45), (X * .35, -.02, 2.6), (X * .31, -.1, 2.72), (X * .25, -.18, 2.78)]
        tube(Hn, pts, [.055, .048, .04, .03, .018, 0.0], 7, 'armor_dark', hint=V((0, 1, 0)))
        # anneaux d'or rose sur les cornes
        for t in (.25, .5):
            i = int(t * (len(pts) - 1)); p = V(pts[i]).lerp(V(pts[i + 1]), t * (len(pts) - 1) - i)
            d = (V(pts[i + 1]) - V(pts[i])).normalized()
            loft(Hn, [ring(p - d * .012, d, .05 - t * .03, .05 - t * .03, 7), ring(p + d * .012, d, .05 - t * .03, .05 - t * .03, 7)], 'trim')

    # ---------------- cape en lambeaux ----------------
    C = part('cape', 'chest', flat=False, smooth=60)
    cols, rows = 15, 12
    grid = []
    tear = [0.0] + [(.25 + .35 * R.random()) * (1 if c % 2 else .25) for c in range(1, cols - 1)] + [0.0]
    for r in range(rows):
        t = r / (rows - 1)
        row = []
        width = .5 + t * 1.15
        for c in range(cols):
            s_ = c / (cols - 1) * 2 - 1
            x = s_ * width
            # la cape s'enroule vers l'avant sur les côtés
            y = .27 + t * .34 - (s_ * s_) * (.05 + .55 * t)
            zz = 1.86 - t * 1.80 + (abs(s_) ** 1.5) * .06 * (1 - t)
            if r >= rows - 3:
                zz += tear[c] * ((r - (rows - 4)) / 3) ** 1.6
            row.append(V((x, y, zz)))
        grid.append(row)
    b = len(C.v)
    for r in range(rows):
        for c in range(cols): C.vert(grid[r][c])
    for r in range(rows - 1):
        for c in range(cols - 1):
            if r >= rows - 4 and c % 3 == 2 and r >= rows - 3: continue   # fentes verticales
            a = b + r * cols + c
            C.face([a, a + cols, a + cols + 1, a + 1], 'cloth')
    # poids de la cape : colonne gauche/centre/droite, trois niveaux
    for r in range(rows):
        t = r / (rows - 1)
        for c in range(cols):
            s = c / (cols - 1) * 2 - 1
            wl = max(0, s) ; wr = max(0, -s); wc = 1 - abs(s)
            lev = t * 3
            w = {}
            for name, ww in (('L', wl), ('C', wc), ('R', wr)):
                if ww <= 0: continue
                if t < .08:
                    w['chest'] = w.get('chest', 0) + ww
                    continue
                i0 = min(2, int(lev)); fr = lev - i0
                w['cape.%s%d' % (name, i0 + 1)] = w.get('cape.%s%d' % (name, i0 + 1), 0) + ww * (1 - fr)
                if i0 < 2: w['cape.%s%d' % (name, i0 + 2)] = w.get('cape.%s%d' % (name, i0 + 2), 0) + ww * fr
                else: w['cape.%s%d' % (name, 3)] += ww * fr
            C.w[b + r * cols + c] = w
    # col de cape (fourrure de flamme sombre) sur les épaules
    Cc = part('capecollar', 'chest', flat=True)
    for i in range(11):
        a = (i / 10 - .5) * 3.0
        base = V((math.sin(a) * .36, .12 + .1 * math.cos(a), 1.84))
        spike(Cc, base, (math.sin(a) * .6, .7, .5), .2, .05, 'cloth', n=4, bend=V((0, .04, -.05)))

    # =================================================================
    #  L'ÉPÉE (os « sword » : la lame part de la main vers -Y)
    # =================================================================
    sw_h = BH['sword'][0]
    D = V((0, -1, 0)); Up = V((0, 0, 1)); Sd = D.cross(Up)  # Sd = côté plat
    Sw = part('sword', 'sword', flat=True)
    def SP(a, b, c):  # a : le long de la lame (depuis la garde), b : largeur, c : épaisseur
        return sw_h + D * a + Up * b + Sd * c
    # poignée : de -0.30 (pommeau) à +0.16 (garde)
    grip = [SP(-.30, 0, 0), SP(-.15, 0, 0), SP(.0, 0, 0), SP(.14, 0, 0)]
    tube(Sw, grip, [.034, .032, .032, .036], 8, 'leather', tip=False, hint=Sd)
    for k in range(7):
        a = -.27 + k * .06
        loft(Sw, [ring(SP(a, 0, 0), D, .039, .039, 8, hint=Up), ring(SP(a + .015, 0, 0), D, .039, .039, 8, hint=Up)], 'armor_dark')
    # pommeau hérissé
    tube(Sw, [SP(-.30, 0, 0), SP(-.36, 0, 0), SP(-.42, 0, 0)], [.05, .065, .03], 6, 'armor_mid', hint=Up)
    for k in range(4):
        a = k / 4 * 6.283
        spike(Sw, SP(-.37, math.cos(a) * .05, math.sin(a) * .05), (D * -.4 + Up * math.cos(a) + Sd * math.sin(a)), .09, .018, 'trim', n=4)
    spike(Sw, SP(-.42, 0, 0), -D, .12, .03, 'trim', n=4)
    # garde : large, à pointes recourbées vers la lame
    gp = [(-.06, -.36), (.02, -.3), (.03, -.12), (.08, -.05), (.08, .05), (.03, .12), (.02, .3), (-.06, .36), (-.02, .18), (-.04, .08), (-.04, -.08), (-.02, -.18)]
    plate(Sw, [(a, b) for (a, b) in gp], SP(.16, 0, .035), D, Up, thick=.07, trim=.02, core='armor_dark', bulge=.01)
    for X in (1, -1):
        tube(Sw, [SP(.17, X * .3, 0), SP(.24, X * .38, 0), SP(.38, X * .38, 0), SP(.5, X * .33, 0)], [.03, .026, .016, 0.0], 5, 'armor_mid', hint=Sd)
    # gemme de la garde
    tube(Sw, [SP(.18, 0, .045), SP(.2, 0, .07), SP(.22, 0, .045)], [.0001, .055, .0001], 6, 'glow', tip=False)
    tube(Sw, [SP(.18, 0, -.045), SP(.2, 0, -.07), SP(.22, 0, -.045)], [.0001, .055, .0001], 6, 'glow', tip=False)
    # lame dentelée : contour 2D (u : largeur, v : longueur)
    L = 2.0
    out = blade_outline(L, .36, .24, 10, 41)
    inner = offset_poly(out, .035)
    fuller = offset_poly(out, .085)
    o0 = sw_h + D * .24
    def BP(p, th):
        return o0 + Up * p[0] + D * p[1] + Sd * th
    n = len(out); b = len(Sw.v)
    for p in out: Sw.vert(BP(p, 0))             # tranchant (épaisseur nulle)
    for p in inner: Sw.vert(BP(p, .03))        # biseau face +
    for p in inner: Sw.vert(BP(p, -.03))       # biseau face -
    for i in range(n):
        j = (i + 1) % n
        Sw.face([b + i, b + j, b + n + j, b + n + i], 'blade_edge')
        Sw.face([b + j, b + i, b + 2 * n + i, b + 2 * n + j], 'blade_edge')
    # plat central avec gouttière lumineuse (runes)
    bf = len(Sw.v)
    for p in fuller: Sw.vert(BP(p, .03))
    for p in fuller: Sw.vert(BP(p, .016))
    for p in fuller: Sw.vert(BP(p, -.03))
    for p in fuller: Sw.vert(BP(p, -.016))
    for i in range(n):
        j = (i + 1) % n
        Sw.face([b + n + i, b + n + j, bf + j, bf + i], 'blade')
        Sw.face([b + 2 * n + j, b + 2 * n + i, bf + 2 * n + i, bf + 2 * n + j], 'blade')
        Sw.face([bf + i, bf + j, bf + n + j, bf + n + i], 'blade')
        Sw.face([bf + 2 * n + j, bf + 2 * n + i, bf + 3 * n + i, bf + 3 * n + j], 'blade')
    Sw.face([bf + n + i for i in range(n)], 'glow')
    Sw.face([bf + 3 * n + i for i in reversed(range(n))], 'glow')
    # nervure centrale sombre par-dessus la gouttière
    for th in (.016, -.016):
        tube(Sw, [BP((0, .05), th), BP((0, L * .55), th), BP((0, L * .82), th)], [.016, .012, 0.0], 4, 'blade', hint=Sd)

    # =================================================================
    #  éclats de cristal en orbite (objets séparés, animés par le jeu)
    # =================================================================
    shards = []
    for k in range(7):
        Sh = Part('Shard%d' % k, None, flat=True)
        h = .16 + R.random() * .14; w = .06 + R.random() * .04
        top = V((R.random() * .03, R.random() * .03, h)); bot = V((0, 0, -h * .7))
        eq = [V((math.cos(a) * w * (.8 + .4 * R.random()), math.sin(a) * w * (.8 + .4 * R.random()), (R.random() - .5) * .03)) for a in [i / 5 * 6.283 for i in range(5)]]
        it = Sh.vert(top); ib = Sh.vert(bot); ie = [Sh.vert(p) for p in eq]
        for i in range(5):
            j = (i + 1) % 5
            Sh.face([ie[i], ie[j], it], 'crystal'); Sh.face([ie[j], ie[i], ib], 'crystal')
        shards.append(Sh)
    return shards


# =====================================================================
#  LE GRIMOIRE DU DÉFI : pierre ancienne gravée + grimoire ouvert
#  (objets séparés, posés près du point de départ par le jeu)
# =====================================================================
def rock(P, c, r, mat, n=7, seed=0, jit=.18, sy=1.0):
    rr = random.Random(seed)
    rings = []
    for i in range(1, n):
        t = i / n * math.pi
        z = -math.cos(t)
        rad = math.sin(t)
        rings.append([V(c) + V((math.cos(a) * rad * r[0] * (1 + (rr.random() - .5) * jit), math.sin(a) * rad * r[1] * (1 + (rr.random() - .5) * jit), z * r[2] * sy))
                      for a in [k / 8 * 6.2832 for k in range(8)]])
    loft(P, rings, mat)


def build_altar():
    A = Part('Altar', None, flat=True)
    rr = random.Random(77)
    # dais : deux marches octogonales, bande de runes
    for h0, h1, rad in ((0.0, .22, 2.3), (.22, .42, 1.75)):
        r0 = ring((0, 0, h0), (0, 0, 1), rad, rad, 8, rot=math.pi / 8)
        r1 = ring((0, 0, h1), (0, 0, 1), rad * .97, rad * .97, 8, rot=math.pi / 8)
        loft(A, [r0, r1], 'stone_dark', cap0=False)
        # fissures / dalles : petites plaques sur le dessus
    for k in range(8):
        a = (k + .5) / 8 * 6.2832
        c = V((math.cos(a) * 2.02, math.sin(a) * 2.02, .225))
        plate(A, [(-.5, -.1), (.5, -.1), (.42, .1), (-.42, .1)], c, (-math.sin(a), math.cos(a), 0), (math.cos(a), math.sin(a), 0),
              thick=.02, trim=.03, core='rune', rim='stone_dark', sink=.004)
    # monolithe-pupitre : grande stèle taillée, chanfreinée, sommet en pupitre incliné
    prof = ((-1, -1), (-.82, -1.1), (.82, -1.1), (1, -1), (1.1, -.8), (1.1, .8), (1, 1), (-1, 1), (-1.1, .8), (-1.1, -.8))
    rings = []
    for z, w, d in ((.42, .72, .5), (.55, .66, .46), (.85, .62, .44), (1.1, .6, .43), (1.24, .66, .47)):
        rings.append([V((x * w + (rr.random() - .5) * .05, y * d + (rr.random() - .5) * .04, z + (rr.random() - .5) * .035)) for x, y in prof])
    rings.append([V((x * .7, y * .5, 1.33 + y * .13)) for x, y in prof])
    loft(A, rings, 'stone')
    # cadre sombre autour de l'inscription (face avant -Y)
    plate(A, [(-.58, -.32), (.58, -.32), (.58, .2), (.3, .36), (0, .42), (-.3, .36), (-.58, .2)], (0, -.475, .8), (1, 0, 0), (0, 0, 1),
          thick=.03, trim=.05, core='stone_dark', rim='stone', sink=.012)
    # éclats de pierre et fissures lumineuses
    for k in range(5):
        x = (.5 + rr.random() * .1) * (1 if k % 3 else -1); z = .5 + rr.random() * .6
        plate(A, [(-.02, -.09), (.02, -.08), (.01, .09), (-.015, .1)], (x, -.505 if k % 2 else .505, z), (1 if k % 2 else -1, 0, 0), (0, 0, 1),
              thick=.005, trim=.004, core='rune', rim='rune', sink=0, twist=.6)
    # couronne de pierres dressées sur la stèle
    for k in range(5):
        x = -.5 + k * .25
        spike(A, (x, .36, 1.4 + .03 * (k % 2)), (x * .3, .25, 1), .22 + .12 * (1 - abs(k - 2) / 2), .07, 'stone_dark', n=5)
    # runes gravées sur les flancs
    for side in (-1, 1):
        for k in range(4):
            z = .62 + k * .17
            plate(A, [(-.05, -.05), (.05, -.05), (.05, .05), (-.05, .05), (0, .08)] if k % 2 else [(-.06, -.03), (0, .06), (.06, -.03)],
                  V((side * .645, .0 + (k - 1.5) * .09, z)), (0, side, 0), (0, 0, 1), thick=.01, trim=.012, core='rune', rim='rune', sink=0)
    # menhirs brisés de part et d'autre
    for side in (-1, 1):
        rock(A, (side * 1.55, .55, .95), (.28, .24, .75), 'stone_dark', seed=11 + side, jit=.3)
        spike(A, (side * 1.55, .55, 1.6), (side * .15, .05, 1), .55, .2, 'stone_dark', n=5)
        for k in range(3):
            tube(A, [(side * (1.35 + .12 * k), .25 + .1 * k, .42), (side * (1.33 + .12 * k), .22 + .1 * k, .62 + .1 * k), (side * (1.31 + .12 * k), .2 + .1 * k, .9 + .14 * k)],
                 [.07, .05, 0.0], 5, 'crystal')
    # cristaux au pied du dais
    for k in range(10):
        a = rr.random() * 6.2832; rd = 2.0 + rr.random() * .5
        b = V((math.cos(a) * rd, math.sin(a) * rd, .05))
        spike(A, b, (math.cos(a) * .3, math.sin(a) * .3, 1), .25 + rr.random() * .35, .05 + rr.random() * .03, 'crystal', n=5)

    # ---- le grimoire ouvert (posé sur la pente du pupitre) ----
    B = Part('Grimoire', None, flat=True)
    W, Hh = .5, .64     # demi-largeur ouverte, hauteur
    for side in (-1, 1):
        # couverture
        plate(B, [(0, -Hh / 2), (side * W, -Hh / 2), (side * W, Hh / 2), (0, Hh / 2)], (0, 0, 0), (1, 0, 0), (0, 1, 0),
              thick=.025, trim=.03, core='leather', rim='trim', sink=.002, cu=.0)
        # bloc de pages bombé
        pg = []
        for i in range(9):
            u = i / 8
            pg.append((side * (.02 + u * (W - .05)), .045 + .03 * math.sin(u * math.pi) - .03 * u))
        b0 = len(B.v)
        for yy in (-Hh / 2 + .025, Hh / 2 - .025):
            for (x, z) in pg: B.vert(V((x, yy, z)))
            for (x, z) in reversed(pg): B.vert(V((x, yy, .012)))
        n = len(pg) * 2
        for i in range(n):
            j = (i + 1) % n
            B.face([b0 + i, b0 + j, b0 + n + j, b0 + n + i] if side > 0 else [b0 + j, b0 + i, b0 + n + i, b0 + n + j], 'page')
        B.face([b0 + i for i in range(n)][::(1 if side < 0 else -1)], 'page')
        B.face([b0 + n + i for i in range(n)][::(-1 if side < 0 else 1)], 'page')
        # runes lumineuses sur la page
        for k in range(5):
            for m in range(3):
                x = side * (.1 + m * .12); y = -.21 + k * .105
                z = .046 + .03 * math.sin((abs(x) / W) * math.pi) - .03 * (abs(x) / W) + .002
                plate(B, [(-.025, -.008), (.025, -.008), (.02, .008), (-.02, .008)] if (k + m) % 2 else [(-.015, -.012), (0, .014), (.015, -.012)],
                      (x, y, z), (1, 0, 0), (0, 1, 0), thick=.002, trim=.003, core='rune', rim='rune', sink=0)
        # coins d'or
        for yy in (-1, 1):
            spike(B, (side * (W - .02), yy * (Hh / 2 - .02), .02), (side * 1, yy * 1, .2), .05, .018, 'trim', n=4)
    # signet
    tube(B, [(0, Hh / 2 - .03, .05), (.02, Hh / 2 + .06, .0), (.05, Hh / 2 + .18, -.08)], [.012, .012, .008], 4, 'cloth', tip=False)
    # oeil de cristal sur la reliure
    tube(B, [(0, -.03, .05), (0, 0, .09), (0, .03, .05)], [.0001, .03, .0001], 6, 'glow', tip=False)
    return A, B


def text_mesh(txt, size, mat_index):
    cu = bpy.data.curves.new('txt', 'FONT'); cu.body = txt; cu.size = size; cu.align_x = 'CENTER'; cu.align_y = 'CENTER'
    cu.extrude = .006
    ob = bpy.data.objects.new('txt', cu); bpy.context.scene.collection.objects.link(ob)
    bpy.context.view_layer.objects.active = ob
    ob.select_set(True)
    bpy.ops.object.convert(target='MESH')
    me = ob.data
    return ob


# =====================================================================
#  création des objets Blender
# =====================================================================
def make_materials():
    cols = {'armor_dark': ((.035, .022, .06, 1), .85, .32, 0), 'armor_mid': ((.11, .05, .19, 1), .8, .36, 0),
            'trim': ((.78, .5, .55, 1), 1.0, .28, 0), 'cloth': ((.04, .014, .065, 1), 0, .85, 0),
            'leather': ((.045, .03, .045, 1), 0, .6, 0), 'glow': ((.7, .3, 1, 1), 0, .5, 6.0),
            'blade': ((.09, .04, .16, 1), .6, .2, .15), 'blade_edge': ((.85, .6, 1, 1), .3, .2, 4.0),
            'crystal': ((.16, .05, .3, 1), .3, .15, .8), 'inner': ((.02, .012, .03, 1), .5, .5, 0),
            'stone': ((.36, .34, .33, 1), 0, .85, 0), 'stone_dark': ((.17, .16, .17, 1), 0, .9, 0),
            'rune': ((.75, .4, 1, 1), 0, .5, 5.0), 'page': ((.78, .7, .56, 1), 0, .8, 0)}
    out = []
    for n in MATS:
        m = bpy.data.materials.get(n) or bpy.data.materials.new(n)
        m.use_nodes = True
        bs = m.node_tree.nodes.get('Principled BSDF')
        c, met, rough, em = cols[n]
        bs.inputs['Base Color'].default_value = c
        bs.inputs['Metallic'].default_value = met
        bs.inputs['Roughness'].default_value = rough
        if em > 0:
            bs.inputs['Emission Color'].default_value = c
            bs.inputs['Emission Strength'].default_value = em
        out.append(m)
    return out


def to_object(P, mats, arm=None):
    me = bpy.data.meshes.new(P.name)
    me.from_pydata([tuple(v) for v in P.v], [], P.f)
    me.validate(clean_customdata=False)
    for m in mats: me.materials.append(m)
    for i, poly in enumerate(me.polygons):
        poly.material_index = P.m[i] if i < len(P.m) else 0
    ob = bpy.data.objects.new(P.name, me)
    bpy.context.scene.collection.objects.link(ob)
    if arm is not None:
        for i, w in enumerate(P.w):
            ww = w if w else {P.bone: 1.0}
            s = sum(ww.values()) or 1
            for bn, val in ww.items():
                vg = ob.vertex_groups.get(bn) or ob.vertex_groups.new(name=bn)
                vg.add([i], val / s, 'REPLACE')
    return ob


def make_armature():
    ad = bpy.data.armatures.new('VaelgrimRig')
    ob = bpy.data.objects.new('Vaelgrim', ad)
    bpy.context.scene.collection.objects.link(ob)
    bpy.context.view_layer.objects.active = ob
    bpy.ops.object.mode_set(mode='EDIT')
    eb = {}
    for name, h, t, par in BONES:
        b = ad.edit_bones.new(name); b.head = h; b.tail = t
        # roulis : axe Z local vers l'avant (-Y) pour tous les os, plus simple à animer
        b.align_roll(V((0, -1, 0)) if abs(V(t)[2] - V(h)[2]) > abs(V(t)[1] - V(h)[1]) else V((0, 0, 1)))
        if par: b.parent = eb[par]; b.use_connect = False
        eb[name] = b
    bpy.ops.object.mode_set(mode='OBJECT')
    return ob


def build_all():
    for o in list(bpy.data.objects): bpy.data.objects.remove(o, do_unlink=True)
    mats = make_materials()
    arm = make_armature()
    shards = build()
    objs = []
    for P in PARTS:
        objs.append(to_object(P, mats, arm))
    # fusion en un seul maillage
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs: o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    bpy.ops.object.join()
    body = bpy.context.view_layer.objects.active
    body.name = 'VaelgrimBody'; body.data.name = 'VaelgrimBody'
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.mesh.remove_doubles(threshold=.0004)
    bpy.ops.object.mode_set(mode='OBJECT')
    bpy.ops.object.shade_smooth_by_angle(angle=math.radians(34))
    body.parent = arm
    mod = body.modifiers.new('Armature', 'ARMATURE'); mod.object = arm
    # éclats
    sh_objs = []
    for k, S in enumerate(shards):
        o = to_object(S, mats)
        o.location = (math.cos(k / 7 * 6.283) * 1.5, math.sin(k / 7 * 6.283) * 1.5, 1.0 + (k % 3) * .5)
        o.parent = arm
        sh_objs.append(o)
    # grimoire du défi
    A, B = build_altar()
    alt = to_object(A, mats); book = to_object(B, mats)
    for o in (alt, book):
        bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
        bpy.ops.object.shade_smooth_by_angle(angle=math.radians(30))
    # inscription gravée sur la face avant de la pierre
    try:
        lines = [('COMBATTRE', .16, .9), ('LE BOSS FINAL', .118, .7)]
        tobjs = []
        for txt, sz, z in lines:
            t = text_mesh(txt, sz, MI['rune'])
            t.rotation_euler = (math.radians(90), 0, 0)
            t.location = (0, -.492, z)
            tobjs.append(t)
        for t in tobjs:
            bpy.ops.object.select_all(action='DESELECT'); t.select_set(True); bpy.context.view_layer.objects.active = t
            bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
            t.data.materials.clear(); t.data.materials.append(mats[MI['rune']])
        bpy.ops.object.select_all(action='DESELECT')
        for t in tobjs: t.select_set(True)
        alt.select_set(True); bpy.context.view_layer.objects.active = alt
        bpy.ops.object.join()
        alt = bpy.context.view_layer.objects.active
        print('inscription OK')
    except Exception as e:
        print('inscription:', e)
    alt.name = 'Altar'; book.name = 'Grimoire'
    book.location = (0, -.02, 1.36); book.rotation_euler = (math.radians(-22), 0, 0)
    return arm, body, sh_objs


if __name__ == '__main__':
    arm, body, sh = build_all()
    print('verts', len(body.data.vertices), 'tris', sum(len(p.vertices) - 2 for p in body.data.polygons))
