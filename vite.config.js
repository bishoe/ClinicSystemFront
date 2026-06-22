/* eslint-disable prettier/prettier */
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import autoprefixer from 'autoprefixer'
import basicSsl from '@vitejs/plugin-basic-ssl'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

export default defineConfig(() => {
  return {
    base: './',
    build: {
      outDir: 'build',
    },
    css: {
      postcss: {
        plugins: [
          autoprefixer({}),
        ],
      },
    },
    plugins: [
 
      react({
   
        jsxRuntime: 'classic' 
      

      })
    ],  server: {
       port: 3000,
     https: false,  
   allowedHosts: ['policy-improving-bolt.ngrok-free.dev'],

    proxy: {
      '/api': {
        target: 'http://localhost:11787',
        changeOrigin: true,
      },
       '/attachments': {
    target: 'http://localhost:11787',
    changeOrigin: true,
  }
    }
  }
,
resolve: {
      alias: {
        'src': path.resolve(__dirname, 'src'),
        'components': path.resolve(__dirname, 'src/components'), // إضافة هذا السطر
        'assets': path.resolve(__dirname, 'src/assets'),         // اختصار مفيد إضافي
      },
      extensions: ['.mjs', '.js', '.ts', '.jsx', '.tsx', '.json', '.scss'],
    },
 
    // إزالة esbuild وoptimizeDeps المُعقدة
  }
})