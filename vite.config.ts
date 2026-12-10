import preact from '@preact/preset-vite'
import { defineConfig } from 'vite'
import { fileURLToPath, URL } from 'node:url'

// https://vite.dev/config/
export default defineConfig({
  appType: 'mpa',
  plugins: [preact()],
  build: {
    rollupOptions: {
      input: {
        index: fileURLToPath(new URL('./index.html', import.meta.url)),
        satisfaccion: fileURLToPath(
          new URL('./satisfaccion/index.html', import.meta.url),
        ),
        sucursales: fileURLToPath(new URL('./sucursales/index.html', import.meta.url)),
        pedido: fileURLToPath(new URL('./pedido/index.html', import.meta.url)),
        acceso: fileURLToPath(new URL('./acceso/index.html', import.meta.url)),
      },
    },
  },
})