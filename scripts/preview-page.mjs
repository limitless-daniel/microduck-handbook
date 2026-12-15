#!/usr/bin/env node
// Preview a single page in isolation while other pages are still being built.
// Usage: node scripts/preview-page.mjs SoftwarePage [outName]
import esbuild from 'esbuild'
import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { resolve, basename } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(fileURLToPath(new URL('..', import.meta.url)))
const pageFile = process.argv[2] || 'HomePage'
const name = process.argv[3] || pageFile
const pagePath = pageFile.endsWith('.jsx') ? pageFile : `${pageFile}.jsx`

const source = `
import '../styles/base.css'
import React from 'react'
import { createRoot } from 'react-dom/client'
import Page from './${pagePath}'
const root = document.getElementById('root')
createRoot(root).render(
  <React.StrictMode>
    <Page query={new URLSearchParams()} onNavigate={() => {}} />
  </React.StrictMode>,
)
`
try {
  const result = await esbuild.build({
    absWorkingDir: root,
    stdin: { contents: source, resolveDir: resolve(root, 'src/pages'), sourcefile: 'preview-entry.jsx', loader: 'jsx' },
    bundle: true,
    write: false,
    outdir: 'qa/preview-out',
    format: 'iife',
    platform: 'browser',
    target: ['chrome100', 'safari15', 'firefox100'],
    minify: false,
    jsx: 'automatic',
    loader: { '.js': 'jsx', '.jsx': 'jsx' },
    define: { 'process.env.NODE_ENV': '"production"' },
    logLevel: 'warning',
  })
  const files = result.outputFiles || []
  const js = files.find((f) => f.path.endsWith('.js'))?.text || ''
  const css = files.find((f) => f.path.endsWith('.css'))?.text || ''
  const html = `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width,initial-scale=1"/><title>preview · ${name}</title><style>${css}</style></head><body><div id="root"></div><script>${js.replace(/<\/script/gi, '<\\/script')}</script></body></html>`
  await mkdir(resolve(root, 'qa'), { recursive: true })
  const out = resolve(root, 'qa', `preview-${basename(name).replace(/\W+/g, '-')}.html`)
  await writeFile(out, html, 'utf8')
  console.log(`preview -> ${out}`)
} catch (error) {
  console.error('preview failed:', error.message || error)
  process.exit(1)
}
