import sys, os; sys.path.insert(0, os.path.dirname(__file__)); from forja import *
# LATVÉRIA. Frente = -y. Castelo em (0,0), rocha a z≈6.2; cidade no vale à frente; serra atrás.
limpa(); g = random.Random(21); Y = 6.2
def sm(a, b, v): t = np.clip((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def chao(x, y):  # altura do terreno (partilhada por casas, árvores e muros)
    x = np.asarray(x, float); y = np.asarray(y, float); r = np.hypot(x * .92, y * 1.05); v = -6.6 + 1.1 * fbm(x * .06 + 3, y * .06) + sm(16, 42, np.abs(x)) * (5 + 9 * fbm(x * .05, y * .05 + 5)) + sm(-34, -62, y) * (2.6 + 3 * sm(4, 20, np.abs(x)))
    c = 12.6 * np.maximum(0, 1 - (r / 14.5) ** 1.7) + (crista(x * .20 + 3, y * .20 + 9) - .45) * 4.8 * np.clip(r / 5 - .4, 0, 1) * np.clip((17 - r) / 6, 0, 1); d = np.hypot(x * .8, y - 8); s = sm(24, 95, d) * sm(-26, 24, y + np.abs(x) * .55); return v + c + s * (crista(x * .021 + 1.3, y * .021 + 4.2, 6) * 62 - 6 + 9 * (fbm(x * .11, y * .11) - .5))
def terreno(x0, x1, y0, y1, nx, ny, buraco=None, sai=None):
    X, Yy = np.meshgrid(np.linspace(x0, x1, nx), np.linspace(y0, y1, ny), indexing='ij'); Z = chao(X, Yy); p = Peca(); ng = nx * ny; V = np.stack([X, Yy, Z], -1).reshape(-1, 3); i, j = np.meshgrid(np.arange(nx - 1), np.arange(ny - 1), indexing='ij'); q = (i * ny + j).ravel(); F = np.stack([q, q + ny, q + ny + 1, q + 1], 1); C = V[F].mean(1); n = np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 3]] - V[F[:, 0]]); n /= np.linalg.norm(n, axis=1)[:, None]
    if sai: F = F[sai(C)]; C2 = C[sai(C)]; n = n[sai(C)]; C = C2
    ne = (C[:, 2] + 7 * fbm(C[:, 0] * .09, C[:, 1] * .09) > 21) & (n[:, 2] > .62); p.junta(V, F.tolist(), ROCHA); p.t = [(NEVE if k else ROCHA, 1) for k in ne]; return p
perto = terreno(-46, 46, -64, 34, 176, 186); longe = terreno(-190, 190, -30, 210, 190, 130, None, lambda C: ~((np.abs(C[:, 0]) < 44) & (C[:, 1] < 32)))
# ---- castelo
cas = Peca()
def telhado(p, M, r, h, seg=20, beiral=.16):  # cone com fiadas de telha em degrau e beiral arrebitado
    n = max(5, int(h / .42)); pf = [(0, -.02), (r + beiral, -.02), (r + beiral, .04)]
    for i in range(n): t0, t1 = i / n, (i + 1) / n; f = lambda t: (r + beiral) * (1 - t) ** 1.08 * (1 - .16 * sin(t * pi)); pf += [(f(t0), t0 * h + .05), (max(f(t1) + .035, .02), t1 * h + .02)]
    pf += [(.03, h), (.03, h + .35), (0, h + .36)]; p.torno(pf, TELHA, M, seg); p.bola((0, 0, h + .42), .08, FERRO, M, 8); p.torno([(.022, 0), (.018, .5), (0, .75)], FERRO, M @ T(0, 0, h + .45), 5)
def ameias(p, M, r, n, h=.42, w=.30, q=False):
    for i in range(n): a = (i + .5) / n * 2 * pi; K = M @ R('z', a) @ T(r, 0); p.caixa((0, 0, 0), (.20, 2 * pi * r / n * .58, h), PEDRA, .03, K); p.caixa((0, 0, h), (.27, 2 * pi * r / n * .66, .06), PEDRA, .015, K)
def fresta(p, M, w=.09, h=.5, topo=.72, arco=True):
    p.moldura([(-.02, -.06), (.05, -.07), (.07, 0), (-.02, .03)][::-1], ogiva(w, h, topo, 5) if arco else [(-w, 0), (-w, h), (w, h), (w, 0)], PEDRA, M); p.prisma(ogiva(w, h, topo, 5), .02, VAZIO, (), .003, M @ T(0, -.012)); p.caixa((0, -.05, -.07), (w * 2 + .22, .14, .07), PEDRA, .015, M)
def torre(x, y, z, r, h, tel=0, seg=20, ruina=False, jan=3):
    M = T(x, y, z); pf = [(0, 0), (r * 1.22, 0), (r * 1.12, h * .10), (r * 1.02, h * .22), (r * 1.02 + .05, h * .22 + .04), (r * 1.02 + .05, h * .22 + .14), (r, h * .22 + .18), (r * .97, h * .60), (r * .97 + .05, h * .60 + .04), (r * .97 + .05, h * .60 + .12), (r * .96, h * .60 + .16), (r * .95, h - .55)]; cas.torno(pf + [(0, h - .55)], PEDRA, M, seg)
    n = max(8, int(r * 13)); R1 = r * 1.24  # mísulas do passadiço
    for i in range(n): a = i / n * 2 * pi; K = M @ R('z', a) @ T(0, 0, h - .62); cas.prisma([(r * .93, -.30), (r * .93, .12), (R1, .12), (R1, .0), (r * 1.10, -.06), (r * 1.02, -.18)], .13, PEDRA, (), .012, K @ T(0, -.065))
    cas.torno([(r * .9, h - .5), (R1 + .02, h - .5), (R1 + .04, h - .45), (R1 + .04, h - .36), (R1, h - .32), (R1, h - .02), (R1 + .04, h), (R1 + .04, h + .05), (R1 - .18, h + .05), (R1 - .18, h - .30), (0, h - .30)], PEDRA, M, seg); ameias(cas, M @ T(0, 0, h + .05), R1 - .08, max(7, int(r * 8)))
    if tel: cas.torno([(r * .86, h - .3), (r * .86, h + .55), (r * .92, h + .6), (0, h + .6)], PEDRA, M, seg); telhado(cas, M @ T(0, 0, h + .6), r * .98, tel, seg)
    for i in range(jan): a = -pi / 2 + (i - (jan - 1) / 2) * .9; zz = h * (.34 + .17 * i); rr = r * .985 + .01; fresta(cas, M @ R('z', a + pi / 2) @ T(0, -rr, zz), .10 * min(1.3, r), .42, .66)
# pátio e corpo principal, com nave gótica
def muro(a, b, z, h, e=.7):
    a, b = np.array(a, float), np.array(b, float); L = np.linalg.norm(b - a); an = math.atan2(*(b - a)[::-1]); M = T(*a, z) @ R('z', an); cas.prisma([(0, 0), (L, 0), (L, h), (0, h)], e, PEDRA, (), .03, M @ T(0, -e / 2)); cas.moldura([(-.10, -.06), (.02, -.10), (.08, 0), (-.10, 0)][::-1], [(0, h - .35), (L, h - .35)], PEDRA, M @ T(0, -e / 2)); n = int(L / .62)
    for i in range(n): cas.caixa((L * (i + .5) / n, -e / 2 + .11, h), (L / n * .60, .22, .42), PEDRA, .03, M); cas.caixa((L * (i + .5) / n, -e / 2 + .11, h + .42), (L / n * .68, .28, .06), PEDRA, .015, M)
    for i in range(int(L / 1.5)): cas.prisma([(-.15, 0), (.15, 0), (.10, 1.5), (-.10, 1.5)], .3, PEDRA, (), .02, M @ T((i + .5) * 1.5, -e / 2 - .22, h * .3)); fresta(cas, M @ T((i + 1) * 1.5 - .02, -e / 2 - .005, h * .42), .06, .34, .5) if (i + 1) * 1.5 < L - .4 else None
MU = [(-6.5, -.8), (-4.0, -4.1), (-1.3, -5.0), (1.3, -5.0), (4.3, -4.0), (6.7, -.6), (5.6, 3.4), (-5.2, 3.6)]
for i in range(8):
    if i != 2: muro(MU[i], MU[(i + 1) % 8], Y - 3.2, 3.7)
for (x, y), r, h, t in zip([MU[0], MU[1], MU[4], MU[5], MU[6], MU[7]], [.85, 1.0, 1.05, .82, .8, .8], [6.4, 5.2, 5.6, 5.9, 6.2, 5.6], [3.6, 0, 3.0, 3.8, 2.6, 2.6]): torre(x, y, Y - 4.4, r, h, t)
# casa da porta: duas torres, arco, grade e ponte
for s in (-1, 1): torre(s * 1.45, -5.2, Y - 5.0, .72, 5.9, 2.6, 18, False, 2)
cas.prisma([(-1.0, 0), (1.0, 0), (1.0, 5.1), (-1.0, 5.1)], 1.2, PEDRA, [ogiva(.62, 1.7, 2.6, 8, 0, .002)], .02, T(0, -5.6, Y - 5)); [cas.moldura([(-.05, -.06), (.05, -.06), (.05, .02), (-.05, .02)][::-1], ogiva(.70 + k * .12, 1.7, 2.7 + k * .13, 8), PEDRA, T(0, -5.6 - .03 * k, Y - 5)) for k in range(2)]
for x in np.linspace(-.52, .52, 6): cas.caixa((x, -5.2, Y - 4.2), (.05, .05, 1.9), FERRO, .01)
for z in (.9, 1.35, 1.8): cas.caixa((0, -5.2, Y - 5 + z), (1.2, .05, .05), FERRO, .01)
for x in np.linspace(-.8, .8, 5): cas.caixa((x, -5.62, Y + .1), (.22, .30, .40), PEDRA, .02)
pz = Y - 5.05; vao = 2.6
for i in range(5):
    yb = -6.1 - i * vao; cas.prisma([(0, 0), (vao, 0), (vao, -12), (0, -12)], 1.5, PEDRA, [[(p + vao / 2, q - 12) for p, q in ogiva(.92, 8.6, 10.9, 7)]], .03, T(-.75, yb, pz - i * .16) @ R('z', -pi / 2) @ T(0, 0)); 
    for s in (-1, 1): cas.caixa((s * .70, yb - vao / 2, pz - i * .16), (.16, vao, .42), PEDRA, .03); cas.torno([(.20, 0), (.20, .7), (.26, .74), (.26, .82), (0, 1.15)], PEDRA, T(s * .74, yb - vao, pz - i * .16), 6)
# nave principal
NW, NL, NH = 2.5, 5.6, 4.6; nave = T(-.0, .9, Y - .6)
for s in (-1, 1):
    A = nave @ R('z', 0 if s < 0 else pi); L = 7.4; f = [ogiva(.36, 2.9, 3.9, 6, x, 1.1) for x in np.arange(-2.95, 3.2, .98) if abs(x) > 1.7 or s > 0]; cas.prisma([(-L / 2, 0), (L / 2, 0), (L / 2, NH + .6), (-L / 2, NH + .6)], .5, PEDRA, f, .02, A @ T(0, -NW)); 
    for x in np.arange(-2.95, 3.2, .98):
        if abs(x) > 1.7 or s > 0: cas.moldura([(-.03, -.08), (.06, -.10), (.08, 0), (-.03, 0)][::-1], ogiva(.40, 2.9, 3.98, 6, x, 1.1), PEDRA, A @ T(0, -NW)); cas.prisma(ogiva(.36, 2.9, 3.9, 6, x, 1.1), .03, VITRAL, (), .003, A @ T(0, -NW + .22)); cas.caixa((x, -NW + .16, 1.1), (.05, .08, 3.5), PEDRA, .01, A)
        xb = x + .49; 
        if abs(xb) < 1.75 and s < 0: continue
        cas.caixa((xb, -NW - .30, -2.2), (.28, .75, 5.0), PEDRA, .03, A); cas.prisma([(0, 0), (.75, 0), (0, .8)], .28, PEDRA, (), .02, A @ T(xb + .14, -NW + .06, 2.8) @ R('z', -pi / 2) ); cas.caixa((xb, -NW - .12, 2.8), (.22, .38, 1.9), PEDRA, .03, A); cas.torno([(.17, 0), (.03, .85), (0, .9)], PEDRA, A @ T(xb, -NW - .16, 4.7) @ R('z', pi / 4), 4)
    cas.moldura([(-.12, -.10), (.0, -.16), (.10, -.10), (.10, 0), (-.12, 0)][::-1], [(-L / 2, NH + .4), (L / 2, NH + .4)], PEDRA, A @ T(0, -NW))
    n = 9
    for i in range(n): t0 = i / n; h0 = NH + .6 + t0 * 3.4; y0 = -(NW + .25) * (1 - t0); d = (NW + .25) / n; cas.junta([(-L / 2 - .1, y0 - .05, h0 - .02), (L / 2 + .1, y0 - .05, h0 - .02), (L / 2 + .1, y0 + d, h0 + 3.4 / n - .02), (-L / 2 - .1, y0 + d, h0 + 3.4 / n - .02), (-L / 2 - .1, y0 - .05, h0 - .09), (L / 2 + .1, y0 - .05, h0 - .09)], [(0, 1, 2, 3), (4, 5, 1, 0)], TELHA, A)
    for x in (-2.6, 2.6): cas.prisma([(-.42, 0), (.42, 0), (.42, .7), (0, 1.5), (-.42, .7)], 1.2, PEDRA, [ogiva(.17, .5, .8, 5, 0, .1)], .02, A @ T(x, -NW + .3, NH + .9))
for s in (-1, 1): cas.prisma([(-NW - .1, 0), (NW + .1, 0), (NW + .1, NH + .6), (0, NH + 4.1), (-NW - .1, NH + .6)], .45, PEDRA, [circ(0, 4.6, .85, 20)], .03, nave @ R('z', s * pi / 2) @ T(0, -3.75)); cas.moldura([(-.07, -.08), (.07, -.08), (.07, .06), (-.07, .06)][::-1], circ(0, 4.6, .9, 24), PEDRA, nave @ R('z', s * pi / 2) @ T(0, -3.75), True)
# torre-mestra: quadrada, com a janela que abre o capítulo seguinte (centro 0 , -1.9 , 15.2)
K = T(0, 0, Y); jw, jb, jh, jt = .52, 7.6, 9.55, 10.35
cas.prisma([(-1.6, -1), (1.6, -1), (1.6, 11.2), (-1.6, 11.2)], .55, PEDRA, [[(-jw, jb), (-jw, jh)] + ogiva(jw, jh, jt, 8)[2:-1] + [(jw, jb)]], .03, K @ T(0, -1.75)); 
for a in (pi / 2, pi, -pi / 2): cas.prisma([(-1.6, -1), (1.6, -1), (1.6, 11.2), (-1.6, 11.2)], .4, PEDRA, (), .03, K @ R('z', a) @ T(0, -1.6 - (.15 if a == pi else 0))); [fresta(cas, K @ R('z', a) @ T(x, -1.62 - (.15 if a == pi else 0), z), .16, .8, 1.15) for x, z in ((-.6, 8), (.6, 8), (0, 4.5))]
JM = K @ T(0, -1.75); cas.moldura([(-.02, -.10), (.12, -.14), (.17, -.06), (.17, 0), (-.02, 0)][::-1], ogiva(jw, jh, jt, 9)[1:-1] if False else [(-jw, jb)] + ogiva(jw, jh, jt, 9)[1:-1] + [(jw, jb)], PEDRA, JM); cas.moldura([(.26, -.12), (.38, -.12), (.40, 0), (.26, 0)][::-1], [(x, z) for x, z in ogiva(jw, jh, jt, 9)[1:-1]], PEDRA, JM)
cas.caixa((0, -1.95, jb - .24), (1.62, .56, .13), PEDRA, .035, K); cas.caixa((0, -1.90, jb - .11), (1.42, .42, .10), PEDRA, .03, K); [cas.prisma([(0, 0), (.34, 0), (.34, -.12), (.10, -.36), (0, -.36)], .16, PEDRA, (), .02, K @ T(x + .08, -1.75, jb - .24) @ R('z', -pi / 2)) for x in (-.5, 0, .5)]
cas.prisma([(-jw, jb)] + ogiva(jw, jh, jt, 9)[1:-1] + [(jw, jb)], .02, VIDRO, (), .003, JM @ T(0, .34)); cas.caixa((0, -1.45, jb), (.07, .10, 2.72), PEDRA, .02, K); cas.caixa((0, -1.45, jb + 1.30), (1.04, .09, .07), PEDRA, .02, K); [cas.caixa((0, -1.43, jb + z), (1.04, .03, .025), FERRO, .006, K) for z in (.45, .88, 1.75, 2.15)]
for s in (-1, 1): cas.torno([(.09, 0), (.12, .05), (.07, .12), (.06, 1.55), (.11, 1.68), (.13, 1.78), (0, 1.8)], PEDRA, K @ T(s * .74, -1.82, jb), 10)
for x in (-1.6, 1.6):
    for y in (-1.6, 1.6): 
        for i in range(24): cas.caixa((x, y, -.6 + i * .5), (.46 if i % 2 else .34, .34 if i % 2 else .46, .40), PEDRA, .035, K)
for z in (2.6, 6.4, 11.05): [cas.moldura([(-.09, -.02), (-.05, -.12), (.05, -.12), (.09, -.02), (.09, .06), (-.09, .06)][::-1], [(-1.7, z), (1.7, z)], PEDRA, K @ R('z', a) @ T(0, -1.74)) for a in np.arange(4) * pi / 2]
for a in np.arange(4) * pi / 2:
    for x in np.linspace(-1.6, 1.6, 8): cas.prisma([(0, 0), (.45, 0), (.45, -.14), (.2, -.30), (0, -.5)], .16, PEDRA, (), .015, K @ R('z', a) @ T(x + .08, -1.70, 11.5) @ R('z', -pi / 2))
    cas.caixa((0, -2.05, 11.5), (4.34, .24, .55), PEDRA, .03, K @ R('z', a))
    for x in np.linspace(-1.9, 1.9, 7): cas.caixa((x, -2.05, 12.05), (.34, .24, .42), PEDRA, .03, K @ R('z', a)); cas.caixa((x, -2.05, 12.47), (.40, .30, .06), PEDRA, .012, K @ R('z', a))
cas.caixa((0, 0, 11.4), (4.1, 4.1, .2), PEDRA, .03, K); cas.caixa((0, 0, 11.6), (2.9, 2.9, 1.1), PEDRA, .04, K); n = 15
for q in range(4):
    for i in range(n): f = lambda t: 1.72 * (1 - t) ** 1.10; t0, t1 = i / n, (i + 1) / n; a, b = f(t0), max(f(t1) + .03, .03); z0, z1 = 12.7 + t0 * 7.2, 12.7 + t1 * 7.2; cas.junta([(-a, -a, z0), (a, -a, z0), (b, -b, z1), (-b, -b, z1), (-a, -a, z0 - .06), (a, -a, z0 - .06)], [(0, 1, 2, 3), (4, 5, 1, 0)], TELHA, K @ R('z', q * pi / 2))
    cas.prisma([(-.42, 0), (.42, 0), (.42, .8), (0, 1.75), (-.42, .8)], .9, PEDRA, [ogiva(.19, .55, .9, 5, 0, .12)], .02, K @ R('z', q * pi / 2) @ T(0, -1.62, 13.0))
    cas.tubo([(1.72, -1.72, 12.72), (.80, -.80, 16.4), (.05, -.05, 19.95)], .055, FERRO, 5, K @ R('z', q * pi / 2), 3)
cas.bola((0, 0, 20.0), .16, FERRO, K, 10); cas.torno([(.05, 0), (.03, .8), (0, 1.5)], FERRO, K @ T(0, 0, 20.1), 6)
def gargula(p, M):  # autoral: ave-réptil agachada, asas em lâmina, goteira na boca
    p.tubo([(0, .1, 0), (0, -.25, .10), (0, -.58, .16), (0, -.82, .10)], [.16, .17, .11, .06], PEDRA, 8, M, 4); p.bola((0, -.84, .15), .12, PEDRA, M, 10, (.8, 1.3, .85)); p.prisma([(-.05, 0), (.05, 0), (0, .24)], .05, PEDRA, (), .01, M @ T(-.06, -.80, .22)); p.prisma([(-.05, 0), (.05, 0), (0, .24)], .05, PEDRA, (), .01, M @ T(.06, -.80, .22)); p.torno([(.05, 0), (.03, .2), (0, .26)], PEDRA, M @ T(0, -.92, .12) @ R('x', pi / 2), 6)
    for s in (-1, 1): p.prisma([(0, 0), (.16, .50), (.42, .62), (.38, .34), (.52, .22), (.36, .10), (.40, -.10)], .035, PEDRA, (), .01, M @ T(s * .09, -.18, .16) @ S(s, 1, 1) @ R('z', -.7)); p.tubo([(s * .12, -.38, .06), (s * .18, -.50, -.10), (s * .13, -.62, -.16)], [.06, .045, .03], PEDRA, 6, M, 3)
for a in np.arange(4) * pi / 2: gargula(cas, K @ R('z', a + pi / 4) @ T(0, -2.95, 11.45) @ S(1.15))
for s in (-1, 1):  # bartizanas da mestra
    M = K @ T(s * 1.75, -1.75, 9.3); cas.torno([(0, -1.1), (.10, -1.0), (.34, -.35), (.46, -.1), (.46, 0), (.40, .05), (.40, 1.9), (.48, 1.95), (.48, 2.1), (0, 2.1)], PEDRA, M, 14) if False else None
torre(-2.6, 1.0, Y + 2, .92, 7.2, 4.6); torre(2.6, 1.3, Y + 2, .80, 8.4, 5.0); torre(-3.9, .2, Y - 1, .7, 5.6, 3.4, 16)
# passadiço coberto entre torres e escadaria do rochedo
cas.prisma([(-1.3, 0), (1.3, 0), (1.3, 1.0), (-1.3, 1.0)], .7, PEDRA, [ogiva(.95, -.0 + .02, .72, 7, 0, -.0 + .001)] if False else [], .02, T(2.0, .3, Y + 6.8) @ R('z', .5))
for i in range(26): a = -2.35 + i * .028; r = 8.2 + i * .10; x, y = r * cos(a), r * sin(a); z = float(chao(x, y)); cas.caixa((x, y, z - .4 + .12), (.9, .30, .5), PEDRA, .02, None, a + pi / 2 + .5)
# ---- cidade: cinco casas-tipo com enxaimel, balanço, chaminé e trapeira
def casa(w, d, an, tel, sem, verde=False):
    p = Peca(); q = random.Random(sem); z = 0; W, D = w, d; p.caixa((0, 0, -1.2), (w + .06, d + .06, 1.35), PEDRA, .03)
    for a in range(an):
        h = .92; p.caixa((0, 0, z + .1), (W, D, h), PEDRA if a == 0 else PAPEL, .02)
        for s, L, B in ((0, W, D), (1, D, W), (2, W, D), (3, D, W)):
            M = R('z', s * pi / 2) @ T(0, -B / 2 - .012, z + .1); m = max(2, int(L / .5))
            if a:
                for i in range(m + 1): p.caixa((-L / 2 + L * i / m, 0, 0), (.07, .06, h), MADEIRA, .01, M)
                for zz in (0, .42, h - .07): p.caixa((0, 0, zz), (L + .07, .07, .07), MADEIRA, .01, M)
                for i in (0, m - 1): p.tubo([(-L / 2 + L * (i + .1) / m, -.01, .06), (-L / 2 + L * (i + .9) / m, -.01, .42)], .032, MADEIRA, 4, M, reto=True)
            for i in range(m):
                x = -L / 2 + L * (i + .5) / m
                if a == 0 and s == 0 and i == 0: p.prisma(ogiva(.15, .42, .62, 5, x), .03, MADEIRA, (), .008, M @ T(0, -.02)); p.moldura([(-.02, -.04), (.05, -.04), (.05, 0), (-.02, 0)][::-1], ogiva(.16, .42, .64, 5, x), PEDRA, M)
                elif q.random() < .8: p.caixa((x, -.005, .46), (.20, .03, .30), VAZIO, .005, M); p.caixa((x, -.02, .46), (.018, .03, .30), PAPEL, .004, M); p.caixa((x, -.03, .43), (.27, .07, .035), MADEIRA, .008, M); [p.caixa((x + u * .15, -.02, .45), (.09, .025, .32), MADEIRA, .006, M) for u in (-1, 1) if s % 2 == 0]
        z += h; W += .16; D += .10
    z += .1; W -= .16; D -= .1; H = tel * W; [p.prisma([(-W / 2, 0), (W / 2, 0), (0, H)], .06, PAPEL if an > 1 else PEDRA, (), .01, T(0, y, z)) for y in (-D / 2, D / 2 - .06)]
    n = 6; ml = TELHA
    for s in (-1, 1):
        for i in range(n): t0, t1 = i / n, (i + 1) / n; f = lambda t: (W / 2 + .16) * (1 - t); hz = lambda t: -.14 + (H + .16) * t; p.junta([(s * f(t0), -D / 2 - .14, z + hz(t0)), (s * f(t0), D / 2 + .14, z + hz(t0)), (s * (f(t1) + .01), D / 2 + .14, z + hz(t1) - .02), (s * (f(t1) + .01), -D / 2 - .14, z + hz(t1) - .02), (s * f(t0), -D / 2 - .14, z + hz(t0) - .05), (s * f(t0), D / 2 + .14, z + hz(t0) - .05)], [(0, 1, 2, 3), (4, 5, 1, 0)] if s > 0 else [(3, 2, 1, 0), (0, 1, 5, 4)], ml)
        p.tubo([(s * (W / 2 + .15), -D / 2 - .13, z - .12), (0, -D / 2 - .13, z + H + .03)], .035, MADEIRA, 4, reto=True)
    p.caixa((W * .22, D * .2, z + H * .3), (.24, .24, H * .7 + .35), PEDRA, .02); p.caixa((W * .22, D * .2, z + H + .33), (.32, .32, .07), PEDRA, .015); p.torno([(.05, 0), (.05, .14), (0, .14)], PEDRA, T(W * .22, D * .2, z + H + .4), 6)
    if d > 1.5: M = T(-W * .27, -.1, z + H * .28) @ R('z', -pi / 2); p.prisma([(-.2, 0), (.2, 0), (.2, .3), (0, .56), (-.2, .3)], .5, PAPEL, (), .01, M @ T(0, -.35)); p.caixa((0, -.355, .05), (.2, .02, .24), VAZIO, .004, M); [p.junta([(s * .26, -.42, .24), (0, -.42, .62), (0, .2, .62), (s * .26, .2, .24)], [(0, 1, 2, 3)], TELHA, M) for s in (-1, 1)]
    if verde: X, Z = np.meshgrid(np.linspace(-.17, .17, 5), np.linspace(0, -1.0, 9), indexing='ij'); p.grelha(X, -D / 2 - .30 + .03 * np.sin(Z * 7 + X * 5), Z + z - .05, TECIDO); p.cil((-.22, -D / 2 - .30, z - .05), .015, .015, .44, FERRO, 5, .003, None, 'x')
    return p
TP = [casa(1.35, 1.7, 2, .85, 1), casa(1.2, 1.5, 3, 1.0, 2, True), casa(1.7, 1.5, 2, .75, 3), casa(1.1, 1.3, 2, 1.15, 4), casa(1.5, 2.1, 3, .9, 5)]
cid = Peca(); PO = []; 
for fila, (r, n, a0, a1) in enumerate([(15.5, 17, -2.75, -.40), (18.4, 20, -2.70, -.44), (21.6, 21, -2.55, -.60), (25.0, 20, -2.35, -.80), (28.6, 14, -2.1, -1.04)]):
    for i in range(n):
        a = a0 + (a1 - a0) * (i + .5) / n + g.uniform(-.02, .02) + .02 * fila; rr = r + 1.0 * sin(i * 1.7 + fila) + g.uniform(-.35, .35); x, y = rr * cos(a), rr * sin(a)
        if abs(x) < 1.7 and y > -20: continue
        if g.random() < .06 or any(math.hypot(x - u, y - v) < 1.75 for u, v in PO) or math.hypot(x - 8, y + 19) < 3.4: continue
        PO.append((x, y)); z = float(chao(x, y)); k = g.randrange(5); cid.une(TP[k], T(x, y, z + .05) @ R('z', a + pi / 2 + (pi / 2 if g.random() < .3 else 0) + g.uniform(-.14, .14)) @ S(g.uniform(.92, 1.12), g.uniform(.92, 1.12), g.uniform(.95, 1.3)))
# igreja com agulha, e muralha da vila
M = T(8, -19, float(chao(8, -19))) @ R('z', .5); cid.caixa((0, 1.2, -1), (2.2, 4.0, 4), PEDRA, .04, M); [cid.junta([(s * 1.3, -.95, 2.9), (s * 1.3, 3.35, 2.9), (0, 3.35, 5.0), (0, -.95, 5.0)], [(0, 1, 2, 3) if s > 0 else (3, 2, 1, 0)], TELHA, M) for s in (-1, 1)]; [cid.prisma([(-1.1, 0), (1.1, 0), (0, 1.9)], .1, PEDRA, (), .02, M @ T(0, y, 3)) for y in (-.85, 3.1)]; cid.caixa((0, -1.3, -1), (1.3, 1.3, 7.2), PEDRA, .04, M); cas_ = cas; cas = cid; [fresta(cid, M @ T(0, -1.96, z), .16, .6, .95) for z in (1.6, 4.4)]; [fresta(cid, M @ R('z', -pi / 2) @ T(-1.2 - i * .9 - .3, -1.12, 1.0), .14, .8, 1.15) for i in range(3)]; telhado(cid, M @ T(0, -1.3, 6.2) @ R('z', pi / 4), .92, 4.6, 8); cas = cas_
cas_ = cas; cas = cid; VM = [(-16, -26), (-10.5, -30), (-4, -32), (-1.4, -32.4), (1.4, -32.4), (5, -31.8), (11.5, -29.5), (17, -25)]
for i in range(7):
    if i != 3: muro(VM[i], VM[i + 1], min(float(chao(*VM[i])), float(chao(*VM[i + 1]))) - .6, 2.7, .5)
for i, p in enumerate(VM): torre(*p, float(chao(*p)) - .8, .62, 4.0, 1.9 if i % 2 else 2.4, 14, False, 1)
cas = cas_
# ---- pinheiros: camadas de ramos irregulares, com peso
def pinheiro(sem, ca=6, seg=11):
    q = random.Random(sem); p = Peca(); p.torno([(.10, -.4), (.07, .5), (.02, 2.6)], MADEIRA, None, 5)
    for c in range(ca):
        t = c / ca; r = .78 * (1 - t) ** .9 + .08; z = .38 + t * 2.35; V = [(0, 0, z + .75 - .2 * t)]; a0 = q.random() * 6
        for i in range(seg * 2): a = a0 + i / seg / 2 * 2 * pi; f = (1 if i % 2 == 0 else .66) * q.uniform(.82, 1.12); V.append((r * f * cos(a), r * f * sin(a), z - (.16 if i % 2 == 0 else .02) * r * 1.6 + q.uniform(-.03, .03)))
        V.append((0, 0, z + .16)); m = seg * 2; p.junta(V, [(0, 1 + i, 1 + (i + 1) % m) for i in range(m)] + [(m + 1, 1 + (i + 1) % m, 1 + i) for i in range(m)], MATO)
    return p
PI = [pinheiro(1, 6, 8), pinheiro(2, 6, 8), pinheiro(3, 5, 7)]; PL = [pinheiro(4, 3, 5)]; mata = Peca(); nn = 0; tent = 0
while nn < 330 and tent < 9000:
    tent += 1; x = g.uniform(-34, 34); y = g.uniform(-57, 6); 
    if abs(x) < 3.2 + max(0, (y + 60) * .05) and y < -30: continue
    if math.hypot(x, y * 1.02) < 12 or (math.hypot(x, y) < 31 and y < 0 and abs(math.atan2(x, -y)) < .98): continue
    if y < -33 and g.random() < .35 or float(fbm(x * .07, y * .07)) < .40: continue
    z = float(chao(x, y)); 
    if z > 14: continue
    s = g.uniform(1.0, 1.9) * (1.25 if y < -36 else 1); mata.une(PI[g.randrange(3)] if y < -14 else PL[0], T(x, y, z - .1) @ R('z', g.random() * 6) @ R('x', g.uniform(-.05, .05)) @ S(s * g.uniform(.85, 1.1), s, s * g.uniform(.95, 1.3))); nn += 1
for i in range(260):
    x = g.uniform(-80, 80); y = g.uniform(18, 60); z = float(chao(x, y))
    if z < 15: s = g.uniform(1.6, 2.8); mata.une(PL[0], T(x, y, z - .2) @ S(s))
# torres de vigia do primeiro plano
cas_ = cas; cas = Peca(); torre(-8.4, -41, float(chao(-8.4, -41)) - 1, 1.15, 11.5, 0, 24); torre(9.4, -45, float(chao(9.4, -45)) - 1, 1.0, 9.6, 3.6, 24); muro((-24, -39), (-9.4, -41), float(chao(-16, -40)) - 1.2, 4.2); vig = cas; cas = cas_
for x, y in ((-8.4, -41),): vig.cil((x, y, float(chao(x, y)) + 10), .05, .03, 4.2, FERRO, 6, .01); X, Z = np.meshgrid(np.linspace(0, 2.0, 12), np.linspace(0, -.95, 6), indexing='ij'); vig.grelha(X + x, y + .12 * np.sin(X * 3.4 + Z), Z + float(chao(x, y)) + 14.0 - X * .12, TECIDO)
ob = {'serra': [longe.obj('serra')], 'vale': [perto.obj('vale')], 'castelo': [cas.obj('castelo')], 'cidade': [cid.obj('cidade')], 'mata': [mata.obj('mata')], 'vigias': [vig.obj('vigias')]}
for n in ('serra', 'vale'): m = ob[n][0].modifiers.new('base', 'DECIMATE'); m.ratio = .62
for n in ('mata',): ob[n][0]['fixo'] = 1
c = bpy.data.objects.new('camara', bpy.data.cameras.new('camara')); bpy.context.scene.collection.objects.link(c); c.location = (0, -58, 12); c.rotation_euler = (pi / 2, 0, 0); bpy.context.scene.camera = c
exporta('latveria', ob, 'environments', ao=3.0, raios=8, div=6., lods=(.72, .4, .2))
