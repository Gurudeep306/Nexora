/*
  Reading job links out of a file, in the browser (Admin → Jobs → Import;
  owner, 2026-12-21: "I will share links in a PDF or a sheet"). Nothing is
  uploaded but the links.
    - CSV, TSV, text, Markdown, HTML, JSON: the text itself.
    - Excel (.xlsx) and Word (.docx): both are zip files of XML. A small zip
      reader below opens them with the browser's own DecompressionStream (no
      library), and reads every part, so cell text and hidden hyperlinks
      (relationship targets) are both found.
    - PDF: pdf.js (already used by Live's teaching board), its text and its
      link annotations.
*/

export const LINK_RE = /https?:\/\/[^\s"'<>()[\]{}|\\^`]+/gi

export function linksIn(text: string): string[] {
  const out = new Set<string>()
  for (const m of text.matchAll(LINK_RE)) {
    const u = m[0].replace(/&amp;/g, '&').replace(/[.,;:!?)\]]+$/, '')
    try {
      const x = new URL(u)
      x.hash = ''
      out.add(x.toString())
    } catch {
      /* not a link */
    }
  }
  return [...out]
}

/** The text of every part of a zip file (xlsx, docx), using the browser's own inflate. */
async function zipTexts(buf: ArrayBuffer): Promise<string[]> {
  const v = new DataView(buf)
  // The end of central directory record: its signature within the last 64 KB.
  let eocd = -1
  for (let i = buf.byteLength - 22; i >= Math.max(0, buf.byteLength - 65557); i--) {
    if (v.getUint32(i, true) === 0x06054b50) {
      eocd = i
      break
    }
  }
  if (eocd < 0) throw new Error('This file is not a readable Excel or Word file.')
  const count = v.getUint16(eocd + 10, true)
  let p = v.getUint32(eocd + 16, true)
  const out: string[] = []
  const dec = new TextDecoder()
  for (let n = 0; n < count && n < 2000; n++) {
    if (v.getUint32(p, true) !== 0x02014b50) break
    const method = v.getUint16(p + 10, true)
    const size = v.getUint32(p + 20, true)
    const nameLen = v.getUint16(p + 28, true)
    const extraLen = v.getUint16(p + 30, true)
    const commentLen = v.getUint16(p + 32, true)
    const local = v.getUint32(p + 42, true)
    const name = dec.decode(new Uint8Array(buf, p + 46, nameLen))
    p += 46 + nameLen + extraLen + commentLen
    if (!/\.(xml|rels)$/i.test(name) || size > 30 * 1024 * 1024) continue
    const lNameLen = v.getUint16(local + 26, true)
    const lExtraLen = v.getUint16(local + 28, true)
    const data = new Uint8Array(buf, local + 30 + lNameLen + lExtraLen, size)
    if (method === 0) out.push(dec.decode(data))
    else if (method === 8) {
      const stream = new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'))
      out.push(await new Response(stream).text())
    }
  }
  return out
}

async function pdfLinks(buf: ArrayBuffer): Promise<string[]> {
  const pdfjs = await import('pdfjs-dist')
  const worker = (await import('pdfjs-dist/build/pdf.worker.min.mjs?url')).default
  pdfjs.GlobalWorkerOptions.workerSrc = worker
  const doc = await pdfjs.getDocument({ data: buf }).promise
  const texts: string[] = []
  for (let i = 1; i <= Math.min(doc.numPages, 200); i++) {
    const page = await doc.getPage(i)
    const content = await page.getTextContent()
    texts.push(content.items.map((it) => ('str' in it ? it.str : '')).join(' '))
    for (const a of await page.getAnnotations()) if (typeof a.url === 'string') texts.push(` ${a.url} `)
  }
  return linksIn(texts.join('\n'))
}

/** Every job link in a file staff chose. */
export async function linksFromFile(file: File): Promise<string[]> {
  if (file.size > 40 * 1024 * 1024) throw new Error('Choose a file under 40 MB.')
  const name = file.name.toLowerCase()
  if (name.endsWith('.pdf') || file.type === 'application/pdf') return pdfLinks(await file.arrayBuffer())
  if (/\.(xlsx|docx|pptx|ods|odt)$/.test(name)) return linksIn((await zipTexts(await file.arrayBuffer())).join('\n'))
  if (name.endsWith('.xls') || name.endsWith('.doc')) throw new Error('Save it as .xlsx (Excel) or .csv first, then choose it again.')
  return linksIn(await file.text())
}
