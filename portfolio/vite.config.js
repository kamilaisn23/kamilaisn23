import { defineConfig } from 'vite';
import { fileURLToPath } from 'node:url';
export default defineConfig({
 root: fileURLToPath(new URL('.', import.meta.url)),
 base: './',
 publicDir: fileURLToPath(new URL('../assets', import.meta.url)),
 build: { outDir: fileURLToPath(new URL('../docs', import.meta.url)), emptyOutDir: true },
});
