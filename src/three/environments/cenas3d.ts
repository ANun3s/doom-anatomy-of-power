import type { OpPalco } from '../palco'
// Assinatura de luz de cada ambiente
export const CENAS3D: Record<string, OpPalco> = {
  // luz lateral dura, meia face na sombra
  mascara: { modelo: 'mascara', luz: [-.75, .62, .55], amb: .08, forca: .92, reb: .17, preto: .17, ref: 9, passo: 8, traco: 2 },
  // contraluz dos vitrais: luz alta à esquerda, sombras longas dos pilares
  salao: { modelo: 'salao', luz: [-2.3, 7.9, 4.4], ponto: true, pontoAlvo: [.6, 1.5, -5], pontoFov: 130, amb: .13, forca: .98, reb: .12, preto: .16, ref: 9, passo: 7.5, traco: 1.8, texe: .9, queda: 15, vento: [.012, 0] },
  // luz rasante de poente, vale submerso em névoa
  latveria: {
    modelo: 'latveria', luz: [-.75, .55, .5], pontoAlvo: [0, 4, 18], raioLuz: 52, amb: .12, forca: .85, reb: .12, preto: .17, ref: 40, passo: 7.5, traco: 1.7, texe: 2.1, nevoa: .85, nevoa0: 55,
    extra: `{float b=vn(vP.xz*.07+vec2(uTempo*.05,0.))*2.6+vn(vP.xz*.23-uTempo*.04)*1.1;nv=max(nv,smoothstep(.55,-.35,vP.y+4.6-b)*smoothstep(26.,44.,vD)*.95);}`,
  },
  // clarão do reator ao fundo e luz de bancada à esquerda
  laboratorio: { modelo: 'laboratorio', luz: [-5.5, 9.5, 9.5], ponto: true, pontoAlvo: [.8, 2.4, -3], pontoFov: 120, amb: .11, forca: 1.1, reb: .11, preto: .17, ref: 14, passo: 7.5, traco: 1.8, texe: 1.1, queda: 15,
    // vidro soprado: só o contorno e um reflexo; deixa ver o líquido
    recorte: `if(m==18){float q=abs(dot(g,v)),b=dot(g,normalize(vec3(-.62,.30,.72)));if(q>.40&&(b<.90||b>.955))discard;}` },
  manopla: { modelo: 'manopla', luz: [-.75, .62, .55], amb: .08, forca: .92, reb: .17, preto: .17, ref: 9, passo: 8, traco: 2 },
  revista: { modelo: 'revista', impressa: true, luz: [-.6, .55, .9], amb: .14, forca: .9, preto: .15, ref: 3.4, passo: 7, traco: 1.9, texe: 1 },
}
