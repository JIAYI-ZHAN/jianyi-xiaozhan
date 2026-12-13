import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
const proxy = { '/api': 'http://127.0.0.1:3030', '/media': 'http://127.0.0.1:3030' };
export default defineConfig({ plugins: [vue()], server: { proxy }, preview: { proxy } });
