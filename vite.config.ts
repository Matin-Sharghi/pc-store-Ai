import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'

// CSP فقط در نسخه‌ی نهایی، چون حالت توسعه اسکریپت inline دارد
const csp: Plugin = {
  name: 'csp',
  apply: 'build',
  transformIndexHtml: () => [{
    tag: 'meta',
    attrs: { 'http-equiv': 'Content-Security-Policy', content: "default-src 'self'; object-src 'none'; base-uri 'none'" },
    injectTo: 'head-prepend',
  }],
}

export default defineConfig({ plugins: [react(), csp], server: { proxy: { '/api': 'http://localhost:3000' } } })
