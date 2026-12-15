#!/usr/bin/env node
// Builds a single self-contained dist/index.html (JS + CSS inlined).
// esbuild is used instead of Vite because the workspace lives on a UNC share,
// where Vite's entry resolution struggles; esbuild handles Windows paths cleanly.
import esbuild from 'esbuild'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(fileURLToPath(new URL('..', import.meta.url)))
const args = new Set(process.argv.slice(2))
const minify = !args.has('--no-minify')

const started = Date.now()
try {
  const result = await esbuild.build({
    absWorkingDir: root,
    entryPoints: ['src/main.jsx'],
    bundle: true,
    write: false,
    outdir: 'dist',
    format: 'iife',
    platform: 'browser',
    target: ['chrome100', 'safari15', 'firefox100'],
    minify,
    sourcemap: false,
    jsx: 'automatic',
    loader: { '.js': 'jsx', '.jsx': 'jsx' },
    define: { 'process.env.NODE_ENV': '"production"' },
    logLevel: 'warning',
  })

  const files = result.outputFiles || []
  const js = files.find((file) => file.path.endsWith('.js'))?.text || ''
  const css = files.find((file) => file.path.endsWith('.css'))?.text || ''
  if (!js) throw new Error('esbuild produced no JS bundle')

  let html = await readFile(resolve(root, 'index.html'), 'utf8')
  // IMPORTANT: use function replacers here. A string replacement would let
  // `$&`, `$1` etc. inside the minified bundle (e.g. a `$&` token) be
  // interpreted by String.replace, corrupting the inlined script.
  html = html.replace('<!-- INLINE_CSS -->', () => `<style>${css}</style>`)
  html = html.replace(
    '<!-- INLINE_JS -->',
    () => `<script>${js.replace(/<\/script/gi, '<\\/script')}</script>`,
  )

  await mkdir(resolve(root, 'dist'), { recursive: true })
  await writeFile(resolve(root, 'dist/index.html'), html, 'utf8')
  await writeFile(
    resolve(root, 'dist/build-info.json'),
    JSON.stringify(
      {
        builtAt: new Date().toISOString(),
        htmlBytes: Buffer.byteLength(html),
        jsBytes: Buffer.byteLength(js),
        cssBytes: Buffer.byteLength(css),
        minified: minify,
      },
      null,
      2,
    ),
  )
  console.log(
    `✓ dist/index.html 已生成（${(Buffer.byteLength(html) / 1024).toFixed(0)} KB，JS ${(Buffer.byteLength(js) / 1024).toFixed(0)} KB，CSS ${(Buffer.byteLength(css) / 1024).toFixed(0)} KB，${Date.now() - started} ms）`,
  )
} catch (error) {
  console.error('✗ 构建失败：', error.message || error)
  process.exit(1)
}
