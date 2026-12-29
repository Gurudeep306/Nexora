#!/usr/bin/env node
/*
  Writes client/src/learn/content/pages.gen.ts: the page ids of every written
  topic (DSA, programming languages, AI courses), read from the topics
  themselves. The course lists and the lesson sidebar count a topic's pages
  with it, so a page that was renamed or removed no longer counts as read.

    node scripts/learn/build-pages.mjs           # write the file
    node scripts/learn/build-pages.mjs --check   # exit 1 when it is out of date
*/
import fs from 'node:fs'
import path from 'node:path'
import { createRequire } from 'node:module'
import { fileURLToPath, pathToFileURL } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../client')
const OUT = path.join(root, 'src/learn/content/pages.gen.ts')
const vite = createRequire(path.join(root, 'package.json')).resolve('vite')
const { createServer } = await import(pathToFileURL(vite).href)
const server = await createServer({ root, configFile: path.join(root, 'vite.config.ts'), server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', logLevel: 'error' })
let out
try {
  const [{ DSA_TOPICS }, { PL_TOPICS }, { AI_TOPICS }] = await Promise.all(
    ['dsa/syllabus', 'languages/registry', 'ai/registry'].map((f) => server.ssrLoadModule(`/src/learn/content/${f}.ts`)),
  )
  const lines = []
  for (const t of [...DSA_TOPICS, ...PL_TOPICS, ...AI_TOPICS]) {
    if (!t.load) continue
    const { pages } = await t.load()
    lines.push(`  '${t.id}': '${pages.map((p) => p.id).join(' ')}',`)
  }
  out = `/* Made by scripts/learn/build-pages.mjs: do not edit. Page ids per written topic, in order. */\nexport const TOPIC_PAGES: Record<string, string> = {\n${lines.join('\n')}\n}\n`
} finally {
  await server.close()
}
if (process.argv.includes('--check')) {
  if (!fs.existsSync(OUT) || fs.readFileSync(OUT, 'utf8') !== out) {
    console.error('client/src/learn/content/pages.gen.ts is out of date: run node scripts/learn/build-pages.mjs')
    process.exit(1)
  }
} else {
  fs.writeFileSync(OUT, out)
  console.log(`pages.gen.ts: ${out.split('\n').length - 4} topics`)
}
