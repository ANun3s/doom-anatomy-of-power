import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
export default defineConfig({ base: './', plugins: [react()], build: { target: 'es2022', assetsInlineLimit: 2048, chunkSizeWarningLimit: 900 }, test: { include: ['tests/**/*.test.ts'] } })
