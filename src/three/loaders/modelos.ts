import * as T from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js'
export type Nivel = 'high' | 'medium' | 'low'
const l = new GLTFLoader(); l.setMeshoptDecoder(MeshoptDecoder)
const banco = new Map<string, Promise<T.Group>>(); let nivel: Nivel = 'high'
export const definirNivel = (n: Nivel) => { nivel = n }
export const nivelActual = () => nivel
// A compressão guarda posições em 14 bits com escala no nó. Voltam à escala do Blender: a hachura mede-se em unidades do objecto.
function reconstruir(cena: T.Object3D) {
  cena.updateMatrixWorld(true); const s = new T.Group()
  cena.traverse((o) => {
    const m = o as T.Mesh; if (!m.isMesh) return
    const a = m.geometry.getAttribute('position'), dono = m.userData.pivo ? m : m.parent!, pv = new T.Vector3(...((dono.userData.pivo ?? [0, 0, 0]) as [number, number, number])), f = new Float32Array(a.count * 3), v = new T.Vector3()
    const e = m.matrixWorld.elements; for (let i = 0, k = 0; i < a.count; i++) { v.fromBufferAttribute(a, i); f[k++] = v.x * e[0] + v.y * e[4] + v.z * e[8] + e[12] - pv.x; f[k++] = v.x * e[1] + v.y * e[5] + v.z * e[9] + e[13] - pv.y; f[k++] = v.x * e[2] + v.y * e[6] + v.z * e[10] + e[14] - pv.z }
    m.geometry.setAttribute('position', new T.BufferAttribute(f, 3)); m.geometry.computeBoundingSphere(); m.geometry.computeBoundingBox()
    const n = new T.Mesh(m.geometry); n.name = dono.name || m.name; n.position.copy(pv); s.add(n)
  }); return s
}
// LOD por capacidade: high em computador, medium em telemóvel, low quando a memória é curta
export function modelo(nome: string, base = `${import.meta.env.BASE_URL}models/`) {
  const u = `${base}${nivel}/${nome}.glb`; let p = banco.get(u)
  if (!p) { p = l.loadAsync(u).then((g) => reconstruir(g.scene)); p.catch(() => banco.delete(u)); banco.set(u, p) }
  return p
}
