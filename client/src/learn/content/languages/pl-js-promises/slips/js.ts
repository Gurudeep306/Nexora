import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import s from '../solutions/js'

/* The part of report between the two lines that are given. */
const REPORT = `  const results = await Promise.allSettled(names.map(load));
  results.forEach((r, i) => {
    if (r.status === "fulfilled") console.log(names[i], "ok", r.value);
    else console.log(names[i], "failed");
  });
`

/* Common wrong programs, one per reply in pages.ts. Only the checker reads them. */
const slips: PackSlips = {
  wrap: {
    'no-err': swap(s.wrap, ['      if (err) no(err);\n      else yes(result);\n', '      yes(result);\n']),
    returned: swap(s.wrap, ['    oven(dish, (err, result) => {\n      if (err) no(err);\n      else yes(result);\n    });\n', '    yes(oven(dish, () => {}));\n']),
    'no-return': swap(s.wrap, ['return new Promise', 'new Promise'], ['if (err) no(err);\n      else yes(result);', 'yes(result);']),
  },
  'in-order': {
    'for-each': swap(s['in-order'], ['for (const name of names) {', 'names.forEach(async (name) => {'], ['    total += size;\n  }\n', '    total += size;\n  });\n']),
    'no-await': swap(s['in-order'], ['await load(name)', 'load(name)']),
  },
  retry: {
    'no-await': swap(s.retry, ['return await f()', 'return f()']),
    silent: swap(s.retry, ['if (i === n) throw e;', '']),
    'once-more': swap(s.retry, ['i <= n', 'i <= n + 1'], ['i === n)', 'i === n + 1)']),
  },
  report: {
    'one-by-one': swap(s.report, [REPORT, '  for (const name of names) {\n    try {\n      console.log(name, "ok", await load(name));\n    } catch {\n      console.log(name, "failed");\n    }\n  }\n']),
    'as-ready': swap(s.report, [REPORT, '  await Promise.all(names.map(async (name) => {\n    try {\n      const size = await load(name);\n      console.log(name, "ok", size);\n    } catch {\n      console.log(name, "failed");\n    }\n  }));\n']),
    all: swap(s.report, [REPORT, '  const sizes = await Promise.all(names.map(load));\n  names.forEach((name, i) => console.log(name, "ok", sizes[i]));\n']),
  },
}
export default slips
