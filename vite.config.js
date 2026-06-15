import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// base is '/stillo/' for the production build (served from
// https://<user>.github.io/stillo/), and '/' during local dev.
export default defineConfig(({ command }) => ({
  plugins: [react()],
  base: command === 'build' ? '/stillo/' : '/',
}))
