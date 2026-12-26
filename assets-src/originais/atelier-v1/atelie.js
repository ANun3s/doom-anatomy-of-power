import * as T from 'three'
import { NANQUIM, VERT } from './nanquim.js'
import { Obra, GV, GF } from './malha.js'
import * as Cenas from './cenas.js'
import { SDF } from './escultura.js'
import * as Papel from './desenhos.js'
const R = new T.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' })
R.autoClear = false; R.outputColorSpace = T.LinearSRGBColorSpace; T.ColorManagement.enabled = false
const tri = new T.Mesh(new T.PlaneGeometry(2, 2)); tri.frustumCulled = false
const cenaTela = new T.Scene(); cenaTela.add(tri); const camTela = new T.Camera()
const passe = (mat, alvo) => { tri.material = mat; R.setRenderTarget(alvo); R.render(cenaTela, camTela) }
const PADRAO = { traco: 3.2, preto: .2, branco: .74, passo: 15, angulo: .7, cruz: 1.15, verdeMin: .0, dobra: 1.2, semente: 0 }
function tinta(g, W, H, op) {
  const u = { g0: { value: g.textures[0] }, g1: { value: g.textures[1] }, res: { value: new T.Vector2(W * 2, H * 2) } }
  for (const k in PADRAO) u[k] = { value: op[k] ?? PADRAO[k] }
  const m = new T.ShaderMaterial({ glslVersion: T.GLSL3, vertexShader: VERT, fragmentShader: NANQUIM, uniforms: u, depthTest: false, depthWrite: false })
  const a = new T.WebGLRenderTarget(W * 2, H * 2, { depthBuffer: false }), b = new T.WebGLRenderTarget(W, H, { depthBuffer: false })
  passe(m, a)
  // redução 2×2 (serrilhado desfeito) já com alfa pré-multiplicado
  const c = new T.ShaderMaterial({ glslVersion: T.GLSL3, vertexShader: VERT, fragmentShader: 'precision highp float;in vec2 vUv;out vec4 o;uniform sampler2D t;void main(){o=texture(t,vUv);}', uniforms: { t: { value: a.texture } }, depthTest: false })
  passe(c, b)
  const px = new Uint8Array(W * H * 4); R.readRenderTargetPixels(b, 0, 0, W, H, px)
  a.dispose(); b.dispose(); m.dispose(); c.dispose(); g.dispose()
  const o = new Uint8Array(px.length); for (let y = 0; y < H; y++) o.set(px.subarray((H - 1 - y) * W * 4, (H - y) * W * 4), y * W * 4)
  return o
}
const alvoG = (W, H) => new T.WebGLRenderTarget(W * 2, H * 2, { count: 2, type: T.HalfFloatType, minFilter: T.NearestFilter, magFilter: T.NearestFilter })
function malha(c) {
  const { W, H } = c, obra = c.obra, geo = obra.geo(), mesh = new T.Mesh(geo); mesh.frustumCulled = false
  const sc = new T.Scene(); sc.add(mesh)
  const cam = c.orto ? new T.OrthographicCamera(-c.orto * W / H, c.orto * W / H, c.orto, -c.orto, .1, 2000) : new T.PerspectiveCamera(c.fov ?? 35, W / H, c.near ?? .1, 2000)
  cam.position.set(...c.cam); cam.lookAt(...c.alvo); if (c.desvio) { cam.setViewOffset(W, H, c.desvio[0] * W, c.desvio[1] * H, W, H) } cam.updateMatrixWorld(); cam.updateProjectionMatrix()
  geo.computeBoundingSphere(); const bs = c.esfera ? new T.Sphere(new T.Vector3(...c.esfera.slice(0, 3)), c.esfera[3]) : geo.boundingSphere
  const luz = new T.Vector3(...c.luz), dir = c.ponto ? luz.clone().sub(bs.center).normalize() : luz.clone().normalize()
  let sc2; if (c.ponto) { sc2 = new T.PerspectiveCamera(c.pontoFov ?? 110, 1, .3, 400); sc2.position.copy(luz); sc2.lookAt(...(c.pontoAlvo ?? c.alvo)) } else { sc2 = new T.OrthographicCamera(-bs.radius, bs.radius, bs.radius, -bs.radius, .1, bs.radius * 4); sc2.position.copy(bs.center).addScaledVector(dir, bs.radius * 2); sc2.up.set(Math.abs(dir.y) > .95 ? 1 : 0, Math.abs(dir.y) > .95 ? 0 : 1, 0); sc2.lookAt(bs.center) }
  sc2.updateMatrixWorld()
  const st = new T.WebGLRenderTarget(4096, 4096, { type: T.FloatType, format: T.RedFormat, minFilter: T.NearestFilter, magFilter: T.NearestFilter })
  mesh.material = new T.ShaderMaterial({ glslVersion: T.GLSL3, vertexShader: 'in vec4 a;void main(){gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}', fragmentShader: 'precision highp float;out vec4 o;void main(){o=vec4(gl_FragCoord.z);}', side: T.DoubleSide })
  R.setRenderTarget(st); R.setClearColor(0xffffff, 1); R.clear(); R.render(sc, sc2)
  const g = alvoG(W, H)
  mesh.material = new T.ShaderMaterial({ glslVersion: T.GLSL3, vertexShader: GV, fragmentShader: GF, side: T.DoubleSide, uniforms: { luz: { value: luz }, ponto: { value: c.ponto ? 1 : 0 }, amb: { value: c.amb ?? .16 }, forca: { value: c.forca ?? .85 }, nevoa: { value: c.nevoa ?? 0 }, nevoa0: { value: c.nevoa0 ?? 50 }, texe: { value: c.texe ?? 1 }, alt: { value: c.alt ?? 0 }, altK: { value: c.altK ?? 0 }, sombraB: { value: c.bias ?? bs.radius * .0025 }, sombraM: { value: new T.Matrix4().multiplyMatrices(sc2.projectionMatrix, sc2.matrixWorldInverse) }, sombraT: { value: st.texture } } })
  R.setRenderTarget(g); R.setClearColor(0, 0); R.clear(); R.render(sc, cam)
  if (c.pontos) c.proj = Object.fromEntries(Object.entries(c.pontos).map(([k, v]) => { const q = new T.Vector3(...v).project(cam); return [k, [+(q.x * .5 + .5).toFixed(4), +(q.y * .5 + .5).toFixed(4)]] }))
  const o = tinta(g, W, H, c.tinta ?? {}); st.dispose(); geo.dispose(); mesh.material.dispose(); return o
}
function escultura(c) {
  const { W, H } = c, g = alvoG(W, H)
  const m = new T.ShaderMaterial({ glslVersion: T.GLSL3, vertexShader: VERT, fragmentShader: SDF(c.forma, c.extra ?? ''), depthTest: false, depthWrite: false, uniforms: { res: { value: new T.Vector2(W * 2, H * 2) }, cam: { value: new T.Vector3(...c.cam) }, alvo: { value: new T.Vector3(...c.alvo) }, fov: { value: c.fov ?? 30 }, desvio: { value: new T.Vector2(...(c.desvio ?? [0, 0])) }, luz: { value: new T.Vector3(...c.luz).normalize() }, amb: { value: c.amb ?? .1 }, forca: { value: c.forca ?? .95 } } })
  tri.material = m; const N = 8; const gl = R.getContext()
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { g.scissorTest = true; g.scissor.set(Math.floor(W * 2 * i / N), Math.floor(H * 2 * j / N), Math.ceil(W * 2 / N) + 1, Math.ceil(H * 2 / N) + 1); R.setRenderTarget(g); R.render(cenaTela, camTela); gl.finish() }
  g.scissorTest = false; const o = tinta(g, W, H, c.tinta ?? {}); m.dispose(); return o
}
const b64 = (u) => { let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode.apply(null, u.subarray(i, i + 32768)); return btoa(s) }
const lista = { ...Cenas.catalogo, ...Papel.catalogo }
window.nomes = Object.keys(lista)
window.imprimir = async (nome, esc = 1) => {
  await document.fonts.ready
  const c = await lista[nome](); if (c.W) { c.W = Math.round(c.W * esc); c.H = Math.round(c.H * esc); if (esc < 1 && c.tipo !== 'papel') { c.tinta = { ...c.tinta }; c.tinta.traco = (c.tinta.traco ?? PADRAO.traco) * Math.max(esc, .6); } }
  let px; if (c.obra) px = malha(c); else if (c.forma) px = escultura(c)
  else { const d = c.canvas.getContext('2d').getImageData(0, 0, c.canvas.width, c.canvas.height).data; c.W = c.canvas.width; c.H = c.canvas.height; px = new Uint8Array(d); for (let i = 0; i < px.length; i += 4) { const a = px[i + 3] / 255; px[i] *= a; px[i + 1] *= a; px[i + 2] *= a } }
  return { W: c.W, H: c.H, pasta: c.pasta, pontos: c.proj, d: b64(px) }
}
window.pronto = true
