#!/usr/bin/env node
// Build a portable deployment package under release/:
//   release/microduck-handbook-v<version>-deploy.zip   (site + source + docs)
//   release/microduck-handbook-v<version>-deploy.tar.gz
//   release/microduck-handbook-v<version>-site-only.zip (built site only)
//   release/microduck-handbook-v<version>/              (unpacked copy)
//   release/site-only/microduck-handbook-site-v<version>/
//
// Usage: npm run package
import { execFileSync, execSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync } from 'node:fs'
import {
  copyFile,
  cp,
  mkdir,
  readFile,
  readdir,
  rm,
  stat,
  writeFile,
} from 'node:fs/promises'
import { join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(fileURLToPath(new URL('..', import.meta.url)))
const pkg = JSON.parse(await readFile(join(root, 'package.json'), 'utf8'))
const version = pkg.version || '1.0.0'
const folder = `microduck-handbook-v${version}`
const siteFolder = `microduck-handbook-site-v${version}`
const releaseDir = join(root, 'release')
const stage = join(releaseDir, folder)
const siteOnlyStage = join(releaseDir, 'site-only', siteFolder)

async function copyFileTo(from, to) {
  await mkdir(resolve(to, '..'), { recursive: true })
  await copyFile(from, to)
}

async function copyDirIfExists(relDir, destDir) {
  const from = join(root, relDir)
  if (!existsSync(from)) return
  await cp(from, destDir, { recursive: true })
}

async function walk(dir) {
  const out = []
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name)
    if (entry.isDirectory()) out.push(...(await walk(full)))
    else if (entry.isFile()) out.push(full)
  }
  return out
}

async function writeChecksums(dir) {
  const files = (await walk(dir))
    .filter((file) => !file.endsWith('SHA256SUMS.txt'))
    .sort()
  const lines = []
  for (const file of files) {
    const hash = createHash('sha256')
      .update(await readFile(file))
      .digest('hex')
    lines.push(`${hash}  ${relative(dir, file).replace(/\\/g, '/')}`)
  }
  await writeFile(join(dir, 'SHA256SUMS.txt'), `${lines.join('\n')}\n`, 'utf8')
  return lines.length
}

console.log('→ 构建站点…')
execSync('npm run build', { cwd: root, stdio: 'inherit', env: process.env })

await rm(stage, { recursive: true, force: true })
await rm(siteOnlyStage, { recursive: true, force: true })
await mkdir(join(stage, 'site'), { recursive: true })
await mkdir(join(stage, 'source'), { recursive: true })

/* ---------- 1. built site + run scripts ---------- */
await copyFileTo(join(root, 'dist', 'index.html'), join(stage, 'site', 'index.html'))
await copyFileTo(join(root, 'serve.mjs'), join(stage, 'site', 'serve.mjs'))
for (const name of ['start.cmd', 'start.sh', 'serve.py']) {
  await copyFileTo(join(root, 'packaging', 'site', name), join(stage, 'site', name))
}
await writeFile(join(stage, 'site', '.nojekyll'), '')
console.log(`  site/index.html (${((await stat(join(stage, 'site', 'index.html'))).size / 1024).toFixed(0)} KB)`)

/* ---------- 2. top-level docs ---------- */
for (const name of ['START-HERE.md', 'DEPLOY.md']) {
  await copyFileTo(join(root, 'packaging', name), join(stage, name))
}

/* ---------- 3. source ---------- */
const sourceFiles = [
  'package.json',
  'package-lock.json',
  'index.html',
  'README.md',
  'NOTICE.md',
  'serve.mjs',
  'start.cmd',
  '.gitignore',
  '.gitattributes',
]
for (const file of sourceFiles) {
  const from = join(root, file)
  if (existsSync(from)) await copyFileTo(from, join(stage, 'source', file))
}
for (const dir of ['src', 'scripts', 'tests', 'research', '.github', 'packaging']) {
  await copyDirIfExists(dir, join(stage, 'source', dir))
}
// Selective QA evidence (no bulky screenshots — those stay in the workspace).
await mkdir(join(stage, 'source', 'qa'), { recursive: true })
const qaRoot = join(root, 'qa')
if (existsSync(qaRoot)) {
  for (const entry of await readdir(qaRoot, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (entry.name === 'verify-data') {
        await cp(join(qaRoot, entry.name), join(stage, 'source', 'qa', entry.name), {
          recursive: true,
        })
      }
      continue
    }
    const name = entry.name
    const keep =
      name === 'verification-report.md' ||
      name === 'art-handoff.md' ||
      name.endsWith('-qa.mjs') ||
      name === 'wiring-mobile-check.mjs' ||
      name.startsWith('art-favicon-') && !name.endsWith('.html') && !name.endsWith('.png')
    if (keep) await copyFileTo(join(qaRoot, name), join(stage, 'source', 'qa', name))
  }
}

/* ---------- 4. site-only variant ---------- */
await mkdir(siteOnlyStage, { recursive: true })
for (const entry of await readdir(join(stage, 'site'))) {
  await copyFileTo(join(stage, 'site', entry), join(siteOnlyStage, entry))
}
await copyFileTo(join(stage, 'START-HERE.md'), join(siteOnlyStage, 'README.md'))
await copyFileTo(join(stage, 'DEPLOY.md'), join(siteOnlyStage, 'DEPLOY.md'))

/* ---------- 5. checksums ---------- */
const deployCount = await writeChecksums(stage)
const siteCount = await writeChecksums(siteOnlyStage)
console.log(`  checksums: deploy ${deployCount} files, site-only ${siteCount} files`)

/* ---------- 6. archives ---------- */
const tar = process.platform === 'win32' ? 'tar.exe' : 'tar'
function archive(args) {
  try {
    execFileSync(tar, args, { stdio: 'inherit', cwd: releaseDir })
  } catch (error) {
    console.warn(`  tar failed (${error.message}); leaving folder ${folder}`)
  }
}
console.log('→ 生成压缩包…')
archive(['-a', '-c', '-f', `${folder}-deploy.zip`, folder])
archive(['-czf', `${folder}-deploy.tar.gz`, folder])
archive(['-a', '-c', '-f', `${folder}-site-only.zip`, '-C', 'site-only', siteFolder])

// Archive checksums (top-level release/SHA256SUMS.txt)
const archiveNames = [
  `${folder}-deploy.zip`,
  `${folder}-deploy.tar.gz`,
  `${folder}-site-only.zip`,
].filter((name) => existsSync(join(releaseDir, name)))
const sums = []
for (const name of archiveNames) {
  const hash = createHash('sha256')
    .update(await readFile(join(releaseDir, name)))
    .digest('hex')
  const mb = ((await stat(join(releaseDir, name))).size / 1024 / 1024).toFixed(2)
  sums.push(`${hash}  ${name}`)
  console.log(`  ${name}  (${mb} MB)`)
}
await writeFile(join(releaseDir, 'SHA256SUMS.txt'), `${sums.join('\n')}\n`, 'utf8')

console.log(`\n✓ 打包完成：${stage}`)
console.log(`  解压后发送：release/${folder}-deploy.zip`)
console.log(`  仅站点（最小）：release/${folder}-site-only.zip`)
