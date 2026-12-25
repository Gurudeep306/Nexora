/**
 * The ten steps of a page (docs/languages/PLAN.md §5; blocks start, recipe,
 * worked, use and recap, with reason and tries around them): all there, in order, short sentences and neither
 * too few nor too many words, in every language, and worked examples that
 * say what the program really does. A page without any of them still owes them.
 */
/** Three lines on a phone; the scene, in larger type, may take four. */
const FIELD_WORDS = 24
const SCENE_WORDS = 30
/** An answer on the path to the idea explains a step of thinking. */
const REASON_WORDS = 40
const PAGE_MOST = 560
const FIRST_LEAST = 120
const PAGE_LEAST = 80
const ROWS = [3, 16]
const ORDER = ['start', 'recipe', 'worked', 'use', 'recap']
const NAME = { start: 'why it exists', recipe: 'the rule with its reasons', worked: 'a worked example', use: 'where it is used', recap: 'mistakes and recap' }

/** What is wrong with one page, as [message, owed]: `owed` is work not started yet, an error only before the launch. */
export function tenSteps({ page, first, opens, open, langs, ten, words, icons, algorithms, packs, animationOf, fillInputs }) {
  const bad = []
  const err = (m) => bad.push([m, false])
  const owe = (m) => bad.push([m, true])
  const { isStepBlock, sentencesOf, saidIn, rowsOfRun, rowsWritten } = ten
  const mine = open.filter(({ b }) => isStepBlock(b))
  if (!mine.length) return [['has none of the ten steps yet (start, recipe, worked, use, recap)', true]]
  const isStory = (b) => b?.t === 'viz' && !!algorithms.get(b.algo)?.story
  for (const l of langs) {
    const rest = open.filter((x) => x.langs.includes(l) && x.b.t !== 'only').map((x) => x.b)
    while (rest[0]?.t === 'opening' || rest[0]?.t === 'start') rest.shift()
    if (isStory(rest[0])) rest.shift()
    if (rest[0]?.t === 'reason') rest.shift()
    if (rest[0]?.t !== 'viz' || isStory(rest[0])) err('after start comes the story (if there is one), then reason, then the animation')
  }
  if (opens && page.blocks[0]?.t !== 'opening') owe(`is the first page of "${opens}": begin with \`opening\`, what this whole part is for`)
  if (!opens && open.some(({ b }) => b.t === 'opening')) err('`opening` belongs on the first page of a stage or a track')

  for (const [t, what] of [['reason', 'the questions that lead from the problem to the code'], ['tries', 'more examples, from other settings']]) {
    const without = langs.filter((l) => !open.some((x) => x.b.t === t && x.langs.includes(l)))
    if (without.length) owe(`no \`${t}\` (${what})${without.length < langs.length ? ` in ${without.join(', ')}` : ''}`)
  }
  for (const l of langs) {
    const here = open.filter((x) => x.langs.includes(l)).map((x) => x.b)
    const at = (t) => here.findIndex((b) => b.t === t)
    for (const t of ORDER) {
      const n = here.filter((b) => b.t === t).length
      if (!n) err(`no \`${t}\` (${NAME[t]}) in ${l}`)
      if (n > 1 && t !== 'worked') err(`\`${t}\` stands there ${n} times in ${l}`)
    }
    for (const t of ['reason', 'tries', 'opening']) if (here.filter((b) => b.t === t).length > 1) err(`\`${t}\` stands there more than once in ${l}`)
    for (const [a, z] of [['start', 'viz'], ['start', 'reason'], ['worked', 'tries'], ['tries', 'recap'], ['viz', 'recipe'], ['recipe', 'worked'], ['worked', 'use'], ['use', 'recap'], ['recap', 'check']]) if (at(a) >= 0 && at(z) >= 0 && at(a) > at(z)) err(`\`${a}\` comes before \`${z}\``)

    let total = 0
    for (const b of here.filter(isStepBlock)) {
      for (const s of sentencesOf(b)) {
        const text = saidIn(s, l)
        const n = words(text)
        // The steps of an example are read one at a time, like the sentences of an animation.
        if (!(b.t === 'worked' && s !== b.goal) && b.t !== 'tries' && b.t !== 'opening') total += n
        if (!text.trim()) err(`${b.t}: a sentence has nothing for ${l}`)
        const most = s === b.scene ? SCENE_WORDS : b.t === 'reason' && b.steps.some(([, answer]) => answer === s) ? REASON_WORDS : FIELD_WORDS
        if (n > most) err(`${b.t}: ${n} words in one point; at most ${most}: "${text.slice(0, 60)}…"`)
      }
      if (b.t === 'start') {
        if (!b.before || !b.trouble) err('start says what you would do without the idea (`before`), and what goes wrong then (`trouble`)')
        if (b.like.length < 2 || b.like.length > 4) err('start: 2 to 4 pairs in `like`')
        for (const [icon] of b.like) if (!icons[icon]) err(`start: no icon "${icon}" (ui/pl/icons.ts)`)
      }
      if (b.t === 'opening') {
        if (b.points.length < 2 || b.points.length > 6) err('opening: 2 to 6 points')
        for (const [icon] of b.points) if (!icons[icon]) err(`opening: no icon "${icon}" (ui/pl/icons.ts)`)
      }
      if (b.t === 'reason') {
        if (b.steps.length < 3 || b.steps.length > 6) err('reason: 3 to 6 questions')
        for (const [ask] of b.steps) if (!saidIn(ask, l).trim().endsWith('?')) err(`reason: "${saidIn(ask, l)}" is not a question`)
      }
      if (b.t === 'tries') {
        if (b.items.length < 2 || b.items.length > 4) err('tries: 2 to 4 examples')
        for (const x of b.items) {
          if ('work' in x) {
            if (x.work.length < 2 || x.work.length > 6) err(`tries "${saidIn(x.title, l)}": 2 to 6 steps`)
            continue
          }
          const algo = algorithms.get(x.algo)
          const own = algo && packs[l].animations[x.algo]
          if (!own) {
            err(`tries: no animation "${x.algo}" in ${l}`)
            continue
          }
          const value = (from, f) => (from?.[f.name] ?? f.default).trim()
          const same = (from) => algo.inputs.every((f) => value(x.input, f) === value(from, f))
          if (here.some((o) => (o.t === 'viz' && o.algo === x.algo && same(o.initial)) || (o.t === 'worked' && o.algo === x.algo && same(o.input)))) err(`tries: ${x.algo} runs on this input already; give it another one`)
          try {
            const n = rowsOfRun(algo, animationOf(own), l, x.input, fillInputs).length
            if (n < ROWS[0] || n > ROWS[1]) err(`tries: ${x.algo} has ${n} steps in ${l}; from ${ROWS[0]} to ${ROWS[1]}`)
          } catch (e) {
            err(`tries: ${e.message}`)
          }
        }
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
