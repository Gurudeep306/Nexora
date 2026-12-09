/*
  The page document as the Browser model reads it: the HTML each response
  produced, its title, its links and its forms. Those become the learner's
  possible actions (follow a link, submit a form). The model never renders
  the page and never runs its scripts: the Browser window view (P06) shows
  the same HTML in a sandboxed <iframe srcdoc> with scripts turned off.

  A small tokenizer, not a full HTML tree builder: it reads start and end
  tags, attributes (quoted, unquoted, bare), comments, raw text inside
  <script>, <style>, <textarea> and <title>, and character references. That
  is enough to find links and form controls the way the HTML standard's
  form submission does, for the pages lessons build.

  Form submission follows the HTML standard ("form submission algorithm",
  "constructing the entry list") and its three encodings:
  application/x-www-form-urlencoded, multipart/form-data and text/plain.
*/
import type { Rng } from '../../core/seed.ts'

// ---------------------------------------------------------------- tokens

export interface Tag {
  name: string
  attrs: Record<string, string>
  /** the text up to the matching end tag, for raw-text elements and <option>/<button>/<a> */
  text: string
  /** index in document order among all start tags */
  index: number
  /** the form element pointer when the tag was read: which <form> (0, 1, …) encloses it, or null */
  form: number | null
}

const NAMED: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', copy: '©', reg: '®', hellip: '…', mdash: '—', ndash: '–', rsquo: '’', lsquo: '‘', rdquo: '”', ldquo: '“', middot: '·', times: '×', rupee: '₹' }

/** character references: named (a common set), decimal and hexadecimal */
export function decodeEntities(s: string): string {
  return s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);?/gi, (m, ref: string) => {
    if (ref[0] === '#') {
      const code = ref[1] === 'x' || ref[1] === 'X' ? parseInt(ref.slice(2), 16) : parseInt(ref.slice(1), 10)
      if (!Number.isFinite(code) || code === 0 || code > 0x10ffff || (code >= 0xd800 && code <= 0xdfff)) return '�'
      return String.fromCodePoint(code)
    }
    const v = NAMED[ref.toLowerCase()]
    return v === undefined ? m : v
  })
}

const RAW_TEXT = new Set(['script', 'style', 'textarea', 'title'])
const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr'])

/** every start tag in document order, with the text each one encloses */
export function tags(html: string): Tag[] {
  const out: Tag[] = []
  const open: { tag: Tag; start: number }[] = []
  // the parser's "form element pointer": a <form> inside an open form is ignored
  let formPointer: number | null = null
  let forms = 0
  let i = 0
  while (i < html.length) {
    const lt = html.indexOf('<', i)
    if (lt < 0) break
    if (html.startsWith('<!--', lt)) {
      const end = html.indexOf('-->', lt + 4)
      i = end < 0 ? html.length : end + 3
      continue
    }
    if (html[lt + 1] === '!' || html[lt + 1] === '?') {
      const end = html.indexOf('>', lt)
      i = end < 0 ? html.length : end + 1
      continue
    }
    const close = html[lt + 1] === '/'
    const m = /^[A-Za-z][A-Za-z0-9-]*/.exec(html.slice(lt + (close ? 2 : 1)))
    if (!m) {
      i = lt + 1
      continue
    }
    const name = m[0].toLowerCase()
    let j = lt + (close ? 2 : 1) + m[0].length
    const attrs: Record<string, string> = {}
    // attributes
    for (;;) {
      while (j < html.length && /[\s/]/.test(html[j])) j++
      if (j >= html.length || html[j] === '>') break
      const an = /^[^\s/>=]+/.exec(html.slice(j))
      if (!an) {
        j++
        continue
      }
      j += an[0].length
      while (j < html.length && /\s/.test(html[j])) j++
      let value = ''
      if (html[j] === '=') {
        j++
        while (j < html.length && /\s/.test(html[j])) j++
        const q = html[j]
        if (q === '"' || q === "'") {
          const end = html.indexOf(q, j + 1)
          value = html.slice(j + 1, end < 0 ? html.length : end)
          j = end < 0 ? html.length : end + 1
        } else {
          const v = /^[^\s>]*/.exec(html.slice(j))![0]
          value = v
          j += v.length
        }
      }
      const key = an[0].toLowerCase()
      // the first of two same-named attributes wins
      if (!(key in attrs)) attrs[key] = decodeEntities(value)
    }
    i = j + 1
    if (close) {
      if (name === 'form') formPointer = null
      for (let k = open.length - 1; k >= 0; k--) {
        if (open[k].tag.name === name) {
          open[k].tag.text = decodeEntities(stripTags(html.slice(open[k].start, lt)))
          open.splice(k)
          break
        }
      }
      continue
    }
    if (name === 'form') {
      if (formPointer !== null) continue
      formPointer = forms++
    }
    const tag: Tag = { name, attrs, text: '', index: out.length, form: formPointer }
    out.push(tag)
    if (RAW_TEXT.has(name)) {
      const end = html.toLowerCase().indexOf(`</${name}`, i)
      const raw = html.slice(i, end < 0 ? html.length : end)
      tag.text = name === 'script' || name === 'style' ? raw : decodeEntities(raw)
      i = end < 0 ? html.length : end
      continue
    }
    if (!VOID.has(name)) open.push({ tag, start: i })
  }
  return out
}

const stripTags = (s: string) => s.replace(/<!--[\s\S]*?-->/g, '').replace(/<[^>]*>/g, '')

// ---------------------------------------------------------------- the page

export interface Link {
  index: number
  id: string | null
  href: string
  text: string
}

export interface Control {
  /** the tag: input, textarea, select, button */
  tag: string
  type: string
  name: string
  value: string
  id: string | null
  checked: boolean
  disabled: boolean
  /** for <select>: its options */
  options?: { value: string; text: string; selected: boolean }[]
  multiple?: boolean
}

export interface Form {
  index: number
  id: string | null
  /** as written; resolved against the page URL when submitted */
  action: string
  method: 'GET' | 'POST'
  enctype: 'application/x-www-form-urlencoded' | 'multipart/form-data' | 'text/plain'
  controls: Control[]
}

export interface Page {
  title: string
  links: Link[]
  forms: Form[]
}

const BUTTON_TYPES = new Set(['submit', 'image', 'reset', 'button'])

/** reads the title, links and forms of a page */
export function readPage(html: string): Page {
  const all = tags(html)
  const title = all.find((t) => t.name === 'title')?.text.replace(/\s+/g, ' ').trim() ?? ''
  const links: Link[] = all
    .filter((t) => t.name === 'a' && 'href' in t.attrs)
    .map((t, index) => ({ index, id: t.attrs.id ?? null, href: t.attrs.href.trim(), text: t.text.replace(/\s+/g, ' ').trim() }))
  const forms: Form[] = []
  let select: Control | null = null
  for (const t of all) {
    if (t.name === 'form') {
      const method = (t.attrs.method ?? 'get').toLowerCase() === 'post' ? 'POST' : 'GET'
      const enc = (t.attrs.enctype ?? '').toLowerCase()
      forms.push({
        index: forms.length,
        id: t.attrs.id ?? null,
        action: t.attrs.action ?? '',
        method,
        enctype: enc === 'multipart/form-data' ? 'multipart/form-data' : enc === 'text/plain' ? 'text/plain' : 'application/x-www-form-urlencoded',
        controls: [],
      })
      continue
    }
    const inForm = t.form !== null ? forms[t.form] : null
    if (t.name !== 'option' && t.name !== 'optgroup') select = null
    if (t.name === 'option' && select) {
      select.options!.push({ value: 'value' in t.attrs ? t.attrs.value : t.text.replace(/\s+/g, ' ').trim(), text: t.text.trim(), selected: 'selected' in t.attrs })
      continue
    }
    if (!inForm) continue
    if (t.name === 'input') {
      const type = (t.attrs.type ?? 'text').toLowerCase()
      inForm.controls.push({
        tag: 'input',
        type,
        name: t.attrs.name ?? '',
        value: t.attrs.value ?? (type === 'checkbox' || type === 'radio' ? 'on' : ''),
        id: t.attrs.id ?? null,
        checked: 'checked' in t.attrs,
        disabled: 'disabled' in t.attrs,
      })
    } else if (t.name === 'textarea') {
      // the HTML parser drops one newline right after <textarea>
      inForm.controls.push({ tag: 'textarea', type: 'textarea', name: t.attrs.name ?? '', value: t.text.replace(/^\r?\n/, ''), id: t.attrs.id ?? null, checked: false, disabled: 'disabled' in t.attrs })
    } else if (t.name === 'select') {
      select = { tag: 'select', type: 'select', name: t.attrs.name ?? '', value: '', id: t.attrs.id ?? null, checked: false, disabled: 'disabled' in t.attrs, options: [], multiple: 'multiple' in t.attrs }
      inForm.controls.push(select)
    } else if (t.name === 'button') {
      const type = (t.attrs.type ?? 'submit').toLowerCase()
      inForm.controls.push({ tag: 'button', type: BUTTON_TYPES.has(type) ? type : 'submit', name: t.attrs.name ?? '', value: t.attrs.value ?? '', id: t.attrs.id ?? null, checked: false, disabled: 'disabled' in t.attrs })
    }
  }
  return { title, links, forms }
}

// ---------------------------------------------------------------- finding things

/** a link or form by a small selector: "#id", "a", "form", "a:nth-of-type(2)", "form:nth-of-type(2)", 'a[href="/x"]' */
export function select<T extends { id: string | null; index: number }>(items: T[], selector: string, kind: 'a' | 'form', extra?: (t: T) => string): T | null {
  const s = selector.trim()
  if (s.startsWith('#')) return items.find((x) => x.id === s.slice(1)) ?? null
  if (s === kind) return items[0] ?? null
  const nth = new RegExp(`^${kind}:nth-of-type\\((\\d+)\\)$`).exec(s)
  if (nth) return items[Number(nth[1]) - 1] ?? null
  const attr = /^a\[href="([^"]*)"\]$/.exec(s)
  if (attr && extra) return items.find((x) => extra(x) === attr[1]) ?? null
  return null
}

// ---------------------------------------------------------------- form submission

export type Entry = { name: string; value: string; filename?: string; type?: string }

/**
  "Constructing the entry list": the controls that take part, in tree order,
  with the learner's values (by control name, or by id with "#id") applied.
  `submitter` is the button used, if any.
*/
export function entryList(form: Form, values: Record<string, string | boolean | string[]> = {}, submitter: Control | null = null): Entry[] {
  const out: Entry[] = []
  const given = (c: Control) => (c.id !== null && `#${c.id}` in values ? values[`#${c.id}`] : c.name in values ? values[c.name] : undefined)
  for (const c of form.controls) {
    if (c.disabled || c.name === '') continue
    const v = given(c)
    if (c.tag === 'button' || (c.tag === 'input' && BUTTON_TYPES.has(c.type))) {
      if (c === submitter && c.type !== 'reset' && c.type !== 'button') out.push({ name: c.name, value: c.value })
      continue
    }
    if (c.type === 'checkbox' || c.type === 'radio') {
      const checked = typeof v === 'boolean' ? v : typeof v === 'string' ? v === c.value : c.checked
      if (checked) out.push({ name: c.name, value: c.value })
      continue
    }
    if (c.tag === 'select') {
      const chosen = Array.isArray(v) ? v : typeof v === 'string' ? [v] : null
      const opts = c.options ?? []
      let picked = chosen ? opts.filter((o) => chosen.includes(o.value)) : opts.filter((o) => o.selected)
      // a single select with nothing selected uses its first option
      if (!picked.length && !c.multiple && !chosen && opts.length) picked = [opts[0]]
      if (!c.multiple) picked = picked.slice(-1)
      for (const o of picked) out.push({ name: c.name, value: o.value })
      continue
    }
    if (c.type === 'file') {
      out.push({ name: c.name, value: typeof v === 'string' ? v : '', filename: typeof v === 'string' ? v : '', type: 'application/octet-stream' })
      continue
    }
    out.push({ name: c.name, value: typeof v === 'string' ? v : c.value })
  }
  return out
}

/** line breaks become CRLF ("converting an entry list to a list of name-value pairs") */
const crlf = (s: string) => s.replace(/\r\n|\r|\n/g, '\r\n')

const enc = new TextEncoder()

/** application/x-www-form-urlencoded serializer (URL standard), UTF-8 */
export function urlencoded(entries: Entry[]): string {
  const part = (s: string) => {
    let out = ''
    for (const b of enc.encode(s)) {
      const c = String.fromCharCode(b)
      if (/[A-Za-z0-9*\-._]/.test(c)) out += c
      else if (b === 0x20) out += '+'
      else out += '%' + b.toString(16).toUpperCase().padStart(2, '0')
    }
    return out
  }
  return entries.map((e) => `${part(crlf(e.name))}=${part(crlf(e.filename !== undefined ? e.filename : e.value))}`).join('&')
}

/** text/plain: name=value lines (HTML standard, "text/plain encoding algorithm") */
export function textPlain(entries: Entry[]): string {
  return entries.map((e) => `${crlf(e.name)}=${crlf(e.filename !== undefined ? e.filename : e.value)}\r\n`).join('')
}

/** a boundary from the run's seed: same seed, same bytes */
export function boundary(r: Rng): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'
  let s = '----NexoraFormBoundary'
  for (let i = 0; i < 16; i++) s += chars[r.int(0, chars.length - 1)]
  return s
}

/** multipart/form-data (RFC 7578, with the HTML standard's escaping of names) */
export function multipart(entries: Entry[], b: string): Uint8Array {
  const esc = (s: string) => s.replace(/\n/g, '%0A').replace(/\r/g, '%0D').replace(/"/g, '%22')
  let out = ''
  for (const e of entries) {
    out += `--${b}\r\n`
    if (e.filename !== undefined) {
      out += `Content-Disposition: form-data; name="${esc(crlf(e.name))}"; filename="${esc(e.filename)}"\r\nContent-Type: ${e.type ?? 'application/octet-stream'}\r\n\r\n\r\n`
    } else {
      out += `Content-Disposition: form-data; name="${esc(crlf(e.name))}"\r\n\r\n${crlf(e.value)}\r\n`
    }
  }
  out += `--${b}--\r\n`
  return enc.encode(out)
}
