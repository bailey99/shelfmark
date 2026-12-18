// Builds index.html from src/shelfmark-source.html: bundles React, compiles Tailwind, inlines everything.
// Usage: npm install && npm run build
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import esbuild from 'esbuild';

const src = fs.readFileSync('src/shelfmark-source.html', 'utf8');
const pick = (re, what) => { const m = src.match(re); if (!m) throw new Error('Could not find ' + what); return m[1]; };
const css = pick(/<style>([\s\S]*?)<\/style>/, 'page CSS');
const jsx = pick(/<script type="text\/babel"[^>]*>([\s\S]*?)<\/script>/, 'app script');
const fontLinks = src.match(/<link[^>]+fonts\.(googleapis|gstatic)[^>]*>/g) || [];

fs.mkdirSync('.build', {recursive: true});
fs.writeFileSync('.build/app.jsx', "import React from 'react';\nimport ReactDOM from 'react-dom/client';\n" + jsx);
fs.writeFileSync('.build/tailwind.config.cjs', `module.exports={content:['./.build/app.jsx'],theme:{extend:{colors:{bg:'var(--bg)',surface:'var(--surface)',surface2:'var(--surface2)',line:'var(--line)',line2:'var(--line2)',fg:'var(--fg)',muted:'var(--muted)',accent:'var(--accent)',ink:'var(--ink)'}}}};`);
fs.writeFileSync('.build/in.css', '@tailwind base;@tailwind components;@tailwind utilities;');
execFileSync('npx', ['tailwindcss', '-c', '.build/tailwind.config.cjs', '-i', '.build/in.css', '-o', '.build/tw.css', '--minify'], {stdio: 'inherit'});

const out = await esbuild.build({
  entryPoints: ['.build/app.jsx'], bundle: true, minify: true, format: 'iife', write: false,
  loader: {'.jsx': 'jsx'}, define: {'process.env.NODE_ENV': '"production"'}, target: ['safari15'],
});
const js = out.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
const tw = fs.readFileSync('.build/tw.css', 'utf8');

const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="color-scheme" content="dark"><meta name="theme-color" content="#000000">
<meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black"><meta name="apple-mobile-web-app-title" content="Shelfmark">
<title>Shelfmark</title>
<link rel="manifest" href="manifest.webmanifest">
<link rel="apple-touch-icon" href="apple-touch-icon.png">
<link rel="icon" type="image/png" sizes="192x192" href="icon-192.png">
${fontLinks.join('\n')}
<style>${tw}</style>
<style>${css}</style>
</head><body>
<div id="root"><p style="padding:24px;color:#a2a2aa;font-family:system-ui,sans-serif">Loading your library…</p></div>
<script>${js}</script>
<script>if('serviceWorker' in navigator&&(location.protocol==='https:'||location.hostname==='localhost')){window.addEventListener('load',function(){navigator.serviceWorker.register('sw.js').catch(function(){})})}</script>
</body></html>
`;
fs.writeFileSync('index.html', html);
console.log('index.html', (html.length / 1024).toFixed(0) + ' KB');
