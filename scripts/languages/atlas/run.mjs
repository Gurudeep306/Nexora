/*
  Runs one atlas program the way verify.mjs checks it: in a fresh folder, with
  only the settings its runner (langs/<id>.mjs) names.
*/
import { spawn } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { TOOLS, homeOf } from './tools.mjs'

const TIMEOUT = 90_000

/** The machine's own settings must not leak into a program: only what a runner needs. */
export function envOf(id, runner) {
  const home = homeOf(id)
  const env = { PATH: [path.join(home, 'bin'), process.env.PATH].join(':'), HOME: path.join(TOOLS, '.home'), LANG: 'C.UTF-8', LC_ALL: 'C.UTF-8', TZ: 'Asia/Kolkata' }
  fs.mkdirSync(env.HOME, { recursive: true })
  for (const [k, v] of Object.entries(runner.env ?? {})) env[k] = v.replaceAll('{home}', home)
  return env
}

export function run([cmd, list], { cwd, env, home, input = '' }) {
  return new Promise((done) => {
    const p = spawn(cmd.replaceAll('{home}', home), list.map((a) => a.replaceAll('{home}', home)), { cwd, env, detached: true })
    let out = ''
    let err = ''
    let late = false
    const timer = setTimeout(() => {
      late = true
      process.kill(-p.pid, 'SIGKILL')
    }, TIMEOUT)
    // Whole characters, also when one is split between two pieces.
    p.stdout.setEncoding('utf8')
    p.stderr.setEncoding('utf8')
    p.stdout.on('data', (d) => (out += d))
    p.stderr.on('data', (d) => (err += d))
    p.stdin.on('error', () => undefined) // a program that never reads its input
    p.on('error', (e) => {
      clearTimeout(timer)
      done({ code: -1, out, err: `${cmd}: ${e.message}` })
    })
    p.on('close', (code) => {
      clearTimeout(timer)
      const clean = (s) => s.replaceAll(`${cwd}/`, '').replaceAll('\r\n', '\n')
      done({ code: late ? -1 : code, out: clean(out), err: late ? `still running after ${TIMEOUT / 1000}s` : clean(err) })
    })
    p.stdin.end(input)
  })
}

const tidy = (s) => s.replace(/^\n+|\n+$/g, '')

/**
 * Builds one stop's program once and runs it `times` times, each in a folder of
 * its own: what it printed each time, or what the compiler said.
 */
export async function runStop(id, runner, stop, times = 1) {
  const top = fs.mkdtempSync(path.join(fs.realpathSync(os.tmpdir()), `atlas-${id}-`))
  const at = (cwd) => ({ cwd, env: envOf(id, runner), home: homeOf(id) })
  const built = path.join(top, 'built')
  try {
    for (const f of [{ name: runner.file, code: stop.code }, ...(stop.files ?? [])]) {
      const to = path.join(built, f.name)
      fs.mkdirSync(path.dirname(to), { recursive: true })
      fs.writeFileSync(to, f.code + '\n')
    }
    // A warning is part of what the program says, so it can't go unnoticed.
    let said = ''
    for (const step of runner.build ?? []) {
      const b = await run(step, at(built))
      said += b.err + b.out
      if (b.code !== 0) return [{ code: b.code, out: '', err: (runner.tidy ?? ((s) => s))(tidy(said)) }]
    }
    const results = []
    for (let n = 1; n <= times; n++) {
      const cwd = path.join(top, `run-${n}`)
      fs.cpSync(built, cwd, { recursive: true })
      const r = await run(runner.run, { ...at(cwd), input: stop.in === undefined ? '' : stop.in + '\n' })
      results.push({ code: r.code, out: tidy(r.out), err: tidy(said + r.err) })
    }
    return runner.tidy ? results.map((r) => ({ ...r, out: runner.tidy(r.out), err: runner.tidy(r.err) })) : results
  } finally {
    fs.rmSync(top, { recursive: true, force: true })
  }
}
