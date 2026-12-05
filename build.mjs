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
    alias: { '@instinct/files': './src/instinct.tsx' },
    outfile: 'dist/app.js',
    loader: { '.png': 'file', '.jpg': 'file', '.webp': 'file' },
    define: { 'process.env.NODE_ENV': '"production"' },
});

cpSync('index.html', 'dist/index.html');
cpSync('public', 'dist', { recursive: true });
console.log('built dist/');
