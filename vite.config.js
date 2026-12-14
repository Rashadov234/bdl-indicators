import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  // Bundle the data files as JSON.parse("...") strings: browsers parse that much
  // faster than the same data written as JavaScript objects.
  json: { stringify: true },
});
