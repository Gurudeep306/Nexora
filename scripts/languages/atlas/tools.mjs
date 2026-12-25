/*
  The real compilers and interpreters behind the syntax atlas, each at a pinned
  version, in one folder outside the repo (ATLAS_TOOLS, else ~/.cache/nexora-atlas).

    node scripts/languages/atlas/tools.mjs ruby lua     # install these
    node scripts/languages/atlas/tools.mjs              # install every atlas language

  How a language is installed is written in its own file, langs/<id>.mjs:

    install: {
      conda: ['ruby=3.4.8'],                   // conda-forge, in a folder of its own
      get: [{ url, sha256, to: 'x.jar' }],     // a download; .zip and .tar.gz are unpacked
      apt: ['gobjc'],                          // Ubuntu packages (uses sudo when it isn't root)
    }

  A language that only runs on a Mac says `on: 'darwin'` and uses what is there.

  Nothing is downloaded twice: a language is installed again only when its
  `install` changes.
*/
import { spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
export const TOOLS = process.env.ATLAS_TOOLS || path.join(os.homedir(), '.cache', 'nexora-atlas')
export const homeOf = (id) => path.join(TOOLS, id)

/** False for a language that needs another system than this one. */
export const runsHere = (runner) => (runner.on ?? 'linux') === process.platform

/** Every language with a runner: its id → what langs/<id>.mjs says. */
export async function runners() {
  const all = {}
  for (const f of fs.readdirSync(path.join(here, 'langs')).filter((x) => x.endsWith('.mjs')).sort())
    all[f.slice(0, -4)] = (await import(pathToFileURL(path.join(here, 'langs', f)).href)).default
  return all
}

const CONDA = 'https://conda.anaconda.org/conda-forge/linux-64/micromamba-2.9.0-0.tar.bz2'
const CONDA_SHA = '8761c382127e6363bd9e0a2451aa3ef90d071a79133f736e2f759a3bf13040dd'

function sh(cmd, args, opts = {}) {
  const r = spawnSync(cmd, args, { encoding: 'utf8', maxBuffer: 1 << 28, ...opts })
  if (r.error) throw new Error(`${cmd}: ${r.error.message}`)
  if (r.status !== 0) throw new Error(`${cmd} ${args.join(' ')}\n${(r.stderr || r.stdout).slice(-3000)}`)
  return r.stdout
}

/** Downloads one file and refuses it when it isn't the file we pinned. */
function fetchFile(url, sha256, to) {
  fs.mkdirSync(path.dirname(to), { recursive: true })
  sh('curl', ['-fsSL', '--retry', '4', '--retry-all-errors', '-o', to, url])
  const got = createHash('sha256').update(fs.readFileSync(to)).digest('hex')
  if (got !== sha256) throw new Error(`${url}\n  is not the pinned file: sha256 ${got}`)
}

function micromamba() {
  const dir = path.join(TOOLS, '.micromamba')
  const bin = path.join(dir, 'bin', 'micromamba')
  if (!fs.existsSync(bin)) {
    fetchFile(CONDA, CONDA_SHA, path.join(dir, 'm.tar.bz2'))
    sh('tar', ['-xjf', 'm.tar.bz2'], { cwd: dir })
  }
  return bin
}

/** Whether every one of these Ubuntu packages is installed on this machine. */
const hasPackages = (names) => {
  const r = spawnSync('dpkg-query', ['-W', '-f=${db:Status-Status}\\n', ...names], { encoding: 'utf8' })
  return r.status === 0 && r.stdout.trim().split('\n').every((s) => s === 'installed')
}

export function install(id, runner) {
  if (!runsHere(runner)) throw new Error(`${id} needs ${runner.on}, this is ${process.platform}`)
  const home = homeOf(id)
  const want = JSON.stringify(runner.install ?? {})
  const mark = path.join(home, '.installed')
  const { conda, get = [], apt } = runner.install ?? {}
  // CI keeps this folder between runs, but Ubuntu packages live outside it: ask the system itself.
  if (fs.existsSync(mark) && fs.readFileSync(mark, 'utf8') === want && (!apt || hasPackages(apt))) return false
  if (apt) {
    const env = { ...process.env, DEBIAN_FRONTEND: 'noninteractive' }
    const [cmd, pre] = process.getuid?.() === 0 ? ['apt-get', []] : ['sudo', ['-E', 'apt-get']]
    sh(cmd, [...pre, 'update'], { env })
    sh(cmd, [...pre, 'install', '-y', '--no-install-recommends', ...apt], { env })
  }
  fs.rmSync(home, { recursive: true, force: true })
  fs.mkdirSync(home, { recursive: true })
  if (conda)
    sh(micromamba(), ['create', '-y', '-q', '--no-rc', '-r', path.join(TOOLS, '.micromamba'), '-p', home, '--override-channels', '-c', 'conda-forge', ...conda])
  for (const g of get) {
    const to = path.join(home, g.to ?? path.basename(g.url))
    fetchFile(g.url, g.sha256, to)
    if (/\.zip$/.test(to)) sh('unzip', ['-q', to], { cwd: home })
    else if (/\.(tar\.gz|tgz|tar\.xz)$/.test(to)) sh('tar', ['-xf', to], { cwd: home })
    else continue
    fs.rmSync(to)
  }
  fs.writeFileSync(mark, want)
  return true
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const all = await runners()
  const ids = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(all).filter((id) => runsHere(all[id]))
  for (const id of ids) {
    if (!all[id]) throw new Error(`no scripts/languages/atlas/langs/${id}.mjs`)
    const t = Date.now()
    console.log(install(id, all[id]) ? `${id}: installed in ${Math.round((Date.now() - t) / 1000)}s` : `${id}: already here`)
  }
}
