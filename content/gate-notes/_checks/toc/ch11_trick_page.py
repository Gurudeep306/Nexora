"""Chapter 11: the page that lists every trick of the subject, written from the lessons themselves.

    python3 content/gate-notes/_checks/toc/ch11_trick_page.py --write

Without --write it fails when a trick was added, renamed or moved and the page was not written again.
"""
import json
import os
import pathlib
import re
import sys

sys.path.insert(0, os.path.dirname(__file__))
from toclib import ROOT

TOC = pathlib.Path(ROOT) / "content/gate-notes/toc"
PAGE = TOC / "11-revision/02-toc-tricks.md"

HEAD = '''---
id: toc-tricks
subject: toc
chapter: revision
title: "Every trick on one page"
order: 2
prerequisites: [toc-revision]
pyq_topics: []
est_minutes: 20
difficulty: core
status: published
needs_review: false
sources:
  - "Written from the lessons by _checks/toc/ch11_trick_page.py. Each trick is proved in its own chapter's chNN_tricks.py."
updated: "2026-12-22"
---

You know a short cut through the park. It saves ten minutes. In the evening the gate is locked, and the short cut
costs you twenty. A trick in the exam is the same: it is worth something only if you know **when the gate is locked**.

:::why{#why-toc-tricks}
- **The problem:** you have less than three minutes for a question, and the full method often takes longer.
- **The obvious way:** learn many tricks by heart.
- **Where it hurts:** GATE changes one word, and the trick gives a wrong answer. It does not warn you.
- **The idea:** learn each trick together with the reason why it works. If the reason is missing in the question, the trick is not allowed.
:::

:::viz{#story-shortcut-viz spec="toc-11-story-shortcut" mode="animate"}
:::

:::terms{#terms-toc-tricks}
- **Condition:** what must be true so that the trick may be used.
- **Works when:** the line of a trick that names its condition.
- **Fails when:** the line that names a question which looks alike and is not.
- **Look-alike:** a question with one word changed.
:::

:::world{#world-toc-tricks}
- **Adding up digits** tells you whether a number is divisible by 3. The same trick with 7 gives nonsense: 16 has the digit sum 7.
- **Reading only the headline** is quick, and usually enough. Sometimes the important word stands in the last line.
:::

**How to use this page:** read a title and say the move aloud, then the case where it breaks. If you cannot, open
it: you land on the trick, beside its example.
'''
TAIL = '''
:::summary{#summary title="Before you use one" depth="quick"}
- Read **Works when** as a condition. Check it on the question first.
- **Fails when** names the look-alike that GATE likes to ask.
- Two tricks that disagree mean that one condition was not met.
- No trick in sight? Write the shortest strings.
:::

## When a trick fails

**Picture it:** a key that fits the front door also goes into the lock of the cellar. It just does not turn. Notice it before you push harder.

**Spot it:** the question looks like one you know, with one word changed: another alphabet, a limit, a condition that repeats.

Say the condition of the trick before you use it. If one word of the question breaks it, go back to the definition.

:::machine{#fig-from-end spec="toc-11-from-end"}
:::

**Rule:** no condition, no trick.

::::example{#ex-one-letter level="medium" title="One letter less" depth="quick"}
“The third symbol from the end is a” needs $2^3 = 8$ states over $\\{a,b\\}$. How many over $\\{a\\}$ alone?

:::step{why="$2^k$ counts the possible last k symbols. One letter gives only one kind of symbol."}
The condition of the trick is gone.
:::

:::step{why="Over one letter, only the length is left to remember."}
The string needs length 3 or more: lengths 0, 1, 2 and “3 or more”.
:::

:::answer
**4** states, not 8.
:::
::::

:::trick{#smallest-case title="Try the rule on the smallest cases" depth="quick"}
Not sure of a counting rule? Work out sizes 1 to 4 by hand and compare.

- **Works when:** you want to throw a rule out. One wrong case is enough.
- **Fails when:** you stop while the rule still fits, and take that for a proof.
- **Example:** “divisible by $n$ needs $n$ states”, in binary, fits $n = 1, 2, 3$. At $n = 4$ the DFA has 3 states.
:::

::::example{#ex-not-double view="row" level="easy" title="From 3 states to 8?" adds="2ⁿ is a limit, not the answer" depth="quick"}
An NFA for “ends with ab” has 3 states. How many states has the smallest DFA?

:::step{why="$2^3$ is the most that three states can need. It is not the size of this DFA."}
Do not write 8.
:::

:::step{why="Only the part of ab that is matched at the end can still matter."}
Nothing, a, or ab.
:::

:::answer
**3** states.
:::

:::machine{#fig-ex-not-double spec="toc-11-ex-ends-ab" depth="quick"}
:::
::::

::::example{#ex-one-inside view="row" level="medium" title="By 4 and by 2" adds="multiply only when the counts do not depend on each other" depth="quick"}
How many states has the smallest DFA for strings over $\\{a,b\\}$ whose number of a’s is divisible by 4 and by 2?

:::step{why="Multiplying suits two separate counts. Here both count the same a’s."}
Do not write $4 \\cdot 2 = 8$.
:::

:::step{why="A number divisible by 4 is always even."}
The second condition adds nothing.
:::

:::answer
**4** states.
:::

:::machine{#fig-ex-one-inside spec="toc-11-ex-four-two" depth="quick"}
:::
::::

::::example{#ex-short-arc view="row" level="gate" title="Crossing arcs, but one is short" adds="a limit on one count removes its arc" depth="quick"}
$L = \\{a^nb^mc^nd^m \\mid n \\le 2,\\ m \\ge 0\\}$. The arcs a–c and b–d cross. Is $L$ context-free?

:::step{why="Crossing arcs matter only when both counts can grow."}
$n$ is 0, 1 or 2, so the states can remember it.
:::

:::step{why="The stack is free for the other pair."}
Push the b’s, read $n$ c’s with the states, pop with the d’s.
:::

:::answer
**Yes**, and even deterministic. Without the limit on $n$ it is not.
:::
::::

Test 4 has ten such questions. In each one, a trick you know gives a wrong answer.

::::mock{#test-4 title="Test 4" minutes="27" depth="quick"}
''' + "".join(f':::practice{{id="nx-toc-11-02-q{n:02d}" view="row" title="Question {n}" depth="quick"}}\n:::\n' for n in range(1, 11)) + "::::\n"


UPPER = {"dfa", "nfa", "pda", "dpda", "cfg", "cfl", "cyk", "tm", "toc"}
NAMES = {"strings-languages": "Strings", "regex-to-automaton": "Regex to DFA", "automaton-to-regex": "DFA to regex",
         "decidable-recognisable": "Decidable or RE", "cfg-and-pda": "CFG and PDA", "myhill-nerode": "Myhill–Nerode"}


def short(lesson):
    """The lesson's id in plain words: "is-it-regular" → "Is it regular"."""
    if lesson in NAMES:
        return NAMES[lesson]
    said = " ".join(w.upper() if w in UPPER else w for w in lesson.split("-"))
    return said[0].upper() + said[1:]


def page():
    out, count = [HEAD], 0
    for folder in sorted(TOC.glob("[0-9][0-9]-*")):
        rows = []
        for f in sorted(folder.glob("[0-9][0-9]-*.md")):
            if f == PAGE:
                continue
            text = f.read_text(encoding="utf-8")
            lesson = re.search(r"^id: (\S+)", text, re.M)[1]
            title = short(lesson)
            for head in re.findall(r"^:{3,}trick\{(.*)\}$", text, re.M):
                name = re.search(r'title="([^"]*)"', head)[1].replace("|", "\\|").replace("*", "\\*")
                rows.append(f"| {title} | [{name}](lesson:{lesson}#{re.search(r'#([a-z0-9-]+)', head)[1]}) |")
                title = " "
        if rows:
            name = json.loads((folder / "_meta.json").read_text(encoding="utf-8"))["title"]
            out.append(f"\n## {name}\n\n" + "| Lesson | The fast way |\n|:--|:--|\n" + "\n".join(rows) + "\n")
            count += len(rows)
    return "".join([*out, TAIL]), count


text, count = page()
if "--write" in sys.argv:
    PAGE.write_text(text, encoding="utf-8")
assert PAGE.read_text(encoding="utf-8") == text, "the page of tricks is old: run this file with --write"
print(f"the page of tricks lists {count} tricks")
