---
id: triangle-to-pixels
subject: coa
chapter: inside-a-gpu
title: From a triangle to a picture
order: 1
prerequisites: [big-and-small-cores]
pyq_topics: []
scope: beyond
est_minutes: 25
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures; every result is worked out and checked by _checks/coa/ch15_gpu.py."
updated: "2026-12-28"
---

Your game shows a new picture 60 times a second. Each picture has two million points of light, and each point wants its own colour.

Who works all that out?

Scope: **extra, not asked in GATE**.

:::why{#why}
- **The problem:** A full-HD screen has 2,073,600 pixels. 60 times a second they all want a colour.
- **The obvious way:** The CPU takes one pixel after the other.
- **Where it hurts:** It has 8 billionths of a second for each. Light, shadow and material need some hundred sums.
- **The idea:** No pixel needs the result of another. So give them to **many small workers at once**.
:::

:::terms{#terms}
- **Pixel:** One point of the screen. It has a red, a green and a blue strip.
- **Corner (vertex):** A point of the model in space.
- **Triangle:** Three corners. All models are made of triangles.
- **Rasterise:** Find the pixels that a triangle covers.
- **Depth:** How far away the colour of a pixel is.
:::

## What a screen asks for

:::machine{#fig-screen spec="coa-15-screen" depth="quick"}
:::

**Rule:** sums per second = pixels × pictures per second × sums per pixel.

## One triangle

**Picture it:** you hold a paper triangle against a mosquito net and colour every hole whose middle lies behind the paper.

This is a screen, seen through a strong magnifying glass. Pull the three corners:

:::lab{lab="one-triangle"}
:::

- A pixel belongs to the triangle when its **middle** lies inside. Three small sums decide it, one for each side.
- The same three numbers say how near each corner is. So they also mix the colour.
- Tap a pixel to see its three shares. They always add up to 100%.

::::example{#ex-inside level="easy" title="Inside or outside?" depth="quick"}
A triangle has the corners $(0,0)$, $(8,0)$ and $(0,8)$. Which of these pixel centres does it cover: $(2.5, 3.5)$, $(4.5, 4.5)$?

:::step{why="The slanted side is where x + y = 8."}
Inside means $x > 0$, $y > 0$ and $x + y < 8$.
:::

:::step{why="Put the numbers in."}
$2.5 + 3.5 = 6 < 8$: inside. $4.5 + 4.5 = 9 > 8$: outside.
:::

:::answer
**Only $(2.5, 3.5)$.** Nobody had to know what the other pixel does.
:::
::::

## From corners to a cup

Now a whole thing. This cup is drawn by the graphics processor in **your own device**, in five stages. Go through them, and turn it:

:::lab{lab="cup-stages"}
:::

Try 48 pixels in one row: then you see what each pixel decided. Try the rough model: then you see the triangles.

## Who is in front?

In stage 3 the back of the cup shone through its front. The cure is one number for each pixel:

:::machine{#fig-nearer spec="coa-15-nearer" depth="quick"}
:::

**Rule:** a pixel keeps its colour **and its distance**. Only something nearer may replace it.

::::example{#ex-hidden level="medium" title="Work for nothing" depth="quick"}
A wall covers 1,000,000 pixels. Behind it stands a tree that covers 400,000 of the same pixels. How many pixels get their light worked out if the tree is drawn first, and how many if the wall is first?

:::step{why="Tree first: it is the nearest so far, everywhere."}
$400{,}000 + 1{,}000{,}000 = 1{,}400{,}000$.
:::

:::step{why="Wall first: the tree is farther away in each of its pixels."}
$1{,}000{,}000$.
:::

:::answer
**1.4 million and 1 million.** The picture is the same. Games draw near things first to save the work.
:::
::::

:::intuition{#picture title="Keep this picture" depth="quick"}
A stadium shows a flag. Each spectator holds up one card and looks only at the number of the own seat. Nobody waits for a neighbour. The flag is there at once.
:::

:::world{#world}
- **Maps on your phone:** Houses, streets and letters are triangles as well.
- **Films:** The same idea, but with minutes for each picture instead of milliseconds.
- **Your browser:** Scrolling is smooth because the GPU moves finished pieces of the page.
- **Medicine:** A scan of the body is drawn as millions of triangles that a doctor can turn.
:::

## The next wall

The stages are always the same: place corners, cut into pixels, work out light. So the first graphics chips had each stage as a **fixed circuit**. Very fast. But what if a picture needs much of one stage and little of another? And what if somebody wants light that no circuit was built for?

:::practice{id="nx-coa-15-01-q01" view="row" title="How many pixels?" depth="quick"}
:::
:::practice{id="nx-coa-15-01-q02" view="row" title="What does a pixel need?" depth="quick"}
:::
:::practice{id="nx-coa-15-01-q03" view="row" title="Covered or not" depth="quick"}
:::
:::practice{id="nx-coa-15-01-q04" view="row" title="The nearest wins" depth="quick"}
:::
:::practice{id="nx-coa-15-01-q05" view="row" title="Which are true?" depth="quick"}
:::

:::summary{title="On one screen"}
- A screen wants billions of small sums a second, and no pixel waits for another.
- Models are triangles: corners are placed, triangles cut into pixels, pixels get their light.
- A pixel is covered when its middle lies inside all three sides.
- Each pixel keeps a colour and a distance. Only something nearer may replace it.
:::
