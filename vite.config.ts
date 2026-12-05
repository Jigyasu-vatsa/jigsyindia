import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'node:fs';
import path from 'node:path';
import { defineConfig, Plugin } from 'vite';
import { STATIC_ROUTES, renderStaticHtmlForRoute } from './src/utils/staticRoutes';

function jigsyStaticRoutesPlugin(basePath: string): Plugin {
  let outDirAbs = path.resolve(__dirname, 'dist');
  return {
    name: 'jigsy-static-routes-prerender',
    apply: 'build',
    configResolved(config) {
      outDirAbs = path.resolve(config.root, config.build.outDir);
    },
    closeBundle() {
      const rootIndexPath = path.join(outDirAbs, 'index.html');
      if (!fs.existsSync(rootIndexPath)) return;
      const baseHtml = fs.readFileSync(rootIndexPath, 'utf-8');

      for (const route of STATIC_ROUTES) {
        const renderedHtml = renderStaticHtmlForRoute(baseHtml, route, basePath);
        if (!route.dirPath) {
          fs.writeFileSync(rootIndexPath, renderedHtml, 'utf-8');
        } else {
          const targetDir = path.join(outDirAbs, route.dirPath);
          fs.mkdirSync(targetDir, { recursive: true });
          fs.writeFileSync(path.join(targetDir, 'index.html'), renderedHtml, 'utf-8');
        }
      }
    },
  };
}

export default defineConfig(() => {
  const basePath = process.env.VITE_BASE_PATH || '/';
  return {
    base: basePath,
    plugins: [react(), tailwindcss(), jigsyStaticRoutesPlugin(basePath)],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      allowedHosts: true as const,
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
    preview: {
      allowedHosts: true as const,
    },
  };
});
