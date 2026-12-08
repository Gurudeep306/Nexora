/*
 * Two small helpers for when code does not run.
 *
 * guessLang: which language a piece of code is written in, when it plainly
 * is one (Python's `def`/`print(` with no braces, C++'s `#include` and
 * `cout`, Java's `public class`/`System.out`, C's `printf` without C++…).
 * Used to say "This looks like Python, but the language is C++" when a
 * program fails to compile. Null when it is not clear: never a guess.
 *
 * compilerText: a compiler's message without the judge's temporary paths
 * ("/tmp/arena_e605…/main.cpp:1:15: error:" → "line 1:15: error:").
 */

export type CodeLang = 'python' | 'cpp' | 'c' | 'java' | 'javascript'

const SCORE: [CodeLang, RegExp, number][] = [
  ['cpp', /#include\s*<(bits\/stdc\+\+\.h|iostream|vector|string|algorithm|map|set|queue|stack)>/, 5],
  ['cpp', /\b(std::|cout\s*<<|cin\s*>>|using\s+namespace\s+std|vector\s*<)/, 4],
  ['c', /#include\s*<(stdio|stdlib|string|math)\.h>/, 4],
  ['c', /\b(printf|scanf|malloc)\s*\(/, 2],
  ['java', /\bpublic\s+(static\s+)?(class|void)\b|\bSystem\.out\.print|\bScanner\s*\(|\bimport\s+java\./, 5],
  ['python', /^\s*(def|class)\s+\w+.*:\s*$|^\s*(elif|import|from)\b|\bprint\s*\(.*\)\s*$|\bin\s+range\s*\(|^\s*for\s+\w+\s+in\b.*:\s*$/m, 4],
  ['python', /\binput\(\)|\bint\(input|\.split\(\)\)|\blen\(/, 2],
  ['javascript', /\b(const|let)\s+\w+\s*=|console\.log\s*\(|=>\s*[{(]|\brequire\(['"]|\bfunction\s+\w+\s*\(/, 4],
]

export function guessLang(code: string): CodeLang | null {
  const src = code.slice(0, 6000)
  if (src.trim().length < 12) return null
  const score: Record<CodeLang, number> = { python: 0, cpp: 0, c: 0, java: 0, javascript: 0 }
  for (const [lang, re, w] of SCORE) if (re.test(src)) score[lang] += w
  // Braces and semicolons at line ends are not Python.
  const braced = (src.match(/[;{}]\s*$/gm) ?? []).length
  if (braced >= 2) score.python -= 4
  // C++ code also matches C's printf; C does not use C++'s headers.
  if (score.cpp >= 4) score.c = Math.max(0, score.c - 4)
  const ranked = (Object.entries(score) as [CodeLang, number][]).sort((a, b) => b[1] - a[1])
  const [best, second] = ranked
  return best[1] >= 4 && best[1] - second[1] >= 3 ? best[0] : null
}

/** The language a picker id means (cpp17 → cpp, python3 → python, js → javascript). */
export function baseLang(id: string): CodeLang | null {
  if (/^(cpp|c\+\+|gnu\+\+)/i.test(id)) return 'cpp'
  if (/^(py|python)/i.test(id)) return 'python'
  if (/^java$/i.test(id) || /^java\d/i.test(id)) return 'java'
  if (/^(js|javascript|node)/i.test(id)) return 'javascript'
  if (/^c$/i.test(id) || /^c\d\d$/i.test(id)) return 'c'
  return null
}

export const LANG_LABEL: Record<CodeLang, string> = { python: 'Python', cpp: 'C++', c: 'C', java: 'Java', javascript: 'JavaScript' }

/** "Looks like Python, but the language is C++" — or null when the code matches (or it is unclear). */
export function mismatchNote(code: string, languageId: string): string | null {
  const want = baseLang(languageId)
  const got = guessLang(code)
  if (!want || !got || got === want || (want === 'cpp' && got === 'c')) return null
  return `This looks like ${LANG_LABEL[got]} code, but the language is set to ${LANG_LABEL[want]}. Switch the language above, or write it in ${LANG_LABEL[want]}.`
}

export function compilerText(text: string): string {
  return text
    .replace(/(?:\/[\w.@-]+)*\/(?:arena|nx|tmp|sandbox|box)[\w.-]*\/(?:[\w.-]+\/)*[\w.-]+\.(?:cpp|cc|c|py|java|js|go|rs|kt|cs|swift):(\d+)(?::(\d+))?:?/gi, (_m, l: string, c?: string) => `line ${l}${c ? `:${c}` : ''}:`)
    .replace(/(?:\/[\w.@-]+)+\/(Main|main|Solution|solution)\.(?:java|kt|cs):(\d+):/g, (_m, _f, l: string) => `line ${l}:`)
    .trim()
}
