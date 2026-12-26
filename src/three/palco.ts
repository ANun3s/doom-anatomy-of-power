import * as T from 'three'
import { modelo } from './loaders/modelos'
import { U_TABELA } from './materials/tintas.glsl'
import { F_GEO, F_GEO_IMPRESSA, F_IMPRIMIR, F_SOMBRA, V_GEO, V_SOMBRA, V_TELA } from './shaders/nanquim3d'
// PALCO — cena 3D impressa a nanquim em tempo real. Para o resto do site é apenas mais uma chapa (mesma textura R/G/B/A).
export interface OpPalco {
  modelo: string; fov?: number; luz: [number, number, number]; ponto?: boolean; pontoAlvo?: [number, number, number]; pontoFov?: number; raioLuz?: number; queda?: number
  amb?: number; reb?: number; forca?: number; preto?: number; passo?: number; traco?: number; nevoa?: number; nevoa0?: number; texe?: number; ref?: number; vento?: [number, number]; dens?: number
  extra?: string; recorte?: string; base?: string; impressa?: boolean
}
const tela = new T.Mesh(new T.PlaneGeometry(2, 2)), cenaTela = new T.Scene(), camTela = new T.Camera(); tela.frustumCulled = false; cenaTela.add(tela)
const nada = new T.DataTexture(new Uint8Array(4), 1, 1); nada.needsUpdate = true
// ruído de valor 64³ partilhado por todas as cenas
const ruido3 = (() => { const d = new Uint8Array(64 ** 3); let s = 9; for (let i = 0; i < d.length; i++) { s = (s * 16807) % 2147483647; d[i] = s & 255 } const t = new T.Data3DTexture(d, 64, 64, 64); t.format = T.RedFormat; t.minFilter = t.magFilter = T.LinearFilter; t.wrapS = t.wrapT = t.wrapR = T.RepeatWrapping; t.unpackAlignment = 1; t.needsUpdate = true; return t })()
const espera = (ms: number) => new Promise((k) => setTimeout(k, ms))
export class Palco {
  static r: T.WebGLRenderer | null = null
  nome: string; tex: T.Texture = nada; asp = 16 / 9; pontos: Record<string, [number, number]> = {}; pronta = false; falhou = false; vivo = false; versao = 0
  cam: T.PerspectiveCamera; cena = new T.Scene(); nos: Record<string, T.Object3D> = {}; u: Record<string, T.IUniform>; triangulos = 0; sujo = true; escala = 1.15
  aoCarregar?: (p: Palco) => void
  private mat: T.ShaderMaterial; private matS: T.ShaderMaterial; private matC: T.ShaderMaterial; private g: T.WebGLRenderTarget | null = null; private f: T.WebGLRenderTarget | null = null; private s: T.WebGLRenderTarget | null = null
  private pedido = false; private camL: T.Camera; private W = 0; private H = 0; private chave = ''; private quando = -9; private relogio = 0
  constructor(public op: OpPalco) {
    this.nome = op.modelo; this.cam = new T.PerspectiveCamera(op.fov ?? 35, 16 / 9, op.modelo === 'latveria' ? .8 : .25, 900); const V = (a: number[]) => new T.Vector3(...a as [number, number, number])
    this.u = {
      ...U_TABELA,
      uR3: { value: ruido3 }, uLuz: { value: V(op.luz) }, uCam: { value: new T.Vector3() }, uPonto: { value: op.ponto ? 1 : 0 }, uAmb: { value: op.amb ?? .14 }, uForca: { value: op.forca ?? .9 }, uPasso: { value: 9 }, uPreto: { value: op.preto ?? .16 }, uReb: { value: op.reb ?? .13 }, uNevoa: { value: op.nevoa ?? 0 }, uNevoa0: { value: op.nevoa0 ?? 40 }, uTexe: { value: op.texe ?? 1 }, uTempo: { value: 0 }, uLig: { value: 1 }, uBias: { value: .02 }, uDens: { value: op.dens ?? 1 }, uQueda: { value: op.queda ?? 1e4 }, uPx: { value: .001 }, uSM: { value: new T.Matrix4() }, uObjV: { value: new T.Matrix4() }, uST: { value: nada }, uExtra: { value: new T.Vector4() }, uVento: { value: new T.Vector4(op.vento?.[0] ?? 0, op.vento?.[1] ?? 0, 0, 0) },
    }
    const base = { glslVersion: T.GLSL3, side: T.DoubleSide, blending: T.NoBlending } as const
    this.mat = new T.ShaderMaterial({ ...base, vertexShader: V_GEO(), fragmentShader: F_GEO(op.recorte), uniforms: this.u })
    this.matS = new T.ShaderMaterial({ ...base, vertexShader: V_SOMBRA, fragmentShader: F_SOMBRA })
    this.matC = new T.ShaderMaterial({ ...base, vertexShader: V_TELA, fragmentShader: F_IMPRIMIR(op.extra, op.impressa), depthTest: false, depthWrite: false, uniforms: { ...this.u, g0: { value: null }, g1: { value: null }, g2: { value: null }, gz: { value: null }, res: { value: new T.Vector2() }, uTraco: { value: 3 }, uRef: { value: op.ref ?? 6 }, uInv: { value: new T.Matrix4() }, uDir: { value: new T.Vector3() }, uCima: { value: new T.Vector3() }, uFrente: { value: new T.Vector3() } } })
    this.camL = op.ponto ? new T.PerspectiveCamera(op.pontoFov ?? 100, 1, .3, 300) : new T.OrthographicCamera(-1, 1, 1, -1, .1, 1000)
  }
  carregar() {
    if (this.pedido) return; this.pedido = true
    void modelo(this.op.modelo, this.op.base).then(async (g) => {
      if (this.pronta) return
      const c = g.clone(); c.traverse((o) => { const m = o as T.Mesh; if (m.isMesh) { m.material = this.mat; this.triangulos += (m.geometry.index?.count ?? 0) / 3 } if (o.name) this.nos[o.name] = o })
      this.cena.add(c); this.sujo = true; this.aoCarregar?.(this); const r = Palco.r
      if (r) { // compila sem bloquear e envia uma peça de cada vez para a placa gráfica
        tela.material = this.matC; await r.compileAsync(this.cena, this.cam); tela.material = this.matC; await r.compileAsync(cenaTela, camTela); await this.enviar(r)
      }
      this.pronta = true
    }).catch((e) => { this.falhou = true; this.pedido = false; console.warn('modelo em falta:', this.op.modelo, e) })
  }
  private async enviar(r: T.WebGLRenderer) {
    const alvo = this.alvoG(4, 4), ms: T.Mesh[] = []; this.cena.traverse((o) => { if ((o as T.Mesh).isMesh) ms.push(o as T.Mesh) })
    for (const m of ms) { await espera(10); const antes = r.getRenderTarget(); m.frustumCulled = false; ms.forEach((x) => { x.visible = x === m }); r.setRenderTarget(alvo); r.render(this.cena, this.cam); r.setRenderTarget(antes); ms.forEach((x) => { x.visible = true }); m.frustumCulled = true }
    alvo.depthTexture?.dispose(); alvo.dispose()
  }
  private alvoG(w: number, h: number) { const t = new T.WebGLRenderTarget(w, h, { count: this.op.impressa ? 3 : 2, type: T.HalfFloatType, minFilter: T.NearestFilter, magFilter: T.NearestFilter }); t.textures.forEach((x, i) => { if (i) x.type = T.UnsignedByteType }); t.depthTexture = new T.DepthTexture(w, h, T.UnsignedIntType); return t }
  descarregar() { this.cena.traverse((o) => { if ((o as T.Mesh).isMesh) (o as T.Mesh).geometry.dispose() }); this.chave = ''; this.g?.depthTexture?.dispose(); this.g?.dispose(); this.f?.dispose(); this.s?.dispose(); this.g = this.f = this.s = null; this.u.uST.value = nada; this.tex = nada; this.W = 0; this.sujo = true }
  // material próprio para uma peça (ex.: a capa impressa da revista)
  vestir(no: string, u: Record<string, T.IUniform>, fim: string, curva = '') {
    const dec = Object.entries(u).map(([k, v]) => `uniform ${v.value instanceof T.Texture ? 'sampler2D' : typeof v.value === 'number' ? 'float' : 'vec4'} ${k};`).join('')
    ;(this.nos[no] as T.Mesh).material = new T.ShaderMaterial({ glslVersion: T.GLSL3, vertexShader: V_GEO(dec, curva), fragmentShader: F_GEO_IMPRESSA(dec, fim), uniforms: { ...this.u, ...u }, side: T.DoubleSide, blending: T.NoBlending })
  }
  // w × h em px CSS da área que a chapa ocupa
  medida(w: number, h: number, dpr: number) {
    this.asp = w / h; this.cam.aspect = w / h; const k = dpr * this.escala, W = Math.max(8, Math.round(w * k)), H = Math.max(8, Math.round(h * k)); this.cam.updateProjectionMatrix(); if (W === this.W && H === this.H) return
    this.W = W; this.H = H; if (this.g) { this.g.setSize(W, H); this.f!.setSize(W, H) }
    const px = k * Math.min(1, Math.max(.62, h / 900)); this.u.uPasso.value = (this.op.passo ?? 8.5) * px; this.matC.uniforms.uTraco.value = (this.op.traco ?? 1.9) * px; this.matC.uniforms.res.value.set(W, H)
  }
  projectar(p: T.Vector3): [number, number] { const q = p.clone().project(this.cam); return [q.x * .5 + .5, q.y * .5 + .5] }
  private sombra(r: T.WebGLRenderer) {
    if (!this.s) this.s = new T.WebGLRenderTarget(2048, 2048, { type: T.FloatType, format: T.RedFormat, minFilter: T.NearestFilter, magFilter: T.NearestFilter })
    const L = this.u.uLuz.value as T.Vector3, b = new T.Box3().setFromObject(this.cena), c = b.getCenter(new T.Vector3()), R = this.op.raioLuz ?? b.getSize(new T.Vector3()).length() / 2
    if (this.op.ponto) { this.camL.position.copy(L); this.camL.lookAt(...(this.op.pontoAlvo ?? [0, 0, 0])); (this.camL as T.PerspectiveCamera).updateProjectionMatrix(); this.u.uBias.value = .015 }
    else { const o = this.camL as T.OrthographicCamera; if (this.op.pontoAlvo) c.set(...this.op.pontoAlvo); o.left = -R; o.right = R; o.top = R; o.bottom = -R; o.near = .1; o.far = R * 6; o.position.copy(c).addScaledVector(L.clone().normalize(), R * 3); o.lookAt(c); o.updateProjectionMatrix(); this.u.uBias.value = R * .0022 }
    this.camL.updateMatrixWorld(); this.cena.overrideMaterial = this.matS; r.setRenderTarget(this.s); r.setClearColor(0xffffff, 1); r.clear(); r.render(this.cena, this.camL); this.cena.overrideMaterial = null
    ;(this.u.uSM.value as T.Matrix4).multiplyMatrices(this.camL.projectionMatrix, this.camL.matrixWorldInverse); this.u.uST.value = this.s.texture; this.sujo = false
  }
  imprimir(r: T.WebGLRenderer, tempo = 0) {
    if (!this.pronta || !this.W) return
    // quadro igual ao anterior: reaproveita a impressão. Em ecrãs rápidos a cena é redesenhada até 60×/s; vento e névoa, 24×/s
    const cam = this.cam; cam.updateMatrixWorld(); const ch = cam.matrixWorld.elements.map((v) => v.toFixed(4)).join() + cam.fov.toFixed(3) + this.versao + '|' + this.W + 'x' + this.H, ag = performance.now()
    if (this.f && !this.sujo && this.g && this.f.width === this.W) { if (ch === this.chave && !(this.vivo && Math.abs(tempo - this.quando) > .041)) return; if (ag - this.relogio < 14 && this.chave) return }
    this.chave = ch; this.quando = tempo; this.relogio = ag
    if (!this.g) { this.g = this.alvoG(this.W, this.H); this.f = new T.WebGLRenderTarget(this.W, this.H, { depthBuffer: false, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter }); this.tex = this.f.texture }
    const antes = r.getRenderTarget(); if (this.sujo) this.sombra(r)
    const c = this.matC.uniforms, e = cam.matrixWorld.elements, ty = Math.tan(cam.fov * Math.PI / 360), tx = ty * cam.aspect; (this.u.uCam.value as T.Vector3).copy(cam.position); (this.u.uObjV.value as T.Matrix4).copy(cam.matrixWorldInverse); this.u.uTempo.value = tempo; this.u.uPx.value = 2 * ty / this.H
    c.uInv.value.multiplyMatrices(cam.matrixWorld, cam.projectionMatrixInverse); c.uDir.value.set(e[0], e[1], e[2]).multiplyScalar(tx); c.uCima.value.set(e[4], e[5], e[6]).multiplyScalar(ty); c.uFrente.value.set(-e[8], -e[9], -e[10])
    r.setRenderTarget(this.g); r.setClearColor(0, 0); r.clear(); r.render(this.cena, cam)
    c.g0.value = this.g.textures[0]; c.g1.value = this.g.textures[1]; c.g2.value = this.g.textures[2] ?? null; c.gz.value = this.g.depthTexture; tela.material = this.matC; r.setRenderTarget(this.f); r.render(cenaTela, camTela); r.setRenderTarget(antes)
  }
}
