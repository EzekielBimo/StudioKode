import { defineConfig } from 'vite';
import laravel from 'laravel-vite-plugin';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';

export default defineConfig({
    server: {
        host: '127.0.0.1',
        port: 5173,
        strictPort: true,
        cors: true,
        watch: {
            usePolling: true,
        },
        hmr: {
            host: '127.0.0.1',
        },
    },
    plugins: [
        laravel({
            input: ['resources/css/app.css', 'resources/js/app.jsx'],
            refresh: true,
        }),
        react(),
        {
            name: 'keep-hot-file',
            configureServer(server) {
                const hotPath = path.resolve(__dirname, 'public/hot');
                const writeHot = () => {
                    try {
                        fs.writeFileSync(hotPath, 'http://127.0.0.1:5173');
                    } catch (e) {}
                };
                writeHot();
                server.middlewares.use((req, res, next) => {
                    if (!fs.existsSync(hotPath)) {
                        writeHot();
                    }
                    next();
                });
            },
        },
    ],
    build: {
        chunkSizeWarningLimit: 600,
        sourcemap: false,
        rollupOptions: {
            output: {
                manualChunks(id) {
                    if (id.includes('node_modules')) {
                        const normalizedId = id.replace(/\\/g, '/');
                        if (
                            normalizedId.includes('/node_modules/react/') ||
                            normalizedId.includes('/node_modules/react-dom/') ||
                            normalizedId.includes('/node_modules/scheduler/')
                        ) {
                            return 'vendor-react';
                        }
                        if (normalizedId.includes('/node_modules/@inertiajs/')) {
                            return 'vendor-inertia';
                        }
                        if (
                            normalizedId.includes('/node_modules/framer-motion/') ||
                            normalizedId.includes('/node_modules/motion-dom/') ||
                            normalizedId.includes('/node_modules/motion-utils/')
                        ) {
                            return 'vendor-motion';
                        }
                        if (normalizedId.includes('/node_modules/lucide-react/')) {
                            return 'vendor-lucide';
                        }
                    }
                },
            },
        },
    },
});
