# Computer Networks: teach every idea from nothing

What the owner asked for on 2026-12-24, after reading the first courses: the animations and the questions are good, but the text goes straight to the
concept. A reader who has never heard of the topic must get there step by step, feel why it exists, and keep a picture of it. Someone who forgot everything must get it back
in one reading. Light and in points: no heavy paragraphs, and not a bare list of facts either.

**It is added to the lessons that exist. Nothing is thrown away**: figures, rules, examples, tricks and questions stay.
The model is [`stop-and-wait`](../../../content/gate-notes/cn/03-flow-control/01-stop-and-wait.md): open it beside your own lesson.

It outranks the word limits and the order of the parts in `BENCHMARK.md` and `toc/BENCHMARK.md`. **M**: `node scripts/gate-notes/toc-benchmark.mjs cn NN` measures it.

## 1. How a lesson opens

Before the first category, two to four `##` sections, at least 220 words, with a list and a figure (M). Their titles say the content ("A phone call over a bad line"),
never "Introduction" or "Motivation". Together they answer, in this order:

1. **What goes wrong without it?** A scene the reader knows: a call, a post office, a family sharing one line, a hostel Wi-Fi, a payment, a train. It is a
   scene in which **this** problem really occurs, not a loose comparison. Then the same trouble in a network, in one or two sentences.
2. **How would you solve it yourself?** Start with the simplest idea. Say how it fails. Repair it. Say how that fails. The concept is what stands at the end, and only then does it
   get its name. This is the heart of the lesson: every part of the protocol is there because something failed without it.
3. **The words.** Every new word is explained when it first appears, in plain English, with its short form, and never with another unknown word.
4. **Where do you meet it?** Two to four real places, exact and true: which protocol, which device, what you would see. Something to try on the own computer
   (`ping`, `tracert`, `ipconfig`, the network tab of the browser) is best.

One `:::intuition` holds **the picture to keep**: two or three sentences (M). Where the comparison stops being true, say so.

## 2. How a category is written

| Part | |
|---|---|
| The question it answers, and why anybody asks it | At least 35 words before the first figure (M). A situation, a wish or a failure, then the idea in points |
| The figure | As before |
| The rule | After it, one or two sentences that **read the formula aloud**: what each symbol is, what a small and a large value mean, what happens at the limits |
| The worked example | As before |
| Spot it | Only now: how an exam question shows this category (M). It is moved already |
| Tricks, more examples, questions | As before |

- For a procedure (CRC, Dijkstra, subnetting, checksum): first by hand on a tiny case in plain words, then why each move is allowed, then the general steps.
- For a protocol: who wants what, who says what to whom, what each side knows afterwards, what happens if this message is lost.
- For a header field: which problem would come back if the field were left out.
- Between two categories one sentence says why the next question follows from the last answer.

## 3. The picture of the problem

At least one figure stands before the first category (M): the real scene, or the first simple idea and how it fails. Most need **no code**: the view `story/tell` plays
a story from its figure file. See `machines/cn-03-story-call.json`.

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

- Parts from outside a network: `person`, `house`, `post`, `shop`, `tower`, `satellite`; and all machines of the map.
- `notes` stay until another step changes them. `tones`, `links`, `focus` and `packets` hold for one step. `panels` adds any other panel (a table, bits, a header).
- A story of 4 to 8 steps. The first idea **fails on screen** before the better one appears.
- Numbers a protocol works out still come from a rules file and its own view, not from a story.

## 4. Wording

- Talk to one person who is clever and knows nothing about this. Short sentences, one idea each, everyday words. "You" and "your laptop", not "the user".
- Points where there are steps, reasons or cases; a sentence or two where they are tied together. A paragraph is at most 45 words (M).
- A lesson has at most 2,800 words in the open, a section 300 (M). Longer means that two ideas are in one place.
- Every claim about the real world is true and checked (ports, products, dates, distances). No invented stories about companies.

## 5. The last test

Read the lesson from the top, as someone in the first semester. Can you say, without looking: What went wrong before this existed? What are its parts, and what would break without each?
What does the formula say in words? Where did I use it today? Each "no" is a sentence that is missing.
