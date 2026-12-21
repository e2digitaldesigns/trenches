import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// Relative paths, so the build works from any folder of a static host such as S3.
export default defineConfig({ base: './', plugins: [react()] });
