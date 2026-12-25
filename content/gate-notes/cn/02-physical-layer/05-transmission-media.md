---
id: transmission-media
subject: cn
chapter: physical-layer
title: Wires, light and radio
order: 5
prerequisites: [signals-and-bandwidth]
pyq_topics: [cn/datalink]
est_minutes: 35
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every number is worked out by _checks/cn/ch02_lessons.py, ch02_tricks.py and ch02_practice.py, with the signals of _lib_signals.py."
  - "Facts checked against Tanenbaum and Wetherall, Computer Networks, sections 2.2 to 2.4, Forouzan, Data Communications and Networking, chapter 7, and the reach of 100BASE-TX and 10GBASE-T in IEEE 802.3."
updated: "2026-12-24"
---

A film reaches your phone by radio, came to your house as light in glass, and perhaps left its server over a metre of copper. Why three kinds, and not the best one everywhere?

You know what can happen to a [signal on its way](lesson:signals-and-bandwidth). Now you choose what it travels in, and what helps it on when the medium ends.

Scope: **GATE support**. The syllabus names no signals, but the data link, delay and Ethernet questions stand on them.

:::why{#why}
- **The problem:** An office wants to reach a laptop in the next room, a branch 40 km away, and a ship.
- **The obvious way:** One good copper cable for all of them.
- **Where it hurts:** The network cable of an office is made for 100 m. For 40 km it would need a box every 100 m, 399 of them. And a ship cannot drag a cable.
- **The idea:** Choose by three questions. How far? What disturbs it on the way? Does somebody move?
:::

:::terms{#terms}
- **Medium:** What the signal travels in: copper, glass or air.
- **Twisted pair:** Two copper wires turned around each other.
- **Coaxial cable:** One wire in the middle, and a metal tube around it as a shield.
- **Fibre:** A thin thread of glass that guides light. Its **core** is inside, its **cladding** around it.
- **Refractive index $n$:** How many times slower light is in a material than in empty space.
- **Geostationary:** So high that a satellite seems to stand still over one place.
- **Repeater:** A box that reads the bits and sends them on as new.
:::

## Three places to reach

:::machine{#fig-choose spec="cn-02-story-choose" depth="quick"}
:::

- **Copper** is cheap and easy to plug in. It ends early.
- **Glass** goes far, and no motor disturbs it. It must be laid with care.
- **Air** needs no cable at all. Everybody hears it, so it must be shared.

## From copper to glass to air

Each medium was the answer to what the one before could not do.

1. **Two copper wires.** *Fails:* they work like an antenna and pick up the disturbance of everything around them.
2. **Twist them.** Now both pick up the same, and the difference between them stays clean. *Fails:* after some hundred metres the signal is too weak.
3. **Put repeaters on the way.** *Fails:* a long line needs hundreds of boxes, each with electricity.
4. **Send light through glass.** It gets much weaker only after tens of kilometres. *Fails:* a phone or a ship cannot hang on a thread.
5. **Send radio through the air.** It reaches what moves, and everybody has to share it.

:::intuition{#picture title="Keep this picture" depth="quick"}
Copper for the room, glass for the country, air for what moves.
:::

:::world{#world}
- **Cut open an old network cable:** Inside are four pairs, each twisted differently.
- **The sea floor:** Nearly all traffic between continents runs through fibre cables there, not over satellites.
- **A microwave oven:** It works at about 2.45 GHz and can disturb Wi-Fi in the 2.4 GHz band while it runs.
- **Satellite internet:** Networks with low satellites answer much faster than those with high ones. This lesson computes why.
:::

## Twisted pair, coaxial cable, fibre

**Picture it:** two people walk side by side in the rain. One gets much wetter than the other, unless they change places all the time. Then both are equally wet, and the
**difference** between them is as before.

- This is the trick of the **twisted pair**. The message is the difference between two wires.
- A disturbance that hits both in the same way disappears when you subtract:

:::machine{#fig-pair spec="cn-02-pair" depth="quick"}
:::

Glass needs another trick. Look up from under water: straight above you see the sky, but from the side the surface is a mirror. A **fibre** is built from that. Light stays inside while it
meets the wall flat enough.

:::machine{#fig-fibre spec="cn-02-fibre" depth="quick"}
:::

**Rule:** all light stays above the critical angle, $\sin\theta_c = n_2 / n_1$. In the glass it travels at $v = c / n_1$.

The angle is measured from the upright, so a large angle means flat. The closer the two indices are, the flatter the light has to go. Now compare all three cables:

:::machine{#fig-compare spec="cn-02-compare" depth="quick"}
:::

::::example{#ex-fibre level="medium" title="A fibre of 100 km" depth="quick"}
The core has $n_1$ = 1.5, the cladding 1.45. Give the critical angle and the time for 100 km.

:::step{why="The sine is the smaller index over the larger one."}
$\sin\theta_c$ = 0.967, so 75.2°.
:::

:::step{why="Light is 1.5 times slower than in empty space."}
$2 \times 10^8$ m/s, so 0.5 ms.
:::

:::answer
**75.2° and 0.5 ms.**
:::
::::

**Spot it:** “which medium”, “interference”, “refractive index”, “critical angle”.

:::trick{#trick-dense-inside title="The larger index is inside" depth="quick"}
Light can be held only where it is slower. Check first that the core has the larger index. If not, no angle works.

- **Works when:** light goes from the core to the cladding.
- **Fails when:** it goes from the smaller index to the larger one. Then some always passes.
- **Example:** core 1.4 and cladding 1.5: nothing is held.
:::

::::example{#ex-pair-neighbour view="row" level="easy" title="The neighbour talks" adds="twisting makes the disturbance equal on both wires" depth="quick"}
A pair carries +2.5 V and −2.5 V. A neighbour adds 1 V to the near wire and 0.2 V to the far one. Which difference arrives, straight and twisted?

:::step{why="Straight: 3.5 and −2.3."}
5.8 V.
:::

:::step{why="Twisted: both get 0.6."}
3.1 and −1.9: 5 V.
:::

:::answer
**5.8 V, and 5 V** as sent.
:::

:::machine{#fig-ex-pair-neighbour spec="cn-02-ex-pair" depth="quick"}
:::
::::

::::example{#ex-fibre-steep view="row" level="medium" title="Too steep" adds="the critical angle decides, not the angle alone" depth="quick"}
Core 1.5, cladding 1.4. Does light at 60° from the upright stay inside?

:::step{why="$\sin\theta_c$ = 1.4 / 1.5."}
69°.
:::

:::step{why="60° is smaller, so steeper."}
A part leaves at every touch.
:::

:::answer
**No.**
:::

:::machine{#fig-ex-fibre-steep spec="cn-02-ex-fibre60" depth="quick"}
:::
::::

::::example{#ex-media-choice view="row" level="gate" title="Which cable?" adds="distance first, then disturbance" depth="quick"}
A machine hall full of motors, 400 m to the office, 10 Gbps. Twisted pair, coaxial cable or fibre?

:::step{why="Twisted pair ends at 100 m."}
It is out.
:::

:::step{why="Motors disturb metal, not light."}
Fibre also has the rate.
:::

:::answer
**Fibre.**
:::
::::

:::practice{id="nx-cn-02-05-q01" view="row" title="Six hundred kilometres of glass" depth="quick"}
:::

:::practice{id="nx-cn-02-05-q02" view="row" title="Which fibre holds its light?" depth="quick"}
:::

## Through the air

**Picture it:** your neighbour’s bass comes through the wall, and the light of a torch does not. Radio waves behave in the same way: the slow ones pass walls, the fast ones need a free view.

- **Radio** of low frequency goes round corners and through walls.
- **Microwaves** go straight, so towers must see each other.
- A **satellite** is a tower at a great height. It sees a whole continent, and the way up is long:

:::machine{#fig-sky spec="cn-02-sky" depth="quick"}
:::

**Rule:** one crossing takes $t = h / c$, with $c = 3 \times 10^8$ m/s.

Handy: 300 km take one millisecond. Nothing makes this shorter except a lower satellite.

::::example{#ex-sky level="medium" title="Question and answer over a satellite" depth="quick"}
A geostationary satellite flies about 36,000 km high. How long until the answer to a tiny question is back?

:::step{why="One crossing."}
36,000 / 300,000 = 120 ms.
:::

:::step{why="Up, down, and the same for the answer."}
4 × 120.
:::

:::answer
**480 ms**, before any machine has done any work.
:::
::::

**Spot it:** “satellite”, “geostationary”, “microwave link”.

:::trick{#trick-four-crossings title="Four crossings, not two" depth="quick"}
One way through a satellite is already up and down. A round trip between two ground stations is four crossings.

- **Works when:** both ends stand on the ground.
- **Fails when:** the satellite itself is the receiver. Then one crossing is one way.
- **Example:** 36,000 km: 480 ms, not 240.
:::

::::example{#ex-sky-low view="row" level="easy" title="A low orbit" adds="lower satellites answer faster" depth="quick"}
A satellite at 600 km relays a question and its answer. How long do the four crossings take?

:::step{why="One crossing."}
600 / 300,000 = 2 ms.
:::

:::answer
**8 ms.** But it is out of sight within minutes, so many are needed.
:::

:::machine{#fig-ex-sky-low spec="cn-02-ex-leo" depth="quick"}
:::
::::

::::example{#ex-sky-middle view="row" level="medium" title="Between the two" adds="the time grows in proportion to the height" depth="quick"}
How long does a signal take from ground to ground over a satellite at 20,000 km?

:::step{why="One way is up and down."}
40,000 / 300,000 s.
:::

:::answer
About **133 ms.**
:::

:::machine{#fig-ex-sky-middle spec="cn-02-ex-meo" depth="quick"}
:::
::::

::::example{#ex-sky-wait view="row" level="gate" title="One packet, then wait" adds="a long way makes a fast link idle" depth="quick"}
A station sends 1000 bits at 1 Mbps over a satellite at 36,000 km and waits for a tiny answer. Which share of the time does it send?

:::step{why="Sending takes 1 ms."}
The answer is back after 1 + 480 ms.
:::

:::step{why="Share of sending."}
1 / 481.
:::

:::answer
About **0.2%.** [Sliding windows](lesson:stop-and-wait) cure this.
:::
::::

:::practice{id="nx-cn-02-05-q03" view="row" title="A packet over a satellite" depth="quick"}
:::

## Repeater or amplifier?

**Picture it:** a rumour goes through a row of people. If each one only says louder what he heard, the mumbling gets louder too. If each one understands it and says it again in clear words,
it stays clean, unless somebody understood it wrongly.

- Every medium ends somewhere. Then a box must help the signal on.
- One kind only makes louder, the other one understands and says it anew:

:::machine{#fig-repair spec="cn-02-repair" depth="quick"}
:::

**Rule:** an amplifier makes signal **and** noise louder. A repeater reads the bits and writes new ones.

So the noise of all stretches adds up behind amplifiers, and starts from zero behind each repeater. The price: a repeater must know how the bits are written, an amplifier need not.

Both work at the physical layer: they read no address. A **hub** is a repeater with many ports.

::::example{#ex-repair level="gate" title="Noise after four stretches" depth="quick"}
A signal is 100 times as strong as the noise that one stretch adds. After four stretches, what is the ratio with amplifiers, and what does each repeater see?

:::step{why="Amplifiers keep all old noise."}
4 parts of noise: 100 / 4.
:::

:::step{why="A repeater starts clean."}
One part of noise only.
:::

:::answer
**25 with amplifiers, 100 at each repeater.**
:::
::::

**Spot it:** “regenerates”, “amplifies”, “maximum segment length”.

:::trick{#trick-one-box-less title="One box less than stretches" depth="quick"}
Divide the distance by the longest stretch and round up: these are the stretches. Boxes stand only between them, so take one away.

- **Works when:** a machine stands at each end.
- **Fails when:** a box must stand at an end too.
- **Example:** 450 m with 100 m stretches: 5 stretches, 4 repeaters.
:::

::::example{#ex-repair-short view="row" level="easy" title="A short line" adds="little noise harms neither" depth="quick"}
Two stretches with little noise. Does it matter which box stands between them?

:::step{why="No value crosses the middle."}
Both lines read all bits rightly.
:::

:::answer
**Not for the bits.** But the amplified line has less room left.
:::

:::machine{#fig-ex-repair-short spec="cn-02-ex-rep2" depth="quick"}
:::
::::

::::example{#ex-repair-late view="row" level="medium" title="Too far apart" adds="a repeater cannot repair a bit it reads wrongly" depth="quick"}
The noise in one stretch is so strong that the first repeater reads a bit wrongly. What does the next one see?

:::step{why="The repeater writes a clean, wrong bit."}
Nothing marks it as wrong.
:::

:::answer
**A perfect wrong bit.** The frame check of the data link layer must find it.
:::

:::machine{#fig-ex-repair-late spec="cn-02-ex-replate" depth="quick"}
:::
::::

::::example{#ex-repair-long view="row" level="gate" title="Repeaters on the way" adds="stretches from the loss, boxes from the stretches" depth="quick"}
A cable loses 0.5 dB in each km. A repeater needs at least a hundredth of the power that was sent. How many repeaters does a line of 150 km need?

:::step{why="A hundredth is 20 dB."}
20 / 0.5 = 40 km for a stretch.
:::

:::step{why="Round the stretches up."}
150 / 40: 4 stretches.
:::

:::answer
**3 repeaters.**
:::
::::

:::practice{id="nx-cn-02-05-q04" view="row" title="Who reads no address?" depth="quick"}
:::

:::practice{id="nx-cn-02-05-q05" view="row" title="Along a corridor" depth="quick"}
:::

:::summary{title="On one screen"}
- A twisted pair picks up the same on both wires, and the difference removes it.
- Light stays in the core above $\theta_c$, where $\sin\theta_c = n_2 / n_1$ and $n_1 > n_2$.
- In glass and cable: $2 \times 10^8$ m/s. In air and space: $3 \times 10^8$ m/s.
- Geostationary: 120 ms for a crossing, 240 one way, 480 for question and answer.
- Amplifiers add up noise. Repeaters write new bits, but also pass on wrong ones.
- Repeaters and hubs belong to the physical layer: no addresses.
:::

Next: [How bits become a signal on the wire](lesson:bits-on-the-wire).
