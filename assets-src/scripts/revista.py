import sys, os; sys.path.insert(0, os.path.dirname(__file__)); from forja import *
# REVISTA: capa 1 × 1.47, lombada em x=-.5; face para -y (câmara). Cantos gastos, 24 folhas, agrafos.
limpa(); g = random.Random(3); W, H = 1.0, 1.0 / .68; e0 = .0013
def folha(w, h, y, nx, nz, sem, gasto, cu, m, esp):
    U, V = np.meshgrid(np.linspace(0, 1, nx), np.linspace(-1, 1, nz), indexing='ij'); q = random.Random(sem); X = U * w; Z = V * h / 2; r = gasto
    d = np.maximum(U * w - (w - r), 0); f = np.maximum(np.abs(Z) - (h / 2 - r), 0); L = np.hypot(d, f); k = np.where((d > 0) & (f > 0) & (L > 0), np.minimum(1, r / np.maximum(L, 1e-6)), 1.); X = np.where((d > 0) & (f > 0), (w - r) + d * k, X); Z = np.where((d > 0) & (f > 0), np.sign(Z) * (h / 2 - r + f * k), Z)
    X = X + (U == 1) * .0016 * (fbm(V * 30 + sem, 1.) - .5) * 2; on = cu * (np.exp(-U * 16) * -1.0) + cu * .35 * np.sin(U * pi) * .6; cv = .010 * gasto / .02 * np.clip(U - .82, 0, 1) ** 2 * 30 * np.clip(np.abs(V) - .75, 0, 1) * 4; Y = y - on - cv * (.5 + .5 * np.sign(V)); p = Peca(); a = Peca(); a.grelha(X, Y, Z, m); a.grelha(X[::-1], Y[::-1] + esp, Z[::-1], PAPEL)
    ed = lambda A: np.stack([A, A], 1); a.grelha(ed(X[-1]), np.stack([Y[-1], Y[-1] + esp], 1), ed(Z[-1]), PAPEL); a.grelha(ed(X[:, -1])[::-1], np.stack([Y[:, -1], Y[:, -1] + esp], 1)[::-1], ed(Z[:, -1])[::-1], PAPEL); a.grelha(ed(X[:, 0]), np.stack([Y[:, 0], Y[:, 0] + esp], 1), ed(Z[:, 0]), PAPEL); return a
capa = folha(W, H, -.026, 60, 60, 1, .022, .010, PAPEL, .0030); miolo = Peca()
for i in range(16): miolo.une(folha(W - .006 - .010 * abs(i - 8) / 8 * .4 - g.random() * .004, H - .008 - g.random() * .004, -.0215 + i * .0027, 26, 14, 10 + i, .012, .008 * (1 - i / 9), PAPEL, .0015))
verso = folha(W, H, .024, 30, 30, 2, .022, -.008, PAPEL, .003)
lom = Peca(); a = np.linspace(-pi / 2, pi / 2, 12); r = .0265; Z = np.linspace(-H / 2, H / 2, 30); A, Zz = np.meshgrid(a, Z, indexing='ij'); A = A[::-1]; lom.grelha(-r * .55 * np.cos(A), r * np.sin(A), Zz, COURO)
for z in (-H * .27, H * .27): lom.tubo([(.006, -.0275, z - .055), (-.014, -.0265, z - .055), (-.0175, 0, z - .055)], .0021, METAL, 6, sub=3) if False else lom.tubo([(-.0165, -.004, z - .05), (-.0175, 0, z - .046), (-.0175, 0, z + .046), (-.0165, -.004, z + .05)], .0024, METAL, 7, sub=3)
for q in (-1, 1): [lom.tubo([(.0, q * .0262, z - .03), (-.012, q * .020, z + .01)], .0011, VAZIO, 4, reto=True) for z in np.linspace(-.66, .66, 9)]
nos = {'capa': [capa.obj('capa')], 'miolo': [miolo.obj('miolo')], 'verso': [verso.obj('verso')], 'lombada': [lom.obj('lombada')]}
c = bpy.data.objects.new('camara', bpy.data.cameras.new('camara')); bpy.context.scene.collection.objects.link(c); c.location = (.5, -4, 0); c.rotation_euler = (pi / 2, 0, 0); bpy.context.scene.camera = c
exporta('revista', nos, 'magazine', ao=.06, raios=14, div=1., lods=(1, .5, .25))
