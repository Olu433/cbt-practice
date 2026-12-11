import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// GitHub Pages serves the site from https://<user>.github.io/<repo>/.
// The app uses hash routing (#/dashboard) and relative paths, so './' works for any repo name.
// To pin an absolute base instead, build with: VITE_BASE=/<repo>/ npm run build
export default defineConfig({
  base: process.env.VITE_BASE || './',
  plugins: [react()],
  test: { environment: 'node' },
});
