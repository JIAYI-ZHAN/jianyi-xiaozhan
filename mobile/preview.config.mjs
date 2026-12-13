import { defineConfig } from 'vite';
export default defineConfig({build:{outDir:'dist/build/h5'}, preview:{proxy:{'/api':'http://127.0.0.1:3030','/media':'http://127.0.0.1:3030'}}});
