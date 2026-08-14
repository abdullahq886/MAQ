import { defineConfig } from 'vite'
import { resolve } from 'path'

export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        checkout: resolve(__dirname, 'checkout.html'),
        howItWorks: resolve(__dirname, 'how-it-works.html'),
        categories: resolve(__dirname, 'categories.html'),
        builtFor: resolve(__dirname, 'built-for.html'),
        whySupersonakeSellers: resolve(__dirname, 'why-supersonake-sellers.html'),
      },
    },
  },
})
