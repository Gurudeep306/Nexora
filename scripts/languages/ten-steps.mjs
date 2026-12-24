/**
 * The ten steps of a page (docs/languages/PLAN.md §5; blocks start, recipe,
 * worked, use and recap): all there, in order, short sentences and neither
 * too few nor too many words, in every language, and worked examples that
 * say what the program really does. A page without any of them still owes them.
 */
/** Three lines on a phone; the scene, in larger type, may take four. */
const FIELD_WORDS = 24
const SCENE_WORDS = 30
const PAGE_MOST = 420
const FIRST_LEAST = 120
const PAGE_LEAST = 80
const ROWS = [3, 16]
const ORDER = ['start', 'recipe', 'worked', 'use', 'recap']
const NAME = { start: 'why it exists', recipe: 'the rule with its reasons', worked: 'a worked example', use: 'where it is used', recap: 'mistakes and recap' }

/** What is wrong with one page, as [message, owed]: `owed` is work not started yet, an error only before the launch. */
export function tenSteps({ page, first, open, langs, ten, words, icons, algorithms, packs, animationOf, fillInputs }) {
  const bad = []
  const err = (m) => bad.push([m, false])
  const { isStepBlock, sentencesOf, saidIn, rowsOfRun, rowsWritten } = ten
  const mine = open.filter(({ b }) => isStepBlock(b))
  if (!mine.length) return [['has none of the ten steps yet (start, recipe, worked, use, recap)', true]]
  const beforeAny = page.blocks.findIndex((b) => b.t !== 'start' && !(b.t === 'only' && b.blocks.every((x) => x.t === 'start')))
  if (page.blocks[beforeAny]?.t !== 'viz') err('after start comes the animation')

  for (const l of langs) {
    const here = open.filter((x) => x.langs.includes(l)).map((x) => x.b)
    const at = (t) => here.findIndex((b) => b.t === t)
    for (const t of ORDER) {
      const n = here.filter((b) => b.t === t).length
      if (!n) err(`no \`${t}\` (${NAME[t]}) in ${l}`)
      if (n > 1 && t !== 'worked') err(`\`${t}\` stands there ${n} times in ${l}`)
    }
    for (const [a, z] of [['start', 'viz'], ['viz', 'recipe'], ['recipe', 'worked'], ['worked', 'use'], ['use', 'recap'], ['recap', 'check']]) if (at(a) >= 0 && at(z) >= 0 && at(a) > at(z)) err(`\`${a}\` comes before \`${z}\``)

    let total = 0
    for (const b of here.filter(isStepBlock)) {
      for (const s of sentencesOf(b)) {
        const text = saidIn(s, l)
        const n = words(text)
        // The steps of an example are read one at a time, like the sentences of an animation.
        if (!(b.t === 'worked' && s !== b.goal)) total += n
        if (!text.trim()) err(`${b.t}: a sentence has nothing for ${l}`)
        const most = s === b.scene ? SCENE_WORDS : FIELD_WORDS
        if (n > most) err(`${b.t}: ${n} words in one point; at most ${most}: "${text.slice(0, 60)}…"`)
      }
      if (b.t === 'start') {
        if (!b.before || !b.trouble) err('start says what you would do without the idea (`before`), and what goes wrong then (`trouble`)')
        if (b.like.length < 2 || b.like.length > 4) err('start: 2 to 4 pairs in `like`')
        for (const [icon] of b.like) if (!icons[icon]) err(`start: no icon "${icon}" (ui/pl/icons.ts)`)
      }
      if (b.t === 'recipe' && (b.steps.length < 2 || b.steps.length > 6)) err('recipe: 2 to 6 steps')
      if (b.t === 'use' && (b.good.length < 2 || !b.avoid.length)) err('use: two places or more, and when not to use it')
      if (b.t === 'recap' && (b.mistakes.length < 2 || b.points.length < 3)) err('recap: two mistakes or more, and three points or more')
      if (b.t === 'worked') {
        let rows = []
        if ('rows' in b) {
          rows = rowsWritten(b.rows, l)
          const lab = here.findIndex((x) => x.t === 'lab' && x.id === b.lab)
          if (lab < 0 || lab > here.indexOf(b)) err(`worked: its lab "${b.lab}" is not above it in ${l}`)
          const out = packs[l].labs[b.lab]?.out
          const said = rows.flatMap((r) => (r.out === undefined ? [] : [r.out])).join('\n')
          const plain = (s) => s.split('\n').map((x) => x.trimEnd()).join('\n').trim()
          if (out !== undefined && plain(out) !== plain(said)) err(`worked: its steps print ${JSON.stringify(said)} in ${l}, but the lab prints ${JSON.stringify(out)}`)
        } else {
          const algo = algorithms.get(b.algo)
          const own = algo && packs[l].animations[b.algo]
          if (!own) err(`worked: no animation "${b.algo}" in ${l}`)
          else {
            const shown = here.find((x) => x.t === 'viz' && x.algo === b.algo)
            const value = (from, f) => (from?.[f.name] ?? f.default).trim()
            if (algo.inputs.every((f) => value(b.input, f) === value(shown?.initial, f))) err('worked: the same input as the animation; give it another one')
            for (const k of Object.keys(b.input)) if (!algo.inputs.some((f) => f.name === k)) err(`worked: ${b.algo} has no input "${k}"`)
            try {
              rows = rowsOfRun(algo, animationOf(own), l, b.input, fillInputs)
            } catch (e) {
              err(`worked: ${e.message}`)
              continue
            }
          }
        }
        if (rows.length && (rows.length < ROWS[0] || rows.length > ROWS[1])) err(`worked: ${rows.length} steps in ${l}; from ${ROWS[0]} to ${ROWS[1]}`)
      }
    }
    const least = first ? FIRST_LEAST : PAGE_LEAST
    if (total < least || total > PAGE_MOST) err(`${total} words in the ten steps in ${l}; from ${least} to ${PAGE_MOST}`)
  }
  return [...new Map(bad.map((x) => [x[0], x])).values()]
}
