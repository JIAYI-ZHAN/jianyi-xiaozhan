import { defineConfig } from 'vite';
import uni from '@dcloudio/vite-plugin-uni';
export default defineConfig({ plugins:[uni()], server:{proxy:{'/api':'http://127.0.0.1:3030','/media':'http://127.0.0.1:3030'}}, build:{minify:'esbuild'} });
