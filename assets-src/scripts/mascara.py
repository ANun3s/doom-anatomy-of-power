import sys, os; sys.path.insert(0, os.path.dirname(__file__)); from forja import *
# A MÁSCARA: escultura original (silhueta preservada) + ferragens reais. A cabeça mede ~2; frente = -y.
limpa(); esc = escultura('mascara', {1: METAL, 2: VAZIO}, alvo=150000, rel=.12)
o = esc[0]; bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get(); ev = o.evaluated_get(dg); me = ev.to_mesh(); bv = BVHTree.FromPolygons([v.co.copy() for v in me.vertices], [tuple(p.vertices) for p in me.polygons])
def chao(x, z, y0=-3): return bv.ray_cast(Vector((x, y0, z)), Vector((0, 1, 0)))
def pousa(p, n):  # matriz: +z local = normal
    n = Vector(n); q = Vector((0, 0, 1)).rotation_difference(n).to_matrix().to_4x4(); q.translation = p; return np.array(q)
fer = Peca(); g = random.Random(4)
for sx in (-1, 1):
    for x, z in [(.10, .74), (.32, .76), (.50, .70), (.60, .52), (.655, .30), (.675, -.10), (.645, -.30), (.585, -.53), (.33, -.80), (.40, -.40)]:
        p, n, *_ = chao(sx * x, z)
        if p is None: continue
        M = pousa(p - n * .004, n); fer.torno([(.036, 0), (.036, .006), (.031, .010)], METAL, M, 18); fer.bola((0, 0, .006), .0245, METAL, M, 16, (1, 1, .72), 0)
    # parafusos de fenda nas têmporas, com arruela
    M = T(sx * .775, .02, .10) @ R('y', sx * pi / 2); fer.torno([(.078, 0), (.078, .012), (.068, .02), (.05, .02)], METAL, M, 28); fer.torno([(.05, .008), (.05, .034), (.040, .044), (0, .044)], METAL, M, 24); fer.caixa((0, 0, .038), (.082, .012, .010), VAZIO, .002, M, .5)
    # tiras de couro com fivela, para trás
    for z in (.10,):
        P = [(sx * .80, .06, z), (sx * .80, .35, z + .02), (sx * .66, .66, z + .03), (sx * .36, .86, z + .03), (0, .92, z + .03)]; fer.tubo(P, .012, COURO, 8, sub=6)
# cordão de solda nas junções das faces
for sx in (-1, 1):
    pts = []
    for i in range(46):
        t = i / 45; z = -.30 - .66 * t; x = sx * (.47 - (z + .45) * .30 / .95 + .020); p, n, *_ = chao(x, z)
        if p is not None and abs(n.x) < .93: pts.append((p, n))
    for i, (p, n) in enumerate(pts[::1]): fer.bola((0, 0, 0), .0115 + .003 * g.random(), METAL, pousa(p - n * .004, n), 8, (1.25, .85, .5), 0)
f = fer.obj('ferragens'); ev.to_mesh_clear()
exporta('mascara', {'mascara': esc + [f]}, 'supplied-models', ao=.55, raios=18, lods=(1, .4, .14))
