import { defineConfig } from 'vite'; import react from '@vitejs/plugin-react';
import { existsSync } from 'node:fs';
/** The account API runs inside the dev server, so one command starts everything. */
const accounts = { name: 'accounts', async configureServer(s: any) { if (existsSync('.env')) process.loadEnvFile('.env'); const { createApi } = await import('./server/api.mjs' as string), api = createApi({ file: 'server/data/moctest.db' }); s.middlewares.use(async (req: any, res: any, next: any) => { if (!await api(req, res)) next(); }); } };
export default defineConfig({ plugins: [react(), accounts], worker: { format: 'es' }, server: { port: 5173, watch: { ignored: ['**/papers/**', '**/server/data/**'] }, fs: { deny: ['.env', '.env.*', '*.{crt,pem}', '**/.git/**', '**/server/data/**'] } }, build: { target: 'es2022', chunkSizeWarningLimit: 1500 } });

