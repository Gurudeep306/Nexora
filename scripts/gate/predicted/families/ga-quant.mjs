/* General Aptitude, quantitative and puzzle questions. Every question is an MCQ. */
import { F, R, tbl, range, sum, C, fact, gcd, frac, fx, rawFig, T } from '../lib.mjs'

const s = 'ga'
const redraw = () => { throw new Error('redraw') }
const need = (x) => x || redraw()
const near = (a, b) => Math.abs(a - b) < 1e-7 * Math.max(1, Math.abs(b))
const whole = (x) => near(x, Math.round(x))
const lcm = (a, b) => (a * b) / gcd(a, b)
/** Numeric options. Wrong values must be positive, different and no less tidy than the right one. */
const num = (c, whyC, ws, fmt = (x) => fx(x)) => {
  need(c > 0 && near(c, Number(fx(c))))
  const seen = [c]
  const w = []
  for (const [v, why] of ws) {
    if (!(v > 0) || !Number.isFinite(v) || seen.some((x) => near(x, v)) || (whole(c) ? !whole(v) : !near(v, Number(fx(v))))) continue
    seen.push(v)
    w.push([fmt(v), why])
  }
  need(w.length >= 3)
  return { c: [fmt(c), whyC], w }
}
/** Fractions as [p, q]. */
const frs = (c, whyC, ws, top = 1) => {
  const seen = [c[0] / c[1]]
  const w = []
  for (const [[p, q], why] of ws) { if (p <= 0 || (top && p >= q) || seen.some((x) => near(x, p / q))) continue; seen.push(p / q); w.push([`$${frac(p, q)}$`, why]) }
  need(w.length >= 3)
  return { c: [`$${frac(...c)}$`, whyC], w }
}
const strs = (c, ws) => { const w = ws.filter((x, i) => x[0] !== c[0] && ws.findIndex((y) => y[0] === x[0]) === i); need(w.length >= 3); return { c, w } }
/** A family made of sub-forms. A form that draws untidy numbers is drawn again. */
const G = (f, forms) => F({ s, tp: 'quant', ...f, gen(r) {
  const form = r.pick(forms)
  for (let i = 0; i < 1500; i++) {
    try { return form(r) } catch (e) { if (e.message !== 'redraw') throw e }
  }
  throw new Error(`form ${forms.indexOf(form)} finds no tidy numbers`)
} })
const rs = (x) => `₹${Number(fx(x)).toLocaleString('en-IN')}`
const pc = (x) => `${fx(x)}%`
const pct = R`\%`
const NAMES = ['Asha', 'Bilal', 'Chitra', 'Dev', 'Esha', 'Farhan', 'Gita', 'Harish', 'Irfan', 'Jaya', 'Kiran', 'Latha', 'Manu', 'Neha', 'Omar', 'Priya', 'Ravi', 'Sara', 'Tarun', 'Uma']

/* ── Ratio ── */
G({ id: 'ga-ratio-share', m: 1, w: 2.2, tpl: 'ga.ratio', tags: ['ratio', 'quantitative-aptitude'], basis: ['cse-2021-2-ga-8', 'cse-2024-1-ga-4', 'cse-2021-1-ga-1'] }, [
  (r) => {
    const [a, b, c] = r.sample(range(2, 11), 3)
    need(gcd(gcd(a, b), c) === 1 && c > a && c > b)
    const k = r.int(3, 40)
    const [x, y, z] = r.sample(NAMES, 3)
    const S = a + b + c
    const d = (c - a) * k
    return {
      t: `A sum of money is divided among ${x}, ${y} and ${z} in the ratio ${a} : ${b} : ${c}. If ${z} receives ${rs(d)} more than ${x}, what is the total sum of money (in ₹)?`,
      mcq: num(S * k, `One part is ${rs(k)} and there are ${S} parts.`, [[c * k, `This is the share of ${z} alone.`], [S * d / c, `This treats ${rs(d)} as the full share of ${z}.`], [S * d / a, `This treats ${rs(d)} as the full share of ${x}.`], [(a + c) * k, `This leaves out the share of ${y}.`], [(S - c) * k, `This leaves out the share of ${z}.`], [b * k, `This is the share of ${y} alone.`]]),
      ap: 'Let one part of the ratio be an unknown amount. The given difference fixes that amount, and the total follows from the number of parts.', con: ['Ratio', 'Unitary method'],
      st: [['Write the shares', `Let one part be $k$. The shares are $${a}k$, $${b}k$ and $${c}k$.`], ['Use the difference', `$${c}k - ${a}k = ${c - a}k = ${d}$, so $k = ${k}$.`], ['Find the total', `Total $= (${a} + ${b} + ${c})k = ${S} \\times ${k} = ${S * k}$.`]],
      chk: () => range(1, 60 * S).some((t) => t * S === S * k * S && near((t * c) / S - (t * a) / S, d)) || near((S * k * (c - a)) / S, d),
    }
  },
  (r) => {
    const [a, b, c] = r.sample(range(2, 14), 3)
    const k = r.int(2, 12)
    const add = r.int(4, 30)
    const A = [a, b, c].map((x) => x * k + add)
    const g = gcd(gcd(A[0], A[1]), A[2])
    const n = A.map((x) => x / g)
    need(gcd(gcd(a, b), c) === 1 && g > 1 && Math.max(...n) < 25 && n[0] * b !== a * n[1])
    const T0 = (a + b + c) * k
    return {
      t: `The numbers of students in three classes are in the ratio ${a} : ${b} : ${c}. If ${add} students are added to each class, the ratio becomes ${n.join(' : ')}. The total number of students in all three classes in the beginning was`,
      mcq: num(T0, `With $k = ${k}$ the classes had ${a * k}, ${b * k} and ${c * k} students.`, [[T0 + 3 * add, 'This is the total after the students were added.'], [T0 + add, `This adds ${add} only once, although the question asks for the total before any addition.`], [Math.max(a, b, c) * k, 'This is only the largest class.'], [(n[0] + n[1] + n[2]) * k, 'This uses the new ratio with the old multiplier.'], [T0 - add, `This subtracts ${add} from a total that is already the first one.`]]),
      ap: 'Write the first sizes with one unknown multiplier. Adding the same number to each and comparing with the new ratio gives an equation for it.', con: ['Ratio', 'Linear equation'],
      st: [['Write the sizes', `At first the classes have $${a}k$, $${b}k$ and $${c}k$ students.`], ['Use the new ratio', `$\\dfrac{${a}k + ${add}}{${b}k + ${add}} = \\dfrac{${n[0]}}{${n[1]}}$ gives $${n[1] * a}k + ${n[1] * add} = ${n[0] * b}k + ${n[0] * add}$, so $k = ${k}$.`], ['Check the third class and add', `$${c} \\times ${k} + ${add} = ${A[2]}$ and $${A.join(' : ')} = ${n.join(' : ')}$, as given. The first total is $${a * k} + ${b * k} + ${c * k} = ${T0}$.`]],
      chk: () => { const ok = range(1, 400).filter((q) => (a * q + add) * n[1] === (b * q + add) * n[0] && (b * q + add) * n[2] === (c * q + add) * n[1]); return ok.length === 1 && ok[0] * (a + b + c) === T0 },
    }
  },
  (r) => {
    const [a, b, c] = range(1, 3).map(() => r.int(1, 13))
    need(gcd(gcd(a, b), c) === 1 && new Set([a, b, c]).size === 3)
    const D = r.pick([[1, 5, 10], [2, 5, 10], [1, 2, 5], [5, 10, 20]])
    const v = [a, b, c].map((x, i) => x * D[i])
    const V = sum(v)
    const i = r.int(0, 2)
    const p = (100 * v[i]) / V
    return {
      t: `The numbers of ₹${D[0]}, ₹${D[1]} and ₹${D[2]} coins that a person has are in the ratio ${a} : ${b} : ${c}. Of the total amount, the percentage of money in ₹${D[i]} coins is`,
      mcq: num(p, `The ₹${D[i]} coins are worth ${v[i]} units of a total of ${V} units.`, [[(100 * [a, b, c][i]) / (a + b + c), 'This is the share in the number of coins, not in the value.'], ...[0, 1, 2].filter((j) => j !== i).map((j) => [(100 * v[j]) / V, `This is the share of the ₹${D[j]} coins.`]), [100 - p, 'This is the share of the other two kinds of coins together.'], [(100 * D[i]) / sum(D), 'This ignores the number of coins of each kind.']], pc),
      ap: 'Percentage of money depends on the value of the coins, not on how many there are. Multiply each part of the ratio by the value of the coin.', con: ['Ratio', 'Percentage'],
      st: [['Change numbers of coins into value', `For $${a}k$, $${b}k$ and $${c}k$ coins, the values are $${v[0]}k$, $${v[1]}k$ and $${v[2]}k$ rupees.`], ['Add the values', `The total is $${v.join(' + ')} = ${V}$ units of $k$ rupees.`], ['Find the percentage', `$\\dfrac{${v[i]}}{${V}} \\times 100 = ${fx(p)}${pct}$.`]],
      chk: () => { const bag = [a, b, c].flatMap((x, j) => Array(x * 3).fill(D[j])); return near((100 * sum(bag.filter((x) => x === D[i]))) / sum(bag), p) },
    }
  },
  (r) => {
    const [a, b, c, d] = range(1, 4).map(() => r.int(2, 9))
    need(gcd(a, b) === 1 && gcd(c, d) === 1 && b !== c && a !== b && c !== d)
    const l = lcm(b, c)
    const X = [(a * l) / b, l, (d * l) / c]
    const k = r.int(2, 15)
    const tot = sum(X) * k
    const [x, y, z] = r.sample(NAMES, 3)
    return {
      t: `The ratio of the ages of ${x} and ${y} is ${a} : ${b}, and the ratio of the ages of ${y} and ${z} is ${c} : ${d}. If the sum of the three ages is ${tot} years, how old is ${y} (in years)?`,
      mcq: (need(tot < 220 && Math.max(...X) * k < 95 && Math.min(...X) * k > 4), num(l * k, `The combined ratio is ${X.join(' : ')} and one part is ${k} years.`, [[X[0] * k, `This is the age of ${x}.`], [X[2] * k, `This is the age of ${z}.`], [(tot * b) / (a + b), `This divides the whole sum in the ratio ${a} : ${b} and forgets ${z}.`], [(tot * (b + c)) / (a + b + c + d), 'This adds the two ratios term by term, which is not allowed.'], [(tot * c) / (c + d), `This divides the whole sum in the ratio ${c} : ${d} and forgets ${x}.`], [tot / 3, 'This is the average of the three ages.'], [tot - l * k, `This is the sum of the other two ages.`]])),
      ap: `Make the number that stands for ${y} the same in both ratios. Then the three ages have one common ratio.`, con: ['Compound ratio', 'Unitary method'],
      st: [['Join the two ratios', `The least common multiple of ${b} and ${c} is ${l}. So the ages are in the ratio ${X.join(' : ')}.`], ['Find one part', `The sum is ${sum(X)} parts, so one part is $${tot} / ${sum(X)} = ${k}$ years.`], [`Find the age of ${y}`, `$${l} \\times ${k} = ${l * k}$ years. The other two are ${X[0] * k} and ${X[2] * k} years old.`]],
      chk: () => range(1, 220).filter((q) => near((q * a) / b + q + (q * d) / c, tot)).join() === String(l * k),
    }
  },
])

G({ id: 'ga-percentage', m: 1, w: 2, tpl: 'ga.ratio', tags: ['percentage', 'quantitative-aptitude'], basis: ['cse-2018-ga-8', 'cse-2024-2-ga-3', 'cse-2016-1-ga-6'] }, [
  (r) => {
    const a = r.int(1, 12) * 5
    const b = r.int(1, 12) * 5
    const up = r.bool()
    const f = up ? (1 + a / 100) * (1 - b / 100) : (1 - a / 100) * (1 + b / 100)
    const net = (f - 1) * 100
    need(Math.abs(net) >= 1)
    const say = (x) => `${pc(Math.abs(x))} ${x > 0 ? 'increase' : 'decrease'}`
    const what = r.pick(['price of a phone', 'population of a town', 'number of visitors to a park', 'monthly rent of a shop', 'production of a mill'])
    const [w1, w2] = up ? ['increased', 'decreased'] : ['decreased', 'increased']
    const simple = up ? a - b : b - a
    return {
      t: `The ${what} ${w1} by ${a}% in one year and then ${w2} by ${b}% in the next year. The net change over the two years is a`,
      mcq: strs([say(net), 'The second change acts on the new value, so the two factors are multiplied.'], [[simple ? say(simple) : 'change of 0%', 'This adds and subtracts the percentages as if both had the same base.'], [say(-net), 'The size is right, but the direction is wrong.'], [say(a + b), 'This adds the two percentages, although they act in opposite directions.'], [say((a * b) / 100), 'This keeps only the product term.'], ...(simple ? [[say(-simple), 'This subtracts the percentages in the wrong order.']] : [])]),
      ap: 'Change each percentage into a multiplying factor. The second factor acts on the value after the first change.', con: ['Successive percentage change'],
      st: [['Write the factors', `The value is multiplied by $${fx(up ? 1 + a / 100 : 1 - a / 100)}$ and then by $${fx(up ? 1 - b / 100 : 1 + b / 100)}$.`], ['Multiply them', `The product is $${fx(f, 4)}$.`], ['Read the net change', `$(${fx(f, 4)} - 1) \\times 100 = ${fx(net)}${pct}$, which is a ${say(net)}.`]],
      ver: `Start with 100. After the first year the value is ${fx(100 * (up ? 1 + a / 100 : 1 - a / 100))}, and after the second it is ${fx(100 * f)}.`,
      chk: () => { let v = 1e4; v += (up ? 1 : -1) * v * a / 100; v += (up ? -1 : 1) * v * b / 100; return near((v - 1e4) / 100, net) },
    }
  },
  (r) => {
    const m = r.int(4, 13) * 5
    const a = r.int(12, 19) * 5
    const w = r.int(4, 18) * 5
    // a% of all attend; w% of the men attend: what percentage of the women attend?
    const f = 100 - m
    const y = (a * 100 - m * w) / f
    need(m !== 50 && w !== a && whole(y) && y > 0 && y <= 100)
    const [ev, A, B] = r.pick([['wedding', 'men', 'women'], ['concert', 'members', 'guests'], ['science camp', 'boys', 'girls'], ['company picnic', 'engineers', 'managers']])
    return {
      t: `Of all the people invited to a ${ev}, ${m}% are ${A} and the rest are ${B}. In all, ${a}% of the invited people attended. If ${w}% of the invited ${A} attended, what percentage of the invited ${B} attended?`,
      mcq: num(y, `${B[0].toUpperCase() + B.slice(1)} who attended are ${fx(a - (m * w) / 100)}% of all the people invited, out of ${f}%.`, [[a - (m * w) / 100, `This is a percentage of all the people invited, not of the ${B}.`], [2 * a - w, 'This assumes that the two groups are equally large.'], [a, 'This assumes that both groups attended at the same rate.'], [100 - w, `This is the percentage of the ${A} who stayed away.`], [100 - y, `This is the percentage of the ${B} who stayed away.`], [w, `This is the rate of the ${A}.`]], pc),
      ap: 'Take 100 invited people. Count those who came in all and in the first group, and subtract.', con: ['Percentage', 'Weighted average'],
      st: [['Take 100 invited people', `There are ${m} ${A} and ${f} ${B}. In all, ${a} people attended.`], [`Count the ${A} who attended`, `$${m} \\times ${w / 100} = ${fx((m * w) / 100)}$.`], [`Find the rate of the ${B}`, `$${a} - ${fx((m * w) / 100)} = ${fx(a - (m * w) / 100)}$ of ${f} ${B} attended, which is $\\dfrac{${fx(a - (m * w) / 100)}}{${f}} \\times 100 = ${y}${pct}$.`]],
      chk: () => range(0, 100).filter((q) => near(m * w + f * q, 100 * a)).join() === String(Math.round(y)),
    }
  },
  (r) => {
    const x = r.int(2, 6) * 5
    const y = r.int(2, 8) * 5
    const z = r.int(2, 8) * 5
    const left = r.int(3, 60) * 600
    const f = ((100 - x) * (100 - y) * (100 - z)) / 1e6
    const T0 = left / f
    need(whole(T0) && T0 % 500 === 0 && T0 < 200000 && new Set([x, y, z]).size === 3)
    const n = r.pick(NAMES)
    return {
      t: `${n} spends ${x}% of the monthly income on rent, ${y}% of the remaining money on food and ${z}% of what is then left on travel. If ${rs(left)} remains after this, the monthly income (in ₹) is`,
      mcq: num(T0, 'Undoing the three factors leads back to the full income.', [[left / (1 - (x + y + z) / 100), 'This takes all three percentages from the full income.'], [left * (1 + (x + y + z) / 100), 'This adds the percentages to the final amount.'], [left / ((100 - x) * (100 - y) / 1e4), 'This forgets the money spent on travel.'], [T0 * (1 - x / 100), 'This is the money left after rent, not the income.'], [left / ((100 - y) * (100 - z) / 1e4), 'This forgets the rent.'], [T0 - left, 'This is the money spent.'], [T0 + left, 'This adds the remaining money to the income once more.']]),
      ap: 'Each payment leaves a fixed fraction of what was there before. Multiply the fractions that are left and compare with the final amount.', con: ['Successive percentage', 'Working backwards'],
      st: [['Write the fractions that are left', `After rent $${fx(1 - x / 100)}$ of the income is left. Food leaves $${fx(1 - y / 100)}$ of that, and travel leaves $${fx(1 - z / 100)}$ of the rest.`], ['Multiply', `$${fx(1 - x / 100)} \\times ${fx(1 - y / 100)} \\times ${fx(1 - z / 100)} = ${fx(f, 6)}$ of the income remains.`], ['Find the income', `Income $= ${left} / ${fx(f, 6)} = ${fx(T0)}$.`]],
      chk: () => { let v = T0; for (const p of [x, y, z]) v -= (v * p) / 100; return near(v, left) },
    }
  },
  (r) => {
    const n = r.int(2, 30) * 100
    const p = r.int(4, 13) * 5
    const q = r.int(4, 13) * 5
    const none = r.int(1, 5) * 5
    const both = p + q + none - 100
    need(both > 0 && both < Math.min(p, q) && p !== q)
    const [g, A, B] = r.pick([['students', 'chess', 'carrom'], ['households', 'a car', 'a scooter'], ['readers', 'the daily paper', 'the weekly paper'], ['tourists', 'the fort', 'the lake']])
    const v = { chess: 'like', 'a car': 'own', 'the daily paper': 'buy', 'the fort': 'visited' }[A]
    return {
      t: `In a group of ${n} ${g}, ${p}% ${v} ${A}, ${q}% ${v} ${B} and ${none}% ${v} neither. The number of ${g} ${g === 'households' ? 'that' : 'who'} ${v} exactly one of the two is`,
      mcq: num((n * (p + q - 2 * both)) / 100, `${both}% ${v} both, so ${p + q - 2 * both}% ${v} exactly one.`, [[(n * (100 - none)) / 100, 'This counts at least one, so it includes those with both.'], [(n * both) / 100, 'This is the number with both.'], [(n * (p + q)) / 100, 'This counts those with both twice.'], [(n * (p - both)) / 100, `This counts only ${A} and leaves out ${B}.`], [(n * (q - both)) / 100, `This counts only ${B} and leaves out ${A}.`]]),
      ap: 'Find the percentage in both groups with inclusion and exclusion. Those with exactly one are the union without the common part.', con: ['Percentage', 'Inclusion and exclusion'],
      st: [['Find the union', `$100 - ${none} = ${100 - none}${pct}$ ${v} at least one.`], ['Find the common part', `$${p} + ${q} - ${100 - none} = ${both}${pct}$ ${v} both.`], ['Count exactly one', `$${100 - none} - ${both} = ${100 - none - both}${pct}$ of ${n} is $${(n * (100 - none - both)) / 100}$.`]],
      chk: () => { const ok = range(0, 100).filter((b) => p + q - b + none === 100); return ok.length === 1 && near((n * (p - ok[0] + q - ok[0])) / 100, (n * (p + q - 2 * both)) / 100) },
    }
  },
])

G({ id: 'ga-profit', m: 1, w: 2, tpl: 'ga.ratio', tags: ['profit-loss', 'discount'], basis: ['cse-2024-2-ga-7', 'cse-2026-2-ga-4', 'cse-2021-1-ga-7'] }, [
  (r) => {
    const x = r.int(1, 12) * 5
    const loss = (x * x) / 100
    const S = r.int(2, 60) * 100
    const tot = (2 * S * 100 * 100) / (10000 - x * x)
    return {
      t: `A shopkeeper sold two different items at the same price. There was a profit of ${x}% on one item and a loss of ${x}% on the other. On the two items together, the shopkeeper made`,
      mcq: strs([`a loss of ${pc(loss)}`, 'With equal selling prices, the item sold at a loss had the higher cost, so the loss wins.'], [['neither profit nor loss', `Equal percentages act on different cost prices, so they do not cancel.`], [`a profit of ${pc(loss)}`, 'The size is right, but the item sold at a loss cost more, so the result is a loss.'], [`a loss of ${pc((2 * x * x) / 100)}`, 'This doubles the percentage because there are two items.'], [`a loss of ${pc(x)}`, 'This looks at the second item only.'], [`a loss of ${pc(x / 10)}`, 'This squares the fraction incorrectly.']]),
      ap: 'Take any selling price and work out the two cost prices. The percentages act on the cost prices, which are different.', con: ['Profit and loss', 'Percentage base'],
      st: [['Write the two cost prices', `Let each item be sold for $S$. The costs are $\\dfrac{S}{${fx(1 + x / 100)}}$ and $\\dfrac{S}{${fx(1 - x / 100)}}$.`], ['Add them', `Total cost $= S \\cdot \\dfrac{2}{${fx(1 + x / 100)} \\times ${fx(1 - x / 100)}} = \\dfrac{2S}{${fx(1 - (x * x) / 10000, 4)}}$.`], ['Compare with the money received', `Money received is $2S = ${fx(1 - (x * x) / 10000, 4)} \\times$ cost, so the loss is $${fx(loss)}${pct}$.`]],
      sc: `For equal selling prices with $x${pct}$ up and $x${pct}$ down, the result is always a loss of $\\dfrac{x^2}{100}${pct}$.`,
      chk: () => near((100 * (tot - 2 * S)) / tot, loss) && near(S / (1 + x / 100) + S / (1 - x / 100), tot),
    }
  },
  (r) => {
    const m = r.int(2, 16) * 5
    const d = r.int(1, 9) * 5
    const g = (1 + m / 100) * (1 - d / 100) * 100 - 100
    need(g > 0 && m !== d)
    const cost = r.int(4, 50) * 100
    const ask = r.pick([0, 1])
    const st = [['Mark the price up', `Take the cost as 100. The marked price is $${100 + m}$.`], ['Take off the discount', `The selling price is $${100 + m} \\times ${fx(1 - d / 100)} = ${fx(100 + g)}$.`]]
    if (!ask) return {
      t: `A trader marks an article ${m}% above its cost price and then gives a discount of ${d}% on the marked price. The profit percentage is`,
      mcq: num(g, `The discount is taken from ${100 + m}, not from 100.`, [[m - d, 'This subtracts the percentages although they have different bases.'], [(g * 100) / (100 + g), 'This divides the profit by the selling price.'], [m - (m * d) / 100, 'This takes the discount off the mark-up only.'], [m, 'This ignores the discount.'], [m + d, 'This adds the discount to the mark-up.'], [100 - d, 'This is the selling price as a percentage of the marked price.']], pc),
      ap: 'Take the cost as 100. The mark-up acts on the cost and the discount acts on the marked price.', con: ['Mark-up', 'Discount'],
      st: [...st, ['Find the profit', `Profit $= ${fx(100 + g)} - 100 = ${fx(g)}$ on a cost of 100, that is $${fx(g)}${pct}$.`]],
      chk: () => { const mp = 800 + (800 * m) / 100; return near(((mp - (mp * d) / 100 - 800) / 800) * 100, g) },
    }
    return {
      t: `A trader marks an article ${m}% above its cost price and sells it at a discount of ${d}% on the marked price. If the profit is ${rs((cost * g) / 100)}, the cost price of the article (in ₹) is`,
      mcq: num(cost, `The profit is ${fx(g)}% of the cost.`, [[((cost * g) / 100) / ((m - d) / 100), 'This takes the profit as the difference of the two percentages.'], [cost * (1 + m / 100), 'This is the marked price.'], [cost * (1 + g / 100), 'This is the selling price.'], [(cost * g) / m, 'This ignores the discount.'], [(cost * d) / 100, 'This is a percentage of the cost with the discount rate.'], [cost * (1 - d / 100), 'This takes the discount off the cost price.']]),
      ap: 'Find the profit as a percentage of the cost first. Then scale it to the profit that is given.', con: ['Mark-up', 'Discount'],
      st: [...st, ['Scale to the given profit', `The profit is $${fx(g)}${pct}$ of the cost, so cost $= ${fx((cost * g) / 100)} \\times \\dfrac{100}{${fx(g)}} = ${cost}$.`]],
      chk: () => { const mp = cost + (cost * m) / 100; return near(mp - (mp * d) / 100 - cost, (cost * g) / 100) },
    }
  },
  (r) => {
    const [pa, pb] = [r.int(2, 12) * 10, r.int(2, 12) * 10]
    const [na, nb] = [r.int(2, 12), r.int(1, 12)]
    const [da, db] = [r.int(1, 9), -r.int(1, 9)]
    const p = na * da + nb * db
    need(pa !== pb && na !== nb && p > 0)
    return {
      t: `The values of Stock A and Stock B on a particular day are ₹${pa} and ₹${pb} per share, respectively. An investor buys Stock A for ₹${pa * na} and Stock B for ₹${pb * nb}. All the shares are sold the next day, when Stock A is at ₹${pa + da} and Stock B is at ₹${pb + db}. Ignoring all charges, the profit made by the investor (in ₹) is`,
      mcq: num(p, `The gain on A is ${rs(na * da)} and the loss on B is ${rs(-nb * db)}.`, [[na * da, 'This ignores the loss on Stock B.'], [na * da - nb * db, 'This adds the loss on Stock B instead of subtracting it.'], [Math.abs(da + db), 'This takes one share of each stock.'], [-nb * db, 'This is the loss on Stock B, not the profit.'], [Math.abs(nb * da + na * db), 'This exchanges the numbers of shares of the two stocks.'], [na * da + (nb + 1) * -db, 'This counts one share too many and adds the loss.']]),
      ap: 'Find how many shares of each stock are bought. Multiply each number by its change in value and add with the sign.', con: ['Profit and loss', 'Unitary method'],
      st: [['Count the shares', `Stock A: $${pa * na} / ${pa} = ${na}$ shares. Stock B: $${pb * nb} / ${pb} = ${nb}$ share${nb > 1 ? 's' : ''}.`], ['Find the change on each', `A: $${na} \\times ${da} = ${na * da}$ gained. B: $${nb} \\times ${-db} = ${-nb * db}$ lost.`], ['Combine', `Profit $= ${na * da} - ${-nb * db} = ${p}$.`]],
      chk: () => near(na * (pa + da) + nb * (pb + db) - (pa * na + pb * nb), p),
    }
  },
  (r) => {
    const a = r.int(5, 30)
    const b = r.int(4, 29)
    need(b < a)
    const g = (100 * (a - b)) / b
    const it = r.pick(['pens', 'oranges', 'notebooks', 'bulbs', 'plates'])
    return {
      t: `The cost price of ${a} ${it} is equal to the selling price of ${b} ${it}. The profit percentage is`,
      mcq: num(g, `The gain is the cost of ${a - b} ${it} on a cost of ${b} ${it}.`, [[(100 * (a - b)) / a, `This divides by ${a}. The cost of the ${b} ${it} that were sold is the right base.`], [a - b, 'This is the difference of the two numbers, not a percentage.'], [(100 * b) / a, 'This is the ratio of cost to selling price.'], [(100 * a) / b, 'This is the selling price as a percentage of the cost. Subtract 100 to get the profit.'], [(100 * (a - b)) / (a + b), 'This divides by the sum of the two numbers.']], pc),
      ap: 'Let one item cost one rupee. Then the selling price of the smaller number of items is known, and so is the profit.', con: ['Profit percentage', 'Cost and selling price'],
      st: [['Choose a simple cost', `Let each of the ${it} cost ₹1. Then ${b} of them sell for ₹${a}.`], ['Find the profit on these', `They cost ₹${b}, so the profit is ₹${a - b}.`], ['Write it as a percentage of the cost', `$\\dfrac{${a - b}}{${b}} \\times 100 = ${fx(g)}${pct}$.`]],
      chk: () => { const c = 7; const sp = (a * c) / b; return near((100 * (sp - c)) / c, g) },
    }
  },
])

G({ id: 'ga-averages', m: 2, w: 1.5, tpl: 'ga.ratio', tags: ['average', 'mixtures'], basis: ['cse-2025-1-ga-3', 'cse-2024-1-ga-3'] }, [
  (r) => {
    const n = r.int(4, 12) * 5
    const m = r.int(250, 780) / 10
    const k = r.int(1, 3)
    const wr = range(1, k).map(() => { const a = r.int(12, 97); const b = r.int(12, 97); return [a, b] })
    const d = sum(wr.map(([a, b]) => a - b))
    const c = m + d / n
    need(d !== 0 && wr.every(([a, b]) => Math.abs(a - b) > 8) && near(m * n, Math.round(m * n)))
    return {
      t: `The average mark of a class of ${n} students was calculated as ${fx(m)}. While checking, the teacher found that ${wr.map(([a, b], i) => `the marks of ${i ? 'another' : 'one'} student had been entered as ${b} instead of ${a}`).join(wr.length > 2 ? '; ' : ' and ')}. The correct average is`,
      mcq: num(c, `The total changes by ${d}, which is shared by ${n} students.`, [[m - d / n, 'This corrects in the wrong direction.'], [m, 'The total has changed, so the average cannot stay the same.'], [m + d / (n - k), 'This divides the change among the other students only.'], [m + Math.abs(d) / (n * k) * (d > 0 ? 1 : -1), 'This divides the change by too many students.'], [m + (wr[0][0] - wr[0][1]) / n, 'This corrects only the first mistake.'], [m - (wr[0][0] - wr[0][1]) / n, 'This corrects only one mistake, and in the wrong direction.'], [m + (2 * d) / n, 'This counts the change twice.']]),
      ap: 'Only the total needs correction. Find the change in the total and spread it over all the students.', con: ['Average', 'Correction of a total'],
      st: [['Find the wrong total', `$${n} \\times ${fx(m)} = ${fx(n * m)}$.`], ['Correct the total', `Change $= ${wr.map(([a, b]) => `(${a} - ${b})`).join(' + ')} = ${d}$, so the correct total is $${fx(n * m + d)}$.`], ['Divide again', `$${fx(n * m + d)} / ${n} = ${fx(c)}$.`]],
      sc: `Change of average $= ${d} / ${n} = ${fx(d / n)}$.`,
      chk: () => near((n * m - sum(wr.map((x) => x[1])) + sum(wr.map((x) => x[0]))) / n, c),
    }
  },
  (r) => {
    const V = r.int(2, 12) * 10
    const x = r.pick([V / 10, V / 5, V / 4, V / 2])
    const n = r.pick([2, 3])
    const f = 1 - x / V
    const left = V * f ** n
    need(whole(x) && near(left, Number(fx(left))))
    const L = r.pick(['milk', 'juice', 'acid', 'syrup'])
    return {
      t: `A vessel contains ${V} litres of pure ${L}. From it, ${x} litres are taken out and replaced with water. The mixture is stirred well, and the same operation is done ${n === 2 ? 'once more' : 'two more times'}. The quantity of ${L} (in litres) left in the vessel is`,
      mcq: num(left, `Each operation keeps the fraction $${fx(f)}$ of the ${L}.`, [[V - n * x, `This removes ${x} litres of pure ${L} each time, but after the first operation a mixture is removed.`], [V * f ** (n - 1), `This counts only ${n - 1} operation${n > 2 ? 's' : ''}.`], [V * f ** (n + 1), 'This counts one operation too many.'], [V - left, 'This is the quantity of water at the end.'], [V - x / n, 'This spreads one removal over all the operations.']]),
      ap: `Each operation removes the same fraction of the ${L} that is present at that moment. So the quantity is multiplied by a fixed factor each time.`, con: ['Mixtures', 'Repeated dilution'],
      st: [['Find the factor', `Taking ${x} of ${V} litres leaves $1 - \\dfrac{${x}}{${V}} = ${fx(f)}$ of the ${L}.`], [`Apply it ${n} times`, range(1, n).map((i) => `- After operation ${i}: $${fx(V * f ** i, 3)}$ litres`).join('\n')], ['State the result', `$${V} \\times ${fx(f)}^{${n}} = ${fx(left)}$ litres of ${L} are left. The rest is water.`]],
      pit: [`From the second operation on, what is removed is a mixture and not pure ${L}.`],
      chk: () => { let a = V; let w = 0; for (let i = 0; i < n; i++) { const p = a / (a + w); a -= x * p; w -= x * (1 - p); w += x } return near(a, left) },
    }
  },
  (r) => {
    const a = r.int(20, 60)
    const b = a + r.int(6, 40)
    const m = r.int(a + 1, b - 1)
    const [p, q] = [b - m, m - a]
    const g = gcd(p, q)
    const Q = r.int(2, 8) * (p + q) / g
    need(p !== q && Q <= 120 && p / g <= 12 && q / g <= 12)
    const it = r.pick(['tea', 'rice', 'pulses', 'coffee powder'])
    return {
      t: `A shopkeeper mixes ${it} worth ₹${a} per kg with ${it} worth ₹${b} per kg to get ${Q} kg of a mixture worth ₹${m} per kg. The quantity (in kg) of the costlier variety in the mixture is`,
      mcq: num((Q * q) / (p + q), `The two varieties are mixed in the ratio ${p / g} : ${q / g}.`, [[(Q * p) / (p + q), 'This is the quantity of the cheaper variety.'], [Q / 2, 'This assumes equal quantities, which would give the plain average price.'], [(Q * a) / (a + b), 'This divides the mixture in the ratio of the prices.'], [q / g, 'This is only the part of the ratio, not the quantity.'], [Q - q / g, 'This takes a part of the ratio away from the total.'], [Q - p / g, 'This takes a part of the ratio away from the total.'], [q, 'This is a difference of prices, not a quantity.'], [p, 'This is a difference of prices, not a quantity.']]),
      ap: 'What the cheaper part gains in price must equal what the costlier part loses. This gives the ratio of the quantities.', con: ['Mixtures', 'Weighted average'],
      st: [['Balance the prices', `If $x$ kg is the costlier variety, then $${b}x + ${a}(${Q} - x) = ${m} \\times ${Q}$.`], ['Solve', `$${b - a}x = ${m * Q} - ${a * Q} = ${(m - a) * Q}$, so $x = ${(Q * q) / (p + q)}$.`], ['Check', `$${b} \\times ${(Q * q) / (p + q)} + ${a} \\times ${(Q * p) / (p + q)} = ${m * Q} = ${m} \\times ${Q}$.`]],
      sc: `By alligation, cheaper : costlier $= (${b} - ${m}) : (${m} - ${a}) = ${p / g} : ${q / g}$.`,
      chk: () => range(1, Q - 1).filter((x) => b * x + a * (Q - x) === m * Q).join() === String((Q * q) / (p + q)),
    }
  },
  (r) => {
    const n = r.int(8, 30)
    const m = r.int(18, 60)
    const d = r.int(1, 4) * r.pick([1, -1])
    const k = r.int(2, 6)
    const y = m + d + (n * d) / k
    need(whole(y) && y > 5 && y < 100)
    const [who, unit] = r.pick([['members of a club', 'years'], ['players in a squad', 'years'], ['parcels in a van', 'kg'], ['workers in a workshop', 'years']])
    const q = unit === 'kg' ? 'weight' : 'age'
    const one = who.split(' ')[0]
    return {
      t: `The average ${q} of ${n} ${who} is ${m} ${unit}. When ${k} new ${one} join, the average ${d > 0 ? 'rises' : 'falls'} by ${Math.abs(d)} ${Math.abs(d) === 1 ? unit.replace(/s$/, '') : unit}. The average ${q} (in ${unit}) of the ${k} new ${one} is`.replace('parcels join', 'parcels are added'),
      mcq: num(y, `The new ${one} must supply the change for everybody, themselves included.`, [[m + d, 'This is the new average of the whole group.'], [m - d - (n * d) / k, 'This moves in the wrong direction.'], [m + (n * d) / k, `This forgets that the average is also changed for the new ${one}.`], [m + d * k, 'This multiplies the change by the number of newcomers only.'], [y * k, `This is the total for the new ${one}, not their average.`], [m + d + n * d, `This forgets to divide by ${k}.`]]),
      ap: 'Averages are easiest to handle as totals. Find the total before and after, and the difference belongs to the newcomers.', con: ['Average', 'Totals'],
      st: [['Total before', `$${n} \\times ${m} = ${n * m}$.`], ['Total after', `There are now ${n + k} ${one} with average ${m + d}, so the total is $${n + k} \\times ${m + d} = ${(n + k) * (m + d)}$.`], ['Average of the newcomers', `$\\dfrac{${(n + k) * (m + d)} - ${n * m}}{${k}} = \\dfrac{${(n + k) * (m + d) - n * m}}{${k}} = ${y}$.`]],
      chk: () => near((n * m + k * y) / (n + k), m + d),
    }
  },
])

G({ id: 'ga-work-speed', m: 2, w: 1.5, tpl: 'ga.ratio', tags: ['work and time', 'quantitative-aptitude'], basis: ['cse-2019-ga-3', 'cse-2016-1-ga-10'] }, [
  (r) => {
    const [a, b] = r.sample([6, 8, 9, 10, 12, 15, 18, 20, 24, 30, 36, 40], 2)
    const L = lcm(a, b)
    const [ra, rb] = [L / a, L / b]
    const d = r.int(2, 7)
    const left = L - d * (ra + rb)
    need(left > 0 && whole(left / rb))
    const [x, y] = r.sample(NAMES, 2)
    const ans = d + left / rb
    return {
      t: `${x} alone can finish a piece of work in ${a} days, and ${y} alone can finish it in ${b} days. They start together, but ${x} leaves after ${d} days. The total number of days needed to finish the work, counted from the start, is`,
      mcq: num(ans, `${y} needs ${left / rb} more days after the first ${d}.`, [[left / rb, `This counts only the days after ${x} leaves.`], [b - d, `This assumes that ${y} works alone from the start and then removes ${d} days.`], [d + b, `This makes ${y} do the whole work after ${x} leaves.`], [d + left / ra, `This lets ${x} finish the work instead of ${y}.`], [ans + d, `This adds the first ${d} days twice.`], [L / (ra + rb), 'This is the time if both stay until the end.']]),
      ap: 'Give the work a size that both times divide. Then each person has a whole number of units per day.', con: ['Work and time', 'Rates'],
      st: [['Choose the size of the work', `Let the work be ${L} units. Then ${x} does ${ra} and ${y} does ${rb} units per day.`], [`Work done in the first ${d} days`, `$${d} \\times (${ra} + ${rb}) = ${d * (ra + rb)}$ units, so $${left}$ units are left.`], ['Finish the rest', `${y} needs $${left} / ${rb} = ${left / rb}$ more days. The total is $${d} + ${left / rb} = ${ans}$ days.`]],
      chk: () => { let w = 0; let t = 0; while (w < L) { w += (t < d ? ra : 0) + rb; t++ } return w === L && t === ans },
    }
  },
  (r) => {
    const [a, b] = r.sample([4, 5, 6, 8, 10, 12, 15, 20], 2)
    const c = r.pick([12, 15, 20, 24, 30, 40, 60])
    const L = lcm(lcm(a, b), c)
    const net = L / a + L / b - L / c
    need(net > 0 && whole((L / net) * 10) && c > Math.max(a, b))
    const v = L / net
    return {
      t: `Two pipes can fill an empty tank in ${a} hours and ${b} hours, respectively, when each works alone. A drain can empty the full tank in ${c} hours. If both pipes and the drain are opened together when the tank is empty, the time (in hours) needed to fill the tank is`,
      mcq: num(v, 'The two pipes add water and the drain removes it.', [[L / (L / a + L / b), 'This ignores the drain.'], [L / (L / a + L / b + L / c), 'This treats the drain as a third filling pipe.'], [(a + b) / 2, 'Times cannot be averaged. Only rates can be added.'], [a + b - c, 'Times cannot be added and subtracted. Use rates.'], [L / Math.abs(L / a - L / c), 'This leaves out the second pipe.'], [L / Math.abs(L / b - L / c), 'This leaves out the first pipe.']]),
      ap: 'Add rates, not times. A drain has a negative rate.', con: ['Pipes and cisterns', 'Rates'],
      st: [['Choose the size of the tank', `Let the tank hold ${L} units. The pipes bring ${L / a} and ${L / b} units per hour, and the drain takes ${L / c}.`], ['Find the net rate', `$${L / a} + ${L / b} - ${L / c} = ${net}$ units per hour.`], ['Find the time', `$${L} / ${net} = ${fx(v)}$ hours.`]],
      chk: () => near(v * (1 / a + 1 / b - 1 / c), 1),
    }
  },
  (r) => {
    const u = r.int(4, 18) * 5
    const v = r.int(4, 18) * 5
    const h = (2 * u * v) / (u + v)
    need(u !== v && whole(h))
    const D = lcm(u, v) * r.int(1, 4)
    const up = r.bool()
    if (up) return {
      t: `A car travels from P to Q at a uniform speed of ${u} km/h and returns by the same road at ${v} km/h. The average speed (in km/h) for the whole trip is`,
      mcq: num(h, 'Equal distances take different times, so the slower part counts for more.', [[(u + v) / 2, 'The plain mean of the speeds is right only for equal times, not for equal distances.'], [Math.sqrt(u * v), 'This is the geometric mean of the two speeds.'], [h / 2, 'This uses the distance of one way with the time of both ways.'], [Math.abs(u - v), 'This is the difference of the speeds.'], [Math.min(u, v), 'This is the lower speed. The faster part raises the average above it.'], [Math.max(u, v), 'This is the higher speed.']]),
      ap: 'Average speed is total distance divided by total time. Choose a convenient distance for one way.', con: ['Average speed', 'Harmonic mean'],
      st: [['Choose a distance', `Let the distance from P to Q be ${D} km, a common multiple of the speeds. The result does not depend on this choice.`], ['Find the two times', `$${D} / ${u} = ${D / u}$ h and $${D} / ${v} = ${D / v}$ h.`], ['Divide total distance by total time', `$\\dfrac{2 \\times ${D}}{${D / u} + ${D / v}} = \\dfrac{${2 * D}}{${D / u + D / v}} = ${h}$ km/h.`]],
      sc: `For two equal distances, average speed $= \\dfrac{2uv}{u + v}$.`,
      chk: () => near(200 / (100 / u + 100 / v), h),
    }
    const t = D / u + D / v
    need(t < 30)
    return {
      t: `A car and a truck go from town P to town Q by the same road. The car travels at a uniform speed of ${Math.max(u, v)} km/h and the truck at ${Math.min(u, v)} km/h. If the car takes ${fx(Math.abs(D / u - D / v))} hour${Math.abs(D / u - D / v) === 1 ? '' : 's'} less, the distance (in km) between P and Q is`,
      mcq: num(D, 'This distance gives exactly the stated difference of times.', [[Math.abs(D / u - D / v) * Math.abs(u - v), 'This multiplies the time difference by the difference of the speeds.'], [(Math.abs(D / u - D / v) * (u + v)) / 2, 'This multiplies the time difference by the mean speed.'], [2 * D, 'This is the distance both ways.'], [Math.abs(D / u - D / v) * Math.max(u, v), 'This lets the car cover the distance in the time difference.'], [Math.abs(D / u - D / v) * Math.min(u, v), 'This is the distance that the truck covers in the time difference.']]),
      ap: 'Write both travel times for an unknown distance. Their difference is given.', con: ['Speed and time', 'Linear equation'],
      st: [['Write the times', `For a distance $d$ the times are $\\dfrac{d}{${Math.min(u, v)}}$ and $\\dfrac{d}{${Math.max(u, v)}}$ hours.`], ['Use the difference', `$\\dfrac{d}{${Math.min(u, v)}} - \\dfrac{d}{${Math.max(u, v)}} = d \\cdot \\dfrac{${Math.abs(u - v)}}{${u * v}} = ${fx(Math.abs(D / u - D / v))}$.`], ['Solve', `$d = ${fx(Math.abs(D / u - D / v))} \\times \\dfrac{${u * v}}{${Math.abs(u - v)}} = ${D}$ km.`]],
      chk: () => range(1, 3000).filter((d) => near(Math.abs(d / u - d / v), Math.abs(D / u - D / v))).join() === String(D),
    }
  },
  (r) => {
    const [a, b] = [r.int(10, 30) * 10, r.int(10, 30) * 10]
    const [u, v] = [r.int(4, 16) * 9, r.int(4, 16) * 9]
    need(u > v && a !== b)
    const opp = r.bool()
    const rel = ((opp ? u + v : u - v) * 5) / 18
    const t = (a + b) / rel
    need(whole(t) && t < 200)
    const oth = ((opp ? u - v : u + v) * 5) / 18
    return {
      t: `Two trains of lengths ${a} m and ${b} m run on parallel tracks at ${u} km/h and ${v} km/h, respectively, in ${opp ? 'opposite directions' : 'the same direction'}. The time (in seconds) from the moment the ${opp ? 'trains' : 'faster train reaches the rear end of the slower one'}${opp ? ' meet' : ''} until they are completely clear of each other is`,
      mcq: num(t, `The relative speed is ${fx(rel)} m/s and the distance is ${a + b} m.`, [[(a + b) / oth, `This uses the ${opp ? 'difference' : 'sum'} of the speeds, which belongs to trains in ${opp ? 'the same direction' : 'opposite directions'}.`], [a / rel, 'This uses only the length of the first train.'], [b / rel, 'This uses only the length of the second train.'], [Math.abs(a - b) / rel, 'This uses the difference of the lengths.'], [(a + b) / ((u * 5) / 18), 'This uses the speed of the first train alone.']]),
      ap: `Watch from one of the trains. The other one then moves with the relative speed and must cover both lengths.`, con: ['Relative speed', 'Unit conversion'],
      st: [['Find the relative speed', `$${u} ${opp ? '+' : '-'} ${v} = ${opp ? u + v : u - v}$ km/h $= ${opp ? u + v : u - v} \\times \\dfrac{5}{18} = ${fx(rel)}$ m/s.`], ['Find the distance', `The trains are clear of each other after $${a} + ${b} = ${a + b}$ m of relative motion.`], ['Find the time', `$${a + b} / ${fx(rel)} = ${t}$ s.`]],
      // Fronts (or front and rear) meet at 0: clear when the rear of the first passes the far end of the second.
      chk: () => near((u * 5 * t) / 18 - a, b + ((opp ? -1 : 1) * v * 5 * t) / 18),
    }
  },
])

/* ── Algebra and numbers ── */
const F2 = (p, q) => `$${frac(p, q)}$`
G({ id: 'ga-algebra-relations', m: 1, w: 1.8, tpl: 'ga.algebra', tags: ['algebra', 'logarithms', 'exponents'], basis: ['cse-2024-1-ga-5', 'cse-2024-2-ga-4', 'cse-2025-2-ga-3', 'cse-2018-ga-7'] }, [
  (r) => {
    const n = r.int(2, 7)
    const k = r.pick([1, 2])
    const N = n ** k
    const plus = r.bool()
    const sg = plus ? '+' : '-'
    need(N > 2 && N < 80)
    // log(p² ± q²) form: ratio sum p/q + q/p, or its square relation
    if (plus) {
      const ask = r.pick([0, 1])
      if (!ask) return {
        t: `For positive real variables $p$ and $q$, if $\\log(p^2 + q^2) = \\log p + \\log q + ${k === 1 ? '' : k}\\log ${n}$, then the value of $\\dfrac{p^4 + q^4}{p^2 q^2}$ is`,
        mcq: num(N * N - 2, 'It is the square of the sum of the two ratios, less 2.', [[N * N, 'This forgets to subtract the middle term 2.'], [N, 'This is the value of $\\dfrac{p^2 + q^2}{pq}$.'], [N * N + 2, 'This adds the middle term instead of subtracting it.'], [N - 2, 'This subtracts 2 before squaring.'], [(k * n) ** 2 - 2, `This reads $${k}\\log ${n}$ as $\\log ${k * n}$.`]]),
        ap: 'Turn the sum of logarithms into the logarithm of a product. Then compare the two arguments and square the result.', con: ['Laws of logarithms', 'Algebraic identities'],
        st: [['Remove the logarithms', `$p^2 + q^2 = ${N}\\,pq$, because $\\log p + \\log q + ${k === 1 ? '' : k}\\log ${n} = \\log(${N}pq)$.`], ['Divide by $pq$', `$\\dfrac{p}{q} + \\dfrac{q}{p} = ${N}$.`], ['Square both sides', `$\\dfrac{p^2}{q^2} + 2 + \\dfrac{q^2}{p^2} = ${N * N}$, so $\\dfrac{p^4 + q^4}{p^2q^2} = ${N * N} - 2 = ${N * N - 2}$.`]],
        chk: () => { const q = 1.7; const p = (q * (N + Math.sqrt(N * N - 4))) / 2; return near(Math.log(p * p + q * q), Math.log(p) + Math.log(q) + k * Math.log(n)) && near((p ** 4 + q ** 4) / (p * p * q * q), N * N - 2) },
      }
      return {
        t: `For positive real variables $x$ and $y$, if $\\ln\\left(x^2 + y^2\\right) = \\ln x + \\ln y + ${k === 1 ? '' : k}\\ln ${n}$, then the value of $\\dfrac{(x + y)^2}{xy}$ is`,
        mcq: num(N + 2, 'The square of the sum adds $2xy$ to $x^2 + y^2$.', [[N, 'This is the value of $\\dfrac{x^2 + y^2}{xy}$.'], [N - 2, 'This is the value of $\\dfrac{(x - y)^2}{xy}$.'], [N + 1, 'This adds $xy$ in place of $2xy$.'], [N * N, 'This squares the ratio without need.'], [k * n + 2, `This reads $${k}\\ln ${n}$ as $\\ln ${k * n}$.`]]),
        ap: 'Turn the sum of logarithms into the logarithm of a product. Then expand the square.', con: ['Laws of logarithms', 'Algebraic identities'],
        st: [['Remove the logarithms', `The right side is $\\ln(${N}xy)$, so $x^2 + y^2 = ${N}xy$.`], ['Expand the square', `$(x + y)^2 = x^2 + y^2 + 2xy = ${N}xy + 2xy = ${N + 2}xy$.`], ['Divide by $xy$', `$\\dfrac{(x + y)^2}{xy} = ${N + 2}$.`]],
        chk: () => { const y = 0.9; const x = (y * (N + Math.sqrt(N * N - 4))) / 2; return near(x * x + y * y, N * x * y) && near((x + y) ** 2 / (x * y), N + 2) },
      }
    }
    const [a, b] = r.sample(range(2, 9), 2)
    need(gcd(a, b) === 1)
    const m = r.int(2, 9)
    // (a x + b y) : (a x - b y) = m : 1
    const [p, q] = [b * (m + 1), a * (m - 1)]
    return {
      t: `For two non-zero real variables $x$ and $y$, if $\\dfrac{${a}x + ${b}y}{${a}x ${sg} ${b}y} = ${m}$, then the value of $\\dfrac{x}{y}$ is`,
      mcq: frs([p, q], 'Cross multiplication gives this ratio.', [[[q, p], 'This is the value of $\\dfrac{y}{x}$.'], [[b * (m - 1), a * (m + 1)], 'This exchanges the sum and the difference.'], [[a * (m + 1), b * (m - 1)], 'This exchanges the two coefficients.'], [[b * m, a], 'This drops the terms without $m$.'], [[b, a], 'This ignores the value on the right side.']], 0),
      ap: 'Multiply out and collect the terms in the two variables on opposite sides. Only their ratio is needed.', con: ['Linear equation', 'Ratio'],
      st: [['Multiply out', `$${a}x + ${b}y = ${m}(${a}x - ${b}y) = ${m * a}x - ${m * b}y$.`], ['Collect the terms', `$${m * b + b}y = ${m * a - a}x$.`], ['Write the ratio', `$\\dfrac{x}{y} = \\dfrac{${m * b + b}}{${m * a - a}}${frac(p, q) === `\\frac{${p}}{${q}}` ? '' : ` = ${frac(p, q)}`}$.`]],
      chk: () => near((a * p + b * q) / (a * p - b * q), m),
    }
  },
  (r) => {
    const base = r.pick([2, 3, 5])
    const [a, b, c] = [r.int(1, 4), r.int(2, 6), r.int(1, 4)]
    const x = r.int(2, 9)
    // (base^a)^x · base^b = (base^c)^(x + d)
    const d = (a * x + b) / c - x
    need(whole(d) && d >= 1 && d < 12 && a !== c)
    const [A, B, D] = [base ** a, base ** b, base ** c]
    return {
      t: `If $${A}^{x} \\times ${B} = ${D}^{x + ${d}}$, then the value of $x$ is`,
      mcq: num(x, 'The exponents are equal only for this value.', [[Math.abs(b - d) / Math.abs(c - a), `This multiplies only $x$ by ${c} on the right and leaves ${d} alone.`], [(c * d + b) / Math.abs(c - a), 'This moves the constant to the other side without changing its sign.'], [Math.abs(c * d - b), 'This forgets to divide by the coefficient of $x$.'], [Math.abs(c * d - b) / (a + c), 'This adds the coefficients of $x$ instead of subtracting them.'], [Math.abs(c * d - a * b) / Math.abs(c - a), 'This multiplies exponents where they must be added.'], [x + d, 'This is the whole exponent on the right side.']]),
      ap: `Write every number as a power of ${base}. Equal powers of the same base have equal exponents.`, con: ['Laws of exponents'],
      st: [['Use one base', `$${A} = ${base}^{${a}}$, $${B} = ${base}^{${b}}$ and $${D} = ${base}^{${c}}$.`], ['Compare the exponents', `$${a === 1 ? '' : a}x + ${b} = ${c === 1 ? '' : `${c}(`}x + ${d}${c === 1 ? '' : ')'}$.`], ['Solve', `$${Math.abs(c - a) === 1 ? '' : Math.abs(c - a)}x = ${Math.abs(c * d - b)}$, so $x = ${x}$.`]],
      chk: () => range(0, 30).filter((v) => near(v * a * Math.log(base) + Math.log(B), (v + d) * c * Math.log(base))).join() === String(x),
    }
  },
  (r) => {
    // proportional: y = k1 x + k2 / x
    const [k1, k2] = [r.int(1, 7), r.int(1, 12)]
    const [x1, x2, x3] = r.sample([1, 2, 3, 4, 6, 12], 3)
    const f = (x) => k1 * x + k2 * 12 / x
    const [y1, y2, y3] = [x1, x2, x3].map(f)
    need(new Set([y1, y2, y3]).size === 3)
    return {
      t: `A quantity $y$ is the sum of two parts. One part is directly proportional to $x$ and the other is inversely proportional to $x$. If $y = ${y1}$ when $x = ${x1}$, and $y = ${y2}$ when $x = ${x2}$, then the value of $y$ when $x = ${x3}$ is`,
      mcq: num(y3, `The two constants are ${k1} and ${k2 * 12}.`, [[(y1 / x1) * x3, 'This treats $y$ as directly proportional to $x$ using the first pair.'], [(y1 * x1) / x3, 'This treats $y$ as inversely proportional to $x$ using the first pair.'], [y1 + ((y2 - y1) * (x3 - x1)) / (x2 - x1), 'This assumes that $y$ changes along a straight line.'], [k1 * x3, 'This is only the first part.'], [(k2 * 12) / x3, 'This is only the second part.'], [(y2 / x2) * x3, 'This treats $y$ as directly proportional to $x$ using the second pair.']]),
      ap: 'Write the quantity with two unknown constants. The two given pairs fix them.', con: ['Proportion', 'Simultaneous equations'],
      st: [['Write the relation', `$y = ax + \\dfrac{b}{x}$.`], ['Use the two pairs', `$${x1 === 1 ? '' : x1}a + \\dfrac{b}{${x1}} = ${y1}$ and $${x2 === 1 ? '' : x2}a + \\dfrac{b}{${x2}} = ${y2}$. Solving gives $a = ${k1}$ and $b = ${k2 * 12}$.`], ['Find the new value', `$y = ${k1} \\times ${x3} + \\dfrac{${k2 * 12}}{${x3}} = ${y3}$.`]],
      chk: () => { const d = x1 / x2 - x2 / x1; const b = (y1 * x2 - y2 * x1) / (x2 / x1 - x1 / x2); const a = (y1 - b / x1) / x1; return d !== 0 && near(a * x3 + b / x3, y3) },
    }
  },
])

G({ id: 'ga-algebra-roots', m: 2, w: 1.5, tpl: 'ga.algebra', tags: ['quadratic-equations', 'roots'], basis: ['cse-2022-ga-3', 'cse-2016-2-ga-5', 'cse-2021-2-ga-4'] }, [
  (r) => {
    const [p, q] = [r.int(1, 7), r.int(1, 12)]
    // x² + p x + q = 0, pair (x+a)(x+b) with a + b = p twice
    const pairs = range(-6, 12).filter((a) => a < p - a).map((a) => [a, p - a])
    const [A, B] = r.sample(pairs, 2)
    need(A[0] && A[1] && B[0] && B[1])
    const v = (A[0] * A[1] - q) * (B[0] * B[1] - q)
    need(v !== 0 && Math.abs(v) < 1500 && A[0] * A[1] !== q)
    const br = (a) => `(r ${a < 0 ? '-' : '+'} ${Math.abs(a)})`
    const all = r.shuffle([...A, ...B])
    const op = (x, why) => [`$${x}$`, why]
    const [a1, b1] = [A[0] * A[1], B[0] * B[1]]
    return {
      t: `Let $r$ be a root of the equation $x^2 + ${p === 1 ? '' : p}x + ${q} = 0$. Then the value of the expression $${all.map(br).join('')}$ is`,
      mcq: strs(op(v, 'Both products reduce to constants with the help of the equation.'), [op(-v, 'One of the two factors has the wrong sign.'), op(a1 * b1, `This is the value at $r = 0$, but 0 is not a root.`), op((a1 + q) * (b1 + q), `This uses $r^2 + ${p === 1 ? '' : p}r = ${q}$ instead of $-${q}$.`), op(a1 * b1 - q, `This subtracts ${q} only once from the product of the constants.`), op(a1 + b1 - 2 * q, 'This adds the two factors instead of multiplying them.')]),
      ap: 'Do not solve for the root. Group the factors in pairs whose constants have the same sum as the coefficient of the linear term.', con: ['Roots of a quadratic', 'Substitution'],
      st: [['Use the equation', `$r^2 + ${p === 1 ? '' : p}r = -${q}$.`], ['Pair the factors', `- $${br(A[0])}${br(A[1])} = r^2 + ${p === 1 ? '' : p}r ${a1 < 0 ? '-' : '+'} ${Math.abs(a1)} = ${a1 - q}$\n- $${br(B[0])}${br(B[1])} = r^2 + ${p === 1 ? '' : p}r ${b1 < 0 ? '-' : '+'} ${Math.abs(b1)} = ${b1 - q}$`], ['Multiply', `$(${a1 - q}) \\times (${b1 - q}) = ${v}$.`]],
      pit: ['The roots may be complex or irrational. The value of the expression is still an integer, so finding the root is wasted time.'],
      chk: () => { const D = p * p - 4 * q; const mul = ([a, b], [c, d]) => [a * c - b * d, a * d + b * c]; const root = D >= 0 ? [(-p + Math.sqrt(D)) / 2, 0] : [-p / 2, Math.sqrt(-D) / 2]; const z = all.reduce((w, a) => mul(w, [root[0] + a, root[1]]), [1, 0]); return near(z[0], v) && Math.abs(z[1]) < 1e-6 },
    }
  },
  (r) => {
    const [a, b] = [r.int(1, 12), r.int(1, 12)]
    const [P, Q] = [a + b, a * b]
    need(a !== b)
    const k = r.pick([0, 1, 2])
    const E = [
      ['\\alpha^2 + \\beta^2', [P * P - 2 * Q, 1], `(\\alpha + \\beta)^2 - 2\\alpha\\beta = ${P * P} - ${2 * Q}`],
      ['\\dfrac{\\alpha}{\\beta} + \\dfrac{\\beta}{\\alpha}', [P * P - 2 * Q, Q], `\\dfrac{(\\alpha + \\beta)^2 - 2\\alpha\\beta}{\\alpha\\beta} = \\dfrac{${P * P} - ${2 * Q}}{${Q}}`],
      ['\\alpha^3 + \\beta^3', [P ** 3 - 3 * P * Q, 1], `(\\alpha + \\beta)^3 - 3\\alpha\\beta(\\alpha + \\beta) = ${P ** 3} - ${3 * P * Q}`],
    ][k]
    const W = [
      [[[P * P, 1], 'This forgets the term $2\\alpha\\beta$.'], [[P * P - Q, 1], 'This subtracts $\\alpha\\beta$ only once.'], [[P * P + 2 * Q, 1], 'This adds $2\\alpha\\beta$ instead of subtracting it.'], [[P * P - 4 * Q, 1], 'This is $(\\alpha - \\beta)^2$.']],
      [[[P * P, Q], 'This forgets the term $2\\alpha\\beta$ in the numerator.'], [[P, Q], 'This is $\\dfrac{1}{\\alpha} + \\dfrac{1}{\\beta}$.'], [[P * P + 2 * Q, Q], 'This adds $2\\alpha\\beta$ instead of subtracting it.'], [[P * P - 2 * Q, P], 'This divides by the sum of the roots instead of the product.']],
      [[[P ** 3, 1], 'This forgets the term $3\\alpha\\beta(\\alpha + \\beta)$.'], [[P ** 3 - 3 * Q, 1], 'This leaves out the factor $(\\alpha + \\beta)$ in the second term.'], [[P ** 3 + 3 * P * Q, 1], 'This adds the second term instead of subtracting it.'], [[P ** 3 - P * Q, 1], 'This leaves out the factor 3.']],
    ][k]
    return {
      t: `The sum of the roots $\\alpha$ and $\\beta$ of a quadratic equation is ${P}, and the product of the roots is ${Q}. The value of $${E[0]}$ is`,
      mcq: frs(E[1], 'This follows from the identity in the sum and the product of the roots.', W, 0),
      ap: 'Write the expression with only the sum and the product of the roots. There is no need to find the roots.', con: ['Sum and product of roots', 'Algebraic identities'],
      st: [['Note what is given', `$\\alpha + \\beta = ${P}$ and $\\alpha\\beta = ${Q}$.`], ['Rewrite the expression', `$${E[0]} = ${E[2]}$.`], ['Work it out', `The value is $${frac(...E[1])}$.`]],
      ver: `The equation $x^2 - ${P}x + ${Q} = 0$ has the roots ${a} and ${b}, which give the same value.`,
      chk: () => near([a * a + b * b, a / b + b / a, a ** 3 + b ** 3][k], E[1][0] / E[1][1]),
    }
  },
  (r) => {
    const [a, b] = r.sample(range(1, 15), 2).sort((x, y) => x - y)
    const c = r.int(1, 9)
    const d = r.int(2, 30)
    const m = b * b - a * a
    // (x - a)^2 - (x - b)^2 = c x + d  →  2(b - a) x + a² - b² = c x + d
    const x = (d + m) / (2 * (b - a) - c)
    need(whole(x) && x > 0 && x < 60)
    return {
      t: `If $(x - ${a})^2 - (x - ${b})^2 = ${c === 1 ? '' : c}x + ${d}$, then the value of $x$ is`,
      mcq: num(x, 'The squares of $x$ cancel and a linear equation is left.', [[(m - d) / (2 * (b - a) - c), `This moves ${d} to the wrong side.`], [(d + m) / (2 * (b - a) + c), `This adds the term in $x$ from the right side instead of subtracting it.`], [Math.abs((d - m) / (2 * (b - a) - c)), 'This takes the constant of the left side with the wrong sign.'], [(d + m) / Math.abs(b - a - c), 'This forgets the factor 2 in the middle terms.'], [(d + b - a) / Math.abs(2 * (b - a) - c), `This uses $${b} - ${a}$ in place of $${b}^2 - ${a}^2$.`], [d + m, 'This forgets to divide by the coefficient of $x$.'], [a + b, 'This would make the two squares equal, but the right side is then not zero.']]),
      ap: 'Use the difference of two squares. The quadratic terms cancel at once.', con: ['Difference of squares', 'Linear equation'],
      st: [['Factor the left side', `$(x - ${a})^2 - (x - ${b})^2 = (${b} - ${a})(2x - ${a + b}) = ${2 * (b - a)}x - ${m}$.`], ['Set it equal to the right side', `$${2 * (b - a)}x - ${m} = ${c === 1 ? '' : c}x + ${d}$, so $${2 * (b - a) - c === 1 ? '' : 2 * (b - a) - c}x = ${d + m}$.`], ['Solve', `$x = ${x}$.`]],
      chk: () => near((x - a) ** 2 - (x - b) ** 2, c * x + d) && 2 * (b - a) !== c,
    }
  },
])

G({ id: 'ga-algebra-numbers', m: 1, w: 1.8, tpl: 'ga.algebra', tags: ['divisibility', 'digits'], basis: ['cse-2018-ga-4', 'cse-2017-1-ga-59', 'cse-2025-2-ga-5'] }, [
  (r) => {
    const [a, b, c] = r.sample([6, 8, 9, 10, 12, 14, 15, 16, 18, 20, 21, 24, 25, 28, 30], 3)
    const L = lcm(lcm(a, b), c)
    const k = r.int(1, 5)
    need(L < 1300 && L > Math.max(a, b, c) && k < Math.min(a, b, c))
    const neg = r.bool()
    const v = neg ? L - k : L + k
    return neg ? {
      t: `The smallest natural number that leaves the remainders ${a - k}, ${b - k} and ${c - k} when it is divided by ${a}, ${b} and ${c}, respectively, is`,
      mcq: num(v, `It is ${k} less than the least common multiple.`, [[L + k, `This leaves the remainder ${k} in every case.`], [L, 'This leaves the remainder 0 in every case.'], [a * b * c - k, 'This works, but it is not the smallest number.'], [2 * L - k, 'This works, but a smaller number also works.'], [L - 2 * k, `This is one step of ${k} too far.`]]),
      ap: 'Compare each remainder with its divisor. The shortfall is the same every time, so a small addition makes the number divisible by all three.', con: ['Least common multiple', 'Remainders'],
      st: [['Find the common shortfall', `$${a} - ${a - k} = ${b} - ${b - k} = ${c} - ${c - k} = ${k}$. So the number plus ${k} is divisible by all three.`], ['Find the least common multiple', `$\\text{lcm}(${a}, ${b}, ${c}) = ${L}$.`], ['Subtract', `$${L} - ${k} = ${v}$.`]],
      chk: () => range(1, L + 5).find((n) => n % a === a - k && n % b === b - k && n % c === c - k) === v,
    } : {
      t: `The smallest natural number greater than ${Math.max(a, b, c)} that leaves the remainder ${k} when it is divided by ${a}, by ${b} or by ${c} is`,
      mcq: num(v, `It is ${k} more than the least common multiple.`, [[L - k, `This is ${k} less than a common multiple, so the remainders are ${a - k}, ${b - k} and ${c - k}.`], [L, 'This leaves the remainder 0 in every case.'], [a * b * c + k, 'This works, but it is not the smallest number.'], [2 * L + k, 'This works, but a smaller number also works.'], [L * k, 'This multiplies by the remainder instead of adding it.']]),
      ap: 'Subtract the remainder first. The result must be a common multiple of the three divisors.', con: ['Least common multiple', 'Remainders'],
      st: [['Remove the remainder', `If the number is $n$, then $n - ${k}$ is divisible by ${a}, ${b} and ${c}.`], ['Find the least common multiple', `$\\text{lcm}(${a}, ${b}, ${c}) = ${L}$.`], ['Add the remainder back', `$n = ${L} + ${k} = ${v}$.`]],
      chk: () => range(Math.max(a, b, c) + 1, L + 9).find((n) => [a, b, c].every((d) => n % d === k)) === v,
    }
  },
  (r) => {
    const [a, b] = r.sample([2, 3, 7, 8, 12, 13, 17, 18, 22, 23, 27, 28, 4, 9, 14, 19], 2)
    const [m, n] = [r.int(20, 199), r.int(20, 199)]
    const pw = (x, e) => { let v = 1; for (let i = 0; i < e; i++) v = (v * x) % 10; return v }
    const cyc = (x) => { const c = [x % 10]; while (((c.at(-1) * x) % 10) !== c[0]) c.push((c.at(-1) * x) % 10); return c }
    const [ca, cb] = [cyc(a), cyc(b)]
    const v = (pw(a, m) + pw(b, n)) % 10
    need(v > 0 && a % 10 !== b % 10)
    return {
      t: `The digit in the units place of $${a}^{${m}} + ${b}^{${n}}$ is`,
      mcq: num(v, 'It follows from the cycles of the last digits.', [[pw(a, m), 'This is the last digit of the first power only.'], [pw(b, n), 'This is the last digit of the second power only.'], [(a + b) % 10, 'This adds the last digits of the bases and ignores the exponents.'], [(pw(a, m) * pw(b, n)) % 10, 'This is the last digit of the product, not of the sum.'], [(pw(a, m + 1) + pw(b, n + 1)) % 10, 'This is one step too far in both cycles.'], [(pw(a, m) + pw(b, n + 1)) % 10, 'This is one step too far in the second cycle.']]),
      ap: 'Last digits of powers repeat in a short cycle. Reduce each exponent by the length of its cycle.', con: ['Cyclicity of last digits', 'Modular arithmetic'],
      st: [['First power', `The last digits of the powers of ${a} repeat as ${ca.join(', ')}. The exponent ${m} leaves the remainder ${m % ca.length} on division by ${ca.length}, so the last digit is ${pw(a, m)}.`], ['Second power', `The last digits of the powers of ${b} repeat as ${cb.join(', ')}. The exponent ${n} leaves the remainder ${n % cb.length} on division by ${cb.length}, so the last digit is ${pw(b, n)}.`], ['Add', `$${pw(a, m)} + ${pw(b, n)} = ${pw(a, m) + pw(b, n)}$, so the units digit is ${v}.`]],
      pit: ['A remainder of 0 means the last entry of the cycle, not the first.'],
      chk: () => Number((BigInt(a) ** BigInt(m) + BigInt(b) ** BigInt(n)) % 10n) === v,
    }
  },
  (r) => {
    const n = r.int(6, 60) * 5 + r.int(0, 4)
    const p5 = range(1, 3).map((e) => Math.floor(n / 5 ** e)).filter((x) => x)
    const v = sum(p5)
    need(p5.length > 1)
    return {
      t: `The number of consecutive zeros at the end of $${n}!$ (the product of all the integers from 1 to ${n}) is`,
      mcq: num(v, 'Each zero needs one factor 5, and factors 2 are plentiful.', [[p5[0], 'This counts the multiples of 5 but forgets the extra factors from 25 and higher powers.'], [Math.floor(n / 10), 'This counts only the multiples of 10.'], [v + 1, 'This counts one factor 5 too many.'], [sum(range(1, 9).map((e) => Math.floor(n / 2 ** e))), 'This counts the factors 2, which are not the limit.'], [p5[0] + Math.floor(n / 10), 'This counts the multiples of 10 twice.']]),
      ap: 'Each zero at the end comes from one factor 10, that is a pair of 2 and 5. There are fewer factors 5, so count those.', con: ['Factorials', 'Prime factors'],
      st: [['Count the multiples of 5', `$\\lfloor ${n} / 5 \\rfloor = ${p5[0]}$ numbers give at least one factor 5.`], ['Add the extra factors', p5.slice(1).map((x, i) => `$\\lfloor ${n} / ${5 ** (i + 2)} \\rfloor = ${x}$`).join(' and ') + ' give one more factor each.'], ['Add up', `$${p5.join(' + ')} = ${v}$ factors 5, so there are ${v} zeros.`]],
      chk: () => { let f = 1n; for (let i = 2; i <= n; i++) f *= BigInt(i); return String(f).match(/0*$/)[0].length === v },
    }
  },
  (r) => {
    const [a, b] = [r.int(1, 9), r.int(0, 9)]
    const S = a + b
    const d = (a - b) * 9
    need(d !== 0 && b > 0)
    const N = 10 * a + b
    return {
      t: `The sum of the two digits of a two-digit number is ${S}. When the digits are interchanged, the number ${d > 0 ? 'decreases' : 'increases'} by ${Math.abs(d)}. The original number is`,
      mcq: num(N, `The digits are ${a} and ${b}.`, [[10 * b + a, 'This is the number after the digits are interchanged.'], [N + 9, `The sum of its digits is not ${S}, or the change is different.`], [N - 9, `Its digits do not give the stated change of ${Math.abs(d)}.`], [10 * b + a + 9, 'This does not satisfy both conditions.'], [10 * b + a - 9, 'This does not satisfy both conditions.'], [S * 9, 'This multiplies the sum of the digits by 9.']].filter(([x]) => x > 9 && x < 100)),
      ap: 'Write the number with its two digits. Interchanging them changes the value by 9 times the difference of the digits.', con: ['Place value', 'Simultaneous equations'],
      st: [['Write the number', `Let it be $10a + b$. Then $a + b = ${S}$.`], ['Use the interchange', `$(10a + b) - (10b + a) = 9(a - b) = ${d}$, so $a - b = ${a - b}$.`], ['Solve', `$a = ${a}$ and $b = ${b}$, so the number is ${N}.`]],
      chk: () => range(10, 99).filter((x) => { const [p, q] = [Math.floor(x / 10), x % 10]; return p + q === S && x - (10 * q + p) === d }).join() === String(N),
    }
  },
  (r) => {
    const base = r.pick([['a perfect square', 2], ['a perfect cube', 3]])
    const e = [r.int(1, 5), r.int(1, 4), r.pick([0, 0, 1, 2])]
    const P = [2, 3, r.pick([5, 7])]
    const N = P.reduce((x, p, i) => x * p ** e[i], 1)
    const y = P.reduce((x, p, i) => x * p ** ((base[1] - (e[i] % base[1])) % base[1]), 1)
    const dv = P.reduce((x, p, i) => x * p ** (e[i] % base[1]), 1)
    need(y > 1 && N > 40 && N < 3000 && y < 400)
    const o = base[1] === 2 ? 3 : 2
    const yo = P.reduce((x, p, i) => x * p ** ((o - (e[i] % o)) % o), 1)
    const fac = P.map((p, i) => (e[i] ? `${p}^{${e[i]}}` : '')).filter(Boolean).join(' \\times ')
    return {
      t: `The smallest natural number $y$ such that $y \\times ${N}$ is ${base[0]} is`,
      mcq: num(y, 'It adds exactly the factors that are missing.', [[dv, `This is the number by which ${N} must be divided, not multiplied.`], [yo, `This makes ${o === 2 ? 'a perfect square' : 'a perfect cube'}.`], [N, `Multiplying by the number itself gives a square${base[1] === 2 ? ', but a smaller factor is enough' : ', not a cube'}.`], [y * y, 'This uses the missing factors twice.'], [y * 2 ** base[1], 'This also works, but it is not the smallest.'], [N * N, 'This is far larger than needed.']]),
      ap: `Factorise the number. In ${base[0]} every exponent is a multiple of ${base[1]}.`, con: ['Prime factorisation', base[1] === 2 ? 'Perfect squares' : 'Perfect cubes'],
      st: [['Factorise', `$${N} = ${fac}$.`], ['Find the missing factors', P.map((p, i) => (e[i] ? `- The exponent of ${p} is ${e[i]}, and ${(base[1] - (e[i] % base[1])) % base[1] || 'no'} more factor${(base[1] - (e[i] % base[1])) % base[1] === 1 ? ' is' : 's are'} needed.` : '')).filter(Boolean).join('\n')], ['Multiply them', `$y = ${y}$, and $${y} \\times ${N} = ${y * N} = ${Math.round((y * N) ** (1 / base[1]))}^{${base[1]}}$.`]],
      chk: () => range(1, 500).find((q) => { const t = Math.round((q * N) ** (1 / base[1])); return t ** base[1] === q * N }) === y,
    }
  },
])

/* Axes and a broken line, for functions read from a graph. */
const plot = (pts, xt, yt, title, names = ['S', 'N(S)']) => {
  const X = (x) => fx(50 + x * 44, 1)
  const Y = (y) => fx(210 - y * 32, 1)
  return rawFig(430, 250, title, [
    `<line x1="50" y1="210" x2="412" y2="210" marker-end="url(#ah)"/>`, `<line x1="50" y1="225" x2="50" y2="16" marker-end="url(#ah)"/>`,
    ...xt.map(([x, l]) => `<line x1="${X(x)}" y1="206" x2="${X(x)}" y2="214"/>${T(X(x), 231, l)}`), ...yt.map(([y, l]) => `<line x1="46" y1="${Y(y)}" x2="54" y2="${Y(y)}"/>${T(32, Number(Y(y)) + 5, l)}`),
    T(404, 238, names[0]), T(84, 24, names[1]), T(38, 226, '0'),
    ...xt.map(([x]) => { const y = pts.find((p) => near(p[0], x))?.[1]; return y > 0 ? `<line x1="${X(x)}" y1="210" x2="${X(x)}" y2="${Y(y)}" stroke-dasharray="4 4" stroke-width="1"/><line x1="50" y1="${Y(y)}" x2="${X(x)}" y2="${Y(y)}" stroke-dasharray="4 4" stroke-width="1"/>` : '' }),
    `<polyline stroke-width="2.6" points="${pts.map(([x, y]) => `${X(x)},${Y(y)}`).join(' ')}"/>`,
  ].join('\n'))
}
G({ id: 'ga-algebra-function', m: 2, w: 1.5, tpl: 'ga.algebra', tags: ['functions', 'modulus'], basis: ['cse-2026-1-ga-8', 'cse-2017-1-ga-63', 'cse-2016-2-ga-10'] }, [
  (r) => {
    // N(S) = a·H_p(S) + b·H_q(S) with H_K(S) = max(S − K, 0)
    const [p, q] = [r.int(1, 3), r.int(4, 5)]
    const [a, b] = r.pick([[1, -1], [1, -2], [2, -2], [2, -1], [2, -3], [1, 1]])
    const f = (c, d) => (x) => c * Math.max(x - p, 0) + d * Math.max(x - q, 0)
    const g = f(a, b)
    const end = b === -2 && a === 1 ? 2 * q - p : a === 2 && b === -3 ? q + 2 * (q - p) : 7.4
    const xe = Math.min(end, 7.4)
    need(g(xe) >= -1e-9 && g(q) <= 5.6 && g(xe) <= 5.7)
    const u = r.pick([1, 5, 10, 20])
    const tm = (c, K, first) => `${c < 0 ? (first ? '-' : ' - ') : first ? '' : ' + '}${Math.abs(c) === 1 ? '' : Math.abs(c)}H_{${K * u}}(S)`
    const ex = ([c, d]) => `$${tm(c, p, 1)}${tm(d, q)}$`
    const sl = ([c, d]) => `slope ${c} between ${p * u} and ${q * u}, and slope ${c + d} after ${q * u}`
    const alt = [[1, -1], [1, -2], [2, -2], [2, -1], [2, -3], [1, 1], [1, 2]].filter((x) => x[0] !== a || x[1] !== b)
    return {
      t: `For positive real numbers $S$ and $K$, the function $H_K(S)$ is defined as $H_K(S) = \\max(S - K, 0)$.\n\nThe graph shows a function $N(S)$ for $0 \\leq S \\leq ${fx(xe * u)}$. Which one of the following expressions represents $N(S)$?`,
      fig: plot([[0, 0], [p, 0], [q, g(q)], [xe, g(xe)]], [[p, p * u], [q, q * u]], [[g(q), g(q) * u]], 'Graph of N(S) against S made of three straight parts'),
      mcq: { c: [ex([a, b]), `This has ${sl([a, b])}, as in the graph.`], w: r.shuffle(alt).slice(0, 3).map((x) => [ex(x), `This has ${sl(x)}. The graph does not.`]) },
      ap: 'Each term is zero up to its own number and then rises with a fixed slope. Read the slope of every straight part and see how it changes at each corner.', con: ['Piecewise linear functions', 'Slope'],
      st: [['Read the first rise', `Up to ${p * u} the function is 0. From ${p * u} to ${q * u} it rises by ${g(q) * u}, so the slope is $${g(q) * u} / ${(q - p) * u} = ${a}$. Only $H_{${p * u}}$ is active here, so its coefficient is ${a}.`], ['Read the slope after the second corner', `After ${q * u} the graph ${a + b === 0 ? 'is flat, so the slope is 0' : a + b > 0 ? `rises with slope ${a + b}` : `falls with slope ${a + b}`}. Both terms are active: $${a} + b = ${a + b}$, so $b = ${b}$.`], ['Write the function', `$N(S) = ${ex([a, b]).slice(1, -1)}$.`]],
      chk: () => [p + 0.5, q, xe].every((x) => near(f(a, b)(x), g(x))) && alt.every((x) => !near(f(...x)(xe), g(xe)) || !near(f(...x)(q), g(q))),
    }
  },
  (r) => {
    const [a, b] = [r.int(-6, 4), r.int(1, 8)].map((x, i, y) => (i ? y[0] + x : x))
    const c = b - a + r.int(0, 9)
    const n = range(-60, 60).filter((x) => Math.abs(x - a) + Math.abs(x - b) <= c).length
    const m = (x) => (x === 0 ? '|x|' : `|x ${x < 0 ? '+' : '-'} ${Math.abs(x)}|`)
    const [lo, hi] = [(a + b - c) / 2, (a + b + c) / 2]
    const A = [Math.ceil(lo), Math.floor(hi)]
    return {
      t: `The number of integers $x$ that satisfy $${m(a)} + ${m(b)} \\leq ${c}$ is`,
      mcq: num(n, `They are the integers from ${A[0]} to ${A[1]}.`, [[n - 1, 'This counts the steps between the first and the last integer, not the integers.'], [b - a + 1, `This counts only the integers from ${a} to ${b}.`], [n - 2, 'This leaves out both end points.'], [c, 'This takes the number on the right side as the count.'], [2 * c + 1, 'This solves $|x| \\leq c$ for the number on the right side.'], [n + 1, 'This counts one integer that does not satisfy the condition.']]),
      ap: `The left side is the sum of the distances of $x$ from ${a} and ${b} on the number line. It is constant between them and grows by 2 for each step outside.`, con: ['Absolute value', 'Distance on a line'],
      st: [['Look between the two points', `For $${a} \\leq x \\leq ${b}$ the sum of the distances is ${b - a}, which is not more than ${c}. All these integers qualify.`], ['Go outside', `For $x > ${b}$ the sum is $2x ${a + b > 0 ? '-' : '+'} ${Math.abs(a + b)} \\leq ${c}$, so $x \\leq ${fx(hi)}$. By symmetry, $x \\geq ${fx(lo)}$ on the other side.`], ['Count', `The integers run from ${A[0]} to ${A[1]}, which are $${A[1]} - (${A[0]}) + 1 = ${n}$ numbers.`]],
      chk: () => A[1] - A[0] + 1 === n,
    }
  },
  (r) => {
    const [a, b] = [r.int(2, 6), r.int(1, 12)]
    const c = r.int(1, 4)
    const x = r.int(2, 9)
    const d = a * x - b + c * x
    // max of min(ax − b, d − cx)
    need(a * x - b > 0 && d > 0)
    const v = a * x - b
    return {
      t: `For a real number $x$, let $f(x) = \\min(${a}x - ${b},\\ ${d} - ${c === 1 ? '' : c}x)$, where $\\min(p, q)$ is the smaller of $p$ and $q$. The maximum value of $f(x)$ is`,
      mcq: num(v, `The two lines meet at $x = ${x}$, where both have the value ${v}.`, [[d, `This is the value of the second line at $x = 0$, where the first line is smaller.`], [x, 'This is the point at which the maximum is reached, not the maximum value.'], [v + a, 'This is the first line one step after the crossing, where the second line is already smaller.'], [d - b, 'This adds the constants and ignores $x$.'], [v + c, 'This is the second line one step before the crossing, where the first line is smaller.'], [v - c, 'This is the value one step after the crossing.']]),
      ap: 'One line rises and the other falls. The smaller of the two is largest exactly where they cross.', con: ['Piecewise linear functions', 'Maximum of a minimum'],
      st: [['See how the lines run', `$${a}x - ${b}$ rises with $x$ and $${d} - ${c === 1 ? '' : c}x$ falls.`], ['Find the crossing', `$${a}x - ${b} = ${d} - ${c === 1 ? '' : c}x$ gives $${a + c}x = ${d + b}$, so $x = ${x}$.`], ['Read the value', `$f(${x}) = ${a} \\times ${x} - ${b} = ${v}$. To the left the rising line is smaller than this, and to the right the falling line is.`]],
      chk: () => near(Math.max(...range(-2000, 2000).map((i) => Math.min((a * i) / 100 - b, d - (c * i) / 100))), v),
    }
  },
])

/* ── Geometry ── */
const shade = 'fill="currentColor" fill-opacity="0.22"'
const line = (a, b, o = '') => `<line x1="${fx(a[0], 1)}" y1="${fx(a[1], 1)}" x2="${fx(b[0], 1)}" y2="${fx(b[1], 1)}" ${o}/>`
const poly = (ps, o = '') => `<polygon points="${ps.map((p) => `${fx(p[0], 1)},${fx(p[1], 1)}`).join(' ')}" ${o}/>`
const mixp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
const pis = (c, w) => strs(c, w)
const PI = (x, d = 1) => { const f = frac(x, d); return f === '1' ? '\\pi' : /frac/.test(f) ? f.replace(/\\frac\{1\}/, '\\frac{\\pi}').replace(/\\frac\{(\d+)\}/, '\\frac{$1\\pi}') : `${f}\\pi` }
/** Numeric area under a membership test, on a fine grid. */
const area = (w, h, inside, n = 900) => { let c = 0; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (inside(((i + 0.5) * w) / n, ((j + 0.5) * h) / n)) c++; return (c * w * h) / (n * n) }
G({ id: 'ga-geometry-circle', m: 2, w: 2, tpl: 'ga.geometry', tags: ['geometry', 'area'], basis: ['cse-2020-ga-8', 'da-2026-ga-10', 'cse-2018-ga-3'] }, [
  (r) => {
    const R0 = r.int(2, 15) * 2
    const th = r.pick([30, 45, 60, 90, 120])
    const sinS = { 30: [1, 2, ''], 45: [1, 2, '\\sqrt{2}'], 60: [1, 2, '\\sqrt{3}'], 90: [1, 1, ''], 120: [1, 2, '\\sqrt{3}'] }[th]
    const A = (m, d = 1) => `$${frac(R0 * R0 * sinS[0] * m, sinS[1] * d)}${sinS[2]}$`
    const c = 100
    const O = [170, 125]
    const at = (deg) => [O[0] + c * Math.cos((deg * Math.PI) / 180), O[1] - c * Math.sin((deg * Math.PI) / 180)]
    const Q = at(90)
    const [P1, R1] = [at(270 - th), at(270 + th)]
    const sec = `$${PI(R0 * R0 * th, 180)}$`
    return {
      t: `In the given figure, $P$, $Q$ and $R$ are three points on a circle of radius ${R0} cm with centre $O$. It is given that $PQ = RQ$ and $\\angle PQR = ${th}^\\circ$. The figure is representative.\n\nThe area of the shaded region $PQRO$ (in cm²) is`,
      fig: rawFig(340, 250, 'Circle with centre O, points P, Q, R on it and the quadrilateral PQRO shaded', [`<circle cx="${O[0]}" cy="${O[1]}" r="${c}"/>`, poly([P1, Q, R1, O], shade), `<circle cx="${O[0]}" cy="${O[1]}" r="2.5" fill="currentColor"/>`, T(O[0], th === 90 ? O[1] + 20 : th > 90 ? O[1] + 20 : O[1] - 10, 'O'), T(Q[0], Q[1] - 8, 'Q'), T(fx(P1[0] - 14, 1), fx(P1[1] + 12, 1), 'P'), T(fx(R1[0] + 14, 1), fx(R1[1] + 12, 1), 'R')].join('\n')),
      mcq: pis([A(1), 'It is the sum of two equal triangles, each with two sides equal to the radius.'], [[A(1, 2), 'This is the area of one of the two triangles only.'], [A(2), 'This leaves out the factor $\\frac{1}{2}$ in the area of a triangle.'], [sec, `This is a sector of ${th}°, not the region bounded by straight lines.`], [`$${R0 * R0}$`, `This is the square of the radius, without the sine of the angle.`], [`$${PI(R0 * R0 * th, 360)}$`, 'This is a sector, and the region has straight sides only.']]),
      ap: 'Draw the line from the centre to $Q$. It splits the region into two congruent triangles whose equal sides are radii.', con: ['Angle at the centre', 'Area of a triangle'],
      st: [['Find the angle at the centre', `The angle at the centre over the arc $PR$ is $2 \\times ${th}^\\circ = ${2 * th}^\\circ$.${th < 90 ? '' : ' (It is measured on the side away from $Q$.)'} The other two angles at $O$ are equal because $PQ = RQ$, so $\\angle POQ = \\angle QOR = \\dfrac{360^\\circ - ${2 * th}^\\circ}{2} = ${180 - th}^\\circ$.`], ['Find the area of one triangle', `$\\dfrac{1}{2} \\times ${R0} \\times ${R0} \\times \\sin ${180 - th}^\\circ = ${A(1, 2).slice(1, -1)}$ cm².`], ['Double it', `Area of $PQRO = 2 \\times ${A(1, 2).slice(1, -1)} = ${A(1).slice(1, -1)}$ cm².`]],
      sc: 'For such a figure the area is $r^2 \\sin \\angle PQR$.',
      chk: () => { const v = [P1, Q, R1, O]; const a = Math.abs(sum(v.map((p, i) => p[0] * v[(i + 1) % 4][1] - v[(i + 1) % 4][0] * p[1]))) / 2; return near((a * R0 * R0) / (c * c), (R0 * R0 * sinS[0]) / sinS[1] * ({ '': 1, '\\sqrt{2}': Math.SQRT2, '\\sqrt{3}': Math.sqrt(3) })[sinS[2]]) },
    }
  },
  (r) => {
    const a = r.int(1, 10) * 4
    const k = r.int(0, 3)
    const S = 180
    const [x0, y0] = [40, 25]
    const q = a * a
    const sq = `<rect x="${x0}" y="${y0}" width="${S}" height="${S}"/>`
    const h = S / 2
    const V = [
      { say: 'a circle touches all four sides of a square, and a smaller square has its corners on the circle. The shaded region lies inside the circle and outside the smaller square', inner: 1,
        val: [`$${PI(q, 4)} - ${q / 2}$`, (Math.PI * q) / 4 - q / 2], st: [['Area of the circle', `Its radius is $${a} / 2 = ${a / 2}$ cm, so its area is $${PI(q, 4)}$ cm².`], ['Area of the smaller square', `Its diagonal is the diameter ${a} cm, so its area is $\\dfrac{1}{2} \\times ${a}^2 = ${q / 2}$ cm².`]],
        w: [[`$${q} - ${PI(q, 4)}$`, 'This is the region outside the circle and inside the larger square.'], [`$${PI(q, 2)} - ${q / 2}$`, 'This uses a wrong area for the circle. The radius is half the side.'], [`$${PI(q, 4)} - ${q / 4}$`, 'This takes the side of the smaller square as half the side of the larger one.']],
        ok: (x, y) => { const [u, v] = [Math.abs(x - a / 2), Math.abs(y - a / 2)]; return u * u + v * v < q / 4 && u + v > a / 2 } },
      { say: `four quarter circles of radius ${a / 2} cm are drawn inside a square with their centres at its corners. The shaded region is the part of the square outside all four quarter circles`, body: `<path d="M${x0 + h},${y0} A${h},${h} 0 0 0 ${x0 + S},${y0 + h} A${h},${h} 0 0 0 ${x0 + h},${y0 + S} A${h},${h} 0 0 0 ${x0},${y0 + h} A${h},${h} 0 0 0 ${x0 + h},${y0} Z" ${shade}/>${sq}`,
        val: [`$${q} - ${PI(q, 4)}$`, q - (Math.PI * q) / 4], st: [['Area of the square', `$${a}^2 = ${q}$ cm².`], ['Join the quarter circles', `Four quarter circles of radius ${a / 2} cm make one full circle, with area $\\pi \\times ${a / 2}^2 = ${PI(q, 4)}$ cm².`]],
        w: [[`$${PI(q, 4)}$`, 'This is the area of the four quarter circles, not of the rest.'], [`$${q} - ${PI(q, 16)}$`, 'This subtracts only one of the four quarter circles.'], [`$${PI(q, 8)}$`, 'This is only half of the area of the circular parts.'], [`$${q} - ${PI(a)}$`, 'This subtracts the circumference in place of the area.']],
        ok: (x, y) => [[0, 0], [a, 0], [0, a], [a, a]].every(([u, v]) => (x - u) ** 2 + (y - v) ** 2 > q / 4) },
      { say: `two quarter circles of radius ${a} cm are drawn inside a square with their centres at two opposite corners. The shaded region is common to both quarter circles`, body: `<path d="M${x0},${y0} A${S},${S} 0 0 1 ${x0 + S},${y0 + S} A${S},${S} 0 0 1 ${x0},${y0} Z" ${shade}/>${sq}`,
        val: [`$${PI(q, 2)} - ${q}$`, (Math.PI * q) / 2 - q], st: [['Add the two quarter circles', `Each has the area $\\dfrac{1}{4} \\pi \\times ${a}^2 = ${PI(q, 4)}$ cm², so together they have $${PI(q, 2)}$ cm².`], ['See what this sum covers', `The two quarter circles cover the whole square of ${q} cm², and the shaded region is counted twice.`]],
        w: [[`$${q} - ${PI(q, 4)}$`, 'This is the part of the square outside one quarter circle.'], [`$${2 * q} - ${PI(q, 2)}$`, 'This is the part of the square that is not shaded.'], [`$${PI(q, 4)} - ${q / 2}$`, 'This is only half of the shaded region, on one side of the diagonal.'], [`$${PI(q, 4)}$`, 'This is a full quarter circle.']],
        ok: (x, y) => x * x + (a - y) ** 2 < q && (a - x) ** 2 + y * y < q },
      { say: `semicircles are drawn inside a square on two opposite sides as diameters. The shaded region is the part of the square outside both semicircles`, body: `<path d="M${x0},${y0} A${h},${h} 0 0 1 ${x0},${y0 + S} H${x0 + S} A${h},${h} 0 0 1 ${x0 + S},${y0} Z" ${shade}/>${sq}`,
        val: [`$${q} - ${PI(q, 4)}$`, q - (Math.PI * q) / 4], st: [['Area of the square', `$${a}^2 = ${q}$ cm².`], ['Join the two semicircles', `Their diameter is the side, ${a} cm, so together they make one circle of radius ${a / 2} cm and area $${PI(q, 4)}$ cm².`]],
        w: [[`$${q} - ${PI(q, 8)}$`, 'This subtracts only one of the two semicircles.'], [`$${PI(q, 4)}$`, 'This is the area of the semicircles, not of the rest.'], [`$${PI(q, 8)}$`, 'This is only half of the area of the circular parts.'], [`$${q} - ${PI(a)}$`, 'This subtracts a circumference in place of an area.']],
        ok: (x, y) => x * x + (y - a / 2) ** 2 > q / 4 && (a - x) ** 2 + (y - a / 2) ** 2 > q / 4 },
    ][k]
    const body = V.inner ? `<path fill-rule="evenodd" ${shade} d="M${x0},${y0 + h} a${h},${h} 0 1 0 ${S},0 a${h},${h} 0 1 0 ${-S},0 Z M${x0 + h},${y0} L${x0 + S},${y0 + h} L${x0 + h},${y0 + S} L${x0},${y0 + h} Z"/>${sq}` : V.body
    return {
      t: `In the given figure, ${V.say}. The side of the ${V.inner ? 'larger ' : ''}square is ${a} cm.\n\nThe area of the shaded region (in cm²) is`,
      fig: rawFig(260, 250, 'Square with a shaded region bounded by straight lines and circular arcs', `${body}\n${T(x0 + h, y0 + S + 19, `${a} cm`)}`),
      mcq: pis([V.val[0], 'It is the difference of the two areas found in the steps.'], V.w),
      ap: 'Write the shaded region as a sum or difference of squares and parts of circles. Add the parts of circles before you subtract.', con: ['Area of a circle', 'Composite figures'],
      st: [...V.st, ['Combine the areas', `Shaded area $= ${V.val[0].slice(1, -1)} \\approx ${fx(V.val[1])}$ cm².`]],
      chk: () => Math.abs(area(a, a, V.ok) - V.val[1]) < 0.004 * q,
    }
  },
  (r) => {
    const c = r.int(2, 15) * 2
    const [Ro, ri] = [95, 55]
    const y = 120 + ri
    const dx = Math.sqrt(Ro * Ro - ri * ri)
    const give = r.bool()
    const q = (c * c) / 4
    return {
      t: give ? `The figure shows two circles with the same centre. A chord $AB$ of the larger circle touches the smaller circle and has a length of ${c} cm.\n\nThe area of the ring between the two circles (in cm²) is` : `The figure shows two circles with the same centre. The area of the ring between them is $${PI(q)}$ cm². A chord $AB$ of the larger circle touches the smaller circle.\n\nThe length of $AB$ (in cm) is`,
      fig: rawFig(300, 240, 'Two concentric circles with a chord AB of the larger one touching the smaller one', `<path fill-rule="evenodd" ${shade} d="M55,120 a95,95 0 1 0 190,0 a95,95 0 1 0 -190,0 Z M95,120 a55,55 0 1 0 110,0 a55,55 0 1 0 -110,0 Z"/>${line([150 - dx, y], [150 + dx, y])}<circle cx="150" cy="120" r="2.5" fill="currentColor"/>${T(fx(150 - dx - 13, 1), y + 14, 'A')}${T(fx(150 + dx + 13, 1), y + 14, 'B')}`),
      mcq: give ? pis([`$${PI(q)}$`, 'The difference of the squares of the radii is the square of half the chord.'], [[`$${PI(c * c)}$`, 'This uses the whole chord instead of half of it.'], [`$${PI(c)}$`, 'This is a length (the circumference of a circle with diameter $AB$), not an area.'], [`$${PI(c * c, 2)}$`, 'This halves the square of the chord instead of squaring the half.'], [`$${PI(q, 2)}$`, 'This is half of the ring.']]) : num(c, 'Half of the chord is the square root of the difference of the squared radii.', [[c / 2, 'This is only half of the chord.'], [q, 'This is the area divided by $\\pi$.'], [2 * c, 'This doubles the chord once too often.'], [q / 2, 'This halves the area instead of taking the square root.']]),
      ap: 'Draw the radius of the smaller circle to the point of contact and the radius of the larger circle to $A$. They form a right triangle.', con: ['Tangent and radius', 'Pythagoras theorem'],
      st: [['Set up the right triangle', 'Let the radii be $R$ and $r$. The radius to the point of contact is perpendicular to the chord and cuts it in half.'], ['Use the theorem of Pythagoras', `$R^2 - r^2 = \\left(\\dfrac{AB}{2}\\right)^2$${give ? ` $= ${c / 2}^2 = ${q}$` : ''}.`], [give ? 'Find the area of the ring' : 'Compare with the area', give ? `$\\pi R^2 - \\pi r^2 = \\pi (R^2 - r^2) = ${PI(q)}$ cm².` : `$\\pi(R^2 - r^2) = ${PI(q)}$ gives $\\left(\\dfrac{AB}{2}\\right)^2 = ${q}$, so $AB = 2 \\times ${c / 2} = ${c}$ cm.`]],
      sc: 'The radii are not given, so any choice must give the same result. Let the small circle shrink to a point: the chord becomes a diameter.',
      chk: () => [1, 3.7].every((ri2) => { const R2 = Math.hypot(ri2, c / 2); return near(R2 * R2 - ri2 * ri2, q) }),
    }
  },
])

G({ id: 'ga-geometry-triangle', m: 2, w: 2, tpl: 'ga.geometry', tags: ['geometry', 'area', 'ratio'], basis: ['cse-2025-1-ga-7', 'cse-2025-2-ga-9', 'cse-2021-1-ga-2'] }, [
  (r) => {
    const [m, n] = [r.int(1, 5), r.int(1, 5)]
    need(gcd(m, n) === 1)
    const k = r.int(1, 9)
    const small = m * m * k
    const all = (m + n) ** 2 * k
    const trap = all - small
    const mode = r.int(0, 2)
    const [A, B, Cc] = [[170, 25], [40, 215], [330, 215]]
    const t = m / (m + n)
    const [D, E] = [mixp(A, B, t), mixp(A, Cc, t)]
    const fig = rawFig(370, 245, 'Triangle PQR with S on PQ, T on PR and ST parallel to QR', [poly([A, B, Cc]), line(D, E), T(A[0], 18, 'P'), T(26, 222, 'Q'), T(345, 222, 'R'), T(fx(D[0] - 14, 1), fx(D[1] + 4, 1), 'S'), T(fx(E[0] + 14, 1), fx(E[1] + 4, 1), 'T')].join(''))
    const g = [['triangle $PST$', small], ['quadrilateral $SQRT$', trap], ['triangle $PQR$', all]]
    const [gi, wi] = [[0, 1], [1, 0], [2, 1]][mode]
    return {
      t: `In the given figure, $ST$ is parallel to $QR$ and $PS : SQ = ${m} : ${n}$. The area of ${g[gi][0]} is ${g[gi][1]} cm². The figure is representative.\n\nThe area of ${g[wi][0]} (in cm²) is`,
      fig, mcq: num(g[wi][1], 'Areas of similar triangles are in the ratio of the squares of their sides.', [[g[gi][1] * [n / m, m / n, n / (m + n)][mode], 'This uses the ratio of the lengths instead of the ratio of the areas.'], [g[gi][1] * [(n * n) / (m * m), (m * m) / (n * n), (n * n) / ((m + n) ** 2)][mode], `This squares the ratio ${m} : ${n} of the two parts, but $SQRT$ is not a triangle similar to $PST$.`], [g[3 - gi - wi][1], `This is the area of ${g[3 - gi - wi][0]}.`], [g[gi][1] * [(m + n) / m, m / (m + n), m / (m + n)][mode], 'This compares areas by the ratio of the sides.'], [g[wi][1] + k, 'This counts one part too many.'], [Math.abs(g[wi][1] - k), 'This counts one part too few.']]),
      ap: 'The two triangles are similar. Use the whole side, not the part below the parallel line, and square the ratio.', con: ['Similar triangles', 'Ratio of areas'],
      st: [['Find the ratio of the sides', `$\\dfrac{PS}{PQ} = \\dfrac{${m}}{${m} + ${n}} = \\dfrac{${m}}{${m + n}}$.`], ['Find the ratio of the areas', `$\\dfrac{\\text{area } PST}{\\text{area } PQR} = \\dfrac{${m * m}}{${(m + n) ** 2}}$. So $PST$ has ${m * m} parts, $PQR$ has ${(m + n) ** 2} and $SQRT$ has $${(m + n) ** 2} - ${m * m} = ${(m + n) ** 2 - m * m}$.`], ['Scale to the given area', `One part is ${k} cm², so the area of ${g[wi][0]} is $${[small, trap, all][wi] / k} \\times ${k} = ${g[wi][1]}$ cm².`]],
      chk: () => { const ar = (p, q, z) => Math.abs((q[0] - p[0]) * (z[1] - p[1]) - (z[0] - p[0]) * (q[1] - p[1])) / 2; const s1 = ar(A, D, E); const s2 = ar(A, B, Cc); return near(s1 / s2, small / all) },
    }
  },
  (r) => {
    const [m, n, p, q] = range(1, 4).map(() => r.int(1, 5))
    need(gcd(m, n) === 1 && gcd(p, q) === 1 && !(m === n && p === q))
    const u = r.int(1, 6)
    const all = (m + n) * (p + q) * u
    need(all <= 240)
    const which = r.int(0, 1)
    // D on QR with QD:DR=m:n; E on PD with PE:ED=p:q. areas PQE, EDR
    const v = which ? n * q * u : m * p * u
    const [A, B, Cc] = [[190, 25], [40, 215], [335, 215]]
    const D = mixp(B, Cc, m / (m + n))
    const E = mixp(A, D, p / (p + q))
    const ar = (a, b, c) => Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])) / 2
    const reg = which ? [E, D, Cc] : [A, B, E]
    const nm = which ? '$TSR$' : '$PQT$'
    return {
      t: `In the given figure, $S$ is a point on side $QR$ of triangle $PQR$ with $QS : SR = ${m} : ${n}$, and $T$ is a point on $PS$ with $PT : TS = ${p} : ${q}$. The area of triangle $PQR$ is ${all} cm². The figure is representative.\n\nThe area of the shaded triangle ${nm} (in cm²) is`,
      fig: rawFig(370, 245, 'Triangle PQR with S on QR, T on PS and one small triangle shaded', [poly([A, B, Cc]), poly(reg, shade), line(A, D), line(which ? B : Cc, E, 'stroke-dasharray="4 4"'), T(A[0], 18, 'P'), T(26, 222, 'Q'), T(349, 222, 'R'), T(fx(D[0], 1), 234, 'S'), T(fx(E[0] + (which ? -13 : 13), 1), fx(E[1] - 4, 1), 'T')].join('')),
      mcq: num(v, 'Triangles with the same height have areas in the ratio of their bases, and this is used twice.', [[which ? n * p * u : m * q * u, 'This uses the other part of $PS$.'], [which ? m * q * u : n * p * u, 'This uses the other side of $PS$.'], [which ? n * (p + q) * u : m * (p + q) * u, `This is the area of the whole triangle ${which ? '$PSR$' : '$PQS$'}.`], [(all * (which ? q : p)) / (p + q), 'This uses only the second ratio.'], [which ? m * p * u : n * q * u, 'This uses the wrong part in both ratios.'], [all / 4, 'This assumes that both points are midpoints.']]),
      ap: 'Triangles with the same height have areas in the ratio of their bases. Apply this first to the points on $QR$ and then to the points on $PS$.', con: ['Triangles of equal height', 'Ratio of areas'],
      st: [['Split the large triangle along $PS$', `The area of ${which ? '$PSR$' : '$PQS$'} is $\\dfrac{${which ? n : m}}{${m + n}} \\times ${all} = ${(which ? n : m) * (p + q) * u}$ cm².`], ['Split this part at $T$', `${which ? '$TSR$ and $PTR$' : '$PQT$ and $TQS$'} share the height from ${which ? '$R$' : '$Q$'} to $PS$, so ${nm} has $\\dfrac{${which ? q : p}}{${p + q}}$ of it.`], ['Multiply', `$\\dfrac{${which ? q : p}}{${p + q}} \\times ${(which ? n : m) * (p + q) * u} = ${v}$ cm².`]],
      chk: () => near((ar(...reg) / ar(A, B, Cc)) * all, v),
    }
  },
  (r) => {
    const [a, b] = r.sample(range(3, 60), 2)
    const v = (a * b) / (a + b)
    need(whole(v))
    const k = 190 / Math.max(a, b)
    const [w, h] = [Math.max(b * k, 90), Math.max(a * k, 90)]
    const z = (w * h) / (w + h)
    return {
      t: `In the given figure, $PQR$ is a triangle with a right angle at $Q$, $PQ = ${a}$ cm and $QR = ${b}$ cm. The square $QSTU$ has the corner $T$ on $PR$, $S$ on $QR$ and $U$ on $PQ$. The figure is representative.\n\nThe side of the square (in cm) is`,
      fig: rawFig(fx(w + 90, 0), fx(h + 60, 0), 'Right triangle PQR with a square in the corner Q that touches PR at T', `<g transform="translate(40 28)">${poly([[0, 0], [0, h], [w, h]])}${poly([[0, h], [z, h], [z, h - z], [0, h - z]], shade)}${T(-12, 4, 'P')}${T(-12, fx(h + 8, 1), 'Q')}${T(fx(w + 13, 1), fx(h + 8, 1), 'R')}${T(fx(z, 1), fx(h + 19, 1), 'S')}${T(fx(z + 11, 1), fx(h - z - 4, 1), 'T')}${T(-13, fx(h - z + 5, 1), 'U')}</g>`),
      mcq: num(v, 'The two small triangles are similar to the large one.', [[Math.min(a, b) / 2, 'This is half of the shorter side. It would be right only for equal sides.'], [(a + b) / 4, 'This is a quarter of the sum of the two sides.'], [(a * b) / (2 * (a + b)), 'This uses the area $ab/2$ in place of the product $ab$.'], [Math.abs(a - b), 'This is the difference of the two sides.'], [(2 * a * b) / (a + b), 'This is the harmonic mean of the two sides, twice the correct value.'], [v + 1, 'With this side the corner $T$ would lie outside the triangle.'], [v - 1, 'With this side the corner $T$ would lie inside the triangle.']]),
      ap: 'Compare the small triangle above the square with the whole triangle. They have the same angles.', con: ['Similar triangles', 'Area'],
      st: [['Name the side', `Let the side be $x$. Then $PU = ${a} - x$ and $UT = x$.`], ['Use similar triangles', `$PUT$ is similar to $PQR$, so $\\dfrac{${a} - x}{x} = \\dfrac{${a}}{${b}}$.`], ['Solve', `$${b}(${a} - x) = ${a}x$ gives $${a + b}x = ${a * b}$, so $x = ${v}$ cm.`]],
      ver: `By areas: $\\dfrac{1}{2} \\times ${a} \\times ${v} + \\dfrac{1}{2} \\times ${b} \\times ${v} = ${fx((v * (a + b)) / 2)} = \\dfrac{1}{2} \\times ${a} \\times ${b}$.`,
      chk: () => near(v / b + v / a, 1),
    }
  },
  (r) => {
    const a = r.int(3, 20)
    const tn = r.pick([[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25]])
    // QL = a·tan(angle), PL = a/cos
    const [o, ad, hy] = tn
    const s0 = a * ad
    need(s0 <= 120)
    const PL = a * hy
    const PN = (s0 * s0) / PL
    need(near(PN, Number(fx(PN))))
    const z = 130
    const c = ad / hy
    const si = o / hy
    // square P(0,0) Q(0,z)?  P bottom left, Q bottom right, R top right, S top left
    const P0 = [70, 190]
    const L0 = [P0[0] + z, P0[1] - (z * o) / ad]
    const N0 = [P0[0] - z * c * si, P0[1] - z * c * c]
    const M0 = [L0[0] + N0[0] - P0[0], L0[1] + N0[1] - P0[1]]
    const Sx = [P0[0], P0[1] - z]
    return {
      t: `In the given figure, $PQRS$ is a square of side ${s0} cm and $PLMN$ is a rectangle. The corner $L$ of the rectangle is on the side $QR$, and the side $MN$ of the rectangle passes through the corner $S$ of the square. If $PL = ${PL}$ cm, the length of $PN$ (in cm) is\n\nNote: The figure shown is representative.`,
      fig: rawFig(fx(P0[0] + z + 34 - Math.min(0, N0[0] - 28), 0), fx(P0[1] + 30 - Math.min(0, M0[1] - 28), 0), 'Square PQRS and rectangle PLMN with L on QR and S on MN', `<g transform="translate(${fx(-Math.min(0, N0[0] - 28), 1)} ${fx(-Math.min(0, M0[1] - 28), 1)})">${poly([P0, [P0[0] + z, P0[1]], [P0[0] + z, P0[1] - z], Sx])}${poly([P0, L0, M0, N0], shade)}${T(P0[0] - 4, P0[1] + 19, 'P')}${T(P0[0] + z + 8, P0[1] + 19, 'Q')}${T(P0[0] + z + 14, P0[1] - z + 4, 'R')}${T(P0[0] - 8, P0[1] - z - 8, 'S')}${T(fx(L0[0] + 13, 1), fx(L0[1] + 6, 1), 'L')}${T(fx(M0[0], 1), fx(M0[1] - 8, 1), 'M')}${T(fx(N0[0] - 13, 1), fx(N0[1] + 5, 1), 'N')}</g>`),
      mcq: num(PN, 'The rectangle and the square have equal areas.', [[s0, 'This is the side of the square. $PN$ is shorter because $PL$ is longer than the side.'], [a * o, 'This is the length of $QL$.'], [2 * s0 - PL, 'This assumes equal perimeters. It is the areas that are equal.'], [PL - s0, 'This is the difference of the two sides.'], [(s0 * s0) / (2 * PL), 'This forgets that triangle $PLS$ is half of the square and also half of the rectangle.'], [PL, 'This would make the rectangle a square.'], [s0 / 2, 'This is half the side of the square.']]),
      ap: 'Look at the triangle $PLS$. It has the same base and height as half of the square, and also as half of the rectangle.', con: ['Area of a triangle', 'Equal areas'],
      st: [['Compare the triangle with the square', `Triangle $PLS$ has the base $PS = ${s0}$ cm and the height $PQ = ${s0}$ cm. Its area is $\\dfrac{${s0}^2}{2}$ cm², half of the square.`], ['Compare it with the rectangle', `With the base $PL$, its height is $PN$, because $S$ is on the line $MN$. So its area is also half of the rectangle.`], ['Set the areas equal', `$PL \\times PN = ${s0}^2 = ${s0 * s0}$, so $PN = \\dfrac{${s0 * s0}}{${PL}} = ${fx(PN)}$ cm.`]],
      chk: () => { const ang = Math.atan2(Math.sqrt(PL * PL - s0 * s0), s0); return near(s0 * Math.cos(ang), PN) },
    }
  },
])

G({ id: 'ga-geometry-solid', m: 2, w: 1.8, tpl: 'ga.geometry', tags: ['mensuration', '3d-geometry'], basis: ['cse-2021-1-ga-6', 'cse-2024-1-ga-7', 'cse-2021-2-ga-3'] }, [
  (r) => {
    const [l, w] = r.sample(range(2, 40), 2).sort((x, y) => y - x)
    need(l / w <= 12)
    const mode = r.int(0, 1)
    const fig = rawFig(420, 190, 'A rectangular sheet with its longer and shorter sides marked', `<rect x="70" y="40" width="270" height="100"/>${T(205, 162, `${l} cm`)}${T(370, 95, `${w} cm`)}${T(205, 95, 'Sheet')}`)
    const v = mode ? [l, w] : [w, l]
    const say = (p, q) => `$${frac(p, q)}$`
    return {
      t: `Two identical rectangular sheets of ${l} cm × ${w} cm are taken. Sheet M is rolled into an open cylinder by joining its shorter edges (so that the height is ${w} cm). Sheet N is rolled into an open cylinder by joining its longer edges (so that the height is ${l} cm). There is no overlap.\n\nThe ratio of the ${mode ? 'volume enclosed by the cylinder from M to that from N' : 'radius of the cylinder from N to that from M'} is`,
      fig, mcq: strs([say(...v), mode ? 'The volume grows with the square of the circumference but only with the first power of the height.' : 'The radii are in the ratio of the circumferences.'], [[say(v[1], v[0]), 'This is the inverse of the correct ratio.'], [say(v[0] ** 2, v[1] ** 2), mode ? 'This squares the ratio of the circumferences but forgets that the heights are exchanged.' : 'This squares the ratio of the circumferences, which is not needed for lengths.'], ['$1$', 'The curved surfaces are equal, but that does not make this quantity equal.'], [say(v[0] ** 3, v[1] ** 3), 'This multiplies the ratio of the heights the wrong way round.'], [say(2 * v[0], v[1]), 'This brings in a factor 2 that cancels in the ratio.']]),
      ap: 'The edge that is bent becomes the circumference, and the other edge becomes the height.', con: ['Cylinder', 'Circumference and height'],
      st: [['Read the two cylinders', `- M: circumference ${l} cm, height ${w} cm, so its radius is $\\dfrac{${l}}{2\\pi}$ cm.\n- N: circumference ${w} cm, height ${l} cm, so its radius is $\\dfrac{${w}}{2\\pi}$ cm.`], [mode ? 'Write the volumes' : 'Compare the radii', mode ? `With $V = \\pi r^2 h$: $V_M = \\dfrac{${l}^2 \\times ${w}}{4\\pi}$ and $V_N = \\dfrac{${w}^2 \\times ${l}}{4\\pi}$.` : `The factor $2\\pi$ is the same for both, so it cancels in the ratio.`], ['Divide', `The ratio is $\\dfrac{${v[0]}}{${v[1]}}${frac(...v) === `\\frac{${v[0]}}{${v[1]}}` ? '' : ` = ${frac(...v)}`}$.`]],
      chk: () => { const V = (c, h) => Math.PI * (c / 2 / Math.PI) ** 2 * h; return near(mode ? V(l, w) / V(w, l) : w / l, v[0] / v[1]) },
    }
  },
  (r) => {
    const n = r.int(2, 6)
    const d = r.int(1, 6)
    const kind = r.pick([0, 1, 1, 1, 2, 2, 2])
    const R1 = n * d
    if (kind === 0) return {
      t: `A solid metal sphere of radius ${R1} cm is melted and made into small solid spheres of radius ${d} cm. If no metal is lost, the number of small spheres is`,
      mcq: num(n ** 3, 'Volumes grow with the cube of the radius.', [[n, 'This is the ratio of the radii.'], [n * n, 'This is the ratio of the surface areas.'], [3 * n, 'This multiplies by 3 instead of taking the third power.'], [n ** 3 / 2, 'This takes the small radius as a diameter in one place.'], [4 * n * n, 'This compares a surface area with a square.']]),
      ap: 'The volume of the metal does not change. Divide the large volume by the volume of one small sphere.', con: ['Volume of a sphere', 'Conservation of volume'],
      st: [['Write the volumes', `Large: $\\dfrac{4}{3}\\pi \\times ${R1}^3$. Small: $\\dfrac{4}{3}\\pi \\times ${d}^3$.`], ['Divide', `The factor $\\dfrac{4}{3}\\pi$ cancels: $\\left(\\dfrac{${R1}}{${d}}\\right)^3 = ${n}^3$.`], ['State the number', `$${n}^3 = ${n ** 3}$ small spheres.`]],
      chk: () => near((R1 * R1 * R1) / (d * d * d), n ** 3),
    }
    if (kind === 1) {
      const [H, Rb] = [r.int(2, 30), r.int(2, 12)]
      const rs0 = r.int(1, 12)
      need(rs0 < Rb)
      const rise = (4 * rs0 ** 3) / (3 * Rb * Rb)
      need(near(rise, Number(fx(rise))))
      return {
        t: `A cylindrical vessel of inner radius ${Rb} cm contains water to a height of ${H + 2 * rs0} cm. A solid metal ball of radius ${rs0} cm is dropped in and sinks completely. If no water spills out, the water level rises (in cm) by`,
        mcq: num(rise, 'The ball pushes up its own volume of water.', [[(rs0 ** 3) / (Rb * Rb), 'This leaves out the factor $\\frac{4}{3}$.'], [(4 * rs0 ** 2) / (3 * Rb), 'This cancels one power of the radius too many.'], [(4 * rs0 ** 3) / (Rb * Rb), 'This forgets to divide by 3.'], [2 * rs0, 'This is the diameter of the ball.'], [rise / 2, 'This uses the volume of a hemisphere.'], [rise * 3 / 2, 'This uses $2\\pi r^3$ for the volume of the ball.'], [rise / 4, 'This uses the diameter of the vessel in place of its radius.']]),
        ap: 'The volume of water that rises equals the volume of the ball. The raised water has the shape of a thin cylinder.', con: ['Volume of a sphere', 'Displacement'],
        st: [['Volume of the ball', `$\\dfrac{4}{3}\\pi \\times ${rs0}^3$ cm³.`], ['Volume of the raised water', `If the level rises by $h$, it is $\\pi \\times ${Rb}^2 \\times h$ cm³.`], ['Set them equal', `$h = \\dfrac{4 \\times ${rs0}^3}{3 \\times ${Rb}^2} = \\dfrac{${4 * rs0 ** 3}}{${3 * Rb * Rb}} = ${fx(rise)}$ cm. The height of the water at the start does not matter.`]],
        chk: () => near(Math.PI * Rb * Rb * rise, ((4 / 3) * Math.PI) * rs0 ** 3),
      }
    }
    const [R2, H2] = [r.int(1, 12), r.int(1, 24)]
    const [r2, h2] = [r.int(1, 12), r.int(1, 12)]
    // cone (R2,H2) of ice cream filled from cylinder (Rc,hc)
    const cnt = (3 * R2 * R2 * H2) / (r2 * r2 * h2)
    need(whole(cnt) && cnt > 3 && cnt < 400 && R2 > r2 && H2 >= h2)
    return {
      t: `A cylindrical container of radius ${R2} cm and height ${H2} cm is full of ice cream. The ice cream is served in cones of radius ${r2} cm and height ${h2} cm, each filled exactly to the rim. The number of cones that can be filled is`,
      mcq: num(cnt, 'A cone holds a third of a cylinder with the same base and height.', [[cnt / 3, 'This treats each cone as a cylinder.'], [(3 * R2 * H2) / (r2 * h2), 'This does not square the radii.'], [cnt / 9, 'This puts the factor 3 on the wrong side.'], [(R2 * H2) / (r2 * h2), 'This compares areas of the vertical sections, not volumes.'], [cnt / 2, 'This treats each cone as if it had a rounded top of the same size.'], [(2 * R2 * R2 * H2) / (r2 * r2 * h2), 'This uses one half instead of one third for the volume of a cone.']]),
      ap: 'Divide the volume of the cylinder by the volume of one cone.', con: ['Volume of a cone', 'Volume of a cylinder'],
      st: [['Volume of the container', `$\\pi \\times ${R2}^2 \\times ${H2} = ${PI(R2 * R2 * H2)}$ cm³.`], ['Volume of one cone', `$\\dfrac{1}{3}\\pi \\times ${r2}^2 \\times ${h2} = ${PI(r2 * r2 * h2, 3)}$ cm³.`], ['Divide', `$\\dfrac{${R2 * R2 * H2} \\times 3}{${r2 * r2 * h2}} = ${fx(cnt)}$ cones.`]],
      chk: () => near(cnt * (Math.PI * r2 * r2 * h2) / 3, Math.PI * R2 * R2 * H2),
    }
  },
  (r) => {
    const [a, b, c] = r.sample(range(1, 16), 3)
    const P = [[a, b, c], [a, c, b], [b, c, a]].map(([x, y, z]) => ({ v: (x + y) ** 2 + z * z, t: `(${x} + ${y})^2 + ${z}^2` })).sort((x, y) => x.v - y.v)
    const root = (n) => { let k = 1; for (let i = 2; i * i <= n; i++) while (n % (i * i) === 0) { n /= i * i; k *= i } return n === 1 ? `$${k}$` : `$${k === 1 ? '' : k}\\sqrt{${n}}$` }
    const [w, h, d] = [150, 100, 60]
    const [x, y] = [60, 85]
    return {
      t: `The figure shows a closed box in the shape of a cuboid with edges of ${a} cm, ${b} cm and ${c} cm (the figure is not to scale). An ant walks on the outer surface from the corner $P$ to the opposite corner $Q$, which is the farthest from $P$ in a straight line through the box.\n\nThe length of the shortest path (in cm) is`,
      fig: rawFig(330, 220, 'A cuboid with the opposite corners P and Q marked', `${poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]])}${poly([[x, y], [x + d, y - 45], [x + w + d, y - 45], [x + w, y]])}${poly([[x + w, y], [x + w + d, y - 45], [x + w + d, y + h - 45], [x + w, y + h]])}<circle cx="${x}" cy="${y + h}" r="4" fill="currentColor"/><circle cx="${x + w + d}" cy="${y - 45}" r="4" fill="currentColor"/>${T(x - 14, y + h + 6, 'P')}${T(x + w + d + 14, y - 45, 'Q')}${T(x + w / 2, y + h + 19, `${a} cm`)}${T(x + w + 54, y + h - 12, `${b} cm`)}${T(x - 26, y + h / 2 + 5, `${c} cm`)}`),
      mcq: strs([root(P[0].v), 'It is the shortest of the three straight lines on the unfolded box.'], [[root(a * a + b * b + c * c), 'This is the straight line through the inside of the box.'], [root(P[1].v), 'This path crosses another pair of faces and is longer.'], [root(P[2].v), 'This path crosses another pair of faces and is longer.'], [`$${a + b + c}$`, 'This is the path along three edges.']]),
      ap: 'Unfold two faces that share an edge into one flat rectangle. The shortest path is then a straight line. There are three ways to unfold, so compare them.', con: ['Unfolding a solid', 'Pythagoras theorem'],
      st: [['Unfold two neighbouring faces', 'In the flat drawing, $P$ and $Q$ are opposite corners of a rectangle. One side is an edge of the box, and the other is the sum of the other two edges.'], ['Work out the three cases', P.map((p) => `- $${p.t} = ${p.v}$`).join('\n')], ['Take the smallest', `The shortest path is $\\sqrt{${P[0].v}}${root(P[0].v) === `$\\sqrt{${P[0].v}}$` ? '' : ` = ${root(P[0].v).slice(1, -1)}`}$ cm.`]],
      sc: 'The smallest value always has the longest edge on its own: add the two shorter edges.',
      chk: () => { const e = [a, b, c].sort((p, q) => p - q); const f = (t) => Math.hypot(e[2] * t, e[0]) + Math.hypot(e[2] * (1 - t), e[1]); return Math.abs(Math.min(...range(0, 20000).map((i) => f(i / 20000))) - Math.sqrt(P[0].v)) < 1e-5 },
    }
  },
])

/* ── Probability ── */
const isPrime = (n) => n > 1 && range(2, Math.floor(Math.sqrt(n))).every((d) => n % d)
const DICE = 'An unbiased six-faced dice whose faces are marked with the numbers 1, 2, 3, 4, 5 and 6 is rolled'
G({ id: 'ga-probability-dice', m: 2, w: 2.6, tpl: 'ga.probability', tags: ['probability', 'counting'], basis: ['cse-2026-1-ga-10', 'cse-2026-2-ga-10', 'cse-2025-1-ga-8'] }, [
  (r) => {
    const k = r.int(2, 9)
    const E = r.pick([
      ['the number on the second roll is an integer multiple of the number on the first roll', (a, b) => b % a === 0],
      ['the number on the first roll is a proper multiple of the number on the second roll (a multiple, but not equal to it)', (a, b) => a % b === 0 && a !== b],
      ['the sum of the two numbers is a prime number', (a, b) => isPrime(a + b)], ['the sum of the two numbers is a perfect square', (a, b) => [4, 9].includes(a + b)],
      ['the product of the two numbers is a perfect square', (a, b) => Number.isInteger(Math.sqrt(a * b))], [`the product of the two numbers is greater than ${k + 9}`, (a, b) => a * b > k + 9],
      [`the sum of the two numbers is at least ${k + 3}`, (a, b) => a + b >= k + 3], [`the sum of the two numbers is less than ${k + 2}`, (a, b) => a + b < k + 2], ['the two numbers differ by at least 2', (a, b) => Math.abs(a - b) >= 2],
      [`the two numbers differ by exactly ${1 + (k % 4)}`, (a, b) => Math.abs(a - b) === 1 + (k % 4)], ['the number on the second roll is greater than the number on the first roll', (a, b) => b > a],
      ['the product of the two numbers is even', (a, b) => a * b % 2 === 0], [`the product of the two numbers is a multiple of ${[4, 6, 3, 5][k % 4]}`, (a, b) => a * b % [4, 6, 3, 5][k % 4] === 0],
      [`the larger of the two numbers (or their common value) is ${2 + (k % 5)}`, (a, b) => Math.max(a, b) === 2 + (k % 5)], ['the greatest common divisor of the two numbers is 1', (a, b) => gcd(a, b) === 1],
      ['the two-digit number formed by the first roll (tens digit) and the second roll (units digit) is divisible by 4', (a, b) => (10 * a + b) % 4 === 0], ['the two-digit number formed by the first roll (tens digit) and the second roll (units digit) is prime', (a, b) => isPrime(10 * a + b)],
      ['the absolute difference of the two numbers is a prime number', (a, b) => isPrime(Math.abs(a - b))],
      [`the sum of the two numbers is a multiple of ${[3, 4, 5][k % 3]}`, (a, b) => (a + b) % [3, 4, 5][k % 3] === 0], ['exactly one of the two numbers is a prime number', (a, b) => isPrime(a) !== isPrime(b)],
    ])
    const D = range(1, 6)
    const row = D.map((a) => D.filter((b) => E[1](a, b)))
    const n = sum(row.map((x) => x.length))
    const same = D.filter((a) => E[1](a, a)).length
    const un = D.flatMap((a) => D.filter((b) => b >= a && (E[1](a, b) || E[1](b, a)))).length
    return {
      t: `${DICE} twice in succession and the number on the top face is recorded each time. The probability that ${E[0]} is`,
      mcq: frs([n, 36], `${n} of the 36 ordered outcomes are favourable.`, [[[36 - n, 36], 'This is the probability of the opposite event.'], [[un, 21], 'This counts unordered pairs, but these are not equally likely.'], [[un, 36], 'This counts each pair only once in the favourable cases, but in both orders in the total.'], [[n - same, 36], 'This leaves out the outcomes in which both numbers are equal.'], [[n - 1, 36], 'This misses one favourable outcome.'], [[n + 1, 36], 'This counts one outcome too many.'], [[n, 30], 'This leaves the equal pairs out of the total.']]),
      ap: 'There are 36 equally likely ordered outcomes. Fix the first number, count the second numbers that fit, and add.', con: ['Equally likely outcomes', 'Ordered pairs'],
      st: [['Count the outcomes', 'The two rolls give $6 \\times 6 = 36$ equally likely ordered pairs.'], ['Count the favourable pairs', `${tbl(['First roll', 'Second roll', 'Count'], row.map((x, i) => [i + 1, x.join(', ') || 'none', x.length]))}\n\nThe total is ${n}.`], ['Find the probability', `$\\dfrac{${n}}{36}${frac(n, 36) === `\\frac{${n}}{36}` ? '' : ` = ${frac(n, 36)}`}$.`]],
    }
  },
  (r) => {
    const k = r.int(4, 17)
    const E = r.pick([
      ['all three numbers are different', (a, b, c) => new Set([a, b, c]).size === 3, 'The numbers for the three rolls can be chosen in $6 \\times 5 \\times 4 = 120$ ways.'],
      ['exactly two of the three numbers are equal', (a, b, c) => new Set([a, b, c]).size === 2, 'Choose the repeated number (6 ways), the other number (5 ways) and the roll that shows the other number (3 ways): $6 \\times 5 \\times 3 = 90$.'],
      ['the three numbers appear in strictly increasing order', (a, b, c) => a < b && b < c, 'Any three different numbers can be placed in increasing order in exactly one way: $\\binom{6}{3} = 20$.'],
      ['the largest of the three numbers is 4', (a, b, c) => Math.max(a, b, c) === 4, 'All three numbers are at most 4 in $4^3 = 64$ cases, and at most 3 in $3^3 = 27$ cases. The difference is 37.'],
      ['the largest of the three numbers is 5', (a, b, c) => Math.max(a, b, c) === 5, 'All three numbers are at most 5 in $5^3 = 125$ cases, and at most 4 in $4^3 = 64$ cases. The difference is 61.'],
      ['the smallest of the three numbers is 3', (a, b, c) => Math.min(a, b, c) === 3, 'All three numbers are at least 3 in $4^3 = 64$ cases, and at least 4 in $3^3 = 27$ cases. The difference is 37.'],
      ['the product of the three numbers is even', (a, b, c) => a * b * c % 2 === 0, 'The product is odd only if all three numbers are odd, which happens in $3^3 = 27$ cases. So $216 - 27 = 189$ cases remain.'],
      ['the number 6 appears exactly once', (a, b, c) => [a, b, c].filter((x) => x === 6).length === 1, 'Choose the roll that shows 6 (3 ways). The other two rolls show one of 5 numbers each: $3 \\times 5 \\times 5 = 75$.'],
      ['the number 6 appears at least once', (a, b, c) => [a, b, c].includes(6), 'No 6 appears in $5^3 = 125$ cases. So $216 - 125 = 91$ cases remain.'],
      [`the sum of the three numbers is ${k}`, (a, b, c) => a + b + c === k, null],
    ])
    const D = range(1, 6)
    const all = D.flatMap((a) => D.flatMap((b) => D.map((c) => [a, b, c])))
    const n = all.filter((x) => E[1](...x)).length
    const sets = [...new Set(all.filter((x) => E[1](...x)).map((x) => [...x].sort().join(' + ')))]
    const ways = (x) => { const u = new Set(x.split(' + ')).size; return u === 3 ? 6 : u === 2 ? 3 : 1 }
    need(sets.length < 12 || E[2])
    return {
      t: `${DICE} thrice and the number on the top face is recorded each time. The probability that ${E[0]} is`,
      mcq: frs([n, 216], `${n} of the 216 ordered outcomes are favourable.`, [[[sets.length, 216], 'This counts sets of numbers and ignores the order of the rolls.'], [[sets.length, 56], 'This uses unordered outcomes, which are not equally likely.'], [[216 - n, 216], 'This is the probability of the opposite event.'], [[n / 3, 216], 'This fixes the position of one number and forgets the other two positions.'].map((x, i) => (i === 0 && !whole(x[0]) ? [0, 1] : x)), [[Math.min(3 * n, 215), 216], 'This counts each outcome three times.'], [[n, 36], 'This divides by the number of outcomes of two rolls.']]),
      ap: 'There are 216 equally likely ordered outcomes. Count the favourable ones by cases, or count the opposite event.', con: ['Equally likely outcomes', 'Multiplication rule'],
      st: [['Count the outcomes', 'Three rolls give $6^3 = 216$ equally likely ordered outcomes.'], ['Count the favourable outcomes', E[2] ?? `List the sets of numbers with this sum, and count the orders of each.\n${sets.map((x) => `- ${x}: ${ways(x)} order${ways(x) > 1 ? 's' : ''}`).join('\n')}\n\nThe total is ${sum(sets.map(ways))}.`], ['Find the probability', `$\\dfrac{${n}}{216}${frac(n, 216) === `\\frac{${n}}{216}` ? '' : ` = ${frac(n, 216)}`}$.`]],
      chk: () => E[2] === null ? sum(sets.map(ways)) === n : E[2].includes(String(n)),
    }
  },
])
G({ id: 'ga-probability-events', m: 1, w: 1.8, tpl: 'ga.probability', tags: ['probability', 'independent-events'], basis: ['cse-2026-2-ga-3', 'cse-2022-ga-8', 'cse-2017-2-ga-60', 'cse-2021-1-ga-8'] }, [
  (r) => {
    const n = r.int(3, 6)
    const k = r.int(1, n - 1)
    const [p, q] = r.pick([[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [1, 5], [2, 5]])
    const [A, B, w] = r.pick([['cloudy', 'sunny', 'A day can only be cloudy or sunny. The probability of a day being cloudy is PP, independent of the condition on other days. What is the probability that in any given NN days there will be exactly KK'], ['late', 'on time', 'A bus is either late or on time. The probability that it is late on a day is PP, independent of the other days. What is the probability that in any given NN days there will be exactly KK'], ['wet', 'dry', 'A day can only be wet or dry. The probability of a day being wet is PP, independent of the condition on other days. What is the probability that in any given NN days there will be exactly KK']])
    const W = (x) => ['zero', 'one', 'two', 'three', 'four', 'five', 'six'][x]
    const c = C(n, k)
    const [num1, den] = [p ** k * (q - p) ** (n - k), q ** n]
    return {
      t: `${w.replace('PP', `$${frac(p, q)}$`).replace('NN', W(n)).replace('KK', `${W(k)} ${A} day${k > 1 ? 's' : ''} and ${W(n - k)} ${B === 'on time' ? `day${n - k > 1 ? 's' : ''} on time` : `${B} day${n - k > 1 ? 's' : ''}`}`)}?`.replace('late day and', 'day late and').replace('late days and', 'days late and'),
      mcq: frs([c * num1, den], `There are ${c} orders, each with the same probability.`, [[[num1, den], `This is the probability of one fixed order. There are ${c} possible orders.`], [[k, n], 'This is the share of such days, not a probability of the event.'], [[k * num1, den], `This multiplies by ${k} instead of $\\binom{${n}}{${k}}$.`], [[(n - k) * num1, den], `This multiplies by ${n - k} instead of $\\binom{${n}}{${k}}$.`], [[c * p ** (n - k) * (q - p) ** k, den], 'This exchanges the two kinds of days.'], [[c, q ** n], 'This ignores the numerators of the probabilities.'], [[den - c * num1, den], 'This is the probability of the opposite event.'], [[c, 2 ** n + 1], 'This does not use the total of all cases correctly.']]),
      ap: 'Find the probability of one particular order of days. Then multiply by the number of orders.', con: ['Independent events', 'Binomial distribution'],
      st: [['Probability of one order', `$\\left(${frac(p, q)}\\right)^{${k}} \\times \\left(${frac(q - p, q)}\\right)^{${n - k}} = \\dfrac{${num1}}{${den}}$.`], ['Number of orders', `The ${A} days can be chosen in $\\binom{${n}}{${k}} = ${c}$ ways.`], ['Multiply', `$${c} \\times \\dfrac{${num1}}{${den}} = ${frac(c * num1, den)}$.`]],
      chk: () => { let t = 0; for (let m = 0; m < 2 ** n; m++) { let v = 1; let h = 0; for (let i = 0; i < n; i++) if (m >> i & 1) { v *= p / q; h++ } else v *= 1 - p / q; if (h === k) t += v } return near(t, (c * num1) / den) },
    }
  },
  (r) => {
    const [a, b, c] = [r.int(2, 7), r.int(2, 7), r.pick([0, r.int(2, 6)])]
    const n = a + b + c
    const cols = r.sample(['red', 'green', 'blue', 'white', 'yellow', 'black'], 3)
    const mode = r.pick(['same', 'diff', 'both', 'atleast'])
    const x = [a, b, c].filter(Boolean)
    const tot = n * (n - 1)
    const same = sum(x.map((v) => v * (v - 1)))
    const f = { same, diff: tot - same, both: a * (a - 1), atleast: tot - (n - a) * (n - a - 1) }[mode]
    const say = { same: 'both balls have the same colour', diff: 'the two balls have different colours', both: `both balls are ${cols[0]}`, atleast: `at least one of the balls is ${cols[0]}` }[mode]
    const wr = { same: [sum(x.map((v) => v * v)), 'same'], diff: [n * n - sum(x.map((v) => v * v)), 'diff'], both: [a * a, 'both'], atleast: [n * n - (n - a) ** 2, 'atleast'] }[mode][0]
    const one = { same: a * (a - 1), diff: 2 * a * b, both: a * (a - 1) / 2, atleast: 2 * a * (n - a) }[mode]
    const way = {
      same: `$${x.map((v) => `${v} \\times ${v - 1}`).join(' + ')} = ${same}$ ordered draws have equal colours.`,
      diff: `Equal colours occur in $${x.map((v) => `${v} \\times ${v - 1}`).join(' + ')} = ${same}$ ordered draws. So $${tot} - ${same} = ${tot - same}$ draws have different colours.`,
      both: `$${a} \\times ${a - 1} = ${a * (a - 1)}$ ordered draws give two ${cols[0]} balls.`,
      atleast: `No ${cols[0]} ball appears in $${n - a} \\times ${n - a - 1} = ${(n - a) * (n - a - 1)}$ ordered draws. So $${tot} - ${(n - a) * (n - a - 1)} = ${f}$ draws have at least one.`,
    }[mode]
    return {
      t: `A box contains ${x.map((v, i) => `${v} ${cols[i]}`).join(', ').replace(/, ([^,]*)$/, ' and $1')} balls of the same size and shape. Two balls are drawn at random, one after the other, without replacement. The probability that ${say} is`,
      mcq: frs([f, tot], `${f} of the ${tot} ordered draws are favourable.`, [[[wr, n * n], 'This assumes that the first ball is put back.'], [[tot - f, tot], 'This is the probability of the opposite event.'], [[one, tot], { same: `This counts only the pairs of ${cols[0]} balls.`, diff: `This counts only one pair of colours.`, both: 'This counts each pair once above and twice below.', atleast: `This leaves out the case of two ${cols[0]} balls.` }[mode]], [[a, n], `This is the probability for a single ${cols[0]} ball.`], [[f / 2, tot], 'This counts pairs without order above, but with order below.'], [[wr, tot], 'This mixes draws with and without replacement.']]),
      ap: 'Count ordered draws. The second ball is drawn from one ball fewer.', con: ['Drawing without replacement', 'Complementary event'],
      st: [['Count all draws', `$${n} \\times ${n - 1} = ${tot}$ ordered draws are equally likely.`], ['Count the favourable draws', way], ['Find the probability', `$\\dfrac{${f}}{${tot}} = ${frac(f, tot)}$.`]],
      chk: () => { const bag = x.flatMap((v, i) => Array(v).fill(i)); let g = 0; bag.forEach((p, i) => bag.forEach((q, j) => { if (i !== j && { same: p === q, diff: p !== q, both: p + q === 0, atleast: p * q === 0 }[mode]) g++ })); return g === f },
    }
  },
  (r) => {
    const ps = r.sample([[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [2, 5], [3, 5], [1, 5], [4, 5]], r.pick([2, 3]))
    const den = ps.reduce((x, p) => x * p[1], 1)
    const none = ps.reduce((x, p) => x * (p[1] - p[0]), 1)
    const allp = ps.reduce((x, p) => x * p[0], 1)
    const nm = r.sample(NAMES, 3).slice(0, ps.length)
    const lst = (xs) => xs.length === 2 ? xs.join(' and ') : `${xs[0]}, ${xs[1]} and ${xs[2]}`
    const one = sum(ps.map((p, i) => ps.reduce((x, q, j) => x * (i === j ? q[0] : q[1] - q[0]), 1)))
    const mode = r.pick([0, 1])
    const f = mode ? one : den - none
    const sg = ps.map((p, i) => `\\left(${ps.map((q, j) => (i === j ? frac(...q) : frac(q[1] - q[0], q[1]))).join(' \\times ')}\\right)`).join(' + ')
    return {
      t: `${lst(nm)} try to solve a problem independently. Their probabilities of solving it are ${lst(ps.map((p) => `$${frac(...p)}$`))}, respectively. The probability that ${mode ? 'exactly one of them solves it' : 'the problem is solved by at least one of them'} is`,
      mcq: frs([f, den], mode ? 'The cases for the different people exclude each other, so they are added.' : 'It is 1 minus the probability that all of them fail.', [[[none, den], 'This is the probability that all of them fail.'], [[allp, den], 'This is the probability that all of them succeed.'], [[mode ? den - none : one, den], mode ? 'This is the probability that at least one of them solves it.' : 'This is the probability that exactly one of them solves it.'], [[den - allp, den], 'This is the probability that at least one of them fails.'], [[sum(ps.map((p) => (p[0] * den) / p[1])), den * ps.length], 'This is the average of the probabilities.']]),
      ap: mode ? 'Consider one person at a time: that person succeeds and the others fail. Add these cases.' : 'The opposite event is that everybody fails. Its probability is a simple product.', con: ['Independent events', mode ? 'Mutually exclusive cases' : 'Complementary event'],
      st: [['Write the probabilities of failure', `They are ${lst(ps.map((p) => `$${frac(p[1] - p[0], p[1])}$`))}.`], mode ? ['Add the cases', `$${sg}$.`] : ['Probability that all fail', `$${ps.map((p) => frac(p[1] - p[0], p[1])).join(' \\times ')} = ${frac(none, den)}$.`], ['Find the result', mode ? `The sum is $${frac(one, den)}$.` : `$1 - ${frac(none, den)} = ${frac(f, den)}$.`]],
      chk: () => { let t = 0; for (let m = 0; m < 2 ** ps.length; m++) { const v = ps.reduce((x, p, i) => x * (m >> i & 1 ? p[0] / p[1] : 1 - p[0] / p[1]), 1); const h = m.toString(2).replace(/0/g, '').length; if (mode ? h === 1 : h > 0) t += v } return near(t, f / den) },
    }
  },
])

/* ── Counting ── */
G({ id: 'ga-counting-choose', m: 1, w: 1.8, tpl: 'ga.counting', tags: ['counting', 'combinatorics'], basis: ['cse-2026-1-ga-3', 'cse-2024-2-ga-2', 'cse-2026-1-ga-4'] }, [
  (r) => {
    const n = r.int(5, 70)
    const lives = r.pick([1, 1, 2])
    const g = r.pick(['chess', 'carrom', 'tennis', 'badminton', 'table tennis'])
    const byes = lives === 1 && n & (n - 1)
    if (lives === 1) return {
      t: `Consider a knock-out ${g} tournament with ${n} players. There are no ties, and the loser of each game is eliminated. ${byes ? 'If the number of players in a round is odd, one player goes to the next round without a game. ' : ''}The last undefeated player is the winner. The total number of games played in the tournament is`,
      mcq: num(n - 1, 'Each game removes exactly one player, and all but one must be removed.', [[n, 'The winner is never eliminated, so one game fewer is needed.'], [Math.floor(n / 2), 'This counts only the games of the first round.'], [(n * (n - 1)) / 2, 'This is the number of games if everybody plays everybody once.'], [2 * (n - 1), 'This counts each game once for each of its two players.'], [Math.ceil(Math.log2(n)), 'This is the number of rounds.']]),
      ap: 'Do not add up the rounds. Count how many players each game eliminates.', con: ['Counting', 'One-to-one correspondence'],
      st: [['Look at one game', 'Every game has exactly one loser, and that player leaves the tournament.'], ['Count the losers', `All players except the winner lose exactly once, so there are $${n} - 1 = ${n - 1}$ losers.`], ['Match games with losers', `Games and losers correspond one to one, so there are ${n - 1} games.`]],
      chk: () => { let p = n; let t = 0; while (p > 1) { t += Math.floor(p / 2); p = Math.ceil(p / 2) } return t === n - 1 },
    }
    const k = r.int(2, 4)
    return {
      t: `In a ${g} league, ${n} players take part. Every player plays every other player exactly ${['', '', 'twice', 'three times', 'four times'][k]}. The total number of games played is`,
      mcq: num((k * n * (n - 1)) / 2, `There are ${C(n, 2)} pairs and each pair plays ${k} games.`, [[(n * (n - 1)) / 2, `This lets each pair play only once.`], [k * n * (n - 1), 'This counts each game once for each of its two players.'], [(k * n * n) / 2, 'This lets a player play against himself or herself.'], [k * (n - 1), 'This is the number of games of one player.'], [(k * n * (n + 1)) / 2, 'This counts one player too many.']]),
      ap: 'Count the pairs of players. Each pair meets a fixed number of times.', con: ['Combinations', 'Pairs'],
      st: [['Count the pairs', `$\\binom{${n}}{2} = \\dfrac{${n} \\times ${n - 1}}{2} = ${C(n, 2)}$.`], ['Multiply by the games of a pair', `$${k} \\times ${C(n, 2)} = ${k * C(n, 2)}$.`], ['Check with one player', `Each player plays $${k} \\times ${n - 1} = ${k * (n - 1)}$ games. The sum over ${n} players counts each game twice: $${n * k * (n - 1)} / 2 = ${k * C(n, 2)}$.`]],
      chk: () => range(1, n).reduce((x, i) => x + range(i + 1, n).length * k, 0) === (k * n * (n - 1)) / 2,
    }
  },
  (r) => {
    const f = r.int(3, 6)
    const n = r.int(3, 9)
    const all = r.bool(0.4) && n > f
    const v = all ? C(n - 1, f - 1) : C(n + f - 1, f - 1)
    need(v < 2500)
    const [shop, fl, it] = r.pick([['An ice-cream shop', 'flavours', 'scoops'], ['A sweet shop', 'kinds of sweets', 'sweets'], ['A stationery shop', 'colours of pens', 'pens'], ['A bakery', 'kinds of buns', 'buns']])
    return {
      t: `${shop} has ${f} different ${fl}. A customer buys ${n} ${it}. Any number of ${it} of the same kind can be bought${all ? ', but at least one of every kind must be bought' : ''}, and the order in which they are bought does not matter. The number of different ways to do this is`,
      mcq: num(v, all ? 'After one of each kind, the rest are distributed freely.' : 'This is the number of ways to place dividers among equal items.', [[all ? C(n + f - 1, f - 1) : C(n - 1, f - 1), all ? 'This also counts purchases in which some kind is missing.' : 'This requires at least one of every kind, which is not asked.'], [f ** n, 'This treats the order of buying as important.'], [n ** f, 'This gives every kind a number without regard to the total.'], [C(Math.max(n, f), Math.min(n, f)), 'This does not allow the same kind to be repeated.'], [C(n + f, f), 'This has one place too many for the dividers.'], [n * f, 'This multiplies the two numbers, which counts something else.']]),
      ap: `Only the numbers of each kind matter. Write the ${n} items as equal marks in a row and use dividers to separate the kinds.`, con: ['Combinations with repetition', 'Stars and bars'],
      st: [['Set up an equation', `Let $x_1, \\dots, x_{${f}}$ be the numbers of each kind. Then $x_1 + \\dots + x_{${f}} = ${n}$ with every $x_i \\geq ${all ? 1 : 0}$.`], all ? ['Buy one of each first', `This leaves $${n} - ${f} = ${n - f}$ free ${it} for ${f} kinds.`] : ['Use dividers', `${n} marks and $${f} - 1 = ${f - 1}$ dividers stand in a row of ${n + f - 1} places.`], ['Count', `The number of ways is $\\binom{${all ? n - 1 : n + f - 1}}{${f - 1}} = ${v}$.`]],
      chk: () => { const go = (k, m) => (k === 1 ? (m >= (all ? 1 : 0) ? 1 : 0) : sum(range(all ? 1 : 0, m).map((x) => go(k - 1, m - x)))); return go(f, n) === v },
    }
  },
  (r) => {
    const [a, b] = [r.int(4, 8), r.int(3, 7)]
    const k = r.int(3, 5)
    const mode = r.pick(['least', 'exact', 'pair'])
    const j = r.int(1, k - 1)
    const [A, B] = r.pick([['engineers', 'managers'], ['teachers', 'students'], ['singers', 'dancers'], ['doctors', 'nurses']])
    const T0 = C(a + b, k)
    const v = mode === 'least' ? T0 - C(b, k) : mode === 'exact' ? C(a, j) * C(b, k - j) : C(a + b, k) - C(a + b - 2, k - 2)
    need(v > 0 && (mode !== 'exact' || (j <= a && k - j <= b)))
    const say = { least: `with at least one of the ${A}`, exact: `with exactly ${j} of the ${A}`, pair: 'if two particular people refuse to serve together' }[mode]
    return {
      t: `A committee of ${k} people is to be formed from ${a} ${A} and ${b} ${B}. The number of ways to form the committee ${say} is`,
      mcq: num(v, 'The count follows from combinations, since a committee has no order.', [[T0, 'This ignores the condition.'], ...(mode === 'least' ? [[a * C(a + b - 1, k - 1), `This picks one of the ${A} first and then the rest, which counts many committees more than once.`], [C(b, k), `This counts the committees without any ${A}.`], [T0 - C(a, k), `This removes the committees with only ${A}.`]] : mode === 'exact' ? [[C(a, j) + C(b, k - j), 'This adds the two choices. Both must be made, so they are multiplied.'], [C(a, k - j) * C(b, j), 'This exchanges the two groups.'], [C(a, j) * C(a + b - j, k - j), `This lets more ${A} enter among the remaining places.`]] : [[C(a + b - 2, k - 2), 'This counts the committees with both of them, which are not allowed.'], [C(a + b - 2, k), 'This leaves out both people in every committee.'], [2 * C(a + b - 2, k - 1), 'This leaves out the committees with neither of them.']])]),
      ap: { least: 'Count all committees and subtract those that break the condition.', exact: 'Choose the two parts of the committee separately and multiply.', pair: 'Count all committees and subtract those that contain both people.' }[mode], con: ['Combinations', mode === 'exact' ? 'Multiplication rule' : 'Complementary counting'],
      st: { least: [['Count all committees', `$\\binom{${a + b}}{${k}} = ${T0}$.`], ['Count those that break the condition', `Committees with only ${B}: $\\binom{${b}}{${k}} = ${C(b, k)}$.`], ['Subtract', `$${T0} - ${C(b, k)} = ${v}$.`]], exact: [[`Choose the ${A}`, `$\\binom{${a}}{${j}} = ${C(a, j)}$ ways.`], [`Choose the ${B}`, `$\\binom{${b}}{${k - j}} = ${C(b, k - j)}$ ways for the remaining ${k - j} place${k - j > 1 ? 's' : ''}.`], ['Multiply', `$${C(a, j)} \\times ${C(b, k - j)} = ${v}$.`]], pair: [['Count all committees', `$\\binom{${a + b}}{${k}} = ${T0}$.`], ['Count those with both people', `The two are fixed, and the other ${k - 2} ${k === 3 ? 'comes' : 'come'} from ${a + b - 2} people: $\\binom{${a + b - 2}}{${k - 2}} = ${C(a + b - 2, k - 2)}$.`], ['Subtract', `$${T0} - ${C(a + b - 2, k - 2)} = ${v}$.`]] }[mode],
      chk: () => { let c = 0; for (let m = 0; m < 2 ** (a + b); m++) { let x = 0; let y = 0; for (let i = 0; i < a + b; i++) if (m >> i & 1) i < a ? x++ : y++; if (x + y === k && { least: x > 0, exact: x === j, pair: (m & 3) !== 3 }[mode]) c++ } return c === v },
    }
  },
])
/** All ordered selections of k items. */
const arr = (xs, k) => (k === 0 ? [[]] : xs.flatMap((x, i) => arr(xs.filter((_, j) => j !== i), k - 1).map((y) => [x, ...y])))
G({ id: 'ga-counting-arrange', m: 2, w: 1.6, tpl: 'ga.counting', tags: ['permutations', 'inclusion-exclusion'], basis: ['cse-2019-ga-9', 'cse-2017-1-ga-64', 'cse-2025-1-ga-10', 'cse-2016-2-ga-9'] }, [
  (r) => {
    const D = r.sample(range(0, 9), r.int(5, 7)).sort((x, y) => x - y)
    const k = r.int(3, 4)
    const c = r.pick([['even', (n) => n % 2 === 0, D.filter((d) => d % 2 === 0)], ['odd', (n) => n % 2 === 1, D.filter((d) => d % 2)], ['divisible by 5', (n) => n % 5 === 0, D.filter((d) => d % 5 === 0)]])
    need(D.includes(0) && c[2].length && c[2].length < D.length)
    const n = arr(D, k).filter((x) => x[0] !== 0 && c[1](Number(x.join('')))).length
    const P = (a, b) => fact(a) / fact(a - b)
    const m = D.length
    const z = c[2].includes(0)
    const nz = c[2].filter((x) => x).length
    const mid = P(m - 2, k - 2)
    return {
      t: `The number of ${k === 3 ? 'three' : 'four'}-digit numbers that are ${c[0]} and can be formed from the digits ${D.join(', ')} without repeating any digit is`,
      mcq: num(n, 'The last digit is fixed first, and a leading zero is excluded.', [[c[2].length * P(m - 1, k - 1), 'This also counts strings that begin with 0.'], [(m - 1) * P(m - 1, k - 1), `This counts all numbers without a repeated digit, not only those that are ${c[0]}.`], [c[2].length * (m - 1) * m ** (k - 2), 'This allows digits to be repeated.'], [nz * (m - 2) * mid, z ? 'This leaves out the numbers that end in 0.' : 'This is a different product.'], [c[2].length * (m - 2) * mid, 'This removes the leading zero even when 0 is already used at the end.'], [m * P(m - 1, k - 1), 'This counts all strings, even those that begin with 0.']].filter((x) => x[1] !== 'This is a different product.')),
      ap: 'Fill the last place first, because the condition is about it. Then fill the first place, which cannot be 0.', con: ['Permutations', 'Restricted positions'],
      st: [['Look at the last digit', `It must be one of ${c[2].join(', ')}.${z ? ' Treat 0 at the end as a separate case, because then the first place has no restriction left.' : ' None of these is 0, so 0 is still unused and must not come first.'}`], ['Count each case', `${z ? `- Last digit 0: the other places can be filled in $${range(0, k - 2).map((i) => m - 1 - i).join(' \\times ')} = ${P(m - 1, k - 1)}$ ways.\n` : ''}${nz ? `- Last digit not 0 (${nz} choice${nz > 1 ? 's' : ''}): the first digit has ${m - 2} choices, and the middle has $${range(0, k - 3).map((i) => m - 2 - i).join(' \\times ')}$. This gives $${nz} \\times ${m - 2} \\times ${mid} = ${nz * (m - 2) * mid}$.` : ''}`], ['Add up', `The total is $${[z ? P(m - 1, k - 1) : null, nz ? nz * (m - 2) * mid : null].filter((x) => x !== null).join(' + ')}${z && nz ? ` = ${n}` : ''}$.`]],
      chk: () => (z ? P(m - 1, k - 1) : 0) + nz * (m - 2) * mid === n,
    }
  },
  (r) => {
    const n = r.int(5, 8)
    const mode = r.pick(['tog', 'apart', 'ends', 'before'])
    const k = mode === 'tog' ? r.int(2, 3) : 2
    const who = r.pick(['people', 'books', 'paintings', 'flags'])
    const v = { tog: fact(n - k + 1) * fact(k), apart: fact(n) - 2 * fact(n - 1), ends: 2 * fact(n - 2), before: fact(n) / 2 }[mode]
    const say = { tog: `${k === 2 ? 'two' : 'three'} particular ones are always next to one another`, apart: 'two particular ones are never next to each other', ends: 'two particular ones are at the two ends of the row', before: 'one particular item is somewhere to the left of another particular item' }[mode]
    const s1 = who === 'people' ? say.replace('one particular item is somewhere to the left of another particular item', 'one particular person is somewhere to the left of another particular person').replace('particular ones', 'particular people') : say.replace('particular ones', `particular ${who}`)
    return {
      t: `In how many ways can ${n} different ${who} be arranged in a row so that ${s1}?`,
      mcq: num(v, 'The count uses the restriction exactly once.', [[fact(n), 'This ignores the restriction.'], [fact(n - k + 1), 'This forgets that the block can be arranged inside.'], [fact(n) - v, 'This counts the arrangements that break the restriction.'], [fact(n - 2), 'This arranges only the other items.'], [2 * fact(n - 1), `This counts the rows in which ${k === 2 ? 'the two' : 'only two of them'} are next to each other as one block.`], [fact(n) - fact(n - 1), 'This forgets the two orders inside the block.'], [fact(n - k) * fact(k), 'This leaves out the places that the block can take.']]),
      ap: { tog: 'Tie the particular ones into one block. Arrange the blocks and then arrange inside the block.', apart: 'Count all rows and subtract those in which the two are neighbours.', ends: 'Fill the two ends first and then the places between them.', before: 'Exchange the two particular items. This pairs every good row with exactly one bad row.' }[mode], con: ['Permutations', { tog: 'Block method', apart: 'Complementary counting', ends: 'Restricted positions', before: 'Symmetry' }[mode]],
      st: { tog: [['Form a block', `With the ${k} as one block there are $${n} - ${k} + 1 = ${n - k + 1}$ objects, which can be arranged in $${n - k + 1}! = ${fact(n - k + 1)}$ ways.`], ['Arrange inside the block', `$${k}! = ${fact(k)}$ ways.`], ['Multiply', `$${fact(n - k + 1)} \\times ${fact(k)} = ${v}$.`]], apart: [['Count all rows', `$${n}! = ${fact(n)}$.`], ['Count rows with the two as neighbours', `As one block: $${n - 1}! \\times 2 = ${2 * fact(n - 1)}$.`], ['Subtract', `$${fact(n)} - ${2 * fact(n - 1)} = ${v}$.`]], ends: [['Fill the ends', 'The two can take the ends in $2! = 2$ ways.'], ['Fill the middle', `The other ${n - 2} can be arranged in $${n - 2}! = ${fact(n - 2)}$ ways.`], ['Multiply', `$2 \\times ${fact(n - 2)} = ${v}$.`]], before: [['Count all rows', `$${n}! = ${fact(n)}$.`], ['Use symmetry', 'Exchanging the two particular ones turns a row with the first on the left into a row with it on the right. So both kinds are equally many.'], ['Halve', `$${fact(n)} / 2 = ${v}$.`]] }[mode],
      chk: () => arr(range(0, n - 1), n).filter((x) => { const p = range(0, k - 1).map((i) => x.indexOf(i)); return { tog: Math.max(...p) - Math.min(...p) === k - 1, apart: Math.abs(p[0] - p[1]) > 1, ends: Math.abs(p[0] - p[1]) === n - 1, before: p[0] < p[1] }[mode] }).length === v,
    }
  },
  (r) => {
    const o = range(1, 7).map(() => r.int(2, 30))
    const [a, b, c, ab, bc, ca, abc] = o
    const none = r.int(0, 20)
    const [A, B, Cc] = [a + ab + ca + abc, b + ab + bc + abc, c + bc + ca + abc]
    const all = sum(o)
    const N = all + none
    const [x, y, z] = [ab + abc, bc + abc, ca + abc]
    const cl = r.pick([['Drama', 'Dance', 'Maths'], ['Chess', 'Robotics', 'Music'], ['Cricket', 'Hockey', 'Football'], ['Art', 'Film', 'Trekking']])
    const ask = r.pick(['abc', 'one', 'two'])
    const v = { abc, one: a + b + c, two: ab + bc + ca }[ask]
    return {
      t: `In a college of ${N} students there are three clubs. ${A} students are in the ${cl[0]} club, ${B} in the ${cl[1]} club and ${Cc} in the ${cl[2]} club. ${x} students are in both ${cl[0]} and ${cl[1]}, ${y} in both ${cl[1]} and ${cl[2]}, and ${z} in both ${cl[0]} and ${cl[2]}. (These numbers include any student who is in all three clubs.) ${none ? `${none} students are in none of the clubs` : 'Every student is in at least one club'}. The number of students who are in ${{ abc: 'all three clubs', one: 'exactly one club', two: 'exactly two clubs' }[ask]} is`,
      mcq: num(v, 'All the given totals agree with this count.', { abc: [[N - (A + B + Cc) + x + y + z, 'This treats every student as a member of at least one club.'], [abc + 2, 'With this value the total number of members would be too large.'], [abc - 1, 'With this value the total number of members would be too small.'], [Math.min(x, y, z), 'This is the largest value that the common part could have.'], [Math.abs(A + B + Cc - all), 'This counts the overlaps with repetition.'], [ab + bc + ca, 'This is the number in exactly two clubs.']], one: [[A + B + Cc - x - y - z, 'This is the number in one or two clubs. Those in exactly two clubs must still be removed.'], [all, 'This is the number in at least one club.'], [ab + bc + ca, 'This is the number in exactly two clubs.'], [a + b + c + abc, 'This includes the students in all three clubs.'], [all - (x + y + z), 'This subtracts the students in all three clubs three times.']], two: [[x + y + z, 'This counts the students in all three clubs three times.'], [x + y + z - abc, 'This removes the students in all three clubs only once.'], [ab + bc + ca + abc, 'This is the number in at least two clubs.'], [a + b + c, 'This is the number in exactly one club.']] }[ask]),
      ap: 'First find the students in all three clubs with inclusion and exclusion. Then work outwards in the Venn diagram.', con: ['Inclusion and exclusion', 'Venn diagram'],
      st: [['Students in at least one club', none ? `$${N} - ${none} = ${all}$.` : `All ${N} students are in at least one club.`], ['Students in all three', `$${all} = ${A} + ${B} + ${Cc} - ${x} - ${y} - ${z} + t$, so $t = ${abc}$.`], ...(ask === 'abc' ? [['Check', `Exactly two clubs: $${ab} + ${bc} + ${ca} = ${ab + bc + ca}$. Exactly one club: ${a + b + c}. Together with ${abc} this gives ${all}.`]] : [['Students in exactly two', `$(${x} - ${abc}) + (${y} - ${abc}) + (${z} - ${abc}) = ${ab + bc + ca}$.`]]), ...(ask === 'one' ? [['Students in exactly one', `$${all} - ${ab + bc + ca} - ${abc} = ${v}$.`]] : [])],
      chk: () => { const ok = range(0, Math.min(x, y, z)).filter((t) => A + B + Cc - x - y - z + t === N - none); return ok.length === 1 && { abc: ok[0], two: x + y + z - 3 * ok[0], one: N - none - (x + y + z - 2 * ok[0]) }[ask] === v },
    }
  },
])

/* ── Series and coding ── */
G({ id: 'ga-series-number', m: 1, w: 2.2, tpl: 'ga.series', tags: ['sequence', 'arithmetic progression'], basis: ['cse-2024-2-ga-5', 'cse-2018-ga-5', 'cse-2023-ga-3'] }, [(r) => {
  const [a, b, c] = [r.int(1, 12), r.int(2, 7), r.int(1, 6)]
  const L = r.int(6, 7)
  const I = range(0, L - 1)
  const rec = (f, x0) => { const x = [x0]; while (x.length < L) x.push(f(x.at(-1), x.length)); return x }
  const RULE = r.pick([
    () => ({ x: rec((v, i) => v + b + c * (i - 1), a), why: `The differences are ${b}, ${b + c}, ${b + 2 * c}, … and grow by ${c} each time.`, name: 'Differences in arithmetic progression' }),
    () => ({ x: rec((v) => 2 * v + c, a), why: `Each term is twice the term before it plus ${c}.`, name: 'Multiply and add' }),
    () => ({ x: rec((v) => 3 * v - c, a + c), why: `Each term is three times the term before it minus ${c}.`, name: 'Multiply and subtract' }),
    () => ({ x: I.map((i) => (i + a) ** 2 + c), why: `The terms are ${c} more than the consecutive squares $${a}^2, ${a + 1}^2, ${a + 2}^2, \\dots$`, name: 'Squares plus a constant' }),
    () => ({ x: I.map((i) => (i + 1 + (a % 3)) ** 3 - c), why: `The terms are ${c} less than the consecutive cubes $${1 + (a % 3)}^3, ${2 + (a % 3)}^3, ${3 + (a % 3)}^3, \\dots$`, name: 'Cubes minus a constant' }),
    () => ({ x: I.map((i) => (i + a) * (i + a + 1)), why: `The terms are products of consecutive integers: $${a} \\times ${a + 1}, ${a + 1} \\times ${a + 2}, \\dots$`, name: 'Products of neighbours' }),
    () => { const x = [a, a + c]; while (x.length < L) x.push(x.at(-1) + x.at(-2)); return { x, why: 'From the third term on, each term is the sum of the two terms before it.', name: 'Sum of the last two terms' } },
    () => ({ x: I.map((i) => (i % 2 ? 40 + a - b * ((i - 1) / 2) : a + c * (i / 2))), why: `Two series are mixed. The terms at odd places are ${a}, ${a + c}, ${a + 2 * c}, … (add ${c}), and those at even places are ${40 + a}, ${40 + a - b}, ${40 + a - 2 * b}, … (subtract ${b}).`, name: 'Two interleaved series', two: 1 }),
    () => ({ x: rec((v, i) => v * i, r.pick([1, 2, 3, 4, 5])), why: 'Each term is multiplied by 1, then 2, then 3, and so on.', name: 'Growing multiplier' }),
    () => ({ x: rec((v, i) => (i % 2 ? v * 2 : v + b), a), why: `The steps alternate: multiply by 2, then add ${b}.`, name: 'Alternating steps' }),
    () => ({ x: rec((v, i) => v + 2 ** (i - 1) * c, a), why: `The differences are ${c}, ${2 * c}, ${4 * c}, … and double each time.`, name: 'Doubling differences' }),
    () => { const P = range(2, 60).filter(isPrime); return { x: I.map((i) => P[i + (a % 5)] + c), why: `The terms are ${c} more than the consecutive primes ${P[a % 5]}, ${P[1 + (a % 5)]}, ${P[2 + (a % 5)]}, …`, name: 'Primes plus a constant' } },
  ])()
  const x = RULE.x
  const h = r.pick(RULE.two ? [L - 1, L - 1, L - 2] : [L - 1, L - 1, L - 2, 3])
  const v = x[h]
  need(v < 6000 && new Set(x).size > 4)
  const p = x[h - 1]
  const df = x.slice(1).map((y, i) => y - x[i])
  return {
    t: `The numbers in the following sequence follow a fixed pattern.\n\n${x.map((y, i) => (i === h ? '______' : y)).join(', ')}\n\nThe ${h === L - 1 ? 'next number in the sequence' : 'missing number'} is`,
    mcq: num(v, 'It fits the rule that produces all the other terms.', [[p + (p - x[h - 2]), 'This repeats the last difference, but the differences are not constant.'], [h < L - 1 && (p + x[h + 1]) / 2, 'This takes the mean of the two neighbours, which is right only for equal steps.'], [v + df[0], 'This is one first difference too far.'], [2 * p, 'This doubles the previous term.'], [v - c, `This misses the part ${c} of the rule.`], [v + c, `This uses the part ${c} of the rule twice.`], [v + 1, 'This is close, but it breaks the rule by 1.'], [v - 1, 'This is close, but it breaks the rule by 1.']]),
    ap: 'Look at the differences first. If they show no pattern, test ratios, squares and cubes, and then every second term.', con: ['Number series', RULE.name],
    st: [['Look at the terms that are given', RULE.two ? `The terms rise and fall in turn, so look at every second term.` : `The known differences between neighbours are ${df.map((d, i) => (i === h || i + 1 === h ? null : d)).filter((d) => d !== null).join(', ')}.`], ['Find the rule', RULE.why], ['Apply the rule', `The complete sequence is ${x.map((y, i) => (i === h ? `**${y}**` : y)).join(', ')}.`]],
    pit: ['A rule must fit every given term. Test it on all of them before you choose an option.'],
  }
}])
const AZ = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
const WORD = ['PLANT', 'BRICK', 'CLOUD', 'STONE', 'TRAIN', 'HOUSE', 'WATER', 'MUSIC', 'LIGHT', 'GRAPE', 'TIGER', 'FIELD', 'IMAGE', 'RIVER', 'CHAIR', 'BREAD', 'SPOON', 'MANGO', 'TABLE', 'NORTH', 'QUIET', 'SMILE', 'PAPER', 'GLASS', 'EARTH', 'OCEAN', 'WHEAT', 'CROWN', 'FLUTE', 'HONEY', 'JUDGE', 'KNIFE', 'LEMON', 'NURSE', 'OLIVE', 'PEARL', 'ROBOT', 'SUGAR', 'UNCLE', 'VOICE']
const sh = (ch, d) => AZ[(AZ.indexOf(ch) + d + 260) % 26]
G({ id: 'ga-series-code', m: 2, w: 1.4, tpl: 'ga.series', tags: ['coding', 'analytical-reasoning'], tp: 'analytical', basis: ['cse-2025-2-ga-7', 'cse-2016-1-ga-4', 'cse-2020-ga-7'] }, [
  (r) => {
    const k = r.int(1, 4)
    const vow = (c) => 'AEIOU'.includes(c)
    const map = (f) => (w) => [...w].map(f).join('')
    const d = (n) => (n > 0 ? `${n} place${n > 1 ? 's' : ''} forward` : `${-n} place${n < -1 ? 's' : ''} back`)
    const RULES = [
      [map((c) => sh(c, k)), `every letter moves ${d(k)}`], [map((c) => sh(c, -k)), `every letter moves ${d(-k)}`],
      [map((c, i) => sh(c, i + 1)), 'the first letter moves 1 place forward, the second 2 places, the third 3 places, and so on'],
      [map((c, i) => sh(c, -i - 1)), 'the first letter moves 1 place back, the second 2 places, the third 3 places, and so on'],
      [map((c, i) => sh(c, i % 2 ? -k : k)), `letters at odd places move ${d(k)} and letters at even places move ${d(-k)}`],
      [map((c, i) => sh(c, i % 2 ? k : -k)), `letters at odd places move ${d(-k)} and letters at even places move ${d(k)}`],
      [map((c) => sh(c, vow(c) ? k : -k)), `vowels move ${d(k)} and consonants move ${d(-k)}`], [map((c) => sh(c, vow(c) ? -k : k)), `vowels move ${d(-k)} and consonants move ${d(k)}`],
      [(w) => [...w].reverse().map((c) => sh(c, k)).join(''), `the word is reversed and then every letter moves ${d(k)}`], [(w) => [...w].reverse().map((c) => sh(c, -k)).join(''), `the word is reversed and then every letter moves ${d(-k)}`],
      [map((c) => AZ[25 - AZ.indexOf(c)]), 'every letter is replaced by the letter at the same place from the end of the alphabet (A by Z, B by Y, and so on)'],
    ]
    const [e1, e2, q] = r.sample(WORD, 3)
    const [f, say] = r.pick(RULES)
    // The two examples must leave only one of the rules standing.
    need(RULES.filter((x) => x[0](e1) === f(e1) && x[0](e2) === f(e2)).every((x) => x[0](q) === f(q)))
    const others = r.shuffle(RULES.filter((x) => x[0](q) !== f(q)))
    const ln = (w) => { const g = f(w); const rev = say.startsWith('the word is reversed'); const u = rev ? [...w].reverse() : [...w]; return u.map((c, i) => `${c} → ${g[i]}`).join(', ') }
    return {
      t: `In a certain code, ${e1} is written as ${f(e1)} and ${e2} is written as ${f(e2)}. Which one of the following options is the most appropriate code for ${q}?`,
      mcq: strs([f(q), `Here ${say}.`], others.map((x) => [x[0](q), `This follows another rule: ${x[1]}. That rule does not give ${x[0](e1) !== f(e1) ? `${f(e1)} for ${e1}` : `${f(e2)} for ${e2}`}.`])),
      ap: 'Write each letter under its code letter and note the shift. If the shifts differ, compare them with the places of the letters, with vowels and consonants, and with the reversed word.', con: ['Letter coding', 'Alphabet positions'],
      st: [['Compare the first word with its code', `${ln(e1)}. ${say[0].toUpperCase() + say.slice(1)}.`], ['Confirm the rule with the second word', `${ln(e2)}. The same rule holds.`], ['Apply it', `${ln(q)}. So the code is ${f(q)}.`]],
    }
  },
  (r) => {
    const pos = (w) => [...w].map((c) => AZ.indexOf(c) + 1)
    const k = r.int(2, 5)
    const RULES = [
      [(w) => sum(pos(w)), 'the sum of the positions of its letters in the alphabet'], [(w) => sum(pos(w)) * k, `${k} times the sum of the positions of its letters in the alphabet`],
      [(w) => sum(pos(w)) + w.length, 'the sum of the positions of its letters plus the number of letters'], [(w) => sum(pos(w).map((x) => 27 - x)), 'the sum of the positions of its letters counted from the end of the alphabet (Z = 1, Y = 2, …, A = 26)'],
      [(w) => sum(pos(w)) - w.length, 'the sum of the positions of its letters minus the number of letters'],
      [(w) => sum(pos(w)) + pos(w)[0], 'the sum of the positions of its letters, with the first letter counted twice'],
      [(w) => sum(pos(w)) + w.length ** 2, 'the sum of the positions of its letters plus the square of the number of letters'],
    ]
    const W4 = ['MOON', 'BIRD', 'DESK', 'ROAD', 'LAKE', 'SHIP', 'FISH', 'GOLD', 'TREE', 'WIND', 'RAIN', 'KITE', 'LAMP', 'BOOK', 'SALT', 'CUP', 'PEN', 'SKY', 'BUS', 'HAT']
    const [e1, e2, q] = [r.pick(W4), ...r.sample(WORD, 2)]
    const [f, say] = r.pick(RULES)
    need(RULES.filter((x) => x[0](e1) === f(e1) && x[0](e2) === f(e2)).length === 1)
    const sm = (w) => `${[...w].map((c, i) => `${c} = ${pos(w)[i]}`).join(', ')}`
    return {
      t: `In a certain code, ${e1} is written as ${f(e1)} and ${e2} is written as ${f(e2)}. Using the same code, ${q} is written as`,
      mcq: num(f(q), `The code is ${say}.`, [...r.shuffle(RULES.filter((x) => x[0] !== f)).map((x) => [x[0](q), `This is ${x[1]}. That rule does not fit the given codes.`])]),
      ap: 'Write the position of each letter (A = 1, B = 2, …, Z = 26). Compare the sum with the given code and look for the same relation in both examples.', con: ['Letter coding', 'Alphabet positions'],
      st: [['Test the first word', `${sm(e1)}, with the sum ${sum(pos(e1))}. The code ${f(e1)} is ${say}.`], ['Confirm with the second word', `${sm(e2)}, with the sum ${sum(pos(e2))}. The same rule gives ${f(e2)}.`], ['Apply the rule', `${sm(q)}, with the sum ${sum(pos(q))}. The code is ${f(q)}.`]],
    }
  },
])

/* ── Charts and tables ── */
const hatch = '<defs><pattern id="ht" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="7" stroke="currentColor" stroke-width="2.2"/></pattern><pattern id="dt" width="7" height="7" patternUnits="userSpaceOnUse"><circle cx="3.5" cy="3.5" r="1.4" fill="currentColor" stroke="none"/></pattern></defs>'
const FILL = ['fill="currentColor" fill-opacity="0.6"', 'fill="url(#ht)"', 'fill="none"', 'fill="url(#dt)"', 'fill="currentColor" fill-opacity="0.22"']
const key = (names, x, y, gap = 130) => names.map((n, i) => `<rect x="${x + i * gap}" y="${y}" width="18" height="13" ${FILL[i]}/><text x="${x + i * gap + 25}" y="${y + 12}" fill="currentColor" stroke="none" font-size="14">${n}</text>`).join('')
/** Bars in groups with a value above each bar. */
const barFig = (cats, series, names, title, yname) => {
  const W = 560
  const top = Math.max(...series.flat())
  const Y = (v) => 235 - (v / top) * 165
  const gw = 480 / cats.length
  const bw = Math.min(34, (gw - 18) / series.length)
  return rawFig(W, 285, title, `${hatch}${names.length > 1 ? key(names, 150, 8, 150) : ''}<line x1="55" y1="235" x2="545" y2="235"/><line x1="55" y1="235" x2="55" y2="45"/>${T(26, 142, yname, 'font-size="13" transform="rotate(-90 26 142)"')}${cats.map((c, i) => { const x0 = 60 + i * gw + (gw - bw * series.length) / 2; return series.map((s1, j) => `<rect x="${fx(x0 + j * bw, 1)}" y="${fx(Y(s1[i]), 1)}" width="${fx(bw, 1)}" height="${fx(235 - Y(s1[i]), 1)}" ${FILL[j]}/>${T(fx(x0 + j * bw + bw / 2, 1), fx(Y(s1[i]) - 6, 1), s1[i], 'font-size="13"')}`).join('') + T(fx(60 + i * gw + gw / 2, 1), 255, c, 'font-size="14"') }).join('')}`)
}
const FIRM = ['Aravalli Foods', 'Bluestone Paper', 'Coral Textiles', 'Deccan Tools', 'Everest Pumps', 'Falcon Cycles', 'Ganga Ceramics', 'Harbour Lines', 'Indigo Prints', 'Jupiter Lamps', 'Kaveri Seeds', 'Lotus Toys']
const YRS = (r, n) => { const y = r.int(2012, 2021); return range(y, y + n - 1).map(String) }
G({ id: 'ga-chart-bar', m: 2, w: 1.5, tpl: 'ga.chart', tags: ['data-interpretation', 'bar-chart'], basis: ['cse-2020-ga-10', 'cse-2021-2-ga-9'] }, [
  (r) => {
    const Y = YRS(r, 5)
    const ex = Y.map(() => r.int(8, 30) * 5)
    const rv = ex.map((e) => e + r.int(1, 14) * 5)
    const fig = barFig(Y, [rv, ex], ['Revenue', 'Expenditure'], 'Bar chart of the yearly revenue and expenditure of a company', 'Amount (₹ crore)')
    const head = `The bar chart shows the revenue and the expenditure of ${r.pick(FIRM)} (in ₹ crore) in the years ${Y[0]} to ${Y[4]}. Profit = Revenue − Expenditure.`
    const pf = rv.map((v, i) => v - ex[i])
    const pp = pf.map((v, i) => (100 * v) / ex[i])
    const [R0, E0] = [sum(rv), sum(ex)]
    const mode = r.pick(['total', 'year', 'growth'])
    const base = { fig, con: ['Bar chart', 'Percentage'] }
    if (mode === 'total') {
      const v = (100 * (R0 - E0)) / E0
      need(near(v, Number(fx(v, 1))))
      return { ...base, t: `${head} The total profit over the five years, as a percentage of the total expenditure, is`,
        mcq: num(v, `The total profit is ${R0 - E0} on a total expenditure of ${E0}.`, [[Number(fx((100 * (R0 - E0)) / R0, 1)), 'This divides by the total revenue.'], [Number(fx(sum(pp) / 5, 1)), 'This averages the five yearly percentages, which have different bases.'], [Number(fx((100 * E0) / R0, 1)), 'This is expenditure as a percentage of revenue.'], [Number(fx(Math.max(...pp), 1)), 'This is the percentage of the best single year.'], [Number(fx(Math.min(...pp), 1)), 'This is the percentage of the weakest single year.']], (x) => `${fx(x, 1)}%`),
        ap: 'Add the revenues and the expenditures separately. Then take the percentage once.',
        st: [['Add the revenues', `$${rv.join(' + ')} = ${R0}$.`], ['Add the expenditures', `$${ex.join(' + ')} = ${E0}$.`], ['Find the percentage', `$\\dfrac{${R0} - ${E0}}{${E0}} \\times 100 = \\dfrac{${R0 - E0}}{${E0}} \\times 100 = ${fx(v, 1)}${pct}$.`]],
        chk: () => near(R0, E0 * (1 + v / 100)) }
    }
    if (mode === 'year') {
      const b = pp.indexOf(Math.max(...pp))
      const so = [...pp].sort((x, y) => y - x)
      need(so[0] - so[1] > 3 && pf.indexOf(Math.max(...pf)) !== b)
      const others = [pf.indexOf(Math.max(...pf)), rv.indexOf(Math.max(...rv)), ex.indexOf(Math.min(...ex)), ...r.shuffle(range(0, 4))].filter((i, j, a) => i !== b && a.indexOf(i) === j)
      return { ...base, t: `${head} In which year was the profit, as a percentage of the expenditure of the same year, the highest?`,
        mcq: { c: [Y[b], `The profit was ${pf[b]} on an expenditure of ${ex[b]}, about ${fx(pp[b], 1)}%.`], w: others.slice(0, 3).map((i) => [Y[i], `The profit was ${pf[i]} on ${ex[i]}, about ${fx(pp[i], 1)}%.${pf[i] === Math.max(...pf) ? ' This is the largest profit in rupees, but not the largest percentage.' : ''}`]) },
        ap: 'Work out profit divided by expenditure for each year. The largest profit in rupees need not give the largest percentage.',
        st: [['Find the profit of each year', Y.map((y, i) => `- ${y}: $${rv[i]} - ${ex[i]} = ${pf[i]}$`).join('\n')], ['Divide by the expenditure', tbl(['Year', 'Profit / Expenditure', 'Percentage'], Y.map((y, i) => [y, `${pf[i]} / ${ex[i]}`, `${fx(pp[i], 1)}%`]))], ['Compare', `The highest value is in ${Y[b]}.`]],
        chk: () => range(0, 4).every((i) => i === b || pf[b] * ex[i] > pf[i] * ex[b]) }
    }
    const i = r.int(1, 4)
    const g = pf.map((v, j) => (j ? (100 * (v - pf[j - 1])) / pf[j - 1] : -1e9))
    const v = g[i]
    need(v > 0 && near(v, Number(fx(v, 1))) && v <= 300)
    return { ...base, t: `${head} The percentage increase in profit from ${Y[i - 1]} to ${Y[i]} is`,
      mcq: num(v, `The profit rises from ${pf[i - 1]} to ${pf[i]}.`, [[Number(fx((100 * (rv[i] - rv[i - 1])) / rv[i - 1], 1)), 'This is the percentage increase in revenue.'], [Number(fx((100 * (pf[i] - pf[i - 1])) / pf[i], 1)), 'This divides by the later profit instead of the earlier one.'], [pf[i] - pf[i - 1], 'This is the increase in ₹ crore, not in percent.'], [Number(fx((100 * pf[i]) / pf[i - 1], 1)), 'This is the new profit as a percentage of the old one. Subtract 100.'], [Number(fx((100 * (ex[i] - ex[i - 1])) / ex[i - 1], 1)), 'This is the percentage increase in expenditure.'], [Number(fx(Math.abs(pp[i] - pp[i - 1]), 1)), 'This is the difference of the two profit percentages.']], (x) => `${fx(x, 1)}%`),
      ap: 'Find the two profits first. The increase is measured against the earlier profit.',
      st: [['Find the two profits', `${Y[i - 1]}: $${rv[i - 1]} - ${ex[i - 1]} = ${pf[i - 1]}$. ${Y[i]}: $${rv[i]} - ${ex[i]} = ${pf[i]}$.`], ['Find the increase', `$${pf[i]} - ${pf[i - 1]} = ${pf[i] - pf[i - 1]}$.`], ['Divide by the earlier profit', `$\\dfrac{${pf[i] - pf[i - 1]}}{${pf[i - 1]}} \\times 100 = ${fx(v, 1)}${pct}$.`]],
      chk: () => near(pf[i - 1] * (1 + v / 100), pf[i]) }
  },
])
const pie = (cx, cy, R0, parts, names, cap1) => {
  let a = -90
  const at = (d, q) => [fx(cx + q * Math.cos((d * Math.PI) / 180), 1), fx(cy + q * Math.sin((d * Math.PI) / 180), 1)]
  return parts.map((p, i) => {
    const b = a + p * 3.6
    const mid = (a + b) / 2
    const [x1, y1] = at(a, R0)
    const [x2, y2] = at(b, R0)
    const [tx, ty] = at(mid, R0 * 0.66)
    const [nx, ny] = at(mid, R0 + 17)
    a = b
    const c = Math.cos((mid * Math.PI) / 180)
    return `<path d="M${cx},${cy} L${x1},${y1} A${R0},${R0} 0 ${p > 50 ? 1 : 0} 1 ${x2},${y2} Z"/>${T(tx, Number(ty) + 5, `${p}%`, 'font-size="14"')}<text x="${nx}" y="${Number(ny) + 5}" fill="currentColor" stroke="none" font-size="14" text-anchor="${Math.abs(c) < 0.25 ? 'middle' : c > 0 ? 'start' : 'end'}">${names[i]}</text>`
  }).join('') + T(cx, cy + R0 + 48, cap1, 'font-size="15"')
}
const splits = (r, n) => { const x = range(1, n).map(() => 2); let left = 20 - 2 * n; while (left-- > 0) x[r.int(0, n - 1)]++; return x.map((v) => v * 5) }
G({ id: 'ga-chart-pie', m: 2, w: 1.5, tpl: 'ga.chart', tags: ['data-interpretation', 'percentages'], basis: ['cse-2024-2-ga-8', 'cse-2024-1-ga-8'] }, [
  (r) => {
    const [names, what, unit, tots] = r.pick([
      [['Coal', 'Hydro', 'Solar', 'Wind', 'Gas'], 'the electricity generated in a state', 'GWh', [400, 1200]], [['Rent', 'Food', 'Travel', 'Fees', 'Savings'], 'the yearly budget of a family', 'thousand rupees', [200, 900]],
      [['Rice', 'Wheat', 'Maize', 'Pulses', 'Millet'], 'the grain sold in a market', 'tonnes', [300, 1500]], [['Bus', 'Train', 'Car', 'Cycle', 'Walk'], 'the daily trips made in a town', 'thousand', [100, 800]],
    ])
    const n = r.pick([4, 5])
    const N = r.shuffle(names).slice(0, n)
    const [p, q] = [splits(r, n), splits(r, n)]
    const [A, B] = [r.int(tots[0] / 20, tots[1] / 20) * 20, r.int(tots[0] / 20, tots[1] / 20) * 20]
    need(A !== B && p.join() !== q.join())
    const y = r.int(2008, 2018)
    const Y = [y, y + r.int(3, 6)]
    const i = r.int(0, n - 1)
    const [a, b] = [(A * p[i]) / 100, (B * q[i]) / 100]
    const head = `The pie charts show the shares of different ${{ GWh: 'sources in', 'thousand rupees': 'items in', tonnes: 'grains in', thousand: 'modes of travel in' }[unit]} ${what} in ${Y[0]} and ${Y[1]}. The total was ${A} ${unit} in ${Y[0]} and ${B} ${unit} in ${Y[1]}.`
    const fig = rawFig(610, 275, `Two pie charts with the shares in ${Y[0]} and ${Y[1]}`, pie(150, 118, 88, p, N, `${Y[0]}: total ${A}`) + pie(455, 118, 88, q, N, `${Y[1]}: total ${B}`))
    const base = { fig, con: ['Pie chart', 'Percentage'] }
    if (r.bool()) {
      const g = (100 * (b - a)) / a
      need(Math.abs(g) >= 5 && near(g, Number(fx(g, 1))) && Math.abs(g) <= 300)
      const say = (x) => `${fx(Math.abs(x), 1)}% ${x > 0 ? 'increase' : 'decrease'}`
      const o = (x, why) => [say(x), why]
      const c1 = [[(100 * (q[i] - p[i])) / p[i], 'This compares the shares only and ignores the change of the total.'], [q[i] - p[i], 'This is the difference of the two shares in percentage points.'], [(100 * (B - A)) / A, 'This is the change of the total, not of this part.'], [(100 * (b - a)) / b, `This divides by the value of ${Y[1]} instead of ${Y[0]}.`], [-g, 'The size is right, but the direction is wrong.']].filter((x) => Math.abs(x[0]) > 0.05).map((x) => o(...x))
      return { ...base, t: `${head} From ${Y[0]} to ${Y[1]}, the change in the quantity for ${N[i]} is a`, mcq: strs([say(g), `The quantity goes from ${fx(a)} to ${fx(b)} ${unit}.`], c1),
        ap: 'A share is a part of its own total. Change both shares into quantities before comparing them.',
        st: [[`Quantity in ${Y[0]}`, `$${p[i]}${pct}$ of ${A} is $${fx(a)}$ ${unit}.`], [`Quantity in ${Y[1]}`, `$${q[i]}${pct}$ of ${B} is $${fx(b)}$ ${unit}.`], ['Find the change', `$\\dfrac{${fx(b)} - ${fx(a)}}{${fx(a)}} \\times 100 = ${fx(g, 1)}${pct}$, a ${say(g)}.`]],
        chk: () => near((A * p[i]) * (1 + g / 100), B * q[i]) }
    }
    const j = r.pick(range(0, n - 1).filter((x) => x !== i))
    const [u, v] = [(A * p[i]) / 100, (B * q[j]) / 100]
    need(whole(u) && whole(v))
    return { ...base, t: `${head} The ratio of the quantity for ${N[i]} in ${Y[0]} to the quantity for ${N[j]} in ${Y[1]} is`,
      mcq: strs([`$${frac(u, v)}$`, `The quantities are ${u} and ${v} ${unit}.`], [[`$${frac(p[i], q[j])}$`, 'This compares the shares and ignores that the totals differ.'], [`$${frac(v, u)}$`, 'This is the inverse ratio.'], [`$${frac(A, B)}$`, 'This is the ratio of the totals.'], [`$${frac(p[i] * B, q[j] * A)}$`, 'This multiplies each share by the total of the other year.'], [`$${frac(p[j] * A, q[i] * B)}$`, 'This exchanges the two parts.']]),
      ap: 'A share is a part of its own total. Change both shares into quantities before forming the ratio.',
      st: [[`${N[i]} in ${Y[0]}`, `$${p[i]}${pct}$ of ${A} is $${u}$ ${unit}.`], [`${N[j]} in ${Y[1]}`, `$${q[j]}${pct}$ of ${B} is $${v}$ ${unit}.`], ['Form the ratio', `$\\dfrac{${u}}{${v}}${frac(u, v) === `\\frac{${u}}{${v}}` ? '' : ` = ${frac(u, v)}`}$.`]],
      chk: () => near(u / v, (A * p[i]) / (B * q[j])) }
  },
])
const lineFig = (cats, series, names, title, yname) => {
  const top = Math.ceil(Math.max(...series.flat()) / 20) * 20
  const X = (i) => 85 + i * (430 / (cats.length - 1))
  const Y = (v) => 235 - (v / top) * 180
  const mark = (i, x, y) => (i ? `<rect x="${fx(x - 4.5, 1)}" y="${fx(y - 4.5, 1)}" width="9" height="9" fill="currentColor"/>` : `<circle cx="${fx(x, 1)}" cy="${fx(y, 1)}" r="5" fill="currentColor"/>`)
  return rawFig(560, 285, title, `${range(0, top / 20).map((i) => `<line x1="60" y1="${fx(Y(i * 20), 1)}" x2="540" y2="${fx(Y(i * 20), 1)}" stroke-opacity="0.25" stroke-width="1"/>${T(43, fx(Y(i * 20) + 5, 1), i * 20, 'font-size="13"')}`).join('')}<line x1="60" y1="235" x2="60" y2="45"/>${cats.map((c, i) => T(fx(X(i), 1), 256, c, 'font-size="14"')).join('')}${series.map((s1, j) => `<polyline points="${s1.map((v, i) => `${fx(X(i), 1)},${fx(Y(v), 1)}`).join(' ')}" ${j ? 'stroke-dasharray="7 5"' : ''} stroke-width="2.2"/>${s1.map((v, i) => mark(j, X(i), Y(v)) + T(fx(X(i), 1), fx(Y(v) + (v > series[1 - j][i] || (v === series[1 - j][i] && j) ? -11 : 20), 1), v, 'font-size="13"')).join('')}`).join('')}<line x1="170" y1="15" x2="210" y2="15" stroke-width="2.2"/>${mark(0, 190, 15)}<text x="218" y="20" fill="currentColor" stroke="none" font-size="14">${names[0]}</text><line x1="330" y1="15" x2="370" y2="15" stroke-width="2.2" stroke-dasharray="7 5"/>${mark(1, 350, 15)}<text x="378" y="20" fill="currentColor" stroke="none" font-size="14">${names[1]}</text>${T(16, 142, yname, 'font-size="13" transform="rotate(-90 16 142)"')}`)
}
G({ id: 'ga-chart-table', m: 2, w: 1.5, tpl: 'ga.chart', tags: ['data-interpretation', 'profit'], basis: ['cse-2021-1-ga-7', 'cse-2025-2-ga-8', 'cse-2021-2-ga-9'] }, [
  (r) => {
    // A table with gaps
    const rows = range(0, 2).map((i) => { const c = r.int(4, 40) * 100; const p = r.int(1, 8) * 5; const d = r.int(0, 5) * 5; const sp = c * (1 + p / 100); const m = sp / (1 - d / 100); need(whole(sp) && whole(m)); return { n: 'PQR'[i], c, p, d, sp: Math.round(sp), m: Math.round(m) } })
    const gap = r.shuffle([['c', 'p'], ['c', 'm'], ['p', 'd'], ['c', 'd'], ['p', 'm']]).slice(0, 3)
    const cell = (x, i, k) => (gap[i].includes(k) ? '---' : x[k])
    const ask = r.int(0, 2)
    const x = rows[ask]
    const g = gap[ask]
    const wantK = r.pick(g)
    // The selling price is given, so any gap can be filled except cost and profit together.
    need(!(g.includes('c') && g.includes('p')))
    const lab = { c: 'cost price (in ₹)', p: 'profit percentage', d: 'discount percentage', m: 'marked price (in ₹)' }
    const W = { c: [[x.sp * (1 - x.p / 100), 'This takes the percentage off the selling price. It must be taken on the cost.'], [x.m / (1 + x.p / 100), 'This works back from the marked price instead of the selling price.'], [x.sp - x.p, 'This subtracts a percentage as if it were rupees.'], [x.m * (1 - x.p / 100), 'This takes the profit percentage off the marked price.'], [x.sp * (1 + x.p / 100), 'This adds the profit to the selling price.']], p: [[(100 * (x.sp - x.c)) / x.sp, 'This divides the profit by the selling price.'], [(100 * (x.m - x.c)) / x.c, 'This uses the marked price instead of the selling price.'], [x.p - x.d, 'This subtracts the discount once more.'], [x.p + x.d, 'This adds the discount to the profit.'], [(100 * (x.sp - x.c)) / x.m, 'This divides the profit by the marked price.']], d: [[(100 * (x.m - x.sp)) / x.sp, 'This divides the discount by the selling price.'], [(100 * (x.m - x.c)) / x.m, 'This uses the cost price instead of the selling price.'], [(100 * (x.m - x.sp)) / x.c, 'This divides the discount by the cost price.'], [x.p, 'This is the profit percentage.'], [x.p + x.d, 'This adds the two percentages.']], m: [[x.sp * (1 + x.d / 100), 'This adds the discount to the selling price. The discount is taken on the marked price.'], [x.c * (1 + (x.p + x.d) / 100), 'This adds both percentages on the cost price.'], [x.c / (1 - x.d / 100), 'This works from the cost price instead of the selling price.'], [x.sp * (1 - x.d / 100), 'This takes the discount off the selling price again.'], [x.sp + x.d, 'This adds a percentage as if it were rupees.']] }[wantK]
    need(!(wantK === 'd' && x.d === 0) && x.d > 0)
    const v = x[wantK]
    const S = {
      c: ['Go from the selling price to the cost', `The selling price is $${100 + x.p}${pct}$ of the cost: cost $= \\dfrac{${x.sp}}{${fx(1 + x.p / 100)}} = ${x.c}$.`], p: ['Find the profit on the cost', `Profit $= ${x.sp} - ${x.c} = ${x.sp - x.c}$, which is $\\dfrac{${x.sp - x.c}}{${x.c}} \\times 100 = ${x.p}${pct}$ of the cost.`],
      d: ['Find the discount on the marked price', `Discount $= ${x.m} - ${x.sp} = ${x.m - x.sp}$, which is $\\dfrac{${x.m - x.sp}}{${x.m}} \\times 100 = ${x.d}${pct}$ of the marked price.`], m: ['Go from the selling price to the marked price', `The selling price is $${100 - x.d}${pct}$ of the marked price: marked price $= \\dfrac{${x.sp}}{${fx(1 - x.d / 100)}} = ${x.m}$.`],
    }
    return {
      t: `The table gives some details of three items sold by a shop. The profit percentage is taken on the cost price and the discount percentage on the marked price. Some entries are missing and are shown as ---.\n\n${tbl(['Item', 'Cost price (₹)', 'Profit %', 'Marked price (₹)', 'Discount %', 'Selling price (₹)'], rows.map((y, i) => [y.n, cell(y, i, 'c'), cell(y, i, 'p'), cell(y, i, 'm'), cell(y, i, 'd'), y.sp]))}\n\nThe ${lab[wantK]} of item ${x.n} is`,
      mcq: num(v, 'It agrees with the other entries of the row.', W, (q) => (wantK === 'p' || wantK === 'd' ? pc(q) : fx(q))),
      ap: 'Use only the row of the item. The selling price connects the cost side with the marked price side.', con: ['Tables', 'Profit and discount'],
      st: [['Read the row', `Item ${x.n} has the selling price ₹${x.sp}. ${['c', 'p', 'm', 'd'].filter((q) => !g.includes(q)).map((q) => `The ${lab[q].replace(' (in ₹)', '')} is ${q === 'p' || q === 'd' ? `${x[q]}%` : `₹${x[q]}`}.`).join(' ')}`], ['Choose the relation', wantK === 'c' || wantK === 'p' ? 'Selling price = cost price × (1 + profit percentage / 100).' : 'Selling price = marked price × (1 − discount percentage / 100).'], S[wantK]],
      chk: () => near(x.c * (1 + x.p / 100), x.sp) && near(x.m * (1 - x.d / 100), x.sp),
    }
  },
  (r) => {
    const Y = YRS(r, 6)
    const A = Y.map(() => r.int(4, 24) * 5)
    const B = Y.map(() => r.int(4, 24) * 5)
    need(A.every((v, i) => Math.abs(v - B[i]) >= 10))
    const [c1, c2, what] = r.pick([['Mill X', 'Mill Y', 'production (in tonnes) of two mills'], ['Town X', 'Town Y', 'number of new houses built in two towns'], ['Team X', 'Team Y', 'points scored by two teams'], ['Shop X', 'Shop Y', 'number of cycles sold by two shops']])
    const head = `The graph shows the ${what}, X and Y, in the years ${Y[0]} to ${Y[5]}.`
    const fig = lineFig(Y, [A, B], [c1, c2], `Line graph with one line for ${c1} and one for ${c2}`, 'Value')
    const base = { fig, con: ['Line graph', 'Averages and percentages'] }
    const [sa, sb] = [sum(A), sum(B)]
    const m = r.pick(['pct', 'years', 'avg'])
    if (m === 'pct') {
      need(sa > sb)
      const v = (100 * (sa - sb)) / sb
      need(near(v, Number(fx(v, 1))))
      return { ...base, t: `${head} By what percentage is the total of X over the six years more than the total of Y?`,
        mcq: num(v, `The totals are ${sa} and ${sb}.`, [[Number(fx((100 * (sa - sb)) / sa, 1)), 'This divides by the total of X. The comparison is made with Y.'], [sa - sb, 'This is the difference itself, not a percentage.'], [Number(fx((100 * sb) / sa, 1)), 'This is Y as a percentage of X.'], [Number(fx((100 * sa) / sb, 1)), 'This is X as a percentage of Y. Subtract 100.'], [Number(fx((100 * (sa - sb)) / (sa + sb), 1)), 'This divides by the sum of both totals.']], (x) => `${fx(x, 1)}%`),
        ap: 'Add the six values of each line. "More than Y" means that Y is the base of the percentage.',
        st: [['Add the values of X', `$${A.join(' + ')} = ${sa}$.`], ['Add the values of Y', `$${B.join(' + ')} = ${sb}$.`], ['Compare with Y', `$\\dfrac{${sa} - ${sb}}{${sb}} \\times 100 = ${fx(v, 1)}${pct}$.`]], chk: () => near(sb * (1 + v / 100), sa) }
    }
    if (m === 'years') {
      const k = r.pick([25, 50])
      const ok = Y.filter((_, i) => A[i] * 100 >= B[i] * (100 + k))
      const ratio = A.map((a, i) => (100 * (a - B[i])) / B[i])
      need(ok.length && ratio.every((x) => Math.abs(x - k) > 1 || x === k))
      const v = ok.length
      return { ...base, t: `${head} In how many of these years was the value of X at least ${k}% more than the value of Y in the same year?`,
        mcq: num(v, `The years are ${ok.join(', ')}.`, [[A.filter((a, i) => a > B[i]).length, 'This counts all years in which X is above Y.'], [A.filter((a, i) => a - B[i] >= k).length, `This looks for a difference of ${k} units instead of ${k}%.`], [A.filter((a, i) => (a - B[i]) / a >= k / 100).length, 'This takes the percentage on X instead of Y.'], [6 - v, 'This counts the other years.'], [A.filter((a, i) => a < B[i]).length, 'This counts the years in which Y is above X.'], [v + 1, 'This includes a year that misses the limit.'], [v - 1, 'This misses one of the years.']]),
        ap: `Compare X with ${1 + k / 100} times Y in every year.`,
        st: [['Write the condition', `X must be at least $${1 + k / 100} \\times$ Y.`], ['Test every year', tbl(['Year', 'X', 'Y', `${1 + k / 100} × Y`, 'Holds?'], Y.map((y, i) => [y, A[i], B[i], fx(B[i] * (1 + k / 100)), ok.includes(y) ? 'yes' : 'no']))], ['Count', `The condition holds in ${ok.join(', ')}: ${v} year${v > 1 ? 's' : ''}.`]], chk: () => ratio.filter((x) => x >= k - 1e-9).length === v }
    }
    const i = r.int(1, 5)
    need(near(sb / 6, Number(fx(sb / 6, 1))) && whole((A[i] * 6 * 100) / sb))
    const v = (A[i] * 6 * 100) / sb
    return { ...base, t: `${head} The value of X in ${Y[i]} is what percentage of the average yearly value of Y over the six years?`,
      mcq: num(v, `The average of Y is ${fx(sb / 6, 1)}.`, [[Number(fx((A[i] * 600) / sa, 0)), 'This uses the average of X.'], [Number(fx((A[i] * 100) / B[i], 0)), `This uses the value of Y in ${Y[i]} instead of the average.`], [Number(fx((A[i] * 100) / sb, 0)), 'This uses the total of Y instead of the average.'], [Number(fx((sb / 6 / A[i]) * 100, 0)), 'This is the average of Y as a percentage of X.'], [Math.abs(v - 100), 'This is the difference from 100%.']], (x) => `${fx(x, 0)}%`),
      ap: 'Find the average of Y first. It is the base of the percentage.',
      st: [['Find the average of Y', `$(${B.join(' + ')}) / 6 = ${sb} / 6 = ${fx(sb / 6, 1)}$.`], ['Read the value of X', `X in ${Y[i]} is ${A[i]}.`], ['Find the percentage', `$\\dfrac{${A[i]}}{${fx(sb / 6, 1)}} \\times 100 = ${fx(v, 0)}${pct}$.`]], chk: () => near((v / 100) * (sb / 6), A[i]) }
  },
])

/* ── Logic puzzles: every one is solved by complete search and has one solution ── */
/** Add true clues in random order until one arrangement is left, then drop the ones that are not needed. */
function clues(r, space, truth, make, most = 6) {
  let left = space
  let used = []
  for (let i = 0; i < 80 && left.length > 1; i++) {
    const c = make(r)
    if (!c || !c.ok(truth) || used.some((u) => u.t === c.t)) continue
    const nx = left.filter(c.ok)
    if (nx.length === left.length || nx.length < left.length / 9) continue
    left = nx
    used.push(c)
  }
  if (left.length !== 1) return null
  for (const c of r.shuffle(used)) { const rest = used.filter((x) => x !== c); if (space.filter((s1) => rest.every((x) => x.ok(s1))).length === 1) used = rest }
  if (used.length < 3 || used.length > most) return null
  return used
}
/** Solution steps from the same search: which arrangements are left after each group of clues. */
function solveSteps(space, used, show, noun, total) {
  // Use the most restrictive clue first, then keep the order that shrinks the list fastest.
  let left = space
  const rest = used.map((c, i) => ({ ...c, n: i + 1 }))
  const order = []
  while (rest.length) {
    rest.sort((x, y) => left.filter(x.ok).length - left.filter(y.ok).length)
    const c = rest.shift()
    const nx = left.filter(c.ok)
    order.push({ ...c, left: nx, gone: left.filter((x) => !c.ok(x)) })
    left = nx
  }
  const cut = Math.max(1, order.findIndex((o) => o.left.length <= 9) + 1)
  if (order[cut - 1].left.length > 9) return null
  const first = order.slice(0, cut)
  const later = order.slice(cut).filter((o) => o.gone.length)
  const lst = first.at(-1).left
  const tag = (x) => `(${'abcdefghi'[lst.indexOf(x)]})`
  const tags = (xs) => (xs.length < 2 ? xs.map(tag).join('') : `${xs.slice(0, -1).map(tag).join(', ')} and ${tag(xs.at(-1))}`)
  const st = [
    ['Begin with the clues that restrict most', `Without any clue there are ${total} possible ${noun}. ${first.map((o) => `Clue ${o.n} (${o.t.replace(/\.$/, '')}) leaves ${o.left.length}`).join('. ')}.`],
    ...(lst.length > 1 ? [['List what is left', lst.map((x) => `- ${tag(x)} ${show(x)}`).join('\n')], ['Use the other clues', later.map((o) => `- Clue ${o.n} (${o.t.replace(/\.$/, '')}) removes ${tags(o.gone)}.`).join('\n')]] : []),
    ['The only solution', `${show(space.find((x) => used.every((c) => c.ok(x))))}.`],
  ]
  return st
}
const PERM = { 5: arr(range(0, 4), 5), 6: arr(range(0, 5), 6) }
const WD = ['', 'one', 'two', 'three', 'four']
G({ id: 'ga-puzzle-arrange', tp: 'analytical', m: 2, w: 2.2, tpl: 'ga.puzzle', tags: ['seating-arrangement', 'ordering', 'logic-puzzle'], basis: ['cse-2021-2-ga-10', 'cse-2017-2-ga-58', 'cse-2017-1-ga-58', 'cse-2024-2-ga-10'] }, ['row', 'height', 'floor', 'round'].map((kind) => (r) => {
  const n = kind === 'round' ? 6 : r.pick([5, 6])
  const N = 'PQRSTUVW'.slice(0, n).split('')
  // x[i] = place of person i
  const space = PERM[n].filter((x) => kind !== 'round' || x[0] === 0)
  const truth = r.pick(space)
  const at = (x, p) => x.indexOf(((p % n) + n) % n)
  const mk = {
    row: (q) => { const [a, b, c] = q.sample(range(0, n - 1), 3); const d = q.int(1, 2); return q.pick([
      { t: `${N[a]} is immediately to the left of ${N[b]}.`, ok: (x) => x[a] + 1 === x[b] }, { t: `There ${d === 1 ? 'is exactly one person' : 'are exactly two people'} between ${N[a]} and ${N[b]}.`, ok: (x) => Math.abs(x[a] - x[b]) === d + 1 },
      { t: `${N[a]} is somewhere to the right of ${N[b]}.`, ok: (x) => x[a] > x[b] }, { t: `${N[a]} is not at an end of the row.`, ok: (x) => x[a] > 0 && x[a] < n - 1 }, { t: `${N[a]} is at one of the ends.`, ok: (x) => x[a] === 0 || x[a] === n - 1 },
      { t: `${N[c]} is next to neither ${N[a]} nor ${N[b]}.`, ok: (x) => Math.abs(x[c] - x[a]) > 1 && Math.abs(x[c] - x[b]) > 1 }, { t: `${N[a]} is somewhere between ${N[b]} and ${N[c]}.`, ok: (x) => (x[a] - x[b]) * (x[a] - x[c]) < 0 }]) },
    height: (q) => { const [a, b, c] = q.sample(range(0, n - 1), 3); const k = q.int(1, 3); return q.pick([
      { t: `${N[a]} is taller than ${N[b]}.`, ok: (x) => x[a] > x[b] }, { t: `${N[a]} is taller than exactly ${WD[k]} of them.`, ok: (x) => x[a] === k }, { t: `${N[a]} is taller than ${N[b]} but shorter than ${N[c]}.`, ok: (x) => x[a] > x[b] && x[a] < x[c] },
      { t: `${N[a]} is neither the tallest nor the shortest.`, ok: (x) => x[a] > 0 && x[a] < n - 1 }, { t: `Exactly ${k === 1 ? 'one person has a height' : `${WD[k]} people have heights`} between those of ${N[a]} and ${N[b]}.`, ok: (x) => Math.abs(x[a] - x[b]) === k + 1 }]) },
    floor: (q) => { const [a, b] = q.sample(range(0, n - 1), 2); const k = q.int(2, 3); return q.pick([
      { t: `${N[a]} lives on the floor immediately above ${N[b]}.`, ok: (x) => x[a] === x[b] + 1 }, { t: `${N[a]} lives on an even-numbered floor.`, ok: (x) => x[a] % 2 === 1 }, { t: `${N[a]} lives on an odd-numbered floor.`, ok: (x) => x[a] % 2 === 0 },
      { t: `${N[a]} lives on a higher floor than ${N[b]}.`, ok: (x) => x[a] > x[b] }, { t: `${N[a]} lives exactly ${WD[k]} floors above ${N[b]}.`, ok: (x) => x[a] === x[b] + k }, { t: `${N[a]} lives neither on the lowest nor on the highest floor.`, ok: (x) => x[a] > 0 && x[a] < n - 1 }, { t: `${N[a]} and ${N[b]} do not live on neighbouring floors.`, ok: (x) => Math.abs(x[a] - x[b]) > 1 }]) },
    round: (q) => { const [a, b, c] = q.sample(range(0, n - 1), 3); const g = (x, u, v) => ((x[v] - x[u]) % n + n) % n; return q.pick([
      { t: `${N[a]} sits exactly opposite ${N[b]}.`, ok: (x) => g(x, a, b) === 3 }, { t: `${N[a]} sits immediately to the left of ${N[b]}.`, ok: (x) => g(x, b, a) === 1 }, { t: `${N[a]} is not a neighbour of ${N[b]}.`, ok: (x) => g(x, a, b) > 1 && g(x, a, b) < 5 },
      { t: `${N[a]} sits between ${N[b]} and ${N[c]}, next to both of them.`, ok: (x) => [1, 5].includes(g(x, a, b)) && [1, 5].includes(g(x, a, c)) }, { t: `${N[a]} is second to the right of ${N[b]}.`, ok: (x) => g(x, b, a) === 4 }]) },
  }[kind]
  const used = need(clues(r, space, truth, mk))
  const show = { row: (x) => range(0, n - 1).map((p) => N[at(x, p)]).join(' '), height: (x) => range(0, n - 1).map((p) => N[at(x, p)]).join(' < '), floor: (x) => range(0, n - 1).map((p) => N[at(x, p)]).join(' '), round: (x) => `${range(0, n - 1).map((p) => N[at(x, p)]).join(' ')}` }[kind]
  const st = need(solveSteps(space, used, show, { row: 'orders', height: 'orders', floor: 'orders (written from floor 1 upwards)', round: 'seatings (written clockwise from P)' }[kind], space.length))
  const lets = (p) => N[at(truth, p)]
  const i = r.int(0, n - 1)
  const me = lets(i)
  const Q = {
    row: () => r.pick([['Who is at the left end of the row?', lets(0), 0], ['Who is at the right end of the row?', lets(n - 1), n - 1], ...(i < n - 1 ? [[`Who is immediately to the right of ${me}?`, lets(i + 1), i + 1]] : []), ...(n === 5 ? [['Who is exactly in the middle of the row?', lets(2), 2]] : [['Who is third from the left end?', lets(2), 2]])]),
    height: () => r.pick([['Who is the tallest?', lets(n - 1), n - 1], ['Who is the shortest?', lets(0), 0], ['Who is the second tallest?', lets(n - 2), n - 2], ['Who is the third tallest?', lets(n - 3), n - 3]]),
    floor: () => { const k = r.int(0, n - 1); return [`Who lives on floor ${k + 1}?`, lets(k), k] },
    round: () => r.pick([[`Who sits exactly opposite ${me}?`, lets(i + 3)], [`Who sits immediately to the right of ${me}?`, lets(i - 1)], [`Who sits immediately to the left of ${me}?`, lets(i + 1)]]),
  }[kind]()
  need(!used.some((c) => c.t.includes(Q[1]) && (/opposite|immediately|tallest|end|exactly (one|two|three) of/.test(c.t) && Q[0].split(' ').some((w) => w.replace('?', '') === N.find((z) => z !== Q[1] && c.t.includes(z))))))
  const intro = {
    row: `${['', '', '', '', '', 'Five', 'Six'][n]} people ${N.join(', ')} sit in a row, all facing north.`, height: `${['', '', '', '', '', 'Five', 'Six'][n]} students ${N.join(', ')} have different heights.`,
    floor: `${['', '', '', '', '', 'Five', 'Six'][n]} people ${N.join(', ')} live on different floors of a building with ${n} floors, one on each floor. The lowest floor is numbered 1.`, round: `Six people ${N.join(', ')} sit around a circular table at equal distances, all facing the centre.`,
  }[kind]
  const place = (x) => { const p = truth[N.indexOf(x)]; return { row: `${x} is at place ${p + 1} from the left.`, height: `${x} is taller than ${p || 'none'} of the others.`, floor: `${x} lives on floor ${p + 1}.`, round: `${x} sits ${p === 0 ? 'at the starting seat' : `${p} seat${p > 1 ? 's' : ''} clockwise from P`}, which is not the seat asked for.` }[kind] }
  return {
    t: `${intro} The following is known about them.\n\n${used.map((c, j) => `${j + 1}. ${c.t}`).join('\n')}\n\n${Q[0]}`,
    mcq: { c: [Q[1], `The clues leave only one arrangement: ${show(truth)}.`], w: r.shuffle(N.filter((x) => x !== Q[1] && !Q[0].includes(` ${x}?`))).slice(0, 3).map((x) => [x, place(x)]) },
    ap: 'Start with the clue that allows the fewest positions. Write down the possible arrangements and strike out those that break the other clues.', con: ['Arrangement', 'Elimination'], st: st.length > 6 ? st.slice(0, 6) : st,
    ...(kind === 'round' ? { pit: ['Everyone faces the centre, so the seat on a person\'s left is the next one clockwise.'] } : {}),
    chk: () => space.filter((x) => used.every((c) => c.ok(x))).length === 1,
  }
}))

const gridFig = (cells, title, notes = {}, sz = 46) => {
  const n = cells.length
  return rawFig(n * sz + 60, n * sz + 40, title, `<g transform="translate(30 20)">${range(0, n).map((i) => `<line x1="0" y1="${i * sz}" x2="${n * sz}" y2="${i * sz}" stroke-width="${i % n ? 1.2 : 2.4}"/><line x1="${i * sz}" y1="0" x2="${i * sz}" y2="${n * sz}" stroke-width="${i % n ? 1.2 : 2.4}"/>`).join('')}${cells.flatMap((row, i) => row.map((c, j) => (c ? T(j * sz + sz / 2, i * sz + sz / 2 + 7, c, 'font-size="20"') : ''))).join('')}</g>`)
}
G({ id: 'ga-puzzle-grid', tp: 'analytical', m: 2, w: 1.6, tpl: 'ga.puzzle', tags: ['grid-puzzle', 'logic-puzzle'], basis: ['cse-2026-2-ga-9', 'cse-2024-2-ga-10', 'cse-2020-ga-7'] }, [
  (r) => {
    const n = 4
    // A hidden Latin square, thinned while the search still finds one filling.
    const base = range(0, 3).map((i) => range(0, 3).map((j) => (i + j) % 4 + 1))
    const [pr, pcx, ps] = [r.shuffle(range(0, 3)), r.shuffle(range(0, 3)), r.shuffle([1, 2, 3, 4])]
    const S = pr.map((i) => pcx.map((j) => ps[base[i][j] - 1]))
    const count = (g) => { const h = g.map((x) => [...x]); let c = 0; const go = (k) => { if (c > 1) return; if (k === 16) { c++; return } const [i, j] = [k >> 2, k & 3]; if (h[i][j]) return go(k + 1); for (let v = 1; v <= 4; v++) if (!h[i].includes(v) && !h.some((x) => x[j] === v)) { h[i][j] = v; go(k + 1); h[i][j] = 0 } }; go(0); return c }
    const g = S.map((x) => [...x])
    for (const k of r.shuffle(range(0, 15))) { const [i, j] = [k >> 2, k & 3]; const o = g[i][j]; g[i][j] = 0; if (count(g) !== 1) g[i][j] = o }
    // Fill by simple reasons only.
    const h = g.map((x) => [...x])
    const log = []
    for (let go = 1; go;) {
      go = 0
      for (let i = 0; i < n && !go; i++) for (let j = 0; j < n && !go; j++) if (!h[i][j]) {
        const c = [1, 2, 3, 4].filter((v) => !h[i].includes(v) && !h.some((x) => x[j] === v))
        if (c.length === 1) { h[i][j] = c[0]; log.push({ i, j, v: c[0], w: `Row ${i + 1}, column ${j + 1}: the row and the column already contain all the other numbers, so it is ${c[0]}` }); go = 1 }
        else for (const v of c) {
          const rowOnly = range(0, 3).every((q) => q === j || h[i][q] || h.some((x) => x[q] === v))
          const colOnly = range(0, 3).every((q) => q === i || h[q][j] || h[q].includes(v))
          if (rowOnly || colOnly) { h[i][j] = v; log.push({ i, j, v, w: `Row ${i + 1}, column ${j + 1}: this is the only free cell of ${rowOnly ? `row ${i + 1}` : `column ${j + 1}`} that can hold ${v}` }); go = 1; break }
        }
      }
    }
    need(h.every((x) => x.every(Boolean)))
    // Ask about cells that come late in the chain.
    const late = log.slice(5)
    need(late.length >= 3)
    const [a, b] = r.sample(late, 2)
    const two = r.bool()
    const fig = gridFig(g.map((x, i) => x.map((v, j) => (i === a.i && j === a.j ? 'X' : two && i === b.i && j === b.j ? 'Y' : v || ''))), 'A four by four grid with some numbers and marked cells')
    const steps = log.slice(0, log.findIndex((x) => x === [a, b].sort((p, q) => log.indexOf(q) - log.indexOf(p))[two ? 0 : (log.indexOf(a) > log.indexOf(b) ? 0 : 1)]) + 1)
    const v = two ? 10 * a.v + b.v : a.v
    const half = Math.ceil(steps.length / 2)
    return {
      t: `In the 4 × 4 grid shown below, each empty cell is to be filled with one of the numbers 1, 2, 3 and 4 so that every row and every column contains each number exactly once.\n\nThe rows from top to bottom are ${g.map((x, i) => `(${x.map((v, j) => (i === a.i && j === a.j ? 'X' : two && i === b.i && j === b.j ? 'Y' : v || '–')).join(', ')})`).join(', ')}, where – is an empty cell.\n\n${two ? 'The values of X and Y, in that order, are' : 'The value of X is'}`, fig,
      mcq: two ? { c: [`${a.v} and ${b.v}`, 'The grid can be completed in only one way.'], w: r.shuffle([1, 2, 3, 4].flatMap((p) => [1, 2, 3, 4].map((q) => [p, q])).filter(([p, q]) => (p === a.v) !== (q === b.v) || (p === b.v && q === a.v && p !== q))).slice(0, 3).map(([p, q]) => [`${p} and ${q}`, p !== a.v ? `X cannot be ${p}: the completed grid has ${a.v} in row ${a.i + 1}, column ${a.j + 1}.` : `X is right, but Y must be ${b.v}.`]) } : { c: [String(a.v), 'The grid can be completed in only one way.'], w: [1, 2, 3, 4].filter((p) => p !== a.v).map((p) => [String(p), `The number ${p} stands in another cell of row ${a.i + 1}, at column ${S[a.i].indexOf(p) + 1} of the completed grid.`]) },
      ap: 'Look for a cell for which only one number is left, or a number that has only one free cell in a row or column. Each new number makes the next step possible.', con: ['Grid puzzle', 'Elimination'],
      st: [['Fill the first cells', steps.slice(0, half).map((x) => `- ${x.w}.`).join('\n')], ['Continue in the same way', steps.slice(half).map((x) => `- ${x.w}.`).join('\n')], ['Read the answer', `${two ? `X = ${a.v} and Y = ${b.v}` : `X = ${a.v}`}. The completed rows are ${S.map((x) => x.join(' ')).join(' / ')}.`]],
      chk: () => count(g) === 1 && h.every((x, i) => x.every((q, j) => q === S[i][j])) && v > 0,
    }
  },
  (r) => {
    // Number wall: each brick is the sum of the two below it.
    const b = range(1, 4).map(() => r.int(1, 15))
    const c = [b[0] + b[1], b[1] + b[2], b[2] + b[3]]
    const d = [c[0] + c[1], c[1] + c[2]]
    const top = d[0] + d[1]
    const all = [[top], d, c, b]
    // coefficient vectors over the bottom row
    const co = [[[1, 3, 3, 1]], [[1, 2, 1, 0], [0, 1, 2, 1]], [[1, 1, 0, 0], [0, 1, 1, 0], [0, 0, 1, 1]], [[1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 1, 0], [0, 0, 0, 1]]]
    const cells = all.flatMap((row, i) => row.map((v, j) => ({ i, j, v, k: co[i][j] })))
    const rank = (M) => { M = M.map((x) => [...x]); let k = 0; for (let q = 0; q < 4; q++) { const p = M.findIndex((x, i) => i >= k && Math.abs(x[q]) > 1e-9); if (p < 0) continue; [M[k], M[p]] = [M[p], M[k]]; M = M.map((x, i) => (i === k ? x : x.map((y, z) => y - (x[q] / M[k][q]) * M[k][z]))); k++ } return k }
    const given = r.sample(cells, 4)
    need(rank(given.map((x) => x.k)) === 4 && given.filter((x) => x.i === 3).length <= 2)
    // Fill by single additions or subtractions.
    const val = new Map(given.map((x) => [`${x.i},${x.j}`, x.v]))
    const V = (i, j) => val.get(`${i},${j}`)
    const log = []
    for (let go = 1; go;) {
      go = 0
      for (let i = 0; i < 3; i++) for (let j = 0; j <= i; j++) {
        const [p, l, q] = [V(i, j), V(i + 1, j), V(i + 1, j + 1)]
        if ([p, l, q].filter((x) => x !== undefined).length !== 2) continue
        go = 1
        const nm = (y, z) => `row ${y + 1}, place ${z + 1}`
        if (p === undefined) { val.set(`${i},${j}`, l + q); log.push({ i, j, w: `${nm(i, j)}: $${l} + ${q} = ${l + q}$` }) }
        else if (l === undefined) { val.set(`${i + 1},${j}`, p - q); log.push({ i: i + 1, j, w: `${nm(i + 1, j)}: $${p} - ${q} = ${p - q}$` }) }
        else { val.set(`${i + 1},${j + 1}`, p - l); log.push({ i: i + 1, j: j + 1, w: `${nm(i + 1, j + 1)}: $${p} - ${l} = ${p - l}$` }) }
      }
    }
    need(val.size === 10)
    const X = log.slice(3).map((x) => cells.find((y) => y.i === x.i && y.j === x.j))
    const x = r.pick(X)
    const k = log.findIndex((y) => y.i === x.i && y.j === x.j)
    const [W, H] = [84, 42]
    const fig = rawFig(4 * W + 40, 4 * H + 30, 'A wall of ten bricks in four rows', all.flatMap((row, i) => row.map((v, j) => { const px = 20 + ((3 - i) * W) / 2 + j * W; const cc = cells.find((y) => y.i === i && y.j === j); return `<rect x="${px}" y="${15 + i * H}" width="${W}" height="${H}"/>${T(px + W / 2, 15 + i * H + 27, cc === x ? 'X' : given.includes(cc) ? v : '', 'font-size="18"')}` })).join(''))
    const st = log.slice(0, k + 1)
    return {
      t: 'In the wall of numbers shown below, the number in every brick above the bottom row is the sum of the numbers in the two bricks directly below it. Some numbers are missing. ' + `The given numbers, read from the top row down, are ${cells.filter((y) => given.includes(y)).map((y) => y.v).join(', ')}.\n\nThe value of X is`, fig,
      mcq: num(x.v, 'All ten bricks agree with the rule.', [[x.v + 2 * (V(3, 1) ?? 1), 'This counts a middle brick of the bottom row twice too often.'], ...cells.filter((y) => y !== x && !given.includes(y)).map((y) => [y.v, `This is the number in row ${y.i + 1}, place ${y.j + 1}.`]), [Math.abs(given[0].v - given[1].v), 'This is the difference of two bricks that are not above one another.']]),
      ap: 'Look for a brick and its two supports with two of the three numbers known. The third follows by adding or subtracting.', con: ['Number puzzle', 'Working backwards'],
      st: [['Name the bricks', 'Count the rows from the top (row 1) and the places in a row from the left. In every triangle of bricks, top = left + right.'], ['Fill in the missing numbers one by one', st.map((y) => `- ${y.w[0].toUpperCase()}${y.w.slice(1)}`).join('\n')], ['Read the answer', `X stands in row ${x.i + 1}, place ${x.j + 1}, so X = ${x.v}.`]],
      ver: `The complete wall from the top is ${all.map((row) => row.join(' ')).join(' / ')}.`,
      chk: () => { const s1 = []; const m = Math.max(...b) + 5; for (let p = 0; p <= m * 2; p++) for (let q = 0; q <= m * 2; q++) for (let u = 0; u <= m; u++) for (let w = 0; w <= m; w++) if (given.every((y) => y.k[0] * p + y.k[1] * q + y.k[2] * u + y.k[3] * w === y.v)) s1.push([p, q, u, w]); return s1.length === 1 && s1[0].join() === b.join() },
    }
  },
])

G({ id: 'ga-puzzle-truth', tp: 'analytical', m: 2, w: 1.6, tpl: 'ga.puzzle', tags: ['logic-puzzle', 'deduction'], basis: ['cse-2019-ga-6', 'cse-2017-2-ga-62', 'cse-2016-2-ga-8'] }, [
  (r) => {
    // Exactly one culprit; exactly k statements true.
    const N = r.pick([['P', 'Q', 'R', 'S'], ['W', 'X', 'Y', 'Z'], ['A', 'B', 'C', 'D']])
    const i4 = range(0, 3)
    const pickS = (i) => { const [a, b] = r.sample(i4.filter((x) => x !== i), 2); return r.pick([
      { t: `“${N[a]} did it.”`, ok: (c) => c === a }, { t: '“I did not do it.”', ok: (c) => c !== i }, { t: `“${N[a]} did not do it.”`, ok: (c) => c !== a }, { t: `“It was either ${N[a]} or ${N[b]}.”`, ok: (c) => c === a || c === b }, { t: `“Neither ${N[a]} nor I did it.”`, ok: (c) => c !== a && c !== i }]) }
    const S = i4.map(pickS)
    const k = r.int(1, 3)
    const cnt = i4.map((c) => S.filter((x) => x.ok(c)).length)
    need(cnt.filter((x) => x === k).length === 1 && new Set(S.map((x) => x.t)).size === 4)
    const c = cnt.indexOf(k)
    const what = r.pick(['broke the window', 'took the last sweet', 'left the gate open', 'spilt the paint', 'hid the key'])
    const say = ['', 'only one of the statements is', 'exactly two of the statements are', 'exactly three of the statements are'][k]
    return {
      t: `One of four friends ${N.join(', ')} ${what}. When asked, they made the following statements.\n\n${S.map((x, i) => `- **${N[i]}:** ${x.t}`).join('\n')}\n\nIt is known that exactly one of them did it and that ${say} true. Who did it?`,
      mcq: { c: [N[c], `Then exactly ${k} statement${k > 1 ? 's are' : ' is'} true, as required.`], w: i4.filter((x) => x !== c).map((x) => [N[x], `Then ${cnt[x] || 'none'} of the statements would be true, not ${k}.`]) },
      ap: 'Suppose each person in turn did it and count the true statements. Only one case gives the required number.', con: ['Truth and lies', 'Case analysis'],
      st: [['Set up the cases', 'There are only four cases, one for each friend. In each case every statement is either true or false.'], ['Count the true statements in each case', tbl(['Who did it', ...N.map((x) => `${x} says`), 'True'], i4.map((x) => [N[x], ...S.map((y) => (y.ok(x) ? 'true' : 'false')), cnt[x]]))], ['Choose the case that fits', `Exactly ${k} true statement${k > 1 ? 's occur' : ' occurs'} only when ${N[c]} did it.`]],
      chk: () => i4.filter((x) => S.reduce((q, y) => q + (y.ok(x) ? 1 : 0), 0) === k).join() === String(c),
    }
  },
  (r) => {
    // Truth tellers and liars
    const N = r.pick([['P', 'Q', 'R'], ['X', 'Y', 'Z'], ['A', 'B', 'C']])
    const W = range(0, 7).map((m) => [0, 1, 2].map((i) => !!(m >> i & 1)))
    const nt = (w) => w.filter(Boolean).length
    const st1 = (i) => { const [a, b] = r.sample([0, 1, 2].filter((x) => x !== i), 2); return r.pick([
      { t: `“${N[a]} always lies.”`, ok: (w) => !w[a] }, { t: `“${N[a]} always tells the truth.”`, ok: (w) => w[a] }, { t: `“Exactly one of us always tells the truth.”`, ok: (w) => nt(w) === 1 }, { t: `“Exactly two of us always tell the truth.”`, ok: (w) => nt(w) === 2 },
      { t: `“${N[a]} and ${N[b]} are of the same type.”`, ok: (w) => w[a] === w[b] }, { t: `“${N[a]} and I are of different types.”`, ok: (w) => w[a] !== w[i] }, { t: '“At least one of us always lies.”', ok: (w) => nt(w) < 3 }]) }
    const S = [0, 1, 2].map(st1)
    const good = W.filter((w) => S.every((x, i) => x.ok(w) === w[i]))
    need(good.length === 1 && new Set(S.map((x) => x.t)).size === 3)
    const w0 = good[0]
    const nm = (w) => { const t = N.filter((_, i) => w[i]); return t.length === 3 ? 'All three' : !t.length ? 'None of them' : t.length === 1 ? `Only ${t[0]}` : `Only ${t.join(' and ')}` }
    const bad = (w) => { const i = S.findIndex((x, j) => x.ok(w) !== w[j]); return `${N[i]} would ${w[i] ? 'tell the truth' : 'lie'}, but the statement of ${N[i]} would be ${S[i].ok(w) ? 'true' : 'false'}.` }
    return {
      t: `On an island, every person is of one of two types: those who always tell the truth and those who always lie. Three people ${N.join(', ')} of the island say the following.\n\n${S.map((x, i) => `- **${N[i]}:** ${x.t}`).join('\n')}\n\nWho among the three always tells the truth?`,
      mcq: { c: [nm(w0), 'All three statements then agree with the types of their speakers.'], w: r.shuffle(W.filter((w) => w !== w0)).slice(0, 3).map((w) => [nm(w), bad(w)]) },
      ap: 'A statement is true exactly when its speaker tells the truth. Test each combination of types for this agreement.', con: ['Truth and lies', 'Consistency'],
      st: [['Write the condition', 'For each person, the statement must be true if the person tells the truth and false if the person lies.'], ['Test all eight combinations', W.map((w) => `- ${nm(w)}: ${w === w0 ? '**consistent**' : bad(w)}`).join('\n')], ['Choose the consistent case', `${nm(w0)} ${/All/.test(nm(w0)) ? 'tell' : /and/.test(nm(w0)) ? 'tell' : 'tells'} the truth.`]],
      chk: () => good.length === 1,
    }
  },
  (r) => {
    // Match four people with four jobs and four cities
    const N = r.sample(NAMES, 4)
    const J = r.sample(['a pilot', 'a nurse', 'a baker', 'a painter', 'a lawyer', 'a tailor', 'a writer', 'an engineer'], 4)
    const K = r.sample(['Agra', 'Bhopal', 'Chennai', 'Delhi', 'Kochi', 'Mysuru', 'Patna', 'Surat'], 4)
    const P4 = arr([0, 1, 2, 3], 4)
    const space = P4.flatMap((a) => P4.map((b) => [a, b]))
    const truth = r.pick(space)
    const mk = (q) => { const [a, b] = q.sample([0, 1, 2, 3], 2); const [j, k] = [q.int(0, 3), q.int(0, 3)]; const the = (x) => x.replace(/^an? /, 'the '); return q.pick([
      { t: `${N[a]} is ${J[j]}.`, ok: (x) => x[0][a] === j }, { t: `${N[a]} lives in ${K[k]}.`, ok: (x) => x[1][a] === k }, { t: `${the(J[j])[0].toUpperCase()}${the(J[j]).slice(1)} lives in ${K[k]}.`, ok: (x) => x[1][x[0].indexOf(j)] === k },
      { t: `${N[a]} is neither ${J[j]} nor from ${K[k]}.`, ok: (x) => x[0][a] !== j && x[1][a] !== k }, { t: `${N[a]} is not ${J[j]}.`, ok: (x) => x[0][a] !== j }, { t: `${N[a]} does not live in ${K[k]}.`, ok: (x) => x[1][a] !== k },
      { t: `Of ${N[a]} and ${N[b]}, one is ${J[j]} and the other lives in ${K[k]}.`, ok: (x) => (x[0][a] === j && x[1][b] === k) || (x[0][b] === j && x[1][a] === k) }]) }
    const used = need(clues(r, space, truth, mk, 7))
    // Few direct facts, or the puzzle is only a list.
    need(used.filter((c) => /^\w+ (is an? \w+|lives in \w+)\.$/.test(c.t)).length <= 1)
    const show = (x) => N.map((n, i) => `${n}: ${J[x[0][i]].replace(/^an? /, '')}, ${K[x[1][i]]}`).join('; ')
    const st = need(solveSteps(space, used, show, 'ways to match the people with jobs and cities', 576))
    const a = r.int(0, 3)
    const job = r.bool()
    const T0 = job ? J : K
    const v = truth[job ? 0 : 1][a]
    need(!used.some((c) => c.t === `${N[a]} is ${J[v]}.` || c.t === `${N[a]} lives in ${K[v]}.`))
    const strip = (x) => x.replace(/^an? /, '').replace(/^./, (c) => c.toUpperCase())
    return {
      t: `${N.slice(0, 3).join(', ')} and ${N[3]} have different jobs and live in different cities. The jobs are ${J.map((x) => x.replace(/^an? /, '')).join(', ')}, and the cities are ${K.join(', ')} (not necessarily in this order).\n\n${used.map((c, i) => `${i + 1}. ${c.t}`).join('\n')}\n\n${job ? `What is the job of ${N[a]}?` : `In which city does ${N[a]} live?`}`,
      mcq: { c: [strip(T0[v]), 'Only one matching satisfies all the clues.'], w: [0, 1, 2, 3].filter((x) => x !== v).map((x) => [strip(T0[x]), `This belongs to ${N[truth[job ? 0 : 1].indexOf(x)]} in the only possible matching.`]) },
      ap: 'Make a table of people against jobs and cities. Enter the sure facts first, and then strike out what the other clues forbid.', con: ['Matching puzzle', 'Elimination'], st,
      chk: () => space.filter((x) => used.every((c) => c.ok(x))).length === 1,
    }
  },
])
