import { useSyncExternalStore } from 'react'
const mq = matchMedia('(max-aspect-ratio: 86/100)')
// edição de bolso: a página vertical tem outros tempos de leitura
export const useBolso = () => useSyncExternalStore((f) => { mq.addEventListener('change', f); return () => mq.removeEventListener('change', f) }, () => mq.matches)
