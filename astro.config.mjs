// @ts-check
import { defineConfig } from 'astro/config';

// https://astro.build/config
export default defineConfig({
  site: 'https://richardcastiblanco.xyz',
  build: {
    // Inserta en línea el CSS pequeño para evitar peticiones que bloquean el render
    inlineStylesheets: 'auto',
  },
  prefetch: true,
});
