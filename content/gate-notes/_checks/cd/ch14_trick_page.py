"""Chapter 14: the page that lists every trick of the subject, written from the lessons themselves.

    python3 content/gate-notes/_checks/cd/ch14_trick_page.py --write

Without --write it fails when a trick was added, renamed or moved and the page was not written again.
"""
import json
import os
import pathlib
import re
import sys

sys.path.insert(0, os.path.dirname(__file__))
from cdlib import ROOT

CD = pathlib.Path(ROOT) / "content/gate-notes/cd"
PAGE = CD / "14-revision/02-cd-tricks.md"

HEAD = '''---
id: cd-tricks
subject: cd
chapter: revision
title: "Every trick on one page"
order: 2
prerequisites: [cd-revision]
pyq_topics: []
est_minutes: 50
difficulty: core
status: published
needs_review: false
sources:
  - "Written from the lessons by _checks/cd/ch14_trick_page.py. Each trick is proved in its own chapter's chNN_tricks.py."
updated: "2026-12-23"
---

A trick saves a minute only if you know when it fails. Read a title and say the move aloud, then the case where
it breaks. If you cannot, open it: you land on the trick, beside its example.
'''
TAIL = '''
## When a trick fails

**Spot it:** the question looks like one you know, with one word changed: an extra assignment, one name used twice, a number in place of a variable.

Say the condition of the trick before you use it. If one word of the question breaks it, go back to the definition.

:::machine{#fig-alias spec="cd-14-alias" depth="quick"}
:::

**Rule:** no condition, no trick.

::::example{#ex-alias level="medium" title="One argument, used twice" depth="quick"}
“Reference and value-result print the same.” The body is `x = x + 1; y = y + x;`. Test it on `f(a, b)` with 2 and 5, and on
`f(a, a)` with a = 2.

:::step{why="a and b are two cells. Each parameter has its cell for itself."}
Both rules print 3 and 8.
:::

:::step{why="Now x and y are one cell by reference. By value-result they are two copies."}
Reference: a = 3, then 3 + 3 = 6. Value-result: x = 3, y = 2 + 3 = 5, and the last copy back is 5.
:::

:::answer
The same for `f(a, b)`, but **6** and **5** for `f(a, a)`.
:::
::::

:::trick{#smallest-case title="Try the rule on the smallest cases" depth="quick"}
Not sure of a rule? Work out the sizes 1 to 4 by hand and compare.

- **Works when:** you want to throw a rule out. One wrong case is enough.
- **Fails when:** you stop while the rule still fits, and take that for a proof.
- **Example:** “two registers are enough for any expression” fits one and two operators. With three, $(a + b) * (c - d)$ needs 3.
:::

::::example{#ex-two view="row" level="easy" title="Are two registers always enough?" adds="a chain and a balanced tree need different numbers" depth="quick"}
A load-store machine. How many registers does $(a + b) * c$ need, and how many $(a + b) * (c - d)$?

:::step{why="The left side needs 2, and c needs 1. Unequal sides add nothing."}
First: 2.
:::

:::step{why="Both sides need 2, so one result must wait."}
Second: 3.
:::

:::answer
**2**, then **3**.
:::

:::machine{#fig-ex-two spec="cd-14-ex-two" depth="quick"}
:::
::::

::::example{#ex-stale view="row" level="medium" title="The same text, another value" adds="equal lines are one node only if no operand was written between them" depth="quick"}
`x = a + b` · `a = x * c` · `y = a + b`. Can y share the node of x?

:::step{why="The second line writes a, so the third line adds another a."}
The text is equal, the value is not.
:::

:::answer
**No.** The DAG has 6 nodes: a, b, c, two times `+`, and `*`.
:::

:::machine{#fig-ex-stale spec="cd-14-ex-stale" depth="quick"}
:::
::::

::::example{#ex-books view="row" level="gate" title="A sentence from many books" adds="a famous claim can be false" depth="quick"}
“Every LL(1) grammar is LALR(1).” Is it true?

:::step{why="LL(1) knows the choice at its start. An LR parser decides at the end, with one token of look."}
Every LL(1) grammar is CLR(1). That part is true.
:::

:::step{why="LALR(1) unites twins. Two ε-rules can stand in both twins with crossed lookaheads."}
`S → a A | b B`, `A → C c | D d`, `B → C d | D c`, `C → F E`, `D → F H`, `E → ε`, `F → ε`, `H → ε` is LL(1). After F, the sets of the two ways are united, and E → ε clashes with H → ε.
:::

:::answer
**No.** For the small grammars of an exam it is almost always right, but as a sentence it is false.
:::
::::

Test 3 has ten such questions. In each one, a habit you have gives a wrong answer.

::::mock{#test-3 title="Test 3" minutes="27" depth="quick"}
''' + "".join(f':::practice{{id="nx-cd-14-02-q{n:02d}" view="row" title="Question {n}" depth="quick"}}\n:::\n' for n in range(1, 11)) + '''::::

:::summary{#summary title="Before you use a trick" depth="quick"}
- Read **Works when** as a condition. Check it on the question first.
- **Fails when** names the look-alike that GATE likes to ask.
- Two tricks that disagree mean that one condition was not met.
- No trick in sight? Take the smallest string, tree or program and do it by hand.
:::
'''

NAMES = {"ll1-table": "LL(1) table", "is-it-ll1": "Is it LL(1)?", "first-follow": "FIRST and FOLLOW", "lr0-items": "LR(0) items", "lr0-conflicts": "LR(0) conflicts",
         "slr": "SLR(1)", "clr-lalr": "CLR and LALR", "s-and-l-attributed": "S- and L-attributed", "ssa": "SSA", "block-dag": "DAG of a block"}


def short(lesson):
    """The lesson's id in plain words: "register-allocation" → "Register allocation"."""
    said = lesson.replace("-", " ")
    return NAMES.get(lesson, said[0].upper() + said[1:])


def page():
    out, count = [HEAD], 0
    for folder in sorted(CD.glob("[0-9][0-9]-*")):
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
