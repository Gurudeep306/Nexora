/*
  A public GitHub project, read in the browser (RISKS.md R24, CONTRACTS.md C7).

  The server only passes GitHub's archive through (GET /api/engineering/repo,
  never stored). Here the browser counts the bytes itself, because GitHub
  builds archives as it sends them, usually without a size: past 20 MB, or
  20 s after the request began, the read stops and says so in the same
  words as the server would. The archive is unpacked as it arrives
  (DecompressionStream, then modern-tar's decoder, MIT), with a second limit
  on the unpacked size so a small archive cannot grow without end; only
  source files the map reads (JavaScript, TypeScript, Python) are kept, at
  most MAX_FILES of them, each at most MAX_FILE_BYTES, outside folders of
  installed or built code.
*/
import { unpackTar } from '../../adapters/tar.ts'

export const REPO_MAX_BYTES = 20 * 1024 * 1024
export const REPO_MAX_MS = 20_000
export const UNPACKED_MAX_BYTES = 120 * 1024 * 1024
export const MAX_FILES = 400
export const MAX_FILE_BYTES = 256 * 1024

export type RepoProblem = 'address' | 'missing' | 'too-big' | 'slow' | 'unreachable' | 'share' | 'busy' | 'signin' | 'none'

export class RepoError extends Error {
  readonly problem: RepoProblem
  constructor(problem: RepoProblem) {
    super(`eng.ui.map.repo.${problem}`)
    this.problem = problem
  }
}

const SOURCE = /\.(?:m?js|cjs|jsx|ts|tsx|mts|cts|py)$/
const SKIP_DIRS = /(?:^|\/)(?:node_modules|dist|build|out|coverage|vendor|\.git|\.next|__pycache__|venv|\.venv|site-packages)\//
const isSource = (path: string) => SOURCE.test(path) && !path.endsWith('.d.ts') && !SKIP_DIRS.test(path)

/** A stream that passes bytes on and stops with `problem` once more than `max` have passed. */
function counter(max: number, problem: RepoProblem, seen: { n: number }) {
  return new TransformStream<Uint8Array, Uint8Array>({
    transform(chunk, ctl) {
      seen.n += chunk.byteLength
      if (seen.n > max) ctl.error(new RepoError(problem))
      else ctl.enqueue(chunk)
    },
  })
}

export interface RepoFiles {
  files: Record<string, string>
  /** source files left out (over MAX_FILES, or bigger than MAX_FILE_BYTES) */
  skipped: number
}

/** Fetch a public project's source files through the server, within R24's limits. */
export async function fetchRepo(url: string, o: { fetchImpl?: typeof fetch; endpoint?: string; maxBytes?: number; maxMs?: number } = {}): Promise<RepoFiles> {
  const fetchImpl = o.fetchImpl ?? fetch
  const maxBytes = o.maxBytes ?? REPO_MAX_BYTES
  const maxMs = o.maxMs ?? REPO_MAX_MS
  const ctl = new AbortController()
  let late = false
  const timer = setTimeout(() => {
    late = true
    ctl.abort()
  }, maxMs)
  const seen = { n: 0 }
  try {
    let res: Response
    try {
      res = await fetchImpl(`${o.endpoint ?? '/api/engineering/repo'}?url=${encodeURIComponent(url)}`, { signal: ctl.signal, credentials: 'same-origin' })
    } catch {
      throw new RepoError(late ? 'slow' : 'unreachable')
    }
    if (!res.ok) {
      let key = ''
      try {
        key = String(((await res.json()) as { error?: unknown }).error ?? '')
      } catch {}
      const named = /^eng\.ui\.map\.repo\.([a-z-]+)$/.exec(key)?.[1] as RepoProblem | undefined
      throw new RepoError(named ?? (res.status === 401 ? 'signin' : res.status === 429 ? 'busy' : res.status === 404 ? 'missing' : 'unreachable'))
    }
    if (!res.body) throw new RepoError('unreachable')
    const unpacked = { n: 0 }
    const stream = res.body.pipeThrough(counter(maxBytes, 'too-big', seen)).pipeThrough(new DecompressionStream('gzip') as unknown as ReadableWritablePair<Uint8Array, Uint8Array>).pipeThrough(counter(UNPACKED_MAX_BYTES, 'too-big', unpacked))
    let entries: Awaited<ReturnType<typeof unpackTar>>
    try {
      entries = await unpackTar(stream, { strip: 1, filter: (h) => h.type === 'file' && isSource(h.name) })
    } catch (e) {
      if (e instanceof RepoError) throw e
      // A cut archive: the server stopped it at a limit, or the time ran out here.
      throw new RepoError(seen.n >= maxBytes ? 'too-big' : late ? 'slow' : 'unreachable')
    }
    const text = new TextDecoder('utf-8', { fatal: false })
    const sources = entries.filter((e) => e.data).sort((a, b) => (a.header.name < b.header.name ? -1 : a.header.name > b.header.name ? 1 : 0))
    const files: Record<string, string> = {}
    let skipped = 0
    for (const e of sources) {
      if (Object.keys(files).length >= MAX_FILES || e.data!.byteLength > MAX_FILE_BYTES) {
        skipped++
        continue
      }
      files[e.header.name] = text.decode(e.data)
    }
    if (!Object.keys(files).length) throw new RepoError('none')
    return { files, skipped }
  } finally {
    clearTimeout(timer)
  }
}
