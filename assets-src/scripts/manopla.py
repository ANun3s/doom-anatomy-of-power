import sys, os; sys.path.insert(0, os.path.dirname(__file__)); from forja import *
# MANOPLA: escultura original com ferragens reais (rebites cónicos nas juntas dos dedos)
limpa(); esc = escultura('manopla', {4: METAL, 5: COBRE}, alvo=80000); o = esc[0]; bpy.context.view_layer.update(); me = o.data; bv = BVHTree.FromPolygons([v.co.copy() for v in me.vertices], [tuple(p.vertices) for p in me.polygons]); fer = Peca()
for z in (-.95, -1.55, -2.15):
    for x in (-.22, 0, .22):
        p, n, *_ = bv.ray_cast(Vector((x, -3, z)), Vector((0, 1, 0)))
        if p is None: continue
        q = Vector((0, 0, 1)).rotation_difference(n).to_matrix().to_4x4(); q.translation = p - n * .005; M = np.array(q); fer.torno([(.045, 0), (.045, .007), (.038, .012)], METAL, M, 18); fer.bola((0, 0, .008), .030, METAL, M, 14, (1, 1, .75), 0)
exporta('manopla', {'manopla': esc + ([fer.obj('ferragens')] if fer.n else [])}, 'props', ao=.45, raios=14, lods=(1, .4, .15))
