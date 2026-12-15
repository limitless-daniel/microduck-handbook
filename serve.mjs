#!/usr/bin/env node
// Tiny zero-dependency static server for the built handbook.
// Usage: node serve.mjs [port]   (default 4173, bound to 127.0.0.1)
import { createServer } from 'node:http'
import { existsSync } from 'node:fs'
import { readFile, stat } from 'node:fs/promises'
import { join, extname, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const base = resolve(fileURLToPath(new URL('.', import.meta.url)))
// In the source repo the built site lives in dist/; in the deploy package the
// single-file site sits next to this script. Support both layouts.
const root = existsSync(join(base, 'index.html')) ? base : join(base, 'dist')
const port = Number(process.argv[2] || process.env.PORT || 4173)
const host = process.argv[3] || process.env.HOST || '127.0.0.1'

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8',
}

const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url, `http://${host}:${port}`)
    let pathname = decodeURIComponent(url.pathname)
    if (pathname === '/') pathname = '/index.html'
    const filePath = resolve(join(root, pathname))
    if (filePath !== root && !filePath.startsWith(root + sep)) {
      res.writeHead(403).end('Forbidden')
      return
    }
    let target = filePath
    const info = await stat(filePath).catch(() => null)
    if (info?.isDirectory()) target = join(filePath, 'index.html')
    const data = await readFile(target)
    const ext = extname(target).toLowerCase()
    res.writeHead(200, {
      'Content-Type': MIME[ext] || 'application/octet-stream',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
    })
    res.end(data)
  } catch {
    // Hash routing means every page lives in index.html.
    try {
      const html = await readFile(join(root, 'index.html'))
      res.writeHead(200, { 'Content-Type': MIME['.html'], 'Cache-Control': 'no-store' })
      res.end(html)
    } catch {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' })
      res.end('未找到 dist/index.html，请先运行 npm run build。')
    }
  }
})

server.listen(port, host, () => {
  const shown = host === '0.0.0.0' || host === '::' ? '127.0.0.1' : host
  console.log(`MicroDuck 手搓手册已启动： http://${shown}:${port}/`)
  if (host === '0.0.0.0' || host === '::') {
    console.log('已监听所有网卡：同一局域网的其他设备可用本机 IP 访问（注意防火墙）。')
  }
  console.log('按 Ctrl+C 停止。离线也可直接用浏览器打开 index.html。')
})

server.on('error', (error) => {
  if (error.code === 'EADDRINUSE') {
    console.error(`端口 ${port} 已被占用。换一个端口：node serve.mjs 4180`)
  } else {
    console.error('启动失败：', error.message)
  }
  process.exit(1)
})
