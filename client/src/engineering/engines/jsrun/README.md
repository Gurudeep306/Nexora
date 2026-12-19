# jsrun: JavaScript with every step recorded

The engine behind the Sandbox's handlers, Module 8's event-loop lessons and
learners' own code (`docs/engineering/ENGINES.md` §5). Built in phase P03.

## How it works

```
source ──► core/instrument.ts ──► QuickJS (WebAssembly, plain build) ──► records ──► host.ts ──► EngineEvents
           acorn → our pass → astring   prelude.ts inside the engine          batches      registered kinds (engines/kinds.ts)
```

1. **Instrumentation** (`core/instrument.ts`). Every file is parsed with its
   own strictness (modules strict, scripts by their directives), and calls
   are added: `__nxs` before each statement, `__nxv` on each stored value,
   `__nxe`/`__nxx` around each function body (the exit sits in a `finally`, so
   the stack stays right when an error unwinds it), `__nxa`/`__nxw` around
   each `await` and `yield`, and `__nxp`/`__nxq` around `new Promise`. Each
   call's first argument indexes a table that keeps the original file, line
   and column. These rules, learned from test262, keep a program's behaviour
   unchanged:
   - **Never re-read a value.** A value is captured on its way in, never read
     back: reading `x` again would run getters and proxies a second time.
   - **Never put a call inside a directive prologue**: it would turn
     `'use strict'` into a plain string.
   - **Never wrap an anonymous function, arrow or class assigned to a name**
     (`const f = () => {}`): it must stay the direct right-hand side to receive
     the name `f`. The variable is recorded just after instead. A parenthesised
     target (`(f) = function () {}`) gets no name, so wrapping is right there.
   - **Nothing inside `with` is recorded.** There, even looking up the
     recorder's names would go through the object. `with` is legacy and
     sloppy-mode only.
   - **Names starting with `__nx` are reserved**, and refused in learner code.
   - **A loop body with no statement of its own** (`for (;;) {}`) still
     counts a step each time round, so an endless empty loop meets the step
     limit. It is a block-scoped declaration, so the loop's completion value
     doesn't change.
2. **The prelude** (`prelude.ts`) runs inside QuickJS before the learner's
   code. It holds the recorder and an array of compact records, handed to the
   host every 2,048 records and at the end of each turn. It also provides:
   - the timers, on a virtual clock in whole microseconds, following HTML's
     rules (negative delays become 0; nested timers deeper than 5 wait at
     least 4 ms);
   - a seeded `Math.random` (xoshiro128**, as `core/seed.ts`);
   - a `Date` that reads the virtual clock from 2026-01-01 UTC and always
     works in UTC, so a run is the same on every device;
   - `console`, printing simple values the way Node does;
   - promise tracking: every `.then`, plus learner `new Promise` settling.
3. **The host** (`host.ts`) follows the Engine contract (`CONTRACTS.md` C2).
   One turn of the loop is:
   - run the script, or the next task;
   - then every microtask, one QuickJS job at a time (each a `microtask.run`);
   - then the next timer, in time order.

   It turns records into events through the event log (registered kinds only,
   time never going back, causes pointing back). It also keeps the call stack
   across `await`, which takes a frame off the stack and puts it back.
4. **The Worker** (`worker.ts`, `worker-main.ts`, `client.ts`, `protocol.ts`):
   `JsRun.start({ files, entry, maxSteps, maxMs })` runs the engine off the
   page's thread. Events arrive in batches, and `stop()` ends the Worker at
   once.

## Events

| Kind | Data | When |
|---|---|---|
| `code.line` | `step`, `node` | a statement is about to run (`at`: its file, line, column) |
| `code.words` | `file`, `words` | knob `read` (1.3.0): before the entry file runs, its words in order, each `{ text, kind, line, col }` (`kind`: keyword, name, number, text or symbol; `core/read.ts`) |
| `code.tree` | `file`, `trees` | knob `read`: then each top-level statement as the parser groups it, `{ label, kind, line, value?, op?, children }`; a program that breaks the grammar records `error` (SyntaxError) here instead, before any line runs |
| `var.set` | `name`, `value` | a variable, field or element is given a value; `name: 'return'` for a return value; a function's parameters, right after its `call.enter` (1.1.0; their sites are numbered after the whole program, so every other site keeps its number) |
| `call.enter` / `call.exit` | `fn`, `call`, `depth`; since 1.2.0 also `cls`, `obj` (the object the method runs on), `from` (the calling object) and `thread` | a function is entered and left (exit's cause is the entry) |
| `obj.create` | `obj`, `cls`, `fields`, `thread?` | a learner object is first seen as `this` (1.2.0): numbered in order, its most derived class, its fields then |
| `obj.field` | `obj`, `field`, `value`, `thread?`, `race?` | a followed object's field is written, or an array, map or plain object in it changed in place (compared again when a method on it returns); `race: { with, read, now }` when this write lost another thread's update |
| `thread.switch` | `thread`, `from?`, `reason` | threads mode: another simulated thread takes its turn (0 is the main program) |
| `await.suspend` / `await.resume` | `fn`, `call`, … | an `await` or `yield` leaves the stack and comes back |
| `promise.state` | `promise`, `state`, `value` | a learner `new Promise` is created, resolved or rejected |
| `promise.then` | `promise`, `state` | a callback is registered on a promise |
| `microtask.queue` / `microtask.run` | `source`, `promise` | a job joins the microtask queue, and the next one runs |
| `timer.set` / `timer.clear` | `timer`, `delay`, `due`, `repeat` | a timer is set (due in µs of simulated time) or cleared |
| `task.queue` / `task.run` | `task`, `timer`, `source` | a timer's task is queued when due, and runs; `source: 'host'` for an action |
| `console` | `method`, `text` | `console.log` and friends, printed as Node would |
| `error` / `stack` | `name`, `message` / `frames` | an uncaught error, with the stack at that moment |
| `limit.hit` | `limit` | `steps` or `time`: the run was stopped |

Values are a small tagged form (`{ t: 'array', items: [...] }`,
`{ t: 'undefined' }`, …). They are read through property descriptors, so a
getter never runs.

**Not recorded** (honest limits):
- the settling of promises made by async functions and built-ins, apart from
  the `.then` callbacks they queue;
- unhandled rejections (QuickJS gives the host no hook for them);
- anything inside `with`.

**TypeScript** (1.2.0, spike S12): `.ts`, `.mts` and `.cts` files lose
their types through `adapters/strip-types.ts` (sucrase's `typescript`
transform only, loaded only when a run has one) before they are
instrumented. Every line stays where it was, so events point at the
learner's own lines; enums and parameter properties become code, `.d.ts`
files are left out, and an import of `./lot` or `./lot.js` finds `lot.ts`.
A TypeScript syntax error is an uncaught `SyntaxError` at its line. Types
are not checked: that is the editor's job.

**Threads mode** (1.2.0, for Module 13's 13-07 and the code design view): a
program that imports `nexora:threads` (`spawn`, `join`, `Lock`), or a run
with the `threads` knob, gets functions that can pause. Each thread has its
own call stack; the current one keeps going for 1 to 3 statements, then the
next is drawn from those that can run, by a generator seeded from the run's
seed, so the same seed interleaves the same way on every device. Threads
nobody joined run after the main program; when nothing can ever run again the
waiting threads end with the deadlock as their error. A race is found by
versions: a thread that read a field and writes it after another thread
wrote it in between has lost that update (`obj.field` carries `race`).
Callbacks passed to built-ins (`map`, `forEach`, a sort comparator) run to
their end at once, without switching.

## Limits

- **Steps** (`maxSteps`, default 50,000): counted inside the engine, so a run
  is deterministic.
- **Time** (`maxMs`, default 2,000): a wall-clock safety net.
- **Memory**: 64 MiB.
- **Stack**: 256 KiB. It must stay below what the WebAssembly host can bear;
  1 MiB crashed Node on test262's deep-recursion tests.

A limit stops the code with an error the code cannot catch, and records
`limit.hit`. If freeing a runtime aborts (QuickJS's teardown assertion), the
WebAssembly module is reloaded for the next run.

## How to debug it

- **See the instrumented code**:
  ```bash
  node --input-type=module -e "const {instrument}=await import('./client/src/engineering/engines/jsrun/core/instrument.ts'); console.log(instrument(src,{file:'a.js',module:true}).code)"
  ```
- **A program behaves differently when recorded**: add the smallest failing
  case to the event-order library or find it in test262, then run
  `npm run engineering:test262 -- --list`. It prints every test whose two
  runs differ.
- **Event order looks wrong**: compare with Node (`node file.mjs`). The
  event-order tests do exactly that.
- **In the browser**: `npm run engineering:jsrun-browser` builds a small page
  and runs every event-order program through the real Worker, in every
  installed browser.

## How to extend it

- **A new event kind**:
  1. Register it in `engines/kinds.ts`.
  2. Give it a step-list message `eng.event.<kind>` in `i18n/en.json`, then
     run `node scripts/engineering/i18n-pseudo.mjs`.
  3. Emit it from `ingest` in `host.ts`.

  (P44 adds `obj.create`, `obj.field` and `thread.switch` this way.)
- **A host module** (`nexora:server`, P04): pass its source in
  `inputs.hostModules`. It runs unrecorded, and learner code imports it by
  name. It reports its own registered events with
  `globalThis.__nxk(kind, JSON.stringify(data), causeKind)`. The host checks
  the kind and the data's shape, and points the event's cause at the latest
  event of `causeKind`.
- **One budget per action**: the knob `budgetPerAction: true` gives each
  action the full step budget again (the Sandbox uses it: one request, one
  budget).
- **A new instrumentation rule**: add it in `core/instrument.ts`. The whole
  test262 subset (`tests/engineering-jsrun-test262.test.js`) must still show
  0 differences.

## Tests

- `tests/engineering-jsrun.test.js`:
  - the event-order library against Node;
  - steps, values, calls, awaits, promises and timers;
  - modules, refusals, limits, replay and the seeded clock;
  - the Worker protocol.
- `tests/engineering-jsrun-test262.test.js`: 1,628 test262 tests, plain vs
  instrumented, with 0 differences.
- `scripts/engineering/jsrun-browser.mjs` (CI, all three browsers): the real
  Worker, logs byte-identical to Node's, and 10,000 steps in under 1 s on the
  phone profile.
