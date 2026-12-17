# =====================================================================
#  VAELGRIM — animations (bpy). Poses clés posées par :
#   - rotations d'os en axes du personnage ('rot' : degrés X, Y, Z)
#       X+ : penche vers l'avant (torse) / ramène vers l'arrière (bras, jambes)
#       Z+ : tourne vers la gauche du personnage ; Y+ : incline vers sa gauche
#   - cinématique inverse à deux os pour les bras ('R', 'L') et les jambes ('FL', 'FR')
#   - visée de l'épée ('sw' : direction de la lame, direction du tranchant)
#  Les cibles des bras sont données en coordonnées « personnage au repos »
#  et suivent le buste ; les pieds et l'épée « monde » restent posés au sol.
# =====================================================================
import bpy, math
from mathutils import Vector, Matrix, Quaternion, Euler

V = Vector
FPS = 30


def _pb(arm, n): return arm.pose.bones[n]


def _rest(arm, n): return arm.data.bones[n].matrix_local.to_3x3()


def _upd(): bpy.context.view_layer.update()


def set_rot(arm, n, deg):
    Rb = _rest(arm, n)
    D = Euler([math.radians(a) for a in deg], 'XYZ').to_matrix()
    q = (Rb.inverted() @ D @ Rb).to_quaternion()
    _pb(arm, n).rotation_mode = 'QUATERNION'
    _pb(arm, n).rotation_quaternion = q


def aim(arm, n, target_dir, up=None, roll=0.0):
    """oriente l'axe Y de l'os vers target_dir (espace armature) ; 'up' règle le roulis (axe Z de l'os)"""
    pb = _pb(arm, n); pb.rotation_mode = 'QUATERNION'
    pb.rotation_quaternion = Quaternion()
    _upd()
    M0 = pb.matrix.to_3x3().normalized()
    y0 = M0.col[1]
    d = V(target_dir).normalized()
    q = y0.rotation_difference(d)
    M1 = q.to_matrix() @ M0
    if up is not None:
        z1 = M1.col[2]; u = V(up)
        u = (u - d * u.dot(d))
        if u.length > 1e-5:
            u.normalize()
            ang = z1.angle(u)
            if z1.cross(u).dot(d) < 0: ang = -ang
            M1 = Quaternion(d, ang).to_matrix() @ M1
    if roll: M1 = Quaternion(d, math.radians(roll)).to_matrix() @ M1
    ql = (M0.inverted() @ M1).to_quaternion()
    pb.rotation_quaternion = ql
    _upd()


def chest_xf(arm):
    """matrice qui transporte un point « personnage au repos » avec le buste posé"""
    pb = _pb(arm, 'chest')
    return pb.matrix @ arm.data.bones['chest'].matrix_local.inverted()


def two_bone(arm, b1, b2, target, pole):
    p1 = _pb(arm, b1); _upd()
    S = p1.head.copy()
    l1 = (arm.data.bones[b1].tail_local - arm.data.bones[b1].head_local).length
    l2 = (arm.data.bones[b2].tail_local - arm.data.bones[b2].head_local).length
    T = V(target); d = T - S; dist = min(max(d.length, abs(l1 - l2) + 1e-3), l1 + l2 - 1e-3)
    dn = d.normalized()
    a = (l1 * l1 - l2 * l2 + dist * dist) / (2 * dist)
    h = math.sqrt(max(0.0, l1 * l1 - a * a))
    pv = V(pole) - S; pv = (pv - dn * pv.dot(dn))
    if pv.length < 1e-6: pv = V((0, 0, 1)).cross(dn)
    pv.normalize()
    E = S + dn * a + pv * h
    aim(arm, b1, E - S, up=pv)
    aim(arm, b2, (S + dn * dist) - E, up=pv)


def reset(arm):
    for pb in arm.pose.bones:
        pb.rotation_mode = 'QUATERNION'; pb.rotation_quaternion = Quaternion(); pb.location = (0, 0, 0)
    _upd()


ORDER_BODY = ['root', 'hips', 'spine', 'chest', 'neck', 'head', 'clav.L', 'clav.R']


def apply_pose(arm, P):
    reset(arm)
    rot = P.get('rot', {})
    rl = P.get('root', (0, 0, 0))
    _pb(arm, 'root').location = V((rl[0], rl[2], -rl[1]))   # os root : Y local = haut ; on passe (x, y, z) monde
    for n in ['root', 'hips', 'spine', 'chest', 'neck', 'head', 'clav.L', 'clav.R', 'thigh.L', 'shin.L', 'foot.L', 'thigh.R', 'shin.R', 'foot.R']:
        if n in rot: set_rot(arm, n, rot[n])
    _upd()
    # jambes en CI (pieds posés, coordonnées monde)
    for s in ('L', 'R'):
        k = 'F' + s
        if k in P:
            tgt, pole = P[k][0], P[k][1]
            two_bone(arm, 'thigh.' + s, 'shin.' + s, tgt, pole)
            fd = P[k][2] if len(P[k]) > 2 else (0, -1, -.25)
            aim(arm, 'foot.' + s, fd, up=(0, 0, 1))
    _upd()
    X = chest_xf(arm)
    def C(p, mode='c'):
        return (X @ V(p)) if mode == 'c' else V(p)
    def Cd(d, mode='c'):
        return (X.to_3x3() @ V(d)) if mode == 'c' else V(d)
    # bras droit (l'épée)
    if 'R' in P:
        t, pole = P['R'][0], P['R'][1]; mode = P['R'][2] if len(P['R']) > 2 else 'c'
        two_bone(arm, 'upperarm.R', 'forearm.R', C(t, mode), C(pole, mode))
    if 'handR' in P: set_rot(arm, 'hand.R', P['handR'])
    _upd()
    if 'sw' in P:
        d, up = P['sw'][0], P['sw'][1]; mode = P['sw'][2] if len(P['sw']) > 2 else 'c'
        # la main suit l'épée : on oriente la main puis l'épée (le poignet absorbe)
        aim(arm, 'hand.R', Cd(d, mode) * .35 + (_pb(arm, 'forearm.R').tail - _pb(arm, 'forearm.R').head).normalized() * .65, up=Cd(up, mode))
        aim(arm, 'sword', Cd(d, mode), up=Cd(up, mode))
    _upd()
    # bras gauche : seconde main sur la poignée, ou cible propre
    if P.get('two'):
        sw = _pb(arm, 'sword'); _upd()
        dirv = (sw.tail - sw.head).normalized()
        grip = sw.head - dirv * P.get('two_at', .2)
        pole = C(P.get('poleL', (.9, .4, 1.2)))
        two_bone(arm, 'upperarm.L', 'forearm.L', grip, pole)
        aim(arm, 'hand.L', dirv, up=Cd((0, 0, 1)))
    elif 'L' in P:
        t, pole = P['L'][0], P['L'][1]; mode = P['L'][2] if len(P['L']) > 2 else 'c'
        two_bone(arm, 'upperarm.L', 'forearm.L', C(t, mode), C(pole, mode))
        if 'handL' in P: set_rot(arm, 'hand.L', P['handL'])
    _upd()
    for n in ('cape.L1', 'cape.C1', 'cape.R1', 'cape.L2', 'cape.C2', 'cape.R2', 'cape.L3', 'cape.C3', 'cape.R3'):
        if n in rot: set_rot(arm, n, rot[n])
    _upd()


def snapshot(arm):
    return {pb.name: (pb.rotation_quaternion.copy(), pb.location.copy()) for pb in arm.pose.bones}


# ---------------------------------------------------------------------
#  bibliothèque de poses
# ---------------------------------------------------------------------
def mix(a, b, **over):
    """copie profonde légère : b remplace a"""
    import copy
    o = copy.deepcopy(a)
    for k, v in b.items():
        if k == 'rot':
            o.setdefault('rot', {}).update(copy.deepcopy(v))
        else:
            o[k] = copy.deepcopy(v)
    for k, v in over.items(): o[k] = v
    return o




# garde du dessin : épée en diagonale devant le corps, pointe au sol à sa gauche
GUARD = {
    'root': (0, 0, -.1),
    'rot': {'hips': (0, 0, -8), 'spine': (8, 0, 4), 'chest': (6, 0, 10), 'neck': (-4, 0, -6), 'head': (-6, 0, -6),
            'clav.R': (0, 0, -6), 'clav.L': (0, 0, 4)},
    'FL': ((.34, -.22, .12), (.5, -2, 1.0)), 'FR': ((-.30, .26, .12), (-.4, -2, 1.0)),
    'R': ((-.30, -.42, 1.55), (-1.2, .4, 1.3)),
    'sw': ((.55, -.35, -.75), (.75, 0, .55)),
    'L': ((.62, -.18, 1.12), (1.2, .5, 1.3)),
}
IDLE_B = mix(GUARD, {'root': (0, 0, -.12), 'rot': {'spine': (10, 0, 4), 'chest': (8, 0, 10), 'head': (-2, 0, -8)},
                     'R': ((-.30, -.43, 1.52), (-1.2, .4, 1.3))})


def lerp_pose(a, b, t):
    """mélange simple (positions et angles) pour fabriquer des poses intermédiaires"""
    import copy
    o = copy.deepcopy(a)
    def L(x, y): return tuple(x[i] + (y[i] - x[i]) * t for i in range(len(x)))
    o['root'] = L(a.get('root', (0, 0, 0)), b.get('root', (0, 0, 0)))
    r = {}
    for k in set(a.get('rot', {})) | set(b.get('rot', {})):
        r[k] = L(a.get('rot', {}).get(k, (0, 0, 0)), b.get('rot', {}).get(k, (0, 0, 0)))
    o['rot'] = r
    for k in ('R', 'L', 'FL', 'FR', 'sw'):
        if k in a and k in b:
            o[k] = tuple(L(a[k][i], b[k][i]) if isinstance(a[k][i], tuple) else a[k][i] for i in range(len(a[k])))
        elif k in b: o[k] = b[k]
    return o


# =====================================================================
#  ACTIONS
# =====================================================================
def F(x, y, z=.12, pole=None, d=None):
    """cible d'un pied (monde) ; genou vers l'avant"""
    pl = pole if pole else (x * 1.6, y - 2.0, 1.0)
    return (x, y, z), pl, d if d else (0, -1, -.25)


def P(base=None, **kw):
    import copy
    o = copy.deepcopy(base) if base else {}
    rot = kw.pop('rot', None)
    if rot:
        o.setdefault('rot', {}).update(rot)
    o.update(kw)
    return o


G = GUARD
POLE_R = (-1.2, .4, 1.3); POLE_L = (1.2, .4, 1.3)

# --- attente / marche / course ------------------------------------------------
IDLE = [(0, G), (45, IDLE_B), (90, G)]


def walk_keys():
    ks = []
    body = lambda z, hz, cz, sw: P(G, root=(0, 0, z), rot={'hips': (0, 0, hz), 'spine': (10, 0, 0), 'chest': (6, 0, cz), 'head': (-6, 0, -cz * .6)},
                                    R=((-.30 + sw * .02, -.40 + sw * .04, 1.52 + abs(sw) * .02), POLE_R),
                                    L=((.62, -.10 - sw * .22, 1.12), POLE_L))
    # 0 : pied gauche devant au contact
    ks.append((0, P(body(-.16, -9, 12, 1), FL=F(.30, -.50), FR=F(-.28, .42, .16, d=(0, -.6, -.8)))))
    ks.append((12, P(body(-.04, 0, 4, 0), FL=F(.29, -.02), FR=F(-.27, -.06, .42, d=(0, -1, -.1)))))
    ks.append((24, P(body(-.16, 9, -4, -1), FL=F(.28, .42, .16, d=(0, -.6, -.8)), FR=F(-.30, -.50))))
    ks.append((36, P(body(-.04, 0, 4, 0), FL=F(.27, -.06, .42, d=(0, -1, -.1)), FR=F(-.29, -.02))))
    ks.append((48, ks[0][1]))
    return ks


def run_keys():
    ks = []
    body = lambda z, hz, cz, sw: P(G, root=(0, -.05, z), rot={'hips': (6, 0, hz), 'spine': (16, 0, 0), 'chest': (8, 0, cz), 'neck': (-10, 0, 0), 'head': (-12, 0, -cz * .5)},
                                    R=((-.42, .02 + sw * .08, 1.35), (-1.2, .8, 1.3)), sw=((-.2, .75, -.6), (0, -.2, 1)),
                                    L=((.55, -.30 - sw * .35, 1.25 + sw * .1), (1.2, .6, 1.0)))
    ks.append((0, P(body(-.2, -12, 16, 1), FL=F(.27, -.62), FR=F(-.25, .55, .3, d=(0, .2, -1)))))
    ks.append((6, P(body(-.02, 0, 6, 0), FL=F(.26, -.05), FR=F(-.25, -.1, .55, d=(0, -1, .1)))))
    ks.append((12, P(body(-.2, 12, -6, -1), FL=F(.25, .55, .3, d=(0, .2, -1)), FR=F(-.27, -.62))))
    ks.append((18, P(body(-.02, 0, 6, 0), FL=F(.25, -.1, .55, d=(0, -1, .1)), FR=F(-.26, -.05))))
    ks.append((24, ks[0][1]))
    return ks


# --- apparition (agenouillé, épée plantée -> se relève -> rugit) -----------
KNEEL = P(root=(0, 0, -.58), rot={'hips': (8, 0, 0), 'spine': (22, 0, 0), 'chest': (10, 0, 0), 'neck': (14, 0, 0), 'head': (16, 0, 0)},
          FL=F(.30, -.42, .12), FR=F(-.26, .62, .10, pole=(-.4, -2, -.4), d=(0, .2, -1)),
          R=((-.02, -.62, 1.2), (-1.2, -.2, 1.0), 'w'), sw=((0, -.05, -1), (1, 0, 0), 'w'), two=True, two_at=-.04, poleL=(1.2, -.2, .9))
RISEN = P(KNEEL, root=(0, 0, -.12), rot={'hips': (0, 0, 0), 'spine': (6, 0, 0), 'chest': (2, 0, 0), 'neck': (0, 0, 0), 'head': (-4, 0, 0)},
          FL=F(.32, -.24), FR=F(-.30, .22), R=((-.02, -.6, 1.35), (-1.2, -.2, 1.0), 'w'))
HEFT = P(RISEN, R=((-.45, -.15, 2.2), (-1.2, .3, 1.4)), sw=((-.35, .45, .82), (-.9, 0, .3)), two=True, two_at=.2)
ROAR = P(root=(0, 0, -.06), rot={'spine': (-12, 0, 0), 'chest': (-12, 0, 0), 'neck': (-10, 0, 0), 'head': (-22, 0, 0), 'clav.L': (0, -14, 0), 'clav.R': (0, 14, 0)},
         FL=F(.40, -.20), FR=F(-.40, .22), R=((-.95, -.25, 1.75), (-1.2, .9, 1.0)), sw=((-.75, -.2, .63), (0, -1, 0)),
         L=((.98, -.22, 1.78), (1.4, .8, 1.0)))
INTRO = [(0, KNEEL), (24, KNEEL), (60, RISEN), (84, HEFT), (104, ROAR), (128, ROAR), (150, G)]

# --- combo de trois coups ------------------------------------------------------
C1_UP = P(G, root=(0, .05, -.1), rot={'hips': (0, 0, -14), 'spine': (2, 0, -6), 'chest': (-4, 0, -26), 'head': (-4, 0, 18)},
          R=((-.42, -.05, 2.0), (-1.2, .5, 1.6)), sw=((-.25, .55, .8), (-.9, 0, .3)), two=True, two_at=.2, poleL=(1.0, -.3, 1.2))
C1_DN = P(G, root=(0, -.25, -.22), rot={'hips': (4, 0, 14), 'spine': (16, 0, 8), 'chest': (10, 0, 26), 'head': (-10, 0, -20)},
          FL=F(.34, -.66), FR=F(-.30, .30),
          R=((.22, -.62, 1.22), (-1.2, -.2, 1.0)), sw=((.62, -.55, -.56), (.6, .1, .6)), two=True, two_at=.2, poleL=(1.2, .6, .9))
C2_UP = P(C1_DN, rot={'chest': (6, 0, 36), 'hips': (2, 0, 18)}, R=((.42, -.28, 1.42), (-1.2, -.4, 1.0)), sw=((.85, .35, -.1), (0, 0, 1)), two=False,
          L=((.75, .1, 1.2), POLE_L))
C2_DN = P(C1_DN, root=(0, -.35, -.16), rot={'chest': (4, 0, -32), 'hips': (0, 0, -16), 'head': (-6, 0, 20)},
          FL=F(.32, -.40), FR=F(-.34, -.10),
          R=((-.52, -.48, 1.45), (-1.2, .3, 1.0)), sw=((-.82, -.55, .05), (0, 0, 1)), two=False, L=((.6, -.3, 1.3), POLE_L))
C3_UP = P(G, root=(0, -.3, -.04), rot={'hips': (0, 0, 0), 'spine': (-8, 0, 0), 'chest': (-10, 0, 0), 'head': (-14, 0, 0)},
          FL=F(.32, -.42), FR=F(-.30, .02),
          R=((-.05, .0, 2.38), (-1.2, .2, 1.6)), sw=((0, .45, .9), (-1, 0, 0)), two=True, two_at=.2, poleL=(1.2, .2, 1.6))
C3_DN = P(G, root=(0, -.55, -.4), rot={'hips': (10, 0, 0), 'spine': (26, 0, 0), 'chest': (14, 0, 0), 'neck': (-10, 0, 0), 'head': (-18, 0, 0)},
          FL=F(.34, -.95), FR=F(-.32, .05),
          R=((-.04, -.72, 1.05), (-1.2, .2, 1.4)), sw=((0, -.78, -.62), (-1, 0, 0)), two=True, two_at=.2, poleL=(1.2, .2, 1.4))
COMBO = [(0, G), (12, C1_UP, 'LIN'), (17, C1_DN), (27, C1_DN), (38, C2_UP, 'LIN'), (44, C2_DN), (54, C2_DN), (66, C3_UP, 'LIN'), (72, C3_DN),
         (82, C3_DN), (100, G)]

# --- tourbillon (360°) ----------------------------------------------------------
SP_W = P(G, root=(0, 0, -.28), rot={'hips': (4, 0, -20), 'spine': (10, 0, -10), 'chest': (6, 0, -42), 'head': (-6, 0, 36)},
         FL=F(.40, -.30), FR=F(-.40, .30),
         R=((-.62, .12, 1.42), (-1.2, .5, 1.0)), sw=((-.65, .75, -.08), (0, 0, 1)), two=True, two_at=.2, poleL=(1.0, -.3, 1.0))
def spin_pose(a):
    return P(G, root=(0, 0, -.22), rot={'root': (0, 0, a), 'hips': (2, 0, 0), 'spine': (8, 0, 0), 'chest': (2, 0, -8), 'head': (-6, 0, 6)},
             FL=F(.40 * math.cos(math.radians(a)) - (-.0), .40 * math.sin(math.radians(a))),
             FR=F(-.40 * math.cos(math.radians(a)), -.40 * math.sin(math.radians(a))),
             R=((-.78, -.32, 1.45), (-1.2, .6, 1.0)), sw=((-.92, -.38, -.05), (0, 0, 1)), two=False, L=((.85, .1, 1.55), (1.2, .6, 1.0)))
SP_END = P(G, root=(0, 0, -.2), rot={'hips': (2, 0, 16), 'spine': (8, 0, 6), 'chest': (4, 0, 30), 'head': (-4, 0, -24)},
           FL=F(.40, -.18), FR=F(-.38, .20),
           R=((.38, -.55, 1.3), (-1.2, -.3, 1.0)), sw=((.88, -.4, -.25), (0, 0, 1)), two=False, L=((.8, .2, 1.3), POLE_L))
SPIN = [(0, G), (18, SP_W, 'LIN')] + [(22 + i * 5, spin_pose(-i * 90 if i < 4 else -360), 'LIN') for i in range(5)] + [(48, SP_END), (72, G)]

# --- estoc (fente) -------------------------------------------------------------
TH_B = P(G, root=(0, .15, -.3), rot={'hips': (4, 0, -10), 'spine': (10, 0, -6), 'chest': (6, 0, -18), 'head': (-6, 0, 14)},
         FL=F(.34, -.28), FR=F(-.34, .45),
         R=((-.36, .2, 1.32), (-1.2, .6, 1.0)), sw=((0, -1, .04), (1, 0, .0)), two=True, two_at=.2, poleL=(1.2, .4, 1.0))
TH_F = P(G, root=(0, -.45, -.34), rot={'hips': (8, 0, 6), 'spine': (24, 0, 4), 'chest': (10, 0, 8), 'neck': (-12, 0, 0), 'head': (-14, 0, -6)},
         FL=F(.34, -1.05), FR=F(-.32, .40),
         R=((-.04, -.96, 1.42), (-1.2, .3, 1.0)), sw=((0, -1, -.06), (1, 0, 0)), two=True, two_at=.2, poleL=(1.2, .2, 1.0))
THRUST = [(0, G), (16, TH_B, 'LIN'), (23, TH_F), (34, TH_F), (60, G)]

# --- bond et frappe plongeante -------------------------------------------------
LP_C = P(G, root=(0, 0, -.48), rot={'hips': (14, 0, 0), 'spine': (20, 0, 0), 'chest': (8, 0, 0), 'head': (-12, 0, 0)},
         FL=F(.36, -.2), FR=F(-.36, .2),
         R=((-.4, .15, 1.2), (-1.2, .6, 1.0)), sw=((-.3, .8, -.5), (-.9, 0, .2)), two=True, two_at=.2)
LP_UP = P(G, root=(0, 0, 1.0), rot={'hips': (-4, 0, 0), 'spine': (-8, 0, 0), 'chest': (-8, 0, 0), 'head': (-16, 0, 0)},
          FL=F(.26, .05, .1 + .9), FR=F(-.26, .15, .05 + .9, d=(0, .1, -1)),
          R=((-.05, .0, 2.4), (-1.2, .2, 1.6)), sw=((0, .3, .95), (-1, 0, 0)), two=True, two_at=.2, poleL=(1.2, .2, 1.6))
LP_TOP = P(LP_UP, root=(0, 0, 2.0), FL=F(.28, -.22, .62 + 2.0 - .2), FR=F(-.26, .1, .5 + 2.0 - .2, d=(0, .3, -1)),
           R=((-.05, .25, 2.3), (-1.2, .2, 1.6)), sw=((0, .7, .7), (-1, 0, 0)))
LP_DN = P(LP_TOP, root=(0, 0, .9), FL=F(.3, -.3, .12 + .7), FR=F(-.3, .05, .12 + .7), R=((-.04, -.4, 2.1), (-1.2, .2, 1.6)), sw=((0, -.2, .98), (-1, 0, 0)))
LP_HIT = P(G, root=(0, -.2, -.5), rot={'hips': (16, 0, 0), 'spine': (28, 0, 0), 'chest': (16, 0, 0), 'neck': (-10, 0, 0), 'head': (-20, 0, 0)},
           FL=F(.40, -.45), FR=F(-.40, .30),
           R=((-.02, -.68, 1.0), (-1.2, .3, 1.4), 'w'), sw=((0, -.35, -.94), (-1, 0, 0), 'w'), two=True, two_at=.2, poleL=(1.2, .3, 1.4))
LEAP = [(0, G), (16, LP_C), (24, LP_UP), (38, LP_TOP), (50, LP_DN, 'LIN'), (56, LP_HIT), (68, LP_HIT), (92, G)]

# --- incantation vers le ciel --------------------------------------------------
SKY = P(G, root=(0, 0, -.06), rot={'hips': (0, 0, 0), 'spine': (-8, 0, 0), 'chest': (-10, 0, 0), 'neck': (-10, 0, 0), 'head': (-22, 0, 0)},
        FL=F(.38, -.12), FR=F(-.38, .14),
        R=((-.06, -.08, 2.48), (-1.2, .2, 1.8)), sw=((0, .04, 1), (-1, 0, 0)), two=True, two_at=.2, poleL=(1.2, .2, 1.8))
SKY2 = P(SKY, rot={'chest': (-13, 0, 3), 'head': (-26, 0, 0)}, R=((-.04, -.1, 2.5), (-1.2, .2, 1.8)))
RAISE = [(0, G), (22, SKY), (36, SKY2), (48, SKY), (58, SKY2), (76, G)]

# --- épée plantée dans le sol ----------------------------------------------------
PL_UP = P(SKY, R=((-.02, -.25, 2.35), (-1.2, .2, 1.8)), sw=((0, -.25, .97), (-1, 0, 0)))
PL_DN = P(G, root=(0, -.1, -.42), rot={'hips': (14, 0, 0), 'spine': (24, 0, 0), 'chest': (12, 0, 0), 'neck': (-6, 0, 0), 'head': (-14, 0, 0)},
          FL=F(.38, -.42), FR=F(-.32, .42, .1, pole=(-.4, -2, -.2)),
          R=((-.02, -.6, 1.02), (-1.2, .2, 1.2), 'w'), sw=((0, -.12, -.99), (-1, 0, 0), 'w'), two=True, two_at=.12, poleL=(1.2, .2, 1.2))
PL_DN2 = P(PL_DN, rot={'head': (-20, 0, 0), 'chest': (9, 0, 0)})
PLANT = [(0, G), (14, PL_UP), (21, PL_DN, 'LIN'), (24, PL_DN), (40, PL_DN2), (52, PL_DN), (72, G)]

# --- croissant de flamme (coup horizontal ample) --------------------------------
SL_B = P(G, root=(0, .12, -.24), rot={'hips': (2, 0, -24), 'spine': (8, 0, -12), 'chest': (2, 0, -46), 'head': (-4, 0, 40)},
         FL=F(.40, -.30), FR=F(-.36, .40),
         R=((-.7, .18, 1.55), (-1.2, .5, 1.0)), sw=((-.72, .68, .12), (0, 0, 1)), two=True, two_at=.2, poleL=(1.0, -.3, 1.0))
SL_F = P(G, root=(0, -.4, -.28), rot={'hips': (4, 0, 22), 'spine': (14, 0, 10), 'chest': (6, 0, 42), 'head': (-8, 0, -34)},
         FL=F(.36, -.80), FR=F(-.34, .25),
         R=((.6, -.38, 1.5), (-1.2, -.5, 1.0)), sw=((.86, -.48, .02), (0, 0, 1)), two=False, L=((.85, .05, 1.35), POLE_L))
SLASH = [(0, G), (18, SL_B, 'LIN'), (24, SL_F), (36, SL_F), (56, G)]

# --- réactions -----------------------------------------------------------------
HURT = P(G, root=(0, .1, -.16), rot={'spine': (-6, 0, 3), 'chest': (-10, 0, 6), 'neck': (-6, 0, 0), 'head': (-16, 0, 6)})
HIT = [(0, G), (5, HURT), (18, G)]
STG_D = P(KNEEL, R=((-.06, -.62, 1.15), (-1.2, -.2, 1.0), 'w'), rot={'spine': (26, 0, 0), 'head': (24, 0, 0)})
STG_B = P(STG_D, root=(0, 0, -.55), rot={'spine': (22, 0, 0), 'chest': (6, 0, 0), 'head': (18, 0, 0)})
STAGGER = [(0, G), (10, HURT), (22, STG_D), (46, STG_B), (70, STG_D), (90, STG_B), (110, G)]

# --- éveil (transition de phase) ------------------------------------------------
PH_IN = P(G, root=(0, 0, -.32), rot={'hips': (10, 0, 0), 'spine': (26, 0, 0), 'chest': (16, 0, 0), 'neck': (16, 0, 0), 'head': (22, 0, 0),
                                     'clav.L': (0, 10, 0), 'clav.R': (0, -10, 0)},
          FL=F(.36, -.2), FR=F(-.36, .22),
          R=((-.12, -.45, 1.45), (-1.2, .2, 1.0)), sw=((.7, -.3, .65), (0, -1, 0)), L=((.12, -.42, 1.5), (1.2, .2, 1.0)))
PH_IN2 = P(PH_IN, root=(0, 0, -.36), rot={'spine': (29, 0, 0)})
PHASE = [(0, G), (16, PH_IN), (40, PH_IN2), (60, PH_IN), (66, PH_IN2, 'LIN'), (74, ROAR), (104, ROAR), (124, G)]

# --- mort ----------------------------------------------------------------------
D_BACK = P(G, root=(0, .3, -.1), rot={'spine': (-8, 0, 4), 'chest': (-14, 0, 8), 'head': (-20, 0, 10)},
           FL=F(.34, .05), FR=F(-.30, .55))
D_KNEE = P(KNEEL, root=(0, 0, -.62), rot={'spine': (30, 0, 0), 'chest': (14, 0, 0), 'head': (30, 0, 0)},
           FL=F(.30, -.30, .12), FR=F(-.26, .62, .10, pole=(-.4, -2, -.4), d=(0, .2, -1)))
D_SLUMP = P(D_KNEE, root=(0, 0, -.7), rot={'spine': (40, 0, -6), 'chest': (20, 0, -6), 'neck': (20, 0, 0), 'head': (30, 0, 0)},
            R=((-.02, -.62, 1.02), (-1.2, -.2, 1.0), 'w'))
DEATH = [(0, G), (16, D_BACK), (44, D_KNEE), (70, D_KNEE), (110, D_SLUMP), (160, D_SLUMP)]

ACTIONS = {
    'Idle': IDLE, 'Walk': None, 'Run': None, 'Intro': INTRO, 'Combo': COMBO, 'Spin': SPIN, 'Thrust': THRUST,
    'Leap': LEAP, 'Raise': RAISE, 'Plant': PLANT, 'Slash': SLASH, 'Hit': HIT, 'Stagger': STAGGER, 'Phase': PHASE, 'Death': DEATH,
}
CAPE = {'cape.L1', 'cape.C1', 'cape.R1', 'cape.L2', 'cape.C2', 'cape.R2', 'cape.L3', 'cape.C3', 'cape.R3'}


def make_action(arm, name, keys):
    act = bpy.data.actions.new(name)
    arm.animation_data_create(); arm.animation_data.action = act
    prev = {}
    for k in keys:
        fr, pose = k[0], k[1]
        apply_pose(arm, pose)
        for pb in arm.pose.bones:
            if pb.name in CAPE: continue
            q = pb.rotation_quaternion.copy()
            if pb.name in prev and prev[pb.name].dot(q) < 0: q.negate()
            pb.rotation_quaternion = q; prev[pb.name] = q.copy()
            pb.keyframe_insert('rotation_quaternion', frame=fr + 1)
            if pb.name == 'root': pb.keyframe_insert('location', frame=fr + 1)
    # interpolation : 'LIN' = segment rapide et sec (coup), sinon bézier (lourd et fluide)
    lin = {k[0] + 1 for k in keys if len(k) > 2 and k[2] == 'LIN'}
    fcs = act.fcurves if hasattr(act, 'fcurves') else None
    if fcs is None:
        fcs = [fc for layer in act.layers for strip in layer.strips for cb in strip.channelbags for fc in cb.fcurves]
    for fc in fcs:
        for kp in fc.keyframe_points:
            if int(round(kp.co.x)) in lin:
                kp.interpolation = 'QUAD'; kp.easing = 'EASE_IN'
    tr = arm.animation_data.nla_tracks.new(); tr.name = name
    tr.strips.new(name, 1, act); tr.mute = True
    arm.animation_data.action = None
    return act


def make_all(arm):
    acts = dict(ACTIONS); acts['Walk'] = walk_keys(); acts['Run'] = run_keys()
    out = []
    for n, ks in acts.items():
        out.append(make_action(arm, n, ks))
        print('action', n, ks[-1][0], 'images')
    reset(arm)
    return out
