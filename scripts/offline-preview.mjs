// Reuse the actual React view with no hosting, external assets or database connection.
import { build } from 'esbuild';
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const output = process.argv[2];
if (!output?.endsWith('.html')) throw new Error('Choose a private output path ending in .html');
const compiled = await build({
  stdin: {
    contents: `
      import { createRoot } from 'react-dom/client';
      import { WaitlistPage } from './src/components/waitlist/WaitlistPage';
      import '@fontsource-variable/dm-sans';
      import '@fontsource/dm-serif-display/latin-400.css';
      import '@fontsource/dm-serif-display/latin-400-italic.css';
      import './src/styles/globals.css';
      import poster from './public/images/photos/hero-lavender-poster.jpg';
      import film from './public/images/video/hero-lavender.mp4';
      createRoot(document.getElementById('root')).render(
        <WaitlistPage collecting={false} preview media={{poster, film}} />
      );
    `,
    loader: 'tsx', resolveDir: process.cwd(),
  },
  outdir: 'out', write: false, bundle: true, minify: true, jsx: 'automatic',
  loader: { '.woff2': 'dataurl', '.woff': 'dataurl', '.jpg': 'dataurl', '.mp4': 'dataurl' },
  define: { 'process.env.NODE_ENV': '"production"' },
  plugins: [{
    name: 'local-photos',
    setup(builder) {
      builder.onResolve({ filter: /^\/images\// }, args => ({ path: resolve('public', args.path.slice(1)) }));
    },
  }],
});
const part = ext => compiled.outputFiles.find(o => o.path.endsWith(ext)).text;
const icon = readFileSync('public/icon.svg').toString('base64');
const doc = `<!doctype html><html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex,nofollow">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; connect-src 'none'; form-action 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; font-src data:; media-src data:; img-src data:; base-uri 'none'">
<title>Ketcare | Private waitlist preview</title>
<link rel="icon" href="data:image/svg+xml;base64,${icon}"><style>${part('.css')}</style>
</head><body><div id="root"></div><noscript>Ketcare hasn’t launched yet. Enable JavaScript for the private preview.</noscript>
<script>${part('.js').replace(/<\/script/gi, '<\\/script')}</script></body></html>`;
writeFileSync(output, doc, { mode: 0o600 });
console.log('Offline preview written.', Buffer.byteLength(doc), 'bytes');
