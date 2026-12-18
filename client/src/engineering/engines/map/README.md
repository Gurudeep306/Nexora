# map: the Project map

How a project's files talk to each other (`docs/engineering/ENGINES.md` §8,
`UX.md` §4). Built in phase P11.

## How it works

```
files ──► core/read.ts (tree-sitter) ──► StaticMap ──► ProjectMap ──► .impact(file) / .card(file)
                                                   └──► .flow(events) ──► the run's log + map.* events + hops
```

1. **Reading** (`core/read.ts`). Each file is parsed with its grammar
   (JavaScript, TypeScript, TSX, Python; `core/grammars.ts` loads them,
   `grammars.ts` in the browser, `tests/helpers/map-grammars.mjs` in Node).
   It collects imports (ES modules, `require`, `import()`, TypeScript
   `import x = require`, re-exports; Python `import` and `from … import`),
   exports, functions (methods as `Class.method`) and calls. Paths resolve as
   Node, TypeScript and Python resolve them (`core/resolve.ts`): relative
   only for JavaScript, `.js` written for a `.ts` file, index files,
   packages and `__init__.py`. A file the grammar can only read in part is
   still on the map, marked `partial`.
2. **Joining calls**. A call is joined to the function it reaches across
   files: a plain name through its import (default and `*` too), `ns.fn`
   through a namespace, `this.`/`self.` to the same class, a method on an
   instance made with `new C()` / `C()`. Calls chosen only at runtime are not
   joined; the live flow shows them, marked "found while running".
3. **Layers** (`layerOf` in `core/resolve.ts`): the nearest folder that names
   a layer decides (`pages`, `views`, `routes`, `api`, `services`, `models`,
   `db`, `utils`, …), then the file's name (`server.js`, `urls.py`,
   `orders.service.ts`, `*.tsx`), otherwise services.
4. **Impact** (`ProjectMap.impact`): importers first, then files that reach
   the file only through them, nearest first, each distance in path order.
5. **Live flow** (`core/flow.ts`). jsrun's `call.enter`/`call.exit` events
   (with each call's parameters, recorded as `var.set` since jsrun 1.1.0) are
   placed on files by `at.file`. The source log is copied into a new log with
   `map.file.enter`, `map.file.exit` and `map.call` added after the event
   that caused each; every source event keeps its data, and `seqOf` maps old
   seq to new. Hops are numbered in the order calls began; unnamed callbacks
   inside a mapped function are not hops of their own.
6. **A public GitHub project** (`repo.ts`, RISKS.md R24). The server only
   passes GitHub's archive through (`GET /api/engineering/repo`,
   `src/engineering/repo.js`); the browser counts the bytes itself (20 MB,
   20 s), unpacks as it arrives (DecompressionStream, modern-tar through
   `adapters/tar.ts`), keeps only source files outside installed or built
   folders (at most 400, each at most 256 KB), and reads them here.

7. **Design** (`core/design.ts`, `ProjectMap.design()`, P44). From the same
   trees, in JavaScript, TypeScript, TSX, Python, Java and C++ (each with its
   own small reader, the same shapes out): classes, interfaces, enums,
   records and structs; fields and methods with visibility, types and lines;
   and the four relationships (extends, implements, has, uses), each with the
   line it came from. Without types, a field's class is read from what it is
   given (`this.engine = new Engine()`). A field only assigned in a subclass
   that an ancestor already declares stays the ancestor's (`assigned` while
   joining, dropped from the output), so a `Square` that sets `width` does
   not get a `width` of its own. What each method touches (fields read and
   written, calls, chains through other objects, a body that only throws) is
   kept for the design checks (`design/smells.ts`). Classes from libraries
   (List, Map, `std::vector`) are not drawn; they only mark a field as
   holding many. Drawn by `views/CodeDesignView.tsx` (Nexora Motion's
   `classes` kind).

The view is `views/map/` (Nexora Motion's `filemap`: bands, solid file boxes,
quiet import lines, the live path in the accent; the file card, "What breaks
if I change this?", and the phone list). The gallery shows it at
`/engineering-gallery?section=map`.

## How to debug it

- `node --test tests/engineering-map.test.js`: the four fixture projects in
  `tests/fixtures/engineering/projects/` against their hand-checked
  `expected.json` (layers, imports, exports, functions, joined calls,
  impact), and the shop's live flow in the real Sandbox.
- A call not joined: read the file's `calls` in the map (`to: null`) and its
  `imports` (`file: null` means the path did not resolve).
- A node comparison that never matches: web-tree-sitter gives a new wrapper
  object on every access, so compare nodes by `.id`, never with `===`.
- The view: `node --test tests/engineering-map-view.test.js` (geometry at 880
  and 330 px, English and the pseudo-language).

## How to extend it

- **A language**: add its grammar to `core/grammars.ts`, `adapters/tree-sitter.ts`
  and the Node helper, a reader beside `readJs`/`readPy`, its resolution in
  `core/resolve.ts`, and a fixture project with a hand-checked `expected.json`.
- **A layer rule**: change `layerOf` and add a case to the resolution test.
- **The shop's stored run** (`tests/fixtures/engineering/map/shop-run.json`)
  is made by `node scripts/engineering/map-fixture.mjs`; a test fails while it
  is out of date.
