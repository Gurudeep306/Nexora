# Computer Networks: teach every idea from nothing

**[`docs/teaching/FLOW.md`](../../teaching/FLOW.md) is binding**: read it first. It says what the owner asked for on 2026-12-24, the flow of a lesson, the blocks
`:::why`, `:::terms` and `:::world`, and the limits. This page adds what is special here. The model is
[`stop-and-wait`](../../../content/gate-notes/cn/04-flow-control/01-stop-and-wait.md): open it beside your own lesson.

**It is added to the lessons that exist. Nothing is thrown away**: ids, figures, rules, examples, tricks and questions stay.

## 1. The way to the idea

The page shows `:::why`, `:::terms` and `:::world` as two columns, so the text after each bold label starts with a capital letter.

Between the opening blocks and the first category stand at least **two `##` sections** with a list and a figure (M). Their titles say the content
("A phone call over a bad line"), never "Introduction". They hold:

1. **The scene, played.** The problem, or the first simple idea and how it fails, as a figure (§3).
2. **Build it yourself.** The simplest idea, how it fails, the repair, how that fails, and so on. The concept is what stands at the end, and only then does it get
   its name. This is the heart of the lesson: every part of a protocol is there because something failed without it.

Then `:::intuition` with the picture to keep, and `:::world`. Good rows of `:::world` are things a student can try: `ping`, `tracert`, `ipconfig`, the network tab of
the browser.

## 2. A category

| Part | |
|---|---|
| `**Picture it:**` | Opens the category: at least 35 words before its first figure, rule or example (M). A situation, a wish or a failure, then the idea in points |
| The figure | As before |
| The rule | After it, one or two sentences that **read the formula aloud**: what each symbol is, what a small and a large value mean, what happens at the limits |
| The worked example | As before |
| `**Spot it:**` | Only now, after the idea: how an exam question shows this category (M) |
| Tricks, more examples, questions | As before |

- For a procedure (CRC, Dijkstra, subnetting, checksum): first by hand on a tiny case in plain words, then why each move is allowed, then the general steps.
- For a protocol: who wants what, who says what to whom, what each side knows afterwards, what happens if this message is lost.
- For a header field: which problem would come back if the field were left out.
- Between two categories one sentence says why the next question follows from the last answer.

## 3. A story needs no code

The view `story/tell` plays a scene from its figure file. See `machines/cn-04-story-call.json`.

```json
{ "kind": "network", "view": "story/tell", "title": "Reading a number over a bad phone line", "hint": "…",
  "data": {
    "nodes": [{ "id": "you", "part": "person", "name": "You", "at": [0, 0] }, { "id": "friend", "part": "person", "name": "Your friend", "at": [2, 0] }],
    "links": [{ "a": "you", "b": "friend", "state": "wireless" }],
    "steps": [
      { "title": "You read all digits at once", "why": "The line crackles. …", "notes": { "you": "98 45 60" },
        "packets": [{ "id": "a", "at": ["you", "friend", 0.5], "name": "98", "tone": "now" }] }
    ] } }
```

- Parts from outside a network: `person`, `house`, `post`, `shop`, `tower`, `satellite`, `gate`; and all machines of the map.
- `notes` stay until another step changes them. `tones`, `links`, `focus` and `packets` hold for one step. `panels` adds any other panel (a table, bits, a header).
- A story has 4 to 8 steps. The first idea **fails on screen** before the better one appears.
- It is a scene in which **this** problem really occurs, not a loose comparison. Where a comparison stops being true, say so.
- Numbers a protocol works out still come from a rules file and its own view, not from a story.

## 4. When a chapter is done

Set `"flow": true` in its `_meta.json`. Then these must pass (M):

```bash
node scripts/gate-notes/flow-check.mjs cn NN
node scripts/gate-notes/toc-benchmark.mjs cn NN
python3 scripts/gate-notes/run_checks.py cn      # teaching.py checks §1 and §2 of this page
```

Then read each lesson from the top as someone in the first semester. Can you say, without looking: What went wrong before this existed? What are its parts, and what would
break without each? What does the formula say in words? Where did I use it today? Each "no" is a sentence that is missing.
