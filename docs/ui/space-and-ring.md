# The space-time picture and the ring

Two shared pictures of Nexora Motion for the networks lessons. They are drawn
from times and places only: you never give a coordinate, a slope or a height.

| File | What it holds |
|---|---|
| `client/src/motion/spacetime.ts` | the rules of travel, where two signals meet, and the layout |
| `client/src/motion/ring.ts` | the ring's layout |
| `client/src/motion/Plots.tsx` | draws both |
| `client/src/motion/record.ts` | `m.space` and `m.ring`, what a lesson calls |
| `client/src/motion/gallery.ts` | five worked examples (`ex-space-…`, `ex-ring`), at `/motion-lab` in development |

## The space-time picture: `m.space`

Distance runs across and time runs down, both to scale. A frame is a slanted
band: its height is the time to push it out (Tt), its slope the time to travel
(Tp). Use it for delays, collisions, sliding windows, TCP and DNS exchanges.

```ts
const m = motion({ id: 'min-frame', eyebrow: 'Networks', title: 'Minimum frame size' })
const S = m.space('S', ['A', 'B'], { tp: 5, shared: true, unit: 'µs' })
const a = S.send('A', { at: 0, for: 10, label: 'frame of A', tone: 'named' })
S.clock(4.5) // everything up to 4.5 µs has happened
m.step('A starts to send', 'B has heard nothing yet.')
S.clock(null) // the whole picture, without the clock line
m.step('The whole story')
```

- **Places** are evenly spaced, or say where each one is: `[['A', 0], ['B', 1], ['C', 4]]`.
- **`tp`** is the delay from the first place to the last one. Places between get their share.
- **`shared: true`** is one cable everybody hears. Wherever two signals of
  different senders cover the same place at the same time, the picture hatches
  the area in red by itself. Leave it out for separate links and for two directions.
- **`unit`** names the time, and **`scale`** multiplies the numbers shown.

| Call | What it does |
|---|---|
| `send(from, { at, for, to?, delay?, label?, tone?, lost?, id? })` | sends a signal and returns its id. `at` is its start and `for` its Tt; `for: 0` is an arrow, right for an ACK. `lost: 0.6` stops it 60% of the way with a cross. Without `to` it goes to the other end |
| `heard(id, place)` | `[first bit, last bit]` at a place; an error when the signal never gets there. Use it instead of working times out by hand |
| `stop(id, t)` | the sender stops early (collision detected) |
| `clock(t)` / `clock(null)` | moves the clock line / shows everything |
| `state(place, t, 'SYN-SENT')` | the host's state from time `t`, beside its line; the current one is dark, the earlier ones grey |
| `span(place, t0, t1, 'Tt', { tone?, side?, id? })` | measures a time beside a place, such as a timer |
| `moment(t, label?)` | a dashed line across at one time |
| `dot(place, t, tone?)` | one event at one place |
| `tone(ids, tone)`, `clear(ids?)`, `place(name)` | the usual marks; `clear` takes things away; `place` is the name box's id |

One step is one move of the clock. You may send everything at the start: what
is below the clock line is not drawn yet, and room for the whole run is kept
from the first step, so nothing moves later.

A labelled signal finds the place of its own label. Keep labels short
("SYN, seq 100"): on a phone a two-host picture gives about 150 px.

## The ring: `m.ring`

```ts
const R = m.ring('R', ['A', 'B', 'C', 'D'], { bits: 40 })
R.centre('latency', '40 bits')
R.arc('frame', R.at('A') + 0.4, 0.4, { label: 'frame' }) // head and length, in turns
m.step('A sends its frame')
R.arc('frame', R.at('A') + 1, 0.6) // the same arc, moved on
m.step('The first bit is back at A')
```

Signals go clockwise. Positions are turns: 0 is the first station at the top
and 1 is one full trip. `R.at(name)` is a station's position, `R.station(name)`
its box (for `m.mark`), `R.remove(id)` takes an arc off the ring. `bits` draws
the ring latency as marks on the cable; leave it out when it is large.

## Rules that already hold

- The drawing is still at rest, and everything a run shows keeps one place.
- A label appears whole, once the clock line is below it.
- On a phone the clock's time moves under the picture when states stand beside the hosts.
- `tests/nexora-motion-space.test.js` checks the rules of travel and the layout.
