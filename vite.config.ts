import { defineConfig } from 'vite';
import { tanstackStart } from '@tanstack/react-start/plugin/vite';
import viteReact from '@vitejs/plugin-react';
import viteTsConfigPaths from 'vite-tsconfig-paths';
import tailwindcss from '@tailwindcss/vite';
import { cloudflare } from '@cloudflare/vite-plugin';

const config = defineConfig({
  plugins: [
    // this is the plugin that enables path aliases
    viteTsConfigPaths({
      projects: ['./tsconfig.json'],
    }),
    tailwindcss(),
    tanstackStart(),
    viteReact(),
    cloudflare({
      viteEnvironment: { name: 'ssr' },
    }),
  ],
  publicDir: 'public',
  define: {
    // Define environment variables for client-side access
    // This ensures VITE_API_URL is available on the client
    // 'import.meta.env.VITE_API_URL': JSON.stringify(process.env.VITE_API_URL),
  },
});

export default config;
