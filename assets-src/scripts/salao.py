import sys, os; sys.path.insert(0, os.path.dirname(__file__)); from forja import *
# SALÃO REAL. Nave a -y → +y; câmara entra pelas portas (y=-27) e chega ao trono (y=6).
limpa(); g = random.Random(8); NX, BY, H0, AL = 4.3, 5.0, 7.0, 3.4; YS = [-20, -15, -10, -5, 0, 5]
def alt(t, e): r = (1 + e * e) / 2; return np.sqrt(np.maximum(r * r - (np.abs(t) + r - 1) ** 2, 0))
def perfil(l, a):  # nervura: rebordo + toro + cavetto
    return [(-.02, -l), (.10, -l), (.16, -l * .72), (.16, -l * .45), (a * .7, -l * .34), (a, -l * .14), (a, l * .14), (a * .7, l * .34), (.16, l * .45), (.16, l * .72), (.10, l), (-.02, l)]
def nerv(p, a, b, e, h, l, al, m=MARMORE):  # nervura ogival entre dois pontos do plano; a flecha é e·meia-largura de referência
    a, b = np.array(a, float), np.array(b, float); L = np.linalg.norm(b - a) / 2; t = np.linspace(-1, 1, 25); cam = [(x * L, h * float(alt(x, e))) for x in t]; an = math.atan2(b[1] - a[1], b[0] - a[0]); c = (a + b) / 2; pf = [(-u, v) for u, v in perfil(l, al)]; p.moldura(pf, cam, m, T(c[0], c[1], H0) @ R('z', an))
def abobada(p, x0, x1, y0, y1, e, hx):
    n = 19; u = np.linspace(-1, 1, n); U, V = np.meshgrid(u, u, indexing='ij'); Z = np.maximum(alt(U, e), alt(V, e)) * hx; X = (x0 + x1) / 2 + U * (x1 - x0) / 2; Y = (y0 + y1) / 2 + V * (y1 - y0) / 2; p.grelha(X[::-1], Y[::-1], Z[::-1] + H0 + .02, PEDRA)
def folha(p, r, z, a, s):  # folha do capitel: nasce colada ao sino e enrola
    P = [(r, 0, z), (r + .05 * s, 0, z + .16 * s), (r + .15 * s, 0, z + .30 * s), (r + .24 * s, 0, z + .31 * s), (r + .24 * s, 0, z + .23 * s)]; p.tubo(P, [.075 * s, .10 * s, .085 * s, .07 * s, .045 * s], MARMORE, 6, R('z', a) , 3)
def coluna():
    p = Peca(); p.torno([(0, 0), (.98, 0), (.98, .20), (.93, .26), (.86, .27), (.86, .46), (.80, .52), (0, .52)], MARMORE, R('z', pi / 8), 8)
    p.torno([(.72, .52), (.76, .56), (.77, .62), (.73, .68), (.64, .70), (.60, .76), (.62, .83), (.66, .86), (.64, .92), (.56, .95), (.46, .98), (.44, 1.06), (.43, 3.3), (.42, H0 - 1.05)], MARMORE, None, 24)
    for i in range(8):
        a = i * pi / 4; gr = i % 2 == 0; r = .125 if gr else .085; R0 = .47 if gr else .44; M = T(R0 * cos(a), R0 * sin(a), 0); p.torno([(r * 1.9, .86), (r * 1.95, .92), (r * 1.5, 1.0), (r * 1.6, 1.05), (r, 1.10), (r, 3.42), (r * 1.55, 3.47), (r * 1.6, 3.56), (r * 1.5, 3.64), (r, 3.70), (r, H0 - 1.08), (r * 1.4, H0 - 1.04), (r * 1.4, H0 - .97), (r, H0 - .93), (r * 1.5, H0 - .60)], MARMORE, M, 10)
    p.torno([(.44, H0 - 1.05), (.46, H0 - .95), (.50, H0 - .7), (.62, H0 - .42), (.70, H0 - .36)], MARMORE, None, 24)
    for i in range(8): folha(p, .50, H0 - .92, i * pi / 4 + pi / 8, .8); folha(p, .56, H0 - .66, i * pi / 4, .85)
    p.torno([(.60, H0 - .36), (.82, H0 - .36), (.86, H0 - .31), (.86, H0 - .20), (.92, H0 - .14), (.92, H0), (0, H0)], MARMORE, R('z', pi / 8), 8); return p
arq = Peca(); col = coluna(); E1 = 1.12
for y in YS:
    for s in (-1, 1): arq.une(col, T(s * NX, y) @ R('z', g.random() * .02))
    nerv(arq, (-NX, y), (NX, y), E1, NX, .30, .42)
    for s in (-1, 1): nerv(arq, (s * NX, y), (s * (NX + AL), y), E1, NX, .20, .30)
for y in YS[:-1] + [-25]:
    y1 = y + BY
    for s in (-1, 1): nerv(arq, (s * NX, y), (s * NX, y1), E1, NX, .28, .36)
    for a, b in (((-NX, y), (NX, y1)), ((NX, y), (-NX, y1))): nerv(arq, a, b, E1, NX, .13, .30)
    abobada(arq, -NX, NX, y, y1, E1, NX); c = H0 + NX * float(alt(0, E1)); arq.torno([(0, -.62), (.10, -.60), (.16, -.50), (.12, -.44), (.30, -.36), (.38, -.26), (.38, -.12), (.30, 0)], PEDRA, T(0, y + BY / 2, c), 16)
    for k in range(6): arq.bola((.30 * cos(k * pi / 3), .30 * sin(k * pi / 3) + y + BY / 2, c - .34), .075, PEDRA, None, 8)
    for s in (-1, 1): abobada(arq, min(s * NX, s * (NX + AL)), max(s * NX, s * (NX + AL)), y, y1, E1, NX)
# paredes laterais: arcaria cega, cornija, lancetas gémeas com óculo
def janela(p, w, h, topo, vid=True, M=None, montante=2, rosa=True):
    og = ogiva(w, h, topo, 9); fora = ogiva(w + .16, h, topo + .19, 9); p.moldura([(0, -.10), (0, -.02), (-.10, .10), (-.18, .10), (-.20, .02), (-.16, -.10)][::-1], [(x, z) for x, z in og], PEDRA, M)
    p.moldura([(-.05, -.16), (.10, -.16), (.13, -.06), (.05, .0), (-.05, .0)][::-1], fora[1:-1], PEDRA, M)
    rr = w * .40; zr = h + (topo - h) * .30; mn = zr - rr
    for i in range(1, montante + 1): x = -w + 2 * w * i / (montante + 1); p.prisma([(x - .055, 0), (x + .055, 0), (x + .055, mn + .05), (x - .055, mn + .05)], .16, PEDRA, (), .03, (M if M is not None else I()) @ T(0, .06))
    if rosa: p.moldura([(-.06, .05), (.06, .05), (.08, .13), (.06, .21), (-.06, .21), (-.08, .13)][::-1], circ(0, zr, rr, 28), PEDRA, M, True); [p.moldura([(-.03, .08), (.03, .08), (.03, .18), (-.03, .18)][::-1], circ(rr * .52 * cos(a), zr + rr * .52 * sin(a), rr * .40, 14), PEDRA, M, True) for a in np.arange(4) * pi / 2 + pi / 4]
    L = 2 * w / (montante + 1)
    for i in range(montante + 1): x = -w + L * (i + .5); q = ogiva(L * .46, mn - L * .75, mn - .02, 6, x); p.moldura([(-.035, .07), (.035, .07), (.035, .19), (-.035, .19)][::-1], q[1:-1], PEDRA, M)
    for z in np.arange(.8, mn - .3, .8): p.caixa((0, .13, z), (w * 2, .035, .04), FERRO, .008, M)
    if vid: p.prisma(ogiva(w + .02, h, topo + .02, 9), .03, VITRAL, (), .003, (M if M is not None else I()) @ T(0, .20))
par = Peca()
for y in YS[:-1] + [-25]:
    m = Peca(); f = [ogiva(1.15, 6.9, 9.0, 9, 0, 3.4)]; W2 = BY / 2; m.prisma([(-W2, 0), (W2, 0), (W2, 12.2), (-W2, 12.2)], .7, PEDRA, f, .02); j = Peca(); janela(j, 1.15, 3.5, 5.6); m.une(j, T(0, .12, 3.4))
    m.moldura([(-.12, -.16), (.02, -.20), (.10, -.14), (.12, 0), (-.12, 0)][::-1], [(-W2, 3.1), (W2, 3.1)], PEDRA); m.moldura([(-.3, -.12), (.05, -.12), (.05, 0), (-.3, 0)][::-1], [(-W2, .3), (W2, .3)], PEDRA)
    for x in np.arange(-W2 + .5, W2, 1.0): m.moldura([(-.06, -.12), (.07, -.12), (.07, 0), (-.06, 0)][::-1], ogiva(.38, 1.35, 2.05, 6, x, .5), PEDRA); m.torno([(.10, .3), (.10, .4), (.065, .5), (.06, 1.75), (.11, 1.9), (.12, 1.98), (0, 1.98)], PEDRA, T(x + .5, -.14), 8)
    par.une(m, T(NX + AL, y + W2) @ R('z', -pi / 2)); par.une(m, T(-NX - AL, y + W2) @ R('z', pi / 2))
# topo da nave: três janelas altas, rosácea e cornijas
f = Peca(); LJ = [(0, 1.55, 2.2, 6.6, 9.6), (-5.6, 1.15, 2.6, 5.4, 7.6), (5.6, 1.15, 2.6, 5.4, 7.6)]; f.prisma([(-NX - AL, 0), (NX + AL, 0), (NX + AL, 12.6), (-NX - AL, 12.6)], .8, PEDRA, [ogiva(w, z0 + 0 + h - 0, z0 + t - 0 - 0, 9, x, z0) if False else [(px + x, pz + z0) for px, pz in ogiva(w, h, t, 9)] for x, w, z0, h, t in LJ], .03)
for x, w, z0, h, t in LJ: j = Peca(); janela(j, w, h, t, True, None, 2 if x else 3); f.une(j, T(x, .14, z0)); f.moldura([(-.10, -.22), (.03, -.26), (.12, -.18), (.14, 0), (-.10, 0)][::-1], [(x - w - .4, z0 - .1), (x + w + .4, z0 - .1)], PEDRA)
par.une(f, T(0, 9.0)); nerv(arq, (-NX, 8.9), (NX, 8.9), E1, NX, .22, .30); [abobada(arq, a, b, 5, 9.1, E1, NX) for a, b in ((-NX, NX), (-NX - AL, -NX), (NX, NX + AL))]
# portal de entrada com folhas monumentais abertas
po = Peca(); po.prisma([(-NX - AL, 0), (NX + AL, 0), (NX + AL, 12.6), (-NX - AL, 12.6)], .9, PEDRA, [ogiva(2.5, 5.2, 8.4, 10)], .04)
for k in range(4): po.moldura([(-.10, -.14), (.0, -.20), (.10, -.14), (.10, 0), (-.10, 0)][::-1], ogiva(2.66 + k * .24, 5.2, 8.58 + k * .27, 10)[0:], PEDRA, T(0, -.10 * k + .02)); 
def folhaporta():
    p = Peca()
    for i in range(6): p.caixa((.21 + i * .41, 0, .05), (.40, .13, 5.2 + 2.9 * (1 - ((i + .5) / 6 - 1) ** 2) ** .5 * .92 if False else 5.25 + 2.4 * (i + .5) / 6), MADEIRA, .025)
    for z in (.8, 2.6, 4.5):
        p.caixa((1.15, -.09, z), (2.3, .05, .20), FERRO, .015); p.tubo([(2.3, -.10, z + .1), (2.42, -.10, z + .32), (2.25, -.10, z + .46), (2.12, -.10, z + .34)], [.05, .045, .04, .02], FERRO, 6); p.tubo([(2.3, -.10, z + .1), (2.42, -.10, z - .12), (2.25, -.10, z - .26), (2.12, -.10, z - .14)], [.05, .045, .04, .02], FERRO, 6)
        for x in np.arange(.2, 2.3, .3): p.bola((x, -.11, z + .1), .045, FERRO, None, 8)
    for z in np.arange(.5, 7, .55):
        for x in np.arange(.21, 2.5, .41):
            if z < 5 + x * .9: p.bola((x, -.06, z), .026, FERRO, None, 6)
    p.aro((2.05, -.16, 1.9), .20, .032, FERRO, None, 20, 6); return p
fp = folhaporta(); po.une(fp, T(-2.5, .55) @ R('z', pi * .60)); po.une(fp, T(2.5, .55) @ S(-1, 1, 1) @ R('z', pi * .60)); par.une(po, T(0, -26))
# chão: lajes chanfradas em dois tons e passadeira
ch = Peca(); L = 1.0
for i, x in enumerate(np.arange(-7, 7.6, L)):
    for j, y in enumerate(np.arange(-31, 9, L)):
        if abs(x) < .6 or (abs(x) < 3 and y > .4): continue
        h = .008 * (g.random() - .5); b = .03; ch.junta([(x - .5, y - .5, -.05), (x + .5, y - .5, -.05), (x + .5, y + .5, -.05), (x - .5, y + .5, -.05), (x - .5 + b, y - .5 + b, h), (x + .5 - b, y - .5 + b, h), (x + .5 - b, y + .5 - b, h), (x - .5 + b, y + .5 - b, h)], [(4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], (COURO if (i + j) % 2 else MARMORE))
nx, ny = 9, 150; X, Y = np.meshgrid(np.linspace(-.62, .62, nx), np.linspace(-31, -.62, ny), indexing='ij'); ch.grelha(X, Y, .02 + .014 * fbm(X * 1.4, Y * .9) + .006 * np.sin(Y * 3 + X * 2), TECIDO)
for s in (-1, 1): X, Y = np.meshgrid(np.linspace(-.07, .07, 3) + s * .75, np.linspace(-31, -.62, ny), indexing='ij'); ch.grelha(X, Y, .024 + 0 * X, PAPEL); 
# escadaria de três faces com focinhos
N = 7; hs = .19
for i in range(N):
    w = 4.0 - i * .30; y0 = -.6 + i * .42; z = i * hs; K = [(-w, 8.8), (-w, y0 + .7), (-w + .7, y0), (w - .7, y0), (w, y0 + .7), (w, 8.8)]; M = np.array([[1, 0, 0, 0], [0, 0, 1, 0], [0, 1, 0, z], [0, 0, 0, 1.]]); ch.prisma([(x, y) for x, y in K], hs - .05, PEDRA, (), .015, M); K2 = [(-w - .05, 8.8), (-w - .05, y0 + .68), (-w + .68, y0 - .05), (w - .68, y0 - .05), (w + .05, y0 + .68), (w + .05, 8.8)]; M2 = M.copy(); M2[2, 3] = z + hs - .05; ch.prisma(K2, .05, PEDRA, (), .018, M2)
    pts = np.linspace(-.62, .62, 7); 
    for a, b in (((y0 - .07, z + hs + .012), (y0 + .42, z + hs + .012)), ((y0 - .07, z - .0), (y0 - .07, z + hs + .012))): X = np.array([pts, pts]).T; Y = np.array([[a[0], b[0]]] * 7); Z = np.array([[a[1], b[1]]] * 7); ch.grelha(X, Y, Z, TECIDO)
# TRONO, nas medidas da figura sentada (x, -z, y)
ZT = N * hs; k = .60; t = Peca(); B0 = -1.80
t.prisma([(-2.35, -2.0), (2.35, -2.0), (2.35, 1.1), (1.9, 1.35), (-1.9, 1.35), (-2.35, 1.1)], .16, PEDRA, (), .04, np.array([[1, 0, 0, 0], [0, 0, -1, 0], [0, 1, 0, B0 - .20], [0, 0, 0, 1.]]))
t.caixa((0, .12, B0), (2.5, 1.9, .22), PEDRA, .05); t.caixa((0, .16, B0 + .22), (2.3, 1.75, 1.24), PEDRA, .03); t.caixa((0, .08, B0 + 1.46), (2.62, 1.95, .17), PEDRA, .05)
for x in (-.75, 0, .75): t.moldura([(-.05, -.05), (.05, -.05), (.06, 0), (-.06, 0)][::-1], ogiva(.27, .55, 1.02, 7, x, B0 + .28), PEDRA, T(0, -.715)); t.prisma(ogiva(.22, .50, .94, 7, x, B0 + .32), .02, VAZIO, (), .004, T(0, -.725)); t.bola((x, -.73, B0 + .72), .10, PEDRA, None, 12, (1, .5, 1.2))
for s in (-1, 1):
    M = S(s, 1, 1); x = 1.52
    t.caixa((x, .05, B0), (.62, 2.25, .26), PEDRA, .05, M); t.caixa((x, .08, B0 + .26), (.50, 2.0, 1.86), PEDRA, .04, M); t.caixa((x, .02, B0 + 2.12), (.66, 2.2, .14), PEDRA, .05, M); t.caixa((x, .10, B0 + 2.26), (.56, 1.95, .10), COURO, .045, M)
    # frente do braço: coluneta, voluta e punho de ferro
    t.torno([(.17, 0), (.19, .06), (.14, .14), (.12, .2), (.105, .9), (.12, 1.42), (.18, 1.52), (.21, 1.64), (.21, 1.72), (0, 1.72)], PEDRA, M @ T(x, -1.02, B0 + .30), 14); t.torno([(.0, -.36), (.27, -.36), (.30, -.31), (.30, .31), (.27, .36), (0, .36)], PEDRA, M @ T(x, -1.12, B0 + 2.14) @ R('y', pi / 2), 24)
    for r in (.21, .13): t.aro((x + .37, -1.12, B0 + 2.14), r, .028, PEDRA, M, 22, 6, 'x')
    t.bola((x + .37, -1.12, B0 + 2.14), .07, FERRO, M, 10)
    for z in (.55, 1.45): t.caixa((x + .26, .08, B0 + z), (.035, 1.98, .15), FERRO, .012, M); [t.parafuso((x + .28, yy, B0 + z + .075), .042, FERRO, M, 'x') for yy in (-.7, -.2, .3, .8)]
    t.moldura([(-.045, -.05), (.045, -.05), (.05, 0), (-.05, 0)][::-1], [(-.6, B0 + .85), (-.6, B0 + 1.3), (.6, B0 + 1.3), (.6, B0 + .85)], PEDRA, M @ T(x + .25, .1) @ R('z', pi / 2), True)
    # pináculos laterais em três ordens
    xp, yp = 1.58, .98; t.caixa((xp, yp, B0), (.60, .62, 3.1), PEDRA, .04, M); t.caixa((xp, yp, B0 + 3.1), (.72, .74, .14), PEDRA, .04, M); t.caixa((xp, yp, B0 + 3.24), (.46, .48, 1.5), PEDRA, .035, M)
    for q in range(4): t.prisma([(-.26, 0), (.26, 0), (0, .5)], .06, PEDRA, (), .015, M @ T(xp, yp, B0 + 4.72) @ R('z', q * pi / 2) @ T(0, -.27)); t.prisma(ogiva(.13, .8, 1.2, 6), .02, VAZIO, (), .003, M @ T(xp, yp, B0 + 3.35) @ R('z', q * pi / 2) @ T(0, -.245))
    t.torno([(.34, 0), (.04, 1.75), (0, 1.8)], PEDRA, M @ T(xp, yp, B0 + 4.72) @ R('z', pi / 4), 4)
    for q in range(4):
        for i in range(5): z = .25 + i * .3; r = .34 * (1 - z / 1.95) ; t.tubo([(r, 0, z), (r + .09, 0, z + .03), (r + .10, 0, z + .11)], [.045, .04, .025], PEDRA, 5, M @ T(xp, yp, B0 + 4.72) @ R('z', pi / 4 + q * pi / 2), 2)
    t.bola((xp, yp, B0 + 6.62), .10, FERRO, M, 10); t.torno([(.05, 0), (.03, .3), (0, .55)], FERRO, M @ T(xp, yp, B0 + 6.6), 8)
# espaldar: painel ogival em camadas, moldura com cogulhos e brasão
esp = lambda w, h, tp: ogiva(w, h, tp, 14, 0, B0 + 1.5); t.prisma(esp(1.36, 4.6, 7.2), .46, PEDRA, [], .05, T(0, .78)); t.moldura([(-.02, -.22), (.10, -.24), (.17, -.15), (.17, .10), (.24, .16), (.24, .34), (-.02, .34)][::-1], esp(1.30, 4.6, 7.1), PEDRA, T(0, .80)); t.moldura([(-.05, -.07), (.05, -.07), (.05, .02), (-.05, .02)][::-1], esp(1.05, 4.45, 6.5), PEDRA, T(0, .78))
cr = esp(1.52, 4.6, 7.45)
for i in range(3, len(cr) - 3): x, z = cr[i]; a = math.atan2(cr[i + 1][1] - cr[i - 1][1], cr[i + 1][0] - cr[i - 1][0]); t.tubo([(0, 0, 0), (0, 0, .12), (.08, 0, .20), (.15, 0, .15)], [.07, .06, .05, .03], PEDRA, 6, T(x, .95, z) @ R('y', -a), 3)
t.torno([(.10, 0), (.16, .08), (.08, .2), (.13, .32), (.05, .5), (0, .95)], FERRO, T(0, .95, B0 + 8.95), 10)
for i, x in enumerate(np.linspace(-.72, .72, 5)): t.torno([(.075, 0), (.075, 3.9), (.12, 4.0), (0, 4.0)], PEDRA, T(x, .76, B0 + 1.6), 8)
for z in (3.4, 4.6): t.caixa((0, .73, B0 + z), (2.2, .05, .16), FERRO, .014); [t.parafuso((x, .705, B0 + z + .08), .05, FERRO, None, 'y', True, -1) for x in (-.96, -.52, .52, .96)]
# brasão autoral: escudo com viseira e grelha
bz = B0 + 6.35; t.prisma([(-.46, .42), (.46, .42), (.46, -.10), (0, -.62), (-.46, -.10)], .10, FERRO, (), .03, T(0, .66, bz)); [t.prisma([(.09 * s, .14), (.36 * s, .24), (.36 * s, .10), (.09 * s, .02)], .03, VAZIO, (), .005, T(0, .645, bz)) for s in (-1, 1)]; [t.prisma([(x - .022, -.06), (x + .022, -.06), (x + .022, -.26), (x - .022, -.26)], .03, VAZIO, (), .004, T(0, .645, bz)) for x in np.linspace(-.18, .18, 6)]
# fendas da pedra: finas cunhas escuras, só em faces grandes
for x, y, z, a, l in ((-1.0, -.725, B0 + 1.2, -1.0, .5), (.35, .775, B0 + 5.4, 1.9, .7), (-.5, .775, B0 + 2.6, 1.2, .5)):
    P = [(0, 0)]; q = a
    for i in range(6): q += g.uniform(-.8, .8) * .8; P.append((P[-1][0] + cos(q) * l / 6, P[-1][1] + sin(q) * l / 6))
    t.moldura([(-.011, -.004), (.011, -.004), (.004, .01), (-.004, .01)][::-1], P, VAZIO, T(x, y, z))
YT = 5.35; MT = T(0, YT, ZT + (-B0 + .20) * k) @ S(k)
tr = Peca(); tr.une(t, MT); fig = escultura('sentado', {1: METAL, 2: VAZIO, 3: CAPA, 4: METAL, 5: COBRE, 7: TECIDO}, MT, 15000, 1.35)
# candelabros de ferro
def candelabro():
    p = Peca()
    for i in range(3): p.tubo([(0, 0, .42), (.10, 0, .30), (.30, 0, .16), (.40, 0, .03), (.47, 0, .05)], [.035, .032, .03, .03, .022], FERRO, 7, R('z', i * 2 * pi / 3), 4)
    p.torno([(.03, .35), (.075, .40), (.045, .48), (.03, .55), (.028, 1.2), (.06, 1.24), (.065, 1.30), (.028, 1.36), (.026, 2.0), (.07, 2.06), (.05, 2.14), (.025, 2.2), (.024, 2.36), (0, 2.38)], FERRO, None, 12)
    for i in range(7):
        a = i * 2 * pi / 6; c = i == 6; r, z = (0, 2.38) if c else (.42, 2.16)
        if not c: p.tubo([(.03, 0, 1.95), (.20, 0, 1.86), (.40, 0, 1.94), (.42, 0, 2.14)], [.022, .02, .018, .018], FERRO, 6, R('z', a), 4)
        M = R('z', a) @ T(r, 0, z); p.torno([(0, 0), (.05, 0), (.085, .035), (.09, .05), (.04, .045), (.036, .05), (.036, .26 + .06 * (i % 3)), (.028, .28 + .06 * (i % 3)), (0, .275 + .06 * (i % 3))], PAPEL, M, 10); p.torno([(0, 0), (.022, .035), (.026, .07), (.012, .13), (0, .19)], LUZ, M @ T(0, 0, .29 + .06 * (i % 3)), 8)
        if i % 2: p.tubo([(.036, 0, .2), (.044, 0, .12), (.042, 0, .06)], [.008, .010, .006], PAPEL, 5, M, 2)
    return p
cd = candelabro()
for x, y, z in ((-2.7, 3.6, ZT), (2.7, 3.6, ZT), (-2.95, -7.5, 0), (2.95, -7.5, 0), (-2.95, -17.5, 0), (2.95, -17.5, 0)): tr.une(cd, T(x, y, z) @ S(1.15))
# ESTANDARTES: simulação de tecido congelada, varão, argolas, galão e emblema aplicado sobre as dobras
def pano(w, h, sem):
    nx, ny = 34, 80; me = bpy.data.meshes.new('pano'); u = np.linspace(0, 1, nx); v = np.linspace(0, 1, ny); V = []; F = []
    for j in v:
        for i in u: V.append(((i - .5) * w * .93, .07 * sin(i * 17 + sem) * (1 - j * .3) + .03 * sin(i * 39 + sem), -j * h - (.5 * abs(i - .5) * 0 + (.30 - .60 * abs(i - .5)) * w * .35 * max(0, (j - .9) / .1))))
    F = [(j * nx + i, j * nx + i + 1, (j + 1) * nx + i + 1, (j + 1) * nx + i) for j in range(ny - 1) for i in range(nx - 1)]; me.from_pydata(V, [], F); o = poe(me, 'pano', None, 'tmp'); vg = o.vertex_groups.new(name='presos'); vg.add([i for i in range(nx) if i % 4 == 0 or i == nx - 1], 1, 'REPLACE'); c = o.modifiers.new('c', 'CLOTH'); c.settings.quality = 5; c.settings.mass = .4; c.settings.vertex_group_mass = 'presos'; c.settings.tension_stiffness = 18; c.settings.bending_stiffness = .35; c.settings.time_scale = 1; c.point_cache.frame_end = 40
    s = bpy.context.scene
    for q in range(1, 34): s.frame_set(q)
    e = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); A = np.empty(nx * ny * 3, np.float32); e.vertices.foreach_get('co', A); bpy.data.objects.remove(o); return A.reshape(ny, nx, 3)
def estandarte(A, w):
    ny, nx, _ = A.shape; p = Peca(); p.grelha(A[::-1, :, 0].T, A[::-1, :, 1].T, A[::-1, :, 2].T, TECIDO); N = np.cross(np.gradient(A, axis=1), np.gradient(A, axis=0)); N /= np.linalg.norm(N, axis=2)[..., None] + 1e-9; N = -N if N[..., 1].mean() > 0 else N; p.grelha(*[(A - N * .012)[..., k].T for k in range(3)], TECIDO)
    def em(u, v, d):
        x = np.clip(np.asarray(u, float), 0, 1) * (nx - 1); y = np.clip(np.asarray(v, float), 0, 1) * (ny - 1); i = np.minimum(x.astype(int), nx - 2); j = np.minimum(y.astype(int), ny - 2); f = (x - i)[..., None]; h = (y - j)[..., None]; s = lambda B: (B[j, i] * (1 - f) + B[j, i + 1] * f) * (1 - h) + (B[j + 1, i] * (1 - f) + B[j + 1, i + 1] * f) * h; return s(A) + s(N) * d
    def aplica(q, m, a=6, b=6, d=.014):
        s, r = np.meshgrid(np.linspace(0, 1, a), np.linspace(0, 1, b), indexing='ij'); q = np.array(q, float); P = (q[0] * (1 - s)[..., None] + q[1] * s[..., None]) * (1 - r)[..., None] + (q[3] * (1 - s)[..., None] + q[2] * s[..., None]) * r[..., None]; W = em(P[..., 0], P[..., 1], d); p.grelha(W[..., 0], W[..., 1], W[..., 2], m)
    for a, b in ((.045, .085), (.915, .955)): aplica([(a, 0), (b, 0), (b, .985), (a, .985)], PAPEL, 3, 80)
    aplica([(.085, .045), (.915, .045), (.915, .06), (.085, .06)], PAPEL, 24, 3)
    for s in (-1, 1): aplica([(.5 + s * .07, .245), (.5 + s * .31, .215), (.5 + s * .31, .265), (.5 + s * .07, .280)], VAZIO, 9, 5); aplica([(.5 + s * .045, .222), (.5 + s * .36, .180), (.5 + s * .36, .200), (.5 + s * .045, .238)], PAPEL, 9, 3)
    aplica([(.47, .25), (.53, .25), (.555, .345), (.445, .345)], VAZIO, 4, 8); [aplica([(x - .022, .375), (x + .022, .375), (x + .022, .425), (x - .022, .425)], VAZIO, 3, 5) for x in np.linspace(.27, .73, 7)]
    aplica([(.2, .47), (.8, .47), (.8, .478), (.2, .478)], PAPEL, 18, 2); aplica([(.5, .50), (.62, .56), (.5, .62), (.38, .56)], PAPEL, 8, 8); aplica([(.5, .52), (.58, .56), (.5, .60), (.42, .56)], VAZIO, 6, 6, .02)
    p.cil((-w * .58, 0, .10), .045, .045, w * 1.16, FERRO, 10, .01, None, 'x'); [p.bola((s * w * .60, 0, .10), .085, FERRO, None, 10, (1.3, 1, 1)) for s in (-1, 1)]
    for i in range(0, nx, 4): x, y, z = A[0, i]; p.aro((x, y * .4, z + .05), .065, .012, FERRO, None, 12, 5, 'x')
    for i in range(nx): x, y, z = A[-1, i]; p.cil((x, y, z - .15), .012, .018, .16, PAPEL, 5, .003)
    for s in (-1, 1): [p.aro((s * w * .45, 0, .16 + q * .085), .036, .009, FERRO, None, 10, 4, 'y' if q % 2 else 'x') for q in range(12)]
    return p
es = Peca(); PN = [estandarte(pano(1.75, 4.6, s), 1.75) for s in (1.3, 4.1)]
for i, y in enumerate((-22.5, -17.5, -12.5, -7.5, -2.5)):
    for s in (-1, 1): es.une(PN[(i + (s > 0)) % 2], T(s * (NX - 1.05), y, 9.2) @ R('z', s * -.10))
nos = {'arquitetura': [arq.obj('arquitetura')], 'paredes': [par.obj('paredes')], 'chao': [ch.obj('chao')], 'trono': [tr.obj('trono')], 'soberano': fig, 'estandartes': [es.obj('estandartes')]}
for n in ('chao',): nos[n][0]['fixo'] = 1
c = bpy.data.objects.new('camara', bpy.data.cameras.new('camara')); bpy.context.scene.collection.objects.link(c); c.location = (0, -24, 3); c.rotation_euler = (pi / 2, 0, 0); c.data.lens = 28; bpy.context.scene.camera = c
exporta('salao', nos, 'environments', ao=2.2, raios=10, lods=(.72, .42, .2), pivos={'estandartes': (0, 0, 9.2)})
