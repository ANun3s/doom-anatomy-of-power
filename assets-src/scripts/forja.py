# FORJA: modelagem procedural para o Blender. z para cima, frente = -y. Unidades em metros.
import bpy, numpy as np, math, json, struct, os, sys, time, random
from mathutils import Vector
from mathutils.geometry import tessellate_polygon
from mathutils.bvhtree import BVHTree
RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..')); pi = math.pi; sin = math.sin; cos = math.cos
PEDRA, TELHA, METAL, MADEIRA, TECIDO, PAPEL, VITRAL, COBRE, ROCHA, MATO, MARMORE, COURO, LUZ, VAZIO, FERRO, CAPA, NEVE, VIDRO = range(1, 19)
NOMES = 'pedra telha metal madeira tecido papel vitral cobre rocha mato marmore couro luz vazio ferro capa neve vidro'.split()
def I(): return np.eye(4)
def T(x, y=0, z=0): m = np.eye(4); m[:3, 3] = (x, y, z); return m
def S(x, y=None, z=None): return np.diag([x, x if y is None else y, x if z is None else z, 1.])
def R(e, a):
    c, s = cos(a), sin(a); m = np.eye(4); i, j = {'x': (1, 2), 'y': (2, 0), 'z': (0, 1)}[e]; m[i, i] = c; m[j, j] = c; m[i, j] = -s; m[j, i] = s; return m
def _h(x, y, z=0): v = np.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return v - np.floor(v)
def ruido(x, y, z=0.):
    x, y, z = np.broadcast_arrays(np.asarray(x, float), np.asarray(y, float), np.asarray(z, float)); i, j, k = np.floor(x), np.floor(y), np.floor(z); f, g, h = x - i, y - j, z - k; f, g, h = (t * t * (3 - 2 * t) for t in (f, g, h)); o = 0
    for a in (0, 1):
        for b in (0, 1):
            for c in (0, 1): o = o + _h(i + a, j + b, k + c) * (f if a else 1 - f) * (g if b else 1 - g) * (h if c else 1 - h)
    return o
def fbm(x, y, z=0., o=5): return sum(ruido(x * 2.03 ** i + 17 * i, y * 2.03 ** i + 9 * i, np.asarray(z) * 2.03 ** i) * .5 ** (i + 1) for i in range(o))
def crista(x, y, o=6):
    a, s, w = .5, 0, 1
    for i in range(o): n = 1 - np.abs(ruido(x, y) * 2 - 1); n = n * n * w; w = np.clip(n * 1.9, 0, 1); s = s + n * a; a *= .5; x, y = x * 2.07 + 13.1, y * 2.07 + 7.7
    return s
def malha_rapida(nome, V, lacos, tams):
    me = bpy.data.meshes.new(nome); V = np.ascontiguousarray(V, np.float32); lacos = np.ascontiguousarray(lacos, np.int32); tams = np.asarray(tams, np.int64); ini = np.concatenate([[0], np.cumsum(tams)[:-1]]).astype(np.int32)
    me.vertices.add(len(V)); me.vertices.foreach_set('co', V.ravel()); me.loops.add(len(lacos)); me.loops.foreach_set('vertex_index', lacos); me.polygons.add(len(tams)); me.polygons.foreach_set('loop_start', ini); me.polygons.foreach_set('use_smooth', np.ones(len(tams), bool)); me.update(calc_edges=True); return me
class Peca:
    def __init__(s): s.V, s.Q, s.t, s.n, s.k = [], [], [], 0, 0
    def junta(s, V, faces, mat, M=None, pid=None):
        V = np.asarray(V, float)
        if M is not None: V = V @ M[:3, :3].T + M[:3, 3]; inv = np.linalg.det(M[:3, :3]) < 0
        else: inv = False
        if pid is None: s.k += 1; pid = s.k
        for f in faces: s.Q.append(tuple(int(i) + s.n for i in (f[::-1] if inv else f))); s.t.append((mat, pid))
        s.V.append(V); s.n += len(V); return s
    # caixa chanfrada: p = centro da base
    def caixa(s, p, d, m, b=.02, M=None, rz=0, pid=None):
        h = np.array(d, float) / 2; b = min(b, h.min() * .45); V, F = [], []; c = {}
        for i, q in enumerate([(x, y, z) for x in (-1, 1) for y in (-1, 1) for z in (-1, 1)]):
            for a in range(3): v = np.array(q) * (h - b); v[a] = q[a] * h[a]; c[q, a] = len(V); V.append(v)
        def pr(f): P = [V[i] for i in f]; n = np.cross(P[1] - P[0], P[2] - P[0]); F.append(f if n @ (sum(P) / len(P)) > 0 else f[::-1])
        for a in range(3):
            o = [i for i in range(3) if i != a]
            for sg in (-1, 1):
                def q(u, v): r = [0, 0, 0]; r[a] = sg; r[o[0]] = u; r[o[1]] = v; return tuple(r)
                pr([c[q(-1, -1), a], c[q(1, -1), a], c[q(1, 1), a], c[q(-1, 1), a]])
            for u in (-1, 1):
                for v in (-1, 1):
                    def e(w): r = [0, 0, 0]; r[a] = w; r[o[0]] = u; r[o[1]] = v; return tuple(r)
                    pr([c[e(-1), o[0]], c[e(1), o[0]], c[e(1), o[1]], c[e(-1), o[1]]])
        for x in (-1, 1):
            for y in (-1, 1):
                for z in (-1, 1): pr([c[(x, y, z), 0], c[(x, y, z), 1], c[(x, y, z), 2]])
        V = np.array(V) + (0, 0, h[2]); K = T(*p) @ R('z', rz); return s.junta(V, F, m, K if M is None else M @ K, pid)
    def torno(s, pf, m, M=None, seg=24, arco=2 * pi, pid=None, canelura=None):
        fech = arco > 6.28; n = seg if fech else seg + 1; A = np.arange(n) / seg * arco; V = []
        for r, z in pf:
            rr = r * (1 if canelura is None else 1 - canelura[1] * np.abs(np.sin(A * canelura[0] / 2)) ** .7) if r > 0 else np.zeros(n); V.append(np.stack([rr * np.cos(A), rr * np.sin(A), np.full(n, z)], 1))
        F = []; w = seg if fech else seg
        for i in range(len(pf) - 1):
            for j in range(w):
                a, b, c, d = i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j
                if pf[i][0] <= 0: F.append((a, c, d))
                elif pf[i + 1][0] <= 0: F.append((a, b, d))
                else: F.append((a, b, c, d))
        return s.junta(np.concatenate(V), F, m, M, pid)
    def cil(s, p, r0, r1, h, m, seg=20, b=.02, M=None, eixo='z', pid=None):
        b = min(b, h * .4, max(r0, r1) * .4); pf = [(0, 0), (max(r0 - b, 0), 0), (r0, b), (r1, h - b), (max(r1 - b, 0), h), (0, h)]; K = T(*p) @ {'z': I(), 'x': R('y', pi / 2), 'y': R('x', -pi / 2)}[eixo]; return s.torno(pf, m, K if M is None else M @ K, seg, pid=pid)
    def bola(s, p, r, m, M=None, seg=16, esc=(1, 1, 1), z0=-1, pid=None):
        a = np.linspace(math.asin(z0), pi / 2, seg // 2 + 1); pf = [(max(cos(t), 0) * r if t < pi / 2 - 1e-6 and t > -pi / 2 + 1e-6 else 0, sin(t) * r) for t in a]; K = T(*p) @ S(*esc); return s.torno(pf, m, K if M is None else M @ K, seg, pid=pid)
    # contorno em (x,z), extrudido para +y, com chanfro; furos recortados
    def prisma(s, cont, prof, m, furos=(), b=.02, M=None, pid=None):
        def area(L): return sum(L[i][0] * L[(i + 1) % len(L)][1] - L[(i + 1) % len(L)][0] * L[i][1] for i in range(len(L)))
        L = [np.array(cont if area(cont) > 0 else cont[::-1], float)] + [np.array(f if area(f) < 0 else f[::-1], float) for f in furos]; V, F, base = [], [], 0; tampa = []
        for l in L:
            n = len(l); d0 = l - np.roll(l, 1, 0); d1 = np.roll(l, -1, 0) - l; d0 /= np.linalg.norm(d0, axis=1)[:, None] + 1e-9; d1 /= np.linalg.norm(d1, axis=1)[:, None] + 1e-9; n0 = np.stack([-d0[:, 1], d0[:, 0]], 1); n1 = np.stack([-d1[:, 1], d1[:, 0]], 1); q = n0 + n1; q /= np.maximum((q * n1).sum(1), .35)[:, None]
            an = [(l + q * b, 0), (l, b), (l, prof - b), (l + q * b, prof)]
            for P, y in an: V.append(np.stack([P[:, 0], np.full(n, y), P[:, 1]], 1))
            for k in range(3):
                for i in range(n): j = (i + 1) % n; F.append((base + k * n + i, base + k * n + j, base + (k + 1) * n + j, base + (k + 1) * n + i))
            tampa.append((base, n)); base += 4 * n
        A = np.concatenate(V); lo = [[Vector((A[b0 + i][0], A[b0 + i][2], 0)) for i in range(n)] for b0, n in tampa]; ix = [b0 + i for b0, n in tampa for i in range(n)]; fx = [b0 + 3 * n + i for b0, n in tampa for i in range(n)]
        for t in tessellate_polygon(lo):
            P = [A[ix[i]] for i in t]; o = (P[1][0] - P[0][0]) * (P[2][2] - P[0][2]) - (P[2][0] - P[0][0]) * (P[1][2] - P[0][2]); t = t if o > 0 else t[::-1]
            F.append(tuple(ix[i] for i in t)); F.append(tuple(fx[i] for i in t[::-1]))
        return s.junta(A, F, m, M, pid)
    # moldura: perfil (u para fora do plano do caminho, v ao longo de y) varrido por um caminho no plano xz
    def moldura(s, pf, cam, m, M=None, fechado=False, pid=None):
        P = np.array(cam, float); n = len(P); d = np.roll(P, -1, 0) - P; d /= np.linalg.norm(d, axis=1)[:, None] + 1e-9; e = np.roll(d, 1, 0)
        if not fechado: d[-1] = e[-1]; e[0] = d[0]
        nn = np.stack([-d[:, 1] - e[:, 1], d[:, 0] + e[:, 0]], 1); nn /= np.maximum((nn * np.stack([-d[:, 1], d[:, 0]], 1)).sum(1), .5)[:, None]; k = len(pf); V = []
        for p, q in zip(P, nn):
            for u, v in pf: V.append((p[0] + q[0] * u, v, p[1] + q[1] * u))
        F = []
        for i in range(n if fechado else n - 1):
            for j in range(k): a, b = i * k + j, i * k + (j + 1) % k; c, dd = ((i + 1) % n) * k + (j + 1) % k, ((i + 1) % n) * k + j; F.append((a, dd, c, b))
        if not fechado: F += [tuple(range(k)), tuple((n - 1) * k + j for j in range(k))[::-1]]
        return s.junta(V, F, m, M, pid)
    def tubo(s, pts, r, m, seg=10, M=None, sub=8, pid=None, reto=False):
        P = np.array(pts, float)
        if not reto and len(P) > 2:
            Q = np.concatenate([[2 * P[0] - P[1]], P, [2 * P[-1] - P[-2]]]); o = []
            for i in range(1, len(Q) - 2):
                for t in np.arange(sub) / sub: a, b, c, d = Q[i - 1:i + 3]; o.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
            P = np.array(o + [P[-1]])
        n = len(P); t = np.gradient(P, axis=0); t /= np.linalg.norm(t, axis=1)[:, None] + 1e-9; u = np.cross(t[0], (0, 0, 1.) if abs(t[0][2]) < .9 else (1., 0, 0)); V = []; rr = np.interp(np.linspace(0, 1, n), np.linspace(0, 1, len(r)), r) if hasattr(r, '__len__') else np.full(n, r)
        for i in range(n):
            u = u - t[i] * (u @ t[i]); u /= np.linalg.norm(u) + 1e-9; w = np.cross(t[i], u)
            for j in range(seg): a = j / seg * 2 * pi; V.append(P[i] + (u * cos(a) + w * sin(a)) * rr[i])
        F = [(i * seg + j, i * seg + (j + 1) % seg, (i + 1) * seg + (j + 1) % seg, (i + 1) * seg + j) for i in range(n - 1) for j in range(seg)] + [tuple(range(seg))[::-1], tuple((n - 1) * seg + j for j in range(seg))]
        return s.junta(V, F, m, M, pid)
    def aro(s, p, R0, r, m, M=None, seg=40, ts=8, eixo='y', arco=2 * pi, pid=None):
        pf = [(R0 + r * cos(a), r * sin(a)) for a in np.linspace(0, 2 * pi, ts + 1)]; K = T(*p) @ {'z': I(), 'x': R('y', pi / 2), 'y': R('x', -pi / 2)}[eixo]; return s.torno(pf, m, K if M is None else M @ K, seg, arco, pid)
    def grelha(s, X, Y, Z, m, M=None, dupla=False, pid=None):
        a, b = X.shape; V = np.stack([X, Y, Z], -1).reshape(-1, 3); i, j = np.meshgrid(np.arange(a - 1), np.arange(b - 1), indexing='ij'); q = (i * b + j).ravel(); return s.junta(V, np.stack([q, q + b, q + b + 1, q + 1], 1).tolist(), m, M, pid)
    def parafuso(s, p, r, m, M=None, eixo='y', sextavado=True, sentido=1):
        K = T(*p) @ ({'z': I(), 'x': R('y', pi / 2 * sentido), 'y': R('x', -pi / 2 * sentido)}[eixo]); K = K if M is None else M @ K
        s.torno([(r * 1.35, 0), (r * 1.35, r * .14), (r * 1.2, r * .22), (0, r * .22)], m, K, 14); return s.torno([(r, 0), (r, r * .55), (r * .8, r * .72), (0, r * .72)], m, K, 6) if sextavado else s.bola((0, 0, r * .1), r * .85, m, K, 10, (1, 1, .7), 0)
    def une(s, o, M=None):
        V = np.concatenate(o.V); V = V if M is None else V @ M[:3, :3].T + M[:3, 3]; inv = M is not None and np.linalg.det(M[:3, :3]) < 0
        s.V.append(V); s.Q += [tuple(i + s.n for i in (f[::-1] if inv else f)) for f in o.Q]; s.t += [(m, k + s.k) for m, k in o.t]; s.k += o.k; s.n += len(V); return s
    def malha(s, nome):
        me = malha_rapida(nome, np.concatenate(s.V), np.fromiter((i for f in s.Q for i in f), np.int32), [len(f) for f in s.Q]); t = np.array(s.t, np.int32)
        for i, n in enumerate(('tinta', 'peca')): a = me.attributes.new(n, 'INT', 'FACE'); a.data.foreach_set('value', t[:, i])
        for i, n in enumerate(NOMES): me.materials.append(bpy.data.materials.get(n) or bpy.data.materials.new(n))
        me.polygons.foreach_set('material_index', t[:, 0] - 1); me.polygons.foreach_set('use_smooth', np.ones(len(t), bool)); me.set_sharp_from_angle(angle=math.radians(36)); return me
    def obj(s, nome, M=None, col=None): return poe(s.malha(nome), nome, M, col)
def poe(me, nome, M=None, col=None):
    o = bpy.data.objects.new(nome, me); c = bpy.data.collections.get(col or 'cena')
    if not c: c = bpy.data.collections.new(col or 'cena'); bpy.context.scene.collection.children.link(c)
    c.objects.link(o)
    if M is not None: from mathutils import Matrix; o.matrix_world = Matrix(M.tolist())
    return o
def limpa(): bpy.ops.wm.read_factory_settings(use_empty=True)
def ogiva(w, h, topo, n=9, x0=0, z0=0):
    e = topo - h; r = (w * w + e * e) / (2 * w); a = math.atan2(e, r - w); c = -w + r; esq = [(x0 + c - r * cos(a * i / n), z0 + h + r * sin(a * i / n)) for i in range(n + 1)]; return [(x0 - w, z0)] + esq + [(2 * x0 - x, z) for x, z in esq[-2::-1]] + [(x0 + w, z0)]
def circ(x, z, r, n=20, lob=0, k=0): return [(x + (r + k * r * abs(cos(a * lob / 2))) * cos(a), z + (r + k * r * abs(cos(a * lob / 2))) * sin(a)) for a in np.arange(n) / n * 2 * pi]
def suaviza_canto(pf): return pf
def escultura(nome, partes, M=None, alvo=60000, rel=1.):
    """volume (voxelizar.mjs) → malha fechada por peça"""
    import openvdb as vdb
    j = json.load(open(f'{RAIZ}/assets-src/baking/{nome}.json')); N = j['N']; h = j['passo']; tam = N[0] * N[1] * N[2]; out = []
    for i, p in enumerate(j['partes']):
        if p not in partes: continue
        a = np.fromfile(f'{RAIZ}/assets-src/baking/{nome}.vox', np.uint8, tam, offset=i * tam).reshape(N[2], N[1], N[0]).transpose(2, 1, 0).astype(np.float32); a = (a / 255 - .5) * 4
        if a.min() > 0: continue
        g = vdb.FloatGrid(2.); g.gridClass = vdb.GridClass.LEVEL_SET; g.copyFromArray(np.ascontiguousarray(np.pad(a, 1, constant_values=2.)), tolerance=.0); V, tr, q = g.convertToPolygons(0., 0.); V = (V - .5) * h + np.array(j['mi']); del a, g
        V = np.stack([V[:, 0], -V[:, 2], V[:, 1]], 1); nt = len(q) * 2 + len(tr); q = q.astype(np.int32); tr = tr.astype(np.int32); hd = poe(malha_rapida('hd', V, np.concatenate([q[:, ::-1].ravel(), tr[:, ::-1].ravel()]), [4] * len(q) + [3] * len(tr)), 'hd', None, 'tmp')
        s = hd.modifiers.new('polir', 'SMOOTH'); s.factor = .5; s.iterations = 3; d = hd.modifiers.new('retopo', 'DECIMATE'); d.ratio = min(1, alvo * (rel if p in (3, 7, 2) else 1) / nt)
        me = bpy.data.meshes.new_from_object(hd.evaluated_get(bpy.context.evaluated_depsgraph_get())); me.name = f'{nome}_{p}'; bruto = hd.data; bpy.data.objects.remove(hd); bpy.data.meshes.remove(bruto)
        for k, v in (('tinta', partes[p]), ('peca', p)): at = me.attributes.new(k, 'INT', 'FACE'); at.data.foreach_set('value', np.full(len(me.polygons), v, np.int32))
        o = poe(me, f'{nome}_{p}', M, 'personagem'); o['esc'] = 1; o['hd'] = nt; out.append(o)
    return out
# ---- saída: junta por nó, calcula oclusão e curvatura, grava GLB (+ LOD) e .blend
def _colhe(objs, lod):
    dg = bpy.context.evaluated_depsgraph_get(); Ps, Ns, As, Fs, base = [], [], [], [], 0; ident = 0; cache = {}
    for o in objs:
        ch = (o.data.name, len(o.modifiers)) if not o.modifiers else o.name
        if ch not in cache:
            e = o.evaluated_get(dg); me = e.to_mesh(); me.calc_loop_triangles(); nl = len(me.loops); nv = len(me.vertices); nt = len(me.loop_triangles)
            v = np.empty(nv * 3, np.float32); me.vertices.foreach_get('co', v); v = v.reshape(-1, 3); n = np.empty(nl * 3, np.float32); me.corner_normals.foreach_get('vector', n); n = n.reshape(-1, 3); lv = np.empty(nl, np.int32); me.loops.foreach_get('vertex_index', lv); tl = np.empty(nt * 3, np.int32); me.loop_triangles.foreach_get('loops', tl); tp = np.empty(nt, np.int32); me.loop_triangles.foreach_get('polygon_index', tp); at = []
            for k in ('tinta', 'peca'): a = np.empty(len(me.polygons), np.int32); me.attributes[k].data.foreach_get('value', a); at.append(a)
            # curvatura: média do desvio das arestas em relação à normal
            ed = np.empty(len(me.edges) * 2, np.int32); me.edges.foreach_get('vertices', ed); ed = ed.reshape(-1, 2); vn_ = np.zeros((nv, 3)); np.add.at(vn_, lv, n); vn_ /= np.linalg.norm(vn_, axis=1)[:, None] + 1e-9; dv = v[ed[:, 1]] - v[ed[:, 0]]; dv = dv / (np.linalg.norm(dv, axis=1)[:, None] + 1e-9); cu = np.zeros(nv); ct = np.zeros(nv); np.add.at(cu, ed[:, 0], -(dv * vn_[ed[:, 0]]).sum(1)); np.add.at(cu, ed[:, 1], (dv * vn_[ed[:, 1]]).sum(1)); np.add.at(ct, ed.ravel(), 1); cu /= np.maximum(ct, 1)
            pl = tp.repeat(3); key = np.concatenate([lv[tl][:, None], np.round(n[tl] * 60).astype(np.int32), at[1][pl][:, None], at[0][pl][:, None]], 1); _, ix, inv = np.unique(key, axis=0, return_index=True, return_inverse=True); e.to_mesh_clear(); cache[ch] = (v[lv[tl[ix]]], n[tl[ix]], cu[lv[tl[ix]]], at[0][pl[ix]], at[1][pl[ix]], inv.reshape(-1, 3))
        P, N, C, m, pc, F = cache[ch]; W = np.array(o.matrix_world); L = W[:3, :3]; P = P @ L.T + W[:3, 3]; N = N @ np.linalg.inv(L); N = N / (np.linalg.norm(N, axis=1)[:, None] + 1e-9); F = F[:, ::-1] if np.linalg.det(L) < 0 else F
        ident += 1; idd = (pc * 37 + ident * 101 + o.get('idf', 0)) % 251 + 1
        Ps.append(P); Ns.append(N); As.append(np.stack([np.ones(len(P)), np.clip(C * 1.4 + .5, 0, 1), idd, m], 1)); Fs.append(F + base); base += len(P)
    return np.concatenate(Ps), np.concatenate(Ns), np.concatenate(As), np.concatenate(Fs)
def _divide(P, N, A, F, L):
    # parte só as arestas compridas (sem fendas): a oclusão precisa de vértices no meio das paredes
    for _ in range(5):
        E = np.stack([F, np.roll(F, -1, 1)], 2); lg = np.linalg.norm(P[E[..., 0]] - P[E[..., 1]], axis=2) > L; q = lg.any(1)
        if not q.any(): break
        G = F[q]; m = lg[q]; e = np.sort(E[q].reshape(-1, 2), 1); k = m.ravel(); u, inv = np.unique(e[k], axis=0, return_inverse=True); inv = inv.ravel(); mid = np.full(len(k), -1); mid[k] = inv + len(P); mid = mid.reshape(-1, 3)
        n = N[u[:, 0]] + N[u[:, 1]]; n /= np.linalg.norm(n, axis=1)[:, None] + 1e-9; a = (A[u[:, 0]] + A[u[:, 1]]) / 2; a[:, 2:] = A[u[:, 0], 2:]; P = np.concatenate([P, (P[u[:, 0]] + P[u[:, 1]]) / 2]); N = np.concatenate([N, n]); A = np.concatenate([A, a]); o = [F[~q]]
        for r in range(3):  # roda cada triângulo até o caso padrão
            a0, b0, c0 = r, (r + 1) % 3, (r + 2) % 3; x, y, z = G[:, a0], G[:, b0], G[:, c0]; ab, bc, ca = mid[:, a0], mid[:, b0], mid[:, c0]; T_ = lambda s_, *l: o.append(np.stack(l, 1)[s_])
            s1 = m[:, a0] & ~m[:, b0] & ~m[:, c0]; T_(s1, x, ab, z); T_(s1, ab, y, z); s2 = m[:, a0] & m[:, b0] & ~m[:, c0]; T_(s2, ab, y, bc); T_(s2, x, ab, bc); T_(s2, x, bc, z)
            if r == 0: s3 = m.all(1); T_(s3, x, ab, ca); T_(s3, ab, y, bc); T_(s3, ca, bc, z); T_(s3, ab, bc, ca)
        F = np.concatenate(o)
    return P, N, A, F
def _ao(P, N, bvh, dist, raios):
    # semeia por posição: vértices coincidentes recebem o mesmo valor
    k = np.round(P / (dist * .012)).astype(np.int64); _, ix, inv = np.unique(np.concatenate([k, np.round(N * 3).astype(np.int64)], 1), axis=0, return_index=True, return_inverse=True); inv = inv.ravel(); g = np.random.default_rng(3); D = g.normal(size=(raios, 3)); D /= np.linalg.norm(D, axis=1)[:, None]; o = np.empty(len(ix)); rc = bvh.ray_cast; e = dist * .004
    for i, a in enumerate(ix):
        n = N[a]; d = D + n * 1.02; d /= np.linalg.norm(d, axis=1)[:, None]; p = Vector(P[a] + n * e); s = 0.
        for q in d.tolist():
            h = rc(p, q, dist)[3]
            if h is not None: s += 1 - h / dist
        o[i] = 1 - s / raios
    return np.clip(o, 0, 1)[inv]
def exporta(nome, nos, pasta, ao=1.5, raios=14, div=None, lods=(1, .45, .16), pivos={}):
    t0 = time.time(); os.makedirs(f'{RAIZ}/assets-src/blender/{pasta}', exist_ok=True); rel = {}; bvh = None
    bpy.ops.wm.save_as_mainfile(filepath=f'{RAIZ}/assets-src/blender/{pasta}/{nome}.blend', compress=True)
    for lod, (rz, dst) in enumerate(zip(lods, ('high', 'medium', 'low'))):
        if lod:
            for os_ in nos.values():
                for o in os_:
                    if len(o.data.polygons) > 160 and not o.get('fixo'): m = o.modifiers.get('lod') or o.modifiers.new('lod', 'DECIMATE'); m.ratio = rz if o.get('esc') else rz ** .75
            bpy.context.view_layer.update()
        bin_, js = bytearray(), {'asset': {'version': '2.0', 'generator': 'forja.py / Blender ' + bpy.app.version_string}, 'scene': 0, 'scenes': [{'nodes': []}], 'nodes': [], 'meshes': [], 'accessors': [], 'bufferViews': [], 'materials': [{'name': 'nanquim'}]}
        dados = {n: _divide(*_colhe(o, lod), (div or ao) * (.55, .7, .8)[lod]) for n, o in nos.items()}; tot = 0
        Pa = np.concatenate([d[0] for d in dados.values()]); b = 0; Fa = []
        for d in dados.values(): Fa.append(d[3] + b); b += len(d[0])
        if bvh is None: bvh = BVHTree.FromPolygons(Pa.tolist(), np.concatenate(Fa).tolist())
        def ac(a, ct, tp, alvo, mm=False):
            while len(bin_) % 4: bin_.append(0)
            js['bufferViews'].append({'buffer': 0, 'byteOffset': len(bin_), 'byteLength': a.nbytes, 'target': alvo}); bin_.extend(a.tobytes()); x = {'bufferView': len(js['bufferViews']) - 1, 'componentType': ct, 'count': len(a) if tp != 'SCALAR' else a.size, 'type': tp}
            if mm: x['min'] = a.min(0).tolist(); x['max'] = a.max(0).tolist()
            js['accessors'].append(x); return len(js['accessors']) - 1
        for n, (P, N, A, F) in dados.items():
            A[:, 0] = _ao(P, N, bvh, ao, raios if not lod else raios // 2); pv = np.array(pivos.get(n, (0, 0, 0)), float); P = P - pv; X = lambda v: np.stack([v[:, 0], v[:, 2], -v[:, 1]], 1).astype(np.float32)
            A[:, :2] *= 255; at = {'POSITION': ac(X(P), 5126, 'VEC3', 34962, True), 'NORMAL': ac(X(N), 5126, 'VEC3', 34962), '_TINTA': ac(np.round(A).astype(np.uint8), 5121, 'VEC4', 34962)}
            js['meshes'].append({'name': n, 'primitives': [{'attributes': at, 'indices': ac(F.astype(np.uint32).ravel(), 5125, 'SCALAR', 34963), 'material': 0}]}); js['nodes'].append({'name': n, 'mesh': len(js['meshes']) - 1, 'translation': X(pv[None])[0].tolist(), 'extras': {'pivo': X(pv[None])[0].tolist()}}); js['scenes'][0]['nodes'].append(len(js['nodes']) - 1); tot += len(F)
        while len(bin_) % 4: bin_.append(0)
        js['buffers'] = [{'byteLength': len(bin_)}]; j = json.dumps(js, separators=(',', ':')).encode(); j += b' ' * (-len(j) % 4); os.makedirs(f'{RAIZ}/assets-src/baking/{dst}', exist_ok=True)
        with open(f'{RAIZ}/assets-src/baking/{dst}/{nome}.glb', 'wb') as f: f.write(struct.pack('<III', 0x46546C67, 2, 28 + len(j) + len(bin_)) + struct.pack('<II', len(j), 0x4E4F534A) + j + struct.pack('<II', len(bin_), 0x004E4942) + bin_)
        print(f'[{nome}] {dst}: {tot} triângulos, {time.time() - t0:.0f}s', flush=True); rel[dst] = tot
    p = f'{RAIZ}/assets-src/baking/{nome}-triangulos.json'; json.dump(rel, open(p, 'w'))
