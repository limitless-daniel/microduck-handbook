#!/usr/bin/env node
// Manual cloud sync: rebuild the single-file site and force-push it to the
// `gh-pages` branch. GitHub Pages serves that branch at:
//   https://limitless-daniel.github.io/microduck-handbook/
//
// Usage: npm run deploy
// Override the target repo with DEPLOY_REMOTE if you fork this project:
//   DEPLOY_REMOTE=git@github.com:you/your-repo.git npm run deploy
import { execFileSync, execSync } from 'node:child_process'
import { cp, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(fileURLToPath(new URL('..', import.meta.url)))

function detectRemote() {
  if (process.env.DEPLOY_REMOTE) return process.env.DEPLOY_REMOTE
  try {
    const origin = execFileSync('git', ['remote', 'get-url', 'origin'], {
      cwd: root,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim()
    if (origin) return origin
  } catch {
    /* not a git checkout or no origin configured */
  }
  return 'git@github.com:limitless-daniel/microduck-handbook.git'
}

const remote = detectRemote()
const siteUrl =
  process.env.DEPLOY_URL ||
  (remote.includes('limitless-daniel/microduck-handbook')
    ? 'https://limitless-daniel.github.io/microduck-handbook/'
    : 'GitHub Pages 项目地址（https://<user>.github.io/<repo>/）')

const run = (cmd, args, options = {}) =>
  execFileSync(cmd, args, { stdio: 'inherit', cwd: options.cwd || root, env: process.env })

console.log('→ 构建单文件站点…')
execSync('npm run build', { cwd: root, stdio: 'inherit', env: process.env })

const work = await mkdtemp(join(tmpdir(), 'microduck-gh-pages-'))
try {
  await cp(join(root, 'dist', 'index.html'), join(work, 'index.html'))
  await writeFile(join(work, '.nojekyll'), '')
  run('git', ['init', '-b', 'gh-pages'], { cwd: work })
  run('git', ['config', 'user.name', 'microduck-deploy'], { cwd: work })
  run('git', ['config', 'user.email', 'microduck-deploy@users.noreply.github.com'], { cwd: work })
  run('git', ['add', '-A'], { cwd: work })
  const stamp = new Date().toISOString().replace('T', ' ').slice(0, 16)
  run('git', ['commit', '-m', `deploy: ${stamp} UTC`], { cwd: work })
  console.log(`→ 推送 gh-pages 到 ${remote} …`)
  run('git', ['push', '--force', remote, 'HEAD:gh-pages'], { cwd: work })
  console.log(`✓ 已发布：${siteUrl}`)
  console.log('  GitHub Pages 通常需要 30–90 秒完成刷新；可稍后强制刷新页面。')
} finally {
  await rm(work, { recursive: true, force: true })
}
