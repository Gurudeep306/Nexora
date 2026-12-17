#!/usr/bin/env node
/**
 * Render the email templates (src/emails/templates.mjs, React Email) to src/emails/rendered/<Name>.html
 * and <Name>.txt with their {{tokens}} left in, for src/email.js to fill. Commit the output.
 *   node scripts/emails/build.mjs          write the files
 *   node scripts/emails/build.mjs --check  fail if they are out of date (tests/emails.test.js)
 */
import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createElement } from 'react'
import { render } from '@react-email/render'
import { TEMPLATES } from '../../src/emails/templates.mjs'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..')
const OUT = join(ROOT, 'src', 'emails', 'rendered')
const check = process.argv.includes('--check')
mkdirSync(OUT, { recursive: true })

let stale = 0
for (const [name, T] of Object.entries(TEMPLATES)) {
  const html = await render(createElement(T), { pretty: false })
  const text = await render(createElement(T), { plainText: true })
  for (const [file, body] of [[`${name}.html`, html], [`${name}.txt`, `${text.trim()}\n`]]) {
    const path = join(OUT, file)
    if (check) {
      if (!existsSync(path) || readFileSync(path, 'utf8') !== body) {
        console.error(`out of date: src/emails/rendered/${file}`)
        stale++
      }
    } else writeFileSync(path, body)
  }
}
if (check && stale) process.exit(1)
console.log(check ? 'emails up to date' : `wrote ${Object.keys(TEMPLATES).length * 2} files to src/emails/rendered`)
