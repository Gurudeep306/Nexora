---
id: disk-geometry
subject: coa
chapter: storage-and-virtual-memory
title: Where data stands on a disk
order: 1
prerequisites: [memory-hierarchy]
pyq_topics: [coa/memory, coa/io]
est_minutes: 40
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples, figures and pictures. Every number is computed, and checked by a second program."
  - "Facts checked against Hamacher, Vranesic and Zaky, Computer Organization, chapter 5, and Patterson and Hennessy, Computer Organization and Design, chapter 5."
updated: "2026-12-28"
---

Open a hard disk and you see a mirror. Nothing on it can be seen, and still it holds all your photos, in circles thinner than a hair.
How does the drive find one of them again?

You know small and fast memories. Now you meet the large and slow one. It **moves**, and everything about it follows from that.

Scope: **GATE 2027**. Capacities and sector numbers are asked again and again. They need no formula to learn by heart, only the right order.

:::why{#why}
- **The problem:** A program ends or the power goes, and the data should still be there tomorrow. And there is far more of it than main memory can hold.
- **The obvious way:** Write it on a long tape, one thing after another.
- **Where it hurts:** To reach the end of a tape, you must wind past everything else.
- **The idea:** Lay the line down in **circles** on a turning plate. A small step sideways, and any circle is reached.
:::

:::terms{#terms}
- **Platter:** One plate, coated so that it can be magnetised.
- **Surface:** One side of a platter. Both sides are used unless the question says no.
- **Head:** The tip at the end of an arm. It reads and writes. Each surface has one.
- **Track:** One circle on one surface.
- **Sector:** A piece of a track, often 512 or 4096 bytes. A disk reads or writes whole sectors.
- **Cylinder:** All tracks at the same distance from the middle, one on each surface.
- **RPM:** Turns in a minute.
:::

## A song on a record

A record is a disk that you can look at. Choose a song and see what has to move.

:::machine{#fig-record spec="coa-10-record" depth="quick"}
:::

- The arm moves **across**, to the right circle.
- The plate turns, and brings the music **round** to the needle.

A hard disk does the same two things. Its circles are only much thinner, and it finds the place by itself.

## Look inside

This disk works in your hands. Turn it, come nearer, and tap a sector on the uppermost platter to read it. Then pull the platters apart and choose another head.

:::lab{lab="hard-disk"}
:::

- 4 platters have **8 surfaces** and 8 heads.
- All heads move together. So a whole **cylinder** can be read without moving the arm.
- There are as many cylinders as tracks on one surface.

:::world{#world}
- **Large data centres:** Most of the world's files still stand on turning disks, because a byte costs least there.
- **Your laptop:** It has an SSD, chips without a moving part. The computer still speaks to it in numbered sectors.
- **CDs and DVDs:** They have one long spiral, and turn more slowly while the outer part is read.
- **When it is not this simple:** Modern disks put more sectors on the outer tracks. In a GATE question all tracks have the same number of sectors, unless it says something else.
:::

## How much fits on it?

**Picture it:** a book has pages, a page has lines, a line has letters. Multiply, and you know how many letters there are.

:::machine{#fig-capacity spec="coa-10-capacity" depth="quick"}
:::

**Rule:** multiply from the small to the large:

$$\text{capacity} = \text{surfaces} \times \text{tracks} \times \text{sectors} \times \text{bytes}$$

If the bits stand **equally close** on every track, a longer track holds more. With tracks at $1, 2, \dots, n$ times the inner radius:

$$\text{capacity} = \text{inner track} \times (1 + 2 + \dots + n)$$

::::example{#ex-capacity level="easy" title="Four surfaces" depth="quick"}
A disk has 2 platters, both sides used, 512 tracks on a surface, 128 sectors on a track and 1 KB in a sector. How much does it hold, and how many bits name a sector?

:::step{why="Two sides on each platter."}
$2 \times 2 = 4 = 2^2$ surfaces.
:::

:::step{why="Everything is a power of two, so add the exponents."}
$2^2 \times 2^9 \times 2^7 \times 2^{10} = 2^{28}$ bytes.
:::

:::step{why="To name a sector, leave out the bytes inside it."}
$2 + 9 + 7 = 18$ bits.
:::

:::answer
**256 MB**, and **18 bits** for a sector.
:::
::::

:::machine{#fig-ex-capacity spec="coa-10-ex-capacity" depth="quick"}
:::

**Spot it:** “capacity of the disk pack”, “bits required to specify a sector”, “number of cylinders”, “maximum storage density”, “constant linear velocity”.

:::trick{#trick-powers title="One line of exponents" depth="quick"}
Write surfaces, tracks, sectors and bytes as powers of two, in one line. Add all exponents for the capacity. Leave out the last for the number of a sector. Subtract if one of them is asked.

- **Works when:** all four numbers are powers of two.
- **Fails when:** a number like 63 or 1000 appears. Then multiply.
- **Example:** 1 GB with 8 surfaces, 256 sectors, 512 bytes: $30 - 3 - 8 - 9 = 10$, so 1024 cylinders.
:::

:::trick{#trick-inner title="The inner track sets the limit" depth="quick"}
“Maximum density” belongs to the **innermost** track, because there the bits stand closest. Work out this one track. If the disk turns equally fast all the time, every other track holds the same.

- **Works when:** the angular velocity is constant, or nothing is said.
- **Fails when:** the linear velocity is constant. Then a track grows with its radius.
- **Example:** 8 tracks, 10 MB inside: 80 MB, or 10 × 36 = 360 MB.
:::

::::example{#ex-faces view="row" level="easy" title="Two sides stay empty" adds="count surfaces, not platters" depth="quick"}
A pack has 3 platters. The top and the bottom surface are not used. A surface has 200 tracks with 50 sectors of 512 bytes. How many bytes fit on it?

:::step{why="Two sides on each platter, minus the two outer ones."}
$3 \times 2 - 2 = 4$ surfaces.
:::

:::step{why="Nothing is a power of two here, so multiply."}
$4 \times 200 \times 50 \times 512$.
:::

:::answer
**20,480,000 bytes.**
:::
::::

::::example{#ex-cylinders view="row" level="medium" title="How many cylinders?" adds="go backwards" depth="quick"}
A disk of 32 GB has 16 surfaces, 2048 sectors on a track and 512 bytes in a sector. How many cylinders does it have?

:::step{why="One cylinder: 16 tracks."}
$2^4 \times 2^{11} \times 2^9 = 2^{24}$ bytes.
:::

:::step{why="32 GB is 2 to the power 35."}
$2^{35} / 2^{24} = 2^{11}$.
:::

:::answer
**2048 cylinders**, and just as many tracks on each surface.
:::

:::machine{#fig-ex-cylinders spec="coa-10-ex-cylinders" depth="quick"}
:::
::::

::::example{#ex-density view="row" level="medium" title="Longer tracks, more bits" adds="tracks of different length" depth="quick"}
A surface has 5 tracks with radii of 1, 2, 3, 4 and 5 cm. The innermost holds 20 MB. How much fits on it with constant angular velocity, and how much with constant linear velocity?

:::step{why="Angular: each track gives the same in one turn."}
$5 \times 20 = 100$ MB.
:::

:::step{why="Linear: the bits stand equally close, so a track grows with its radius."}
$20 \times (1 + 2 + 3 + 4 + 5) = 300$ MB.
:::

:::answer
**100 MB** and **300 MB**.
:::

:::machine{#fig-ex-density spec="coa-10-ex-density" depth="quick"}
:::
::::

::::example{#ex-steal view="row" level="gate" title="From the density to the memory" adds="bits per centimetre and cycles stolen" depth="quick"}
Innermost track: 7 cm in diameter, 2000 bits/cm. The disk turns at 3000 RPM. Each 32-bit word that arrives takes one memory cycle of 0.8 µs. Which share of the cycles is taken? (π = 22/7)

:::step{why="Circumference times density."}
$22 \times 2000 = 44{,}000$ bits on a track.
:::

:::step{why="3000 turns a minute are 50 a second."}
$44{,}000 \times 50 / 32 = 68{,}750$ words a second.
:::

:::step{why="Each takes 0.8 millionths of a second."}
$68{,}750 \times 0.8 \times 10^{-6} = 0.055$.
:::

:::answer
**5.5%** of the cycles.
:::
::::

:::pyq{id="cse-2007-cs-11" view="row" title="A pack with 16 surfaces" tests="fig-capacity,trick-powers" depth="quick"}
:::
:::pyq{id="cse-2024-1-cs-44" view="row" title="Cylinders of a 512 GB disk" tests="ex-cylinders,trick-powers" depth="quick"}
:::
:::pyq{id="it-2005-cs-81-1" view="row" title="CLV against CAV" tests="fig-ex-density,trick-inner" depth="quick"}
:::
:::pyq{id="it-2004-it-51" view="row" title="Memory cycles stolen by a disk" tests="ex-steal,trick-inner" depth="quick"}
:::
:::practice{id="nx-coa-10-01-q01" view="row" title="Capacity of eight platters" depth="quick"}
:::
:::practice{id="nx-coa-10-01-q02" view="row" title="Fields of an address" depth="quick"}
:::
:::practice{id="nx-coa-10-01-q03" view="row" title="The same density everywhere" depth="quick"}
:::

## The number of a sector

**Picture it:** a car park has floors, rows and places. “Floor 3, row 5, place 20” is an address. To turn it into **one** number, count all the places before it: full floors first, then full rows, then single places.

:::machine{#fig-number spec="coa-10-number" depth="quick"}
:::

Why does the surface change before the cylinder? Because another head is switched on at once, but the arm would have to move.

**Rule:** the sector at cylinder $c$, surface $h$, sector $s$ has the number

$$n = (c \times \text{surfaces} + h) \times \text{sectors} + s$$

Back again, divide by the sectors of a whole cylinder:

$$c = \left\lfloor \frac{n}{\text{surfaces} \times \text{sectors}} \right\rfloor$$

::::example{#ex-number level="easy" title="Cylinder 2, surface 1, sector 7" depth="quick"}
A small disk has 4 surfaces and 10 sectors on each track. All counting begins at 0. Which number has the sector ⟨2, 1, 7⟩?

:::step{why="Two full cylinders, each with 4 × 10 sectors."}
$2 \times 40 = 80$.
:::

:::step{why="One full track, and seven sectors on this one."}
$10 + 7 = 17$.
:::

:::answer
**97.** So 97 sectors stand before it, with the numbers 0 to 96.
:::
::::

:::machine{#fig-ex-number spec="coa-10-ex-number" depth="quick"}
:::

**Spot it:** “⟨c, h, s⟩”, “the 0th sector is ⟨0, 0, 0⟩”, “stored contiguously”, “organized cylinder-wise”, “cylinder number of the last sector”.

:::trick{#trick-clock title="Read it like a clock" depth="quick"}
Hours, minutes, seconds: 60 seconds make a minute, 60 minutes an hour. Here the sectors are the seconds, the surfaces the minutes, the cylinders the hours. Only the 60s are other numbers.

- **Works when:** the numbers run sector, surface, cylinder, and begin at 0.
- **Fails when:** sectors begin at 1. Then subtract 1 first.
- **Example:** 63 sectors, 20 surfaces: number 1039 is 16 tracks and 31 sectors, ⟨0, 16, 31⟩.
:::

::::example{#ex-carry view="row" level="easy" title="What comes next?" adds="full places carry over" depth="quick"}
A disk has 10 surfaces (0 to 9) and 50 sectors on a track (0 to 49). Which sector follows ⟨7, 9, 49⟩?

:::step{why="49 is the last sector, so the sector goes to 0 and the surface up."}
Surface 10 does not exist.
:::

:::step{why="So the surface goes to 0 as well, and the arm moves."}
Cylinder 8.
:::

:::answer
**⟨8, 0, 0⟩.** Like 7:59:59 on a clock.
:::
::::

::::example{#ex-back view="row" level="medium" title="From the number to the place" adds="divide twice" depth="quick"}
10 surfaces, 50 sectors on a track. Where is sector number 2613?

:::step{why="Divide by the sectors of a track. The remainder is the sector."}
$2613 = 52 \times 50 + 13$.
:::

:::step{why="Divide the tracks by the surfaces. The remainder is the surface."}
$52 = 5 \times 10 + 2$.
:::

:::answer
**⟨5, 2, 13⟩.**
:::

:::machine{#fig-ex-back spec="coa-10-ex-back" depth="quick"}
:::
::::

::::example{#ex-last view="row" level="gate" title="Where does the file end?" adds="a file in a row, minus one" depth="quick"}
8 surfaces, 64 sectors on a track, 512 bytes in a sector. A file of 600 KB begins at ⟨100, 2, 10⟩ and stands in a row. On which cylinder is its last sector?

:::step{why="Two sectors for each KB."}
$1200$ sectors.
:::

:::step{why="The number of the first one."}
$(100 \times 8 + 2) \times 64 + 10 = 51{,}338$.
:::

:::step{why="The first one counts too, so subtract 1."}
$51{,}338 + 1200 - 1 = 52{,}537$.
:::

:::answer
$52{,}537 / 512 = 102.6$, so cylinder **102**.
:::

:::machine{#fig-ex-last spec="coa-10-ex-last" depth="quick"}
:::
::::

:::pyq{id="cse-2009-cs-51" view="row" title="The number of ⟨400, 16, 29⟩" tests="fig-number,trick-clock" depth="quick"}
:::
:::pyq{id="cse-2009-cs-52" view="row" title="The place of sector 1039" tests="ex-back,trick-clock" depth="quick"}
:::
:::pyq{id="cse-2013-cs-29" view="row" title="The last cylinder of a file" tests="fig-ex-last" depth="quick"}
:::
:::practice{id="nx-coa-10-01-q04" view="row" title="From the place to the number" depth="quick"}
:::
:::practice{id="nx-coa-10-01-q05" view="row" title="From the number to the place" depth="quick"}
:::
:::practice{id="nx-coa-10-01-q06" view="row" title="A file of whole cylinders" depth="quick"}
:::

## Mistakes that cost marks

:::trap{#trap-sides title="Platters are not surfaces" depth="quick"}
“10 platters each with 2 recording surfaces” means 20. If the question gives surfaces already, do not double them again.
:::

:::trap{#trap-order title="The cylinder changes last" depth="quick"}
After the last sector comes the next **surface**, not the next cylinder. If you mix them up, you multiply by the wrong number.
:::

:::trap{#trap-one title="Nothing to add, one to subtract" depth="quick"}
Counting begins at 0, so the number of a sector needs no + 1. But the last sector of a file is start + length **− 1**.
:::

:::summary{#summary}
- Two movements: the arm goes across, the plate turns round.
- A cylinder is all tracks that are reached without moving the arm.
- Capacity: surfaces × tracks × sectors × bytes. Add exponents.
- Constant angular velocity: all tracks hold the same. Constant linear velocity: they grow with the radius.
- Number: $(c \times \text{surfaces} + h) \times \text{sectors} + s$. Back: divide twice.
- Last sector of a file: start + length − 1.
:::
