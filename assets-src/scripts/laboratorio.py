import sys, os; sys.path.insert(0, os.path.dirname(__file__)); from forja import *
# LABORATÓRIO. Câmara em (0,-13,3.4) a olhar para +y. Reator ao fundo, bobinas nos flancos, bancada à frente.
limpa(); g = random.Random(5)
sala = Peca(); 
# parede em abóbada de berço, pilastras, tijolo e passagens de cabos
AB = [(-13, 0), (-13, 6)] + [(-13 * cos(a), 6 + 5.6 * sin(a)) for a in np.linspace(.12, pi - .12, 17)] + [(13, 6), (13, 0)]; sala.prisma(AB, .6, PEDRA, [circ(0, 4.4, 4.35, 48)], .05, T(0, 8.6))
for k in range(3): sala.moldura([(-.16, -.20), (.10, -.24), (.20, -.10), (.20, .25), (-.16, .25)][::-1], AB[1:-1], PEDRA, T(0, 8.4 - k * 4.6) @ S(1 - k * .0, 1, 1))
X, Yy = np.meshgrid(np.linspace(0, 1, 33), np.linspace(-9, 9, 24), indexing='ij'); A = .02 + X * (pi - .04); sala.grelha(-13 * np.cos(A[::-1]), Yy, 6 + 5.6 * np.sin(A[::-1]) + .12, PEDRA)
for s in (-1, 1):
    sala.caixa((s * 13.2, 0, 0), (.5, 19, 6.2), PEDRA, .04); [sala.caixa((s * 12.7, 8.4 - k * 4.6, 0), (.7, .8, 6), PEDRA, .06) for k in range(4)]
    for x in (5.6, 8.2, 10.8): sala.caixa((s * x, 8.35, 0), (.55, .5, 7.2 if x < 10 else 6), PEDRA, .05); sala.caixa((s * x, 8.28, 7.2 if x < 10 else 6), (.8, .7, .25), PEDRA, .05)
for x in np.arange(-13, 13, 1.3):
    for y in np.arange(-9, 9, 1.3): sala.caixa((x + .65, y + .65, -.1), (1.27, 1.27, .1 + .012 * g.random()), PEDRA, .03)
# ---- reator: anéis de contenção, raios, parafusos, olho central
C = (0, 7.6, 4.4); rea = Peca(); rot_ = Peca(); M = T(*C)
MY = M @ R('x', pi / 2)  # eixo do torno → -y (virado à câmara)
rea.torno([(3.55, -.9), (4.25, -.9), (4.30, -.82), (4.30, .10), (4.22, .20), (4.02, .22), (3.98, .34), (3.72, .34), (3.66, .22), (3.55, .18), (3.55, -.9)], FERRO, MY, 72); rea.torno([(3.42, -.7), (3.56, -.7), (3.56, .06), (3.48, .12), (3.42, .06), (3.42, -.7)], COBRE, MY, 72)
for i in range(24): a = i / 24 * 2 * pi; rea.parafuso((4.12 * cos(a), -.21, 4.12 * sin(a)), .085, FERRO, M, 'y', True, -1); 
for i in range(12):
    a = i / 12 * 2 * pi + pi / 12; K = M @ R('y', -a); rea.caixa((3.86, -.30, -.30), (.52, .30, .60), FERRO, .05, K); rea.caixa((3.86, -.46, -.12), (.30, .05, .24), COBRE, .02, K); [rea.parafuso((3.86 + u * .17, -.455, v * .2), .035, FERRO, K, 'y', True, -1) for u in (-1, 1) for v in (-1, 1)]
rea.torno([(0, -1.2), (3.5, -1.2), (3.5, -1.1), (0, -1.1)], VAZIO, MY, 48)
for i in range(18): a = i / 18 * 2 * pi; K = M @ R('y', -a); rea.caixa((2.45, .55, -.06), (1.9, .10, .12), FERRO, .02, K)
for r, w in ((3.0, .09), (2.4, .07), (1.9, .11)): rea.aro((0, .50, 0), r, w, FERRO, M, 64, 8, 'y')
# rotor: engrenagem interior que gira
rot_.torno([(1.20, -.16), (1.62, -.16), (1.66, -.10), (1.66, .12), (1.60, .18), (1.24, .18), (1.20, .12), (1.20, -.16)], COBRE, R('x', pi / 2), 60)
for i in range(30): rot_.caixa((1.74, 0, -.055), (.18, .22, .11), COBRE, .018, R('y', -i / 30 * 2 * pi))
for i in range(6):
    K = R('y', -i / 6 * 2 * pi); rot_.prisma([(.40, -.16), (1.26, -.09), (1.26, .09), (.40, .16)], .16, FERRO, [circ(.62, 0, .055, 10), circ(.86, 0, .045, 10), circ(1.06, 0, .035, 10)], .02, K @ T(0, -.08)); rot_.parafuso((1.42, -.18, 0), .07, FERRO, K, 'y', True, -1); rot_.tubo([(.5, -.14, .2), (.9, -.24, .34), (1.3, -.17, .25)], .028, COBRE, 6, K)
rot_.torno([(0, .34), (.14, .34), (.20, .30), (.24, .20), (.42, .16), (.50, .08), (.50, -.12), (0, -.12)], FERRO, R('x', pi / 2), 32); rot_.torno([(0, .42), (.10, .40), (.14, .34), (0, .33)], LUZ, R('x', pi / 2), 20); [rot_.bola((.38 * cos(a), -.17, .38 * sin(a)), .035, FERRO, None, 8) for a in np.arange(8) * pi / 4]
an2 = Peca(); an2.torno([(2.16, -.07), (2.24, -.07), (2.24, .07), (2.16, .07), (2.16, -.07)], FERRO, R('x', pi / 2), 60); [an2.caixa((2.2, 0, -.10), (.24, .22, .20), COBRE, .03, R('y', -a)) for a in np.arange(3) * 2 * pi / 3]; [an2.caixa((2.2, -.09, -.05), (.12, .06, .10), LUZ, .02, R('y', -a - .35)) for a in np.arange(3) * 2 * pi / 3]
# berço do reator, degraus e painéis
for s in (-1, 1): rea.prisma([(0, 0), (2.7, 0), (2.1, 1.1), (1.0, 2.0), (.0, 1.0)], 1.3, FERRO, [circ(1.1, .85, .36, 18)], .05, T(s * 2.0, 6.9) @ S(s, 1, 1)); [rea.parafuso((s * (2.0 + x), 6.88, z), .07, FERRO, None, 'y', True, -1) for x, z in ((.3, .3), (1.2, .22), (2.3, .3), (1.9, 1.05), (1.0, 1.65))]
for i in range(3): sala.caixa((0, 5.8 + i * .5, i * .17), (6.6 - i * .5, .55, .17), PEDRA, .035); sala.caixa((0, 5.52 + i * .5, i * .17 + .12), (6.6 - i * .5, .05, .05), FERRO, .012)
# ---- canos com flanges, abraçadeiras e válvulas; cabos catenários
can = Peca()
def cano(P, r, m=FERRO, fl=True):
    P = [np.array(p, float) for p in P]; Q = [P[0]]
    for a, b, c in zip(P, P[1:], P[2:]):  # cotovelos arredondados
        u = (a - b) / np.linalg.norm(a - b); v = (c - b) / np.linalg.norm(c - b); k = r * 2.4; [Q.append(b + u * k * (1 - t) ** 2 + v * k * t * t) for t in np.linspace(0, 1, 6)]
    Q.append(P[-1]); can.tubo(Q, r, m, 14, reto=True)
    if fl:
        for a, b in zip(P, P[1:]):
            L = np.linalg.norm(b - a); d = (b - a) / L; ax = 'xyz'[int(np.argmax(np.abs(d)))]
            for t in ([.5] if L < 3 else [.25, .62]):
                p = a + (b - a) * t; O = {'x': R('y', pi / 2), 'y': R('x', -pi / 2), 'z': I()}[ax]; K = T(*p) @ O; [can.torno([(r, 0), (r * 1.55, 0), (r * 1.6, .02), (r * 1.6, .055), (r * 1.55, .07), (r, .07)], m, K @ T(0, 0, z), 18) for z in (-.08, .012)]; [can.parafuso((r * 1.35 * cos(q), r * 1.35 * sin(q), .085), r * .13, m, K, 'z') for q in np.arange(6) * pi / 3]
def valvula(p, r=.32, eixo=None):
    K = T(*p); can.torno([(.10, -.34), (.17, -.30), (.17, -.12), (.10, -.06), (.05, -.02), (.05, .22)], COBRE, K @ R('x', pi / 2), 14); can.aro((0, -.24, 0), r, .035, FERRO, K, 28, 8); [can.tubo([(0, -.24, 0), (r * cos(a), -.24, r * sin(a))], .026, FERRO, 6, K, reto=True) for a in np.arange(5) * 2 * pi / 5]; can.bola((0, -.25, 0), .06, COBRE, K, 10)
for s in (-1, 1):
    cano([(s * 4.95, 7.7, 0), (s * 4.95, 7.7, 8.2), (s * 2.0, 7.7, 9.6)], .20); cano([(s * 5.45, 7.9, 0), (s * 5.45, 7.9, 6.9), (s * 12.4, 7.9, 6.9)], .14, COBRE); cano([(s * 6.0, 7.8, 0), (s * 6.0, 7.8, 5.6), (s * 9.5, 7.8, 5.6), (s * 9.5, 7.8, 10)], .17); cano([(s * 6.45, 8.0, 0), (s * 6.45, 8.0, 3.4), (s * 12.5, 8.0, 3.4)], .10, COBRE); cano([(s * 7.0, 7.9, 0), (s * 7.0, 7.9, 2.4), (s * 12.4, 7.9, 2.4)], .10); cano([(s * 12.3, 7.4, 4.6), (s * 12.3, -6, 4.6)], .16); cano([(s * 12.2, 7.2, 5.4), (s * 12.2, -6, 5.4)], .09, COBRE)
    valvula((s * 6.0, 7.7, 3.0)); valvula((s * 4.95, 7.6, 2.2), .36); valvula((s * 9.5, 7.7, 7.6), .28)
def cabo(a, b, q=1.2, r=.05, m=COURO):
    a, b = np.array(a, float), np.array(b, float); P = [a + (b - a) * t + np.array((0, 0, -4 * q * t * (1 - t))) for t in np.linspace(0, 1, 9)]; can.tubo(P, r, m, 8, sub=3); 
    for p, d in ((a, P[1] - a), (b, P[-2] - b)): d = d / np.linalg.norm(d); can.tubo([p - d * .06, p + d * .16], r * 1.7, COBRE, 10, reto=True); can.tubo([p + d * .16, p + d * .22], r * 1.35, FERRO, 10, reto=True)
# ---- bobinas: base isolada, enrolamento helicoidal de cobre, toro e esfera
bob = Peca()
def bobina(x, y, s):
    M = T(x, y, 0) @ S(s); bob.torno([(0, 0), (1.05, 0), (1.05, .16), (.98, .22), (.98, .30), (1.02, .34), (1.02, .44), (.86, .50), (.60, .58), (0, .58)], FERRO, M, 32); [bob.parafuso((.93 * cos(a), .93 * sin(a), .47), .05, FERRO, M, 'z') for a in np.arange(10) * pi / 5]
    for i in range(5): z = .58 + i * .13; bob.torno([(.42, z), (.66 - i * .03, z + .02), (.68 - i * .03, z + .05), (.60 - i * .03, z + .09), (.42, z + .13)], PAPEL, M, 28)
    bob.torno([(.40, 1.2), (.44, 1.24), (.44, 3.95), (.40, 4.0), (0, 4.0)], MADEIRA, M, 28); n = 24; t = np.linspace(0, 1, n * 18); bob.tubo(np.stack([.475 * np.cos(t * n * 2 * pi), .475 * np.sin(t * n * 2 * pi), 1.30 + t * 2.55], 1), .042, COBRE, 6, M, reto=True)
    for a in np.arange(3) * 2 * pi / 3 + .5: bob.torno([(.035, .5), (.035, 4.05), (0, 4.05)], FERRO, M @ T(.72 * cos(a), .72 * sin(a), 0), 8); [bob.torno([(.06, 0), (.075, .02), (.075, .06), (.06, .08)], PAPEL, M @ T(.72 * cos(a), .72 * sin(a), z), 10) for z in (1.2, 2.1, 3.0, 3.8)]
    bob.torno([(0, 4.0), (.86, 4.0), (.90, 4.03), (.90, 4.11), (.86, 4.14), (.30, 4.16), (.18, 4.24), (.16, 4.55), (.24, 4.62), (0, 4.62)], FERRO, M, 32); bob.aro((0, 0, 4.98), .68, .30, METAL, M, 48, 18, 'z'); bob.torno([(.40, 4.92), (.40, 5.04), (0, 5.06)], METAL, M, 24); [bob.torno([(.40, 4.97), (.41, 5.0)], FERRO, M, 24)]; bob.bola((0, 0, 5.42), .34, COBRE, M, 24); bob.torno([(.10, 5.1), (.10, 5.3)], COBRE, M, 12)
for s in (-1, 1): bobina(s * 6.7, 1.6, 1.22); bobina(s * 9.6, 4.3, 1.30)
for s in (-1, 1): cabo((s * 6.7 - s * 1.1, 1.0, .5), (s * 4.0, 7.2, .8), .3, .09); cabo((s * 9.6, 4.3, 5.2 * 1.3 + .3), (s * 9.5, 7.7, 8.6), 1.1, .07); cabo((s * 3.4, 7.1, 7.2), (s * 11.8, 5.4, 6.6), 1.7, .08); cabo((s * 2.6, 7.1, 7.9), (s * 11.9, 3.4, 7.0), 2.4, .06); cabo((s * 1.1, 7.0, 8.4), (s * 12, .5, 7.4), 2.2, .07)
# ---- armários com instrumentos: mostradores, comutadores, osciloscópio, gavetas
ins = Peca(); PT = []
def mostrador(p, r, M=I(), n=9):
    K = M @ T(*p) @ R('x', pi / 2); ins.torno([(0, 0), (r * 1.10, 0), (r * 1.14, .02), (r * 1.14, .09), (r * 1.08, .14), (r * .98, .15), (r * .94, .10), (r * .94, .05), (0, .05)], COBRE, K, 40); ins.torno([(0, .052), (r * .93, .052), (r * .93, .056), (0, .056)], PAPEL, K, 40)
    for i in range(n * 2 - 1): a = pi * (1.15 - i / (n * 2 - 2) * 1.3); g_ = i % 2 == 0; L = r * (.18 if g_ else .10); c = r * .82 - L / 2; ins.caixa((c * cos(a), c * sin(a), .056), (L, r * (.045 if g_ else .025), .008), VAZIO, .002, K, a)
    [ins.parafuso((r * 1.02 * cos(a), r * 1.02 * sin(a), .13), r * .05, FERRO, K, 'z') for a in np.arange(4) * pi / 2 + pi / 4]
def ponteiro(r): q = Peca(); q.prisma([(-r * .035, -r * .18), (r * .035, -r * .18), (r * .012, r * .72), (-r * .012, r * .72)], .02, VAZIO, (), .003, T(0, -.09)); q.cil((0, -.12, 0), r * .10, r * .10, .06, COBRE, 14, .01, None, 'y'); return q
nos = {}
def comutadores(x0, z0, n, M): [(ins.torno([(.05, 0), (.05, .02), (.028, .03), (.028, .05)], COBRE, M @ T(x0 + i * .16, 0, z0) @ R('x', pi / 2), 10), ins.tubo([(x0 + i * .16, -.04, z0), (x0 + i * .16, -.13, z0 + (.06 if g.random() < .6 else -.06))], [.016, .024], FERRO, 7, M, reto=True)) for i in range(n)]
def armario(x, y, w, h, rz, idx, r):
    M = T(x, y, 0) @ R('z', rz); d = 1.0; ins.caixa((0, d / 2, .14), (w, d, h), FERRO, .05, M); ins.caixa((0, d / 2, 0), (w - .15, d - .15, .16), FERRO, .03, M); ins.caixa((0, d / 2, h + .14), (w + .12, d + .12, .08), FERRO, .03, M)
    ins.moldura([(-.03, -.03), (.03, -.03), (.03, .02), (-.03, .02)][::-1], [(-w / 2 + .12, h * .48), (w / 2 - .12, h * .48), (w / 2 - .12, h + .02), (-w / 2 + .12, h + .02)], FERRO, M, True); mostrador((0, -.0, h * .76), r, M); 
    for i in range(3): z = .3 + i * h * .14; ins.caixa((0, -.02, z), (w - .3, .06, h * .125), FERRO, .02, M); ins.tubo([(-.13, -.05, z + h * .06), (-.12, -.12, z + h * .06), (.12, -.12, z + h * .06), (.13, -.05, z + h * .06)], .018, COBRE, 7, M, 2); ins.caixa((0, -.055, z + h * .085), (.24, .012, .06), PAPEL, .004, M)
    [ins.parafuso((sx * (w / 2 - .06), -.0, z), .032, FERRO, M, 'y', True, -1) for sx in (-1, 1) for z in np.linspace(.3, h, 6)]; comutadores(-.4, h * .52, 6, M); [ins.bola((sx * (w / 2 - .2), -.02, h * .93), .055, LUZ, M, 10) for sx in (-1, 1)]
    q = ponteiro(r).obj(f'ponteiro{idx}', M @ T(0, 0, h * .76)); nos[f'ponteiro{idx}'] = [q]; PIV[f'ponteiro{idx}'] = tuple((M @ np.array([0, 0, h * .76, 1]))[:3])
PIV = {}; armario(-3.75, 3.6, 1.7, 3.3, -.22, 1, .56); armario(3.95, 3.4, 1.9, 3.5, .24, 2, .62)
# estante de livros e pastas
for s in (-1, 1):
    M = T(s * 11.4, 2.0, 0) @ R('z', -s * pi / 2 * .92); [ins.caixa((x, .25, 0), (.09, .5, 4.2), MADEIRA, .015, M) for x in (-1.5, 1.5)]
    for z in np.arange(.1, 4.3, .8):
        ins.caixa((0, .25, z), (3.0, .5, .07), MADEIRA, .012, M); x = -1.4
        while x < 1.3 and z < 4:
            w = g.uniform(.05, .14); h = g.uniform(.42, .64); 
            if g.random() < .86: ins.caixa((x + w / 2, .22, z + .07), (w * .94, .34, h), (COURO, MADEIRA, PAPEL, TECIDO)[g.randrange(4)], .014, M @ T(0, 0, 0)); [ins.caixa((x + w / 2, .045, z + .07 + h * q), (w * .96, .012, .02), COBRE, .003, M) for q in (.2, .8)]
            x += w
# ---- bancada
ban = Peca(); ZB = 1.18; YB = -4.9; [ban.caixa((0, YB - .85 + i * .34, ZB - .12), (13.4, .335, .12), MADEIRA, .02) for i in range(6)]; ban.caixa((0, YB - 1.02, ZB - .34), (13.2, .10, .22), MADEIRA, .02)
for x in (-6.2, -2.1, 2.1, 6.2): ban.caixa((x, YB - .8, 0), (.22, .22, ZB - .12), MADEIRA, .03); ban.caixa((x, YB - 1.08, ZB - .34), (.30, .035, .22), FERRO, .01); [ban.parafuso((x + u, YB - 1.10, ZB - .23), .028, FERRO, None, 'y', True, -1) for u in (-.1, .1)]
def vidro(x, y, pf, liq=0, s=1.):
    M = T(x, y, ZB) @ S(s); ban.torno(pf, VIDRO, M, 28); 
    if liq: q = [(0, .03)] + [(r * .93, z) for r, z in pf if .03 < z < liq and r > 0]; r = np.interp(liq, [z for _, z in pf], [r for r, _ in pf]) * .93; ban.torno(q + [(r, liq), (0, liq)], LUZ, M, 24)
ER = [(0, 0), (.52, 0), (.56, .03), (.54, .10), (.17, .82), (.16, 1.08), (.21, 1.12), (.20, 1.15), (.16, 1.15)]; BA = [(0, 0), (.2, .01), (.40, .12), (.50, .36), (.44, .60), (.20, .82), (.13, .95), (.13, 1.30), (.18, 1.34), (.13, 1.36)]
vidro(-5.0, YB + .1, ER, .30, .95); vidro(-4.05, YB + .38, BA, .34, .78)
ban.torno([(.36, 0), (.36, .03), (.10, .05), (.03, .08), (.03, 2.1), (0, 2.1)], FERRO, T(-4.5, YB + .75, ZB), 14); ban.tubo([(-4.5, YB + .75, ZB + 1.0), (-4.05, YB + .42, ZB + 1.0)], .025, FERRO, 8, reto=True); ban.aro((-4.05, YB + .38, ZB + .98), .13, .022, FERRO, None, 20, 6, 'z')
ban.tubo([(-4.05, YB + .38, ZB + 1.02), (-4.05, YB + .38, ZB + 1.45), (-3.7, YB + .38, ZB + 1.62), (-3.35, YB + .2, ZB + 1.2), (-3.3, YB + .1, ZB + .5)], .04, VIDRO, 9, sub=8)
# microscópio de latão
M = T(-2.55, YB + .05, ZB) @ R('z', .5) @ S(1.1); ban.caixa((0, .06, 0), (.56, .70, .10), FERRO, .03, M); ban.caixa((0, .26, .08), (.26, .24, .16), FERRO, .03, M); ban.tubo([(0, .22, .05), (0, .34, .35), (0, .28, .72), (0, .08, .86)], [.07, .06, .055, .05], FERRO, 12, M); ban.caixa((0, -.02, .34), (.42, .40, .04), FERRO, .01, M); ban.torno([(.05, 0), (.05, .06), (.075, .08), (.075, .52), (.09, .54), (.09, .60), (.055, .62), (.055, .84), (.08, .86), (.08, .92), (0, .92)], COBRE, M @ T(0, -.06, .50) @ R('x', .22), 20); [ban.torno([(.07, 0), (.075, .02), (.075, .06), (.06, .07), (0, .07)], COBRE, M @ T(s * .08, .22, .60) @ R('y', s * pi / 2), 18) for s in (-1, 1)]; ban.aro((0, -.10, .16), .12, .018, COBRE, M, 20, 6, 'y')
# instrumento central com grande mostrador (o terceiro ponteiro)
M = T(.95, YB + .30, ZB) @ R('z', .06); ban.caixa((0, .30, 0), (2.0, .85, .14), MADEIRA, .03, M); ban.caixa((0, .32, .14), (1.8, .72, 1.52), FERRO, .10, M); ins_ = ins; ins = ban; mostrador((0, -.045, .98), .60, M); comutadores(-.48, .24, 7, M); [ban.torno([(.09, 0), (.10, .02), (.085, .10), (0, .10)], COBRE, M @ T(x, -.045, .24) @ R('x', pi / 2), 16) for x in (-.74, .74)]; [ban.bola((s * .74, -.05, 1.46), .05, LUZ, M, 10) for s in (-1, 1)]; ins = ins_; [ban.torno([(.12, 0), (.14, .03), (.10, .08), (.14, .12), (.10, .17), (.13, .21), (.05, .26), (.05, .34), (0, .34)], PAPEL, M @ T(x, .35, 1.66), 16) for x in (-.55, 0, .55)]; ban.tubo([(.55, .35, 2.0), (.27, .35, 2.18), (0, .35, 2.0)], .028, COBRE, 7, M); nos['ponteiro3'] = [ponteiro(.60).obj('ponteiro3', M @ T(0, -.045, .98))]; PIV['ponteiro3'] = tuple((M @ np.array([0, -.045, .98, 1]))[:3])
# osciloscópio
M = T(3.35, YB + .30, ZB) @ R('z', .18); ban.caixa((0, .45, .04), (1.25, 1.1, 1.02), FERRO, .06, M); ban.torno([(.0, .02), (.33, .02), (.36, .06), (.40, .10), (.40, .02), (.36, -.02)], VAZIO, M @ T(-.18, -.10, .62) @ R('x', pi / 2), 32); ban.aro((-.18, -.14, .62), .39, .035, COBRE, M, 40, 8); P = [(-.18 + x, -.135, .62 + .15 * sin(x * 21) * math.exp(-3 * abs(x))) for x in np.linspace(-.33, .33, 50)]; ban.tubo(P, .012, LUZ, 5, M, reto=True); [ban.torno([(.05, 0), (.055, .03), (.045, .06), (0, .06)], COBRE, M @ T(.42, -.10, z) @ R('x', pi / 2), 12) for z in (.32, .50, .68, .86)]; ban.tubo([(-.4, .5, 1.06), (-.38, .5, 1.24), (.38, .5, 1.24), (.4, .5, 1.06)], .03, COURO, 8, M, 3)
# suporte de tubos de ensaio
for z in (.08, .42): ban.caixa((4.95, YB + .1, ZB + z), (1.35, .30, .035), MADEIRA, .008)
for s in (-1, 1): ban.caixa((4.95 + s * .68, YB + .1, ZB), (.05, .34, .62), MADEIRA, .01)
for i in range(6): x = 4.42 + i * .21; ban.torno([(0, .06), (.05, .08), (.066, .14), (.066, .80), (.08, .82), (.066, .83)], VIDRO, T(x, YB + .1, ZB), 12); ban.torno([(0, .075), (.045, .09), (.058, .15), (.058, .2 + .3 * ((i * 7) % 5) / 5), (0, .2 + .3 * ((i * 7) % 5) / 5)], LUZ if i % 2 else VAZIO, T(x, YB + .1, ZB), 10)
# teclado mecânico, livro aberto, projetos enrolados, chaves
M = T(-.95, YB - .28, ZB) @ R('z', -.10); ban.prisma([(-.42, 0), (.42, 0), (.42, .20), (-.42, .10)], 1.35, FERRO, (), .03, M @ T(-.675, 0) @ R('z', -pi / 2) @ S(1, 1, 1)) if False else ban.caixa((0, 0, 0), (1.45, .72, .11), FERRO, .03, M)
for r in range(4):
    for i in range(11 - (r == 3) * 4): x = -.60 + i * .12 + r * .02 + (r == 3) * .2; ban.torno([(.018, 0), (.018, .05), (.046, .06), (.050, .085), (.040, .092), (0, .086)], PAPEL if (i + r) % 5 else COBRE, M @ T(x, .24 - r * .155, .11 + (3 - r) * .018), 10)
def livro(x, y, rz, w=.62, h=.85):
    M = T(x, y, ZB) @ R('z', rz)
    for s in (-1, 1):
        U, V = np.meshgrid(np.linspace(0, 1, 10), np.linspace(-h / 2, h / 2, 4), indexing='ij'); Z = .035 + .13 * np.sin(np.minimum(U * 3.2, pi * .5)) * (1 - U * .55); ban.grelha(s * U * w, V, Z, PAPEL, M); ban.grelha(s * U * w, V * 1.04, Z * 0 + .015, COURO, M)
        for i in range(9): ban.caixa((s * w * .52, h * .36 - i * .075, .148 - .0), (w * (.66 if i % 4 else .4), .012, .004), VAZIO, .001, M @ T(0, 0, -.012))
        for q in range(4): ban.grelha(s * U * w * (1 + .008 * q), V, Z * (.80 - q * .18) + .006, PAPEL, M)
livro(-6.0, YB - .45, .22); livro(2.35, YB - .42, -.35, .5, .7)
for i, (x, y, a) in enumerate(((5.9, YB - .3, .3), (5.75, YB - .1, .12), (6.1, YB - .55, .5))): ban.torno([(.05, 0), (.075, .0), (.078, 1.1), (.05, 1.1)], PAPEL, T(x - .5, y, ZB + .08 + (i == 1) * .10) @ R('z', a) @ R('y', pi / 2), 14)
X, Yy = np.meshgrid(np.linspace(-.8, .8, 12), np.linspace(-.42, .42, 6), indexing='ij'); K = T(4.35, YB - .55, ZB + .012) @ R('z', .10); ban.grelha(X, Yy, .004 + .10 * np.clip(np.abs(X) - .62, 0, 1) ** 1.3 * 2, PAPEL, K); [ban.aro((-.2, 0, .012), r, .004, VAZIO, K, 28, 4, 'z') for r in (.10, .2, .3)]; [ban.caixa((x, y, .008), (w, h, .005), VAZIO, .001, K) for x, y, w, h in ((-.2, 0, .74, .008), (-.2, 0, .008, .7), (.36, .2, .3, .01), (.36, .12, .3, .01), (.36, .04, .22, .01), (.36, -.2, .3, .16))]
def chave(x, y, a, l=.6): K = T(x, y, ZB + .02) @ R('z', a); ban.caixa((0, 0, 0), (l, .06, .028), METAL, .01, K); [ban.torno([(.045, 0), (.09, 0), (.095, .01), (.095, .03), (.09, .04), (.045, .04)], METAL, K @ T(s * l * .55, 0, -.004), 6 if s < 0 else 16) for s in (-1, 1)]
chave(-3.3, YB - .62, .35); chave(-3.05, YB - .75, .15, .45); chave(2.95, YB - .75, -.5, .5)
[cabo((x, YB + 1.0, ZB + .5), (x2, 3.3, 1.0), .35, .045) for x, x2 in ((.6, -3.4), (1.4, 3.6), (3.5, 4.2))]
nos.update({'sala': [sala.obj('sala')], 'reator': [rea.obj('reator')], 'rotor': [rot_.obj('rotor', M=T(0, 7.15, 4.4))], 'anel': [an2.obj('anel', M=T(0, 7.0, 4.4))], 'canos': [can.obj('canos')], 'bobinas': [bob.obj('bobinas')], 'instrumentos': [ins.obj('instrumentos')], 'bancada': [ban.obj('bancada')]}); PIV.update({'rotor': (0, 7.15, 4.4), 'anel': (0, 7.0, 4.4)})
nos['sala'][0]['fixo'] = 1
c = bpy.data.objects.new('camara', bpy.data.cameras.new('camara')); bpy.context.scene.collection.objects.link(c); c.location = (0, -13, 3.4); c.rotation_euler = (pi / 2, 0, 0); bpy.context.scene.camera = c
exporta('laboratorio', nos, 'environments', ao=1.6, raios=8, lods=(1, .45, .2), pivos=PIV)
