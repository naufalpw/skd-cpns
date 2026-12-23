import { defineConfig } from 'tsup';

export default defineConfig({
  entry: ['src/server.ts', 'src/vercel.ts'],
  format: ['esm'],
  outDir: 'dist',
  clean: true,
  noExternal: ['@skd/shared'],
});
