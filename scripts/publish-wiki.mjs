#!/usr/bin/env node
'use strict'

// Publishes the deprecation notice in docs/wiki/ to the GitHub wiki.
//
// The real documentation lives in docs/guide/ and is published to
// https://minecraft-local-server-app.vercel.app/docs/ by scripts/build-docs.mjs.
// The wiki is kept only as a signpost, so this script mirrors docs/wiki/
// exactly: any page that is not in the source folder is deleted from the wiki.
//
// GitHub does not create the hidden <repo>.wiki.git repository until the first
// page is saved from the browser. If the clone fails with "Repository not
// found", open https://github.com/hugoaldaa/minecraft-local-server-app/wiki,
// create the first page (Home), save it and run this script again.

import { execFileSync } from 'node:child_process'
import { cpSync, existsSync, mkdtempSync, readdirSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const SOURCE = join(ROOT, 'docs', 'wiki')
const WIKI_REPO = 'https://github.com/hugoaldaa/minecraft-local-server-app.wiki.git'

function git(args, cwd) {
  execFileSync('git', args, { cwd, stdio: 'inherit' })
}

function clearWiki(workDir) {
  for (const entry of readdirSync(workDir)) {
    if (entry === '.git') continue
    rmSync(join(workDir, entry), { recursive: true, force: true })
  }
}

function main() {
  if (!existsSync(SOURCE)) {
    console.error(`Wiki source not found: ${SOURCE}`)
    return 1
  }

  const workDir = mkdtempSync(join(tmpdir(), 'mc-wiki-'))

  try {
    try {
      git(['clone', WIKI_REPO, workDir], ROOT)
    } catch {
      console.error('\nCould not clone the wiki repository.')
      console.error('GitHub only creates it after the first page is saved from the browser:')
      console.error('  1. Open https://github.com/hugoaldaa/minecraft-local-server-app/wiki')
      console.error('  2. Create the first page (Home) and save it.')
      console.error('  3. Run "npm run wiki:publish" again.')
      return 1
    }

    clearWiki(workDir)
    for (const file of readdirSync(SOURCE)) {
      cpSync(join(SOURCE, file), join(workDir, file))
    }

    git(['add', '-A'], workDir)

    const changes = execFileSync('git', ['status', '--porcelain'], {
      cwd: workDir,
      encoding: 'utf8'
    }).trim()
    if (!changes) {
      console.log('Wiki is already up to date.')
      return 0
    }

    git(['commit', '-m', 'Point the wiki to the documentation site'], workDir)

    try {
      git(['push'], workDir)
    } catch {
      console.error('\nPush failed. Check your GitHub credentials and try again.')
      return 1
    }

    console.log('Wiki published.')
    return 0
  } finally {
    rmSync(workDir, { recursive: true, force: true })
  }
}

process.exitCode = main()
