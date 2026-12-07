
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import legacy from '@vitejs/plugin-legacy';
import path from 'node:path';
import { readFileSync } from 'node:fs';
import { validateBuildIsolation } from './scripts/validate-build-isolation.mjs';

const pwaFiles = [
  'manifest.webmanifest',
  'sw.js',
  'konnekt.svg',
  'konnekt-192.png',
  'konnekt-512.png'
];

export default defineConfig(({ mode: buildMode }) => ({
  plugins: [
    react(),
    // Android8's original WebView predates Vite's modern-module baseline.
    // Retain the same app and self-host the official legacy loader/polyfills.
    ...(buildMode === 'staging' ? legacy({
      targets: ['Chrome >= 61'], modernTargets: ['Chrome >= 64'], modernPolyfills: true
    }) : []),
    {
      name: 'staging-url-api-compatibility',
      transform(code, id) {
        if (buildMode === 'staging' && id === path.resolve(process.cwd(), 'main.jsx')) {
          return { code: "import 'core-js/actual/url/parse';\n" + code, map: null };
        }
      }
    },
    {
      name: 'validate-konnekt-staging',
      config(_config, { mode }) {
        validateBuildIsolation({
          mode,
          target: process.env.KONNEKT_BUILD_TARGET,
          env: loadEnv(mode, process.cwd())
        });
      }
    },

    {
      name: 'copy-konnekt-pwa-assets',

      generateBundle() {
        for (const file of pwaFiles) {
          this.emitFile({
            type: 'asset',
            fileName: file,
            source: readFileSync(
              path.resolve(process.cwd(), file)
            )
          });
        }
      }
    }
  ],

  base: '/KONNEKT/',

  resolve: {
    alias: {
      'react-native': 'react-native-web'
    }
  },

  build: {
    outDir: 'dist',
    emptyOutDir: true
  }
}));
