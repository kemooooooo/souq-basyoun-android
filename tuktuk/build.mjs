import { build } from 'esbuild';
import { cpSync, mkdirSync, rmSync } from 'node:fs';

rmSync('dist', { recursive: true, force: true });
mkdirSync('dist', { recursive: true });

await build({
    entryPoints: ['src/main.tsx'],
    bundle: true,
    minify: true,
    charset: 'utf8',
    format: 'esm',
    target: ['es2020'],
    jsx: 'automatic',
    outfile: 'dist/app.js',
    define: { 'process.env.NODE_ENV': '"production"' },
});

await build({
    entryPoints: ['src/style.css'],
    bundle: true,
    minify: true,
    charset: 'utf8',
    outfile: 'dist/app.css',
});

cpSync('index.html', 'dist/index.html');
cpSync('public', 'dist', { recursive: true });
console.log('tuktuk built');
