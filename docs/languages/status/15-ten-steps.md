# Part 15: the sources of the ten steps

The owner's request of 2026-12-24: every topic starts from a real problem, says why the idea came about, builds it up, shows
a worked example, says where it is used and where not, and ends with the mistakes and a recap. All 63 pages have it now.
This page names the source of every use and every bit of history, page by page. A **before** without a source says what one
would do without the idea, not that someone did.

Quoted compiler and panic messages were checked by compiling a small program for each (rustc of the toolchain file); that
script and the text in its short form are in the project's files, `languages-course/part15/tools/`.

## Shared sources

- [a] Chromium, [Memory safety](https://www.chromium.org/Home/chromium-security/memory-safety/): about 70% of 912 serious security bugs since 2015 were memory
  mistakes, and about half of those were use after free.
- [c] The Book, [Validating references with lifetimes](https://doc.rust-lang.org/book/ch10-03-lifetime-syntax.html): the history of the elision rules.
- [d] NIST, [Heartbleed, CVE-2014-0160](https://pages.nist.gov/BF/info/bfvul/bfcve-2014-0160/).
- [f] Tony Hoare, [Null references: the billion dollar mistake](https://www.infoq.com/presentations/Null-References-The-Billion-Dollar-Mistake-Tony-Hoare/). Its summary and notes give different years, so the page names none.
- [g] SEI CERT C, [EXP12-C, do not ignore return values](https://wiki.sei.cmu.edu/confluence/display/c/EXP12-C.+Do+not+ignore+values+returned+by+functions).
- [h] Oracle, [Generics: introduction](https://docs.oracle.com/javase/tutorial/extra/generics/intro.html).
- [i] [Announcing Rust 1.51.0](https://blog.rust-lang.org/2021/03/25/Rust-1.51.0/).
- [k] Mozilla, [Implications of rewriting a browser component in Rust](https://hacks.mozilla.org/2019/02/rewriting-a-browser-component-in-rust/).

## The track's opening (first page, `pl-rust-vec`, **grow**)

- The lift, 2006, and the memory mistakes of C and C++: MIT Technology Review, [How Rust went from a side project to the world's most-loved programming language](https://www.technologyreview.com/2023/02/14/1067869/rust-worlds-fastest-growing-programming-language/); [a]
- About 1000 times fewer memory-safety holes per line in Android: Google, [Rust in Android: move fast and fix things](https://blog.google/security/rust-in-android-move-fast-fix-things/). It is Google's own estimate, and the page says so.
- Browsers: [k]. The Linux kernel: LWN, [on the decision of the kernel's developers that Rust there is no longer experimental](https://lwn.net/Articles/1049831/).

The picture stories are made up, and claim nothing that happened.

## Page by page

### `pl-rust-ownership`

- **owner**: `Drop` for String, Vec, File, MutexGuard: [std::ops::Drop](https://doc.rust-lang.org/std/ops/trait.Drop.html), [File](https://doc.rust-lang.org/std/fs/struct.File.html), [Mutex](https://doc.rust-lang.org/std/sync/struct.Mutex.html); double free and use after free: [a]
- **move**: [The Book, ownership](https://doc.rust-lang.org/book/ch04-01-what-is-ownership.html) (pointer, length, capacity; double free)
- **copy**: [Copy](https://doc.rust-lang.org/std/marker/trait.Copy.html), [Clone](https://doc.rust-lang.org/std/clone/trait.Clone.html)
- **functions**: [Vec::push](https://doc.rust-lang.org/std/vec/struct.Vec.html), [String::into_bytes](https://doc.rust-lang.org/std/string/struct.String.html#method.into_bytes), [JoinHandle::join](https://doc.rust-lang.org/std/thread/struct.JoinHandle.html)
- **out**: [std::mem::take](https://doc.rust-lang.org/std/mem/fn.take.html), [Vec::remove](https://doc.rust-lang.org/std/vec/struct.Vec.html#method.remove), [VecDeque](https://doc.rust-lang.org/std/collections/struct.VecDeque.html); moved-from state in C++: [std::move](https://en.cppreference.com/w/cpp/utility/move)

### `pl-rust-borrowing`

- **look**: [The Book, references](https://doc.rust-lang.org/book/ch04-02-references-and-borrowing.html); [println!](https://doc.rust-lang.org/std/macro.println.html), [format_args! borrows](https://doc.rust-lang.org/std/macro.format_args.html)
- **change**: [read_line](https://doc.rust-lang.org/std/io/struct.Stdin.html#method.read_line), [slice::sort](https://doc.rust-lang.org/std/primitive.slice.html#method.sort)
- **either**: [Vec, capacity and reallocation](https://doc.rust-lang.org/std/vec/struct.Vec.html#capacity-and-reallocation), [The Book, references](https://doc.rust-lang.org/book/ch04-02-references-and-borrowing.html); C++: [vector::push_back, iterator invalidation](https://en.cppreference.com/w/cpp/container/vector/push_back)
- **until**: [RFC 2094, non-lexical lifetimes](https://rust-lang.github.io/rfcs/2094-nll.html), [Rust 1.31 and the 2018 edition](https://blog.rust-lang.org/2018/12/06/Rust-1.31-and-rust-2018/)
- **message**: [Error index](https://doc.rust-lang.org/error_codes/error-index.html), [rustc --explain](https://doc.rust-lang.org/rustc/command-line-arguments.html), [rust-analyzer](https://rust-analyzer.github.io/)

### `pl-rust-lifetimes`

- **outlive**: [a]; [The Book, lifetimes](https://doc.rust-lang.org/book/ch10-03-lifetime-syntax.html)
- **write**: [The Book, lifetimes](https://doc.rust-lang.org/book/ch10-03-lifetime-syntax.html)
- **rules**: [Reference, lifetime elision](https://doc.rust-lang.org/reference/lifetime-elision.html), [c]
- **records**: [The Book, lifetimes in struct definitions](https://doc.rust-lang.org/book/ch10-03-lifetime-syntax.html), [std::slice::Iter](https://doc.rust-lang.org/std/slice/struct.Iter.html)
- **back**: [Rust by Example, 'static](https://doc.rust-lang.org/rust-by-example/scope/lifetime/static_lifetime.html), [str::trim](https://doc.rust-lang.org/std/primitive.str.html#method.trim)

### `pl-rust-vec`

- **grow**: [std::vec::Vec](https://doc.rust-lang.org/std/vec/struct.Vec.html) (guarantees; capacity), [std::collections, when to use which](https://doc.rust-lang.org/std/collections/index.html), [String](https://doc.rust-lang.org/std/string/struct.String.html)
- **slices**: [d]; [slice](https://doc.rust-lang.org/std/primitive.slice.html): chunks, windows, chunks_exact, to_vec
- **change**: [Vec](https://doc.rust-lang.org/std/vec/struct.Vec.html): insert, remove, swap_remove, retain, pop
- **sort**: [slice](https://doc.rust-lang.org/std/primitive.slice.html): sort, binary_search, partition_point; [Vec::dedup](https://doc.rust-lang.org/std/vec/struct.Vec.html#method.dedup), [BTreeSet](https://doc.rust-lang.org/std/collections/struct.BTreeSet.html)

### `pl-rust-strings`

- **owned**: [str](https://doc.rust-lang.org/std/primitive.str.html), [String](https://doc.rust-lang.org/std/string/struct.String.html), [The Book, strings](https://doc.rust-lang.org/book/ch08-02-strings.html)
- **utf8**: [str](https://doc.rust-lang.org/std/primitive.str.html), [Unicode FAQ on UTF-8](https://www.unicode.org/faq/utf_bom.html); share of the web: [W3Techs](https://w3techs.com/technologies/details/en-utf8)
- **build**: [String](https://doc.rust-lang.org/std/string/struct.String.html): push, push_str, Add; [format!](https://doc.rust-lang.org/std/macro.format.html), [slice::join](https://doc.rust-lang.org/std/primitive.slice.html#method.join)
- **apart**: [str](https://doc.rust-lang.org/std/primitive.str.html): split, split_once, split_whitespace, trim, parse; [atoi](https://en.cppreference.com/w/c/string/byte/atoi); [csv](https://docs.rs/csv/latest/csv/)

### `pl-rust-maps`

- **insert**: [HashMap](https://doc.rust-lang.org/std/collections/struct.HashMap.html), [HashSet](https://doc.rust-lang.org/std/collections/struct.HashSet.html)
- **entry**: [Entry](https://doc.rust-lang.org/std/collections/hash_map/enum.Entry.html), [The Book, hash maps](https://doc.rust-lang.org/book/ch08-03-hash-maps.html)
- **group**: [Entry::or_default](https://doc.rust-lang.org/std/collections/hash_map/enum.Entry.html), [slice::chunk_by](https://doc.rust-lang.org/std/primitive.slice.html#method.chunk_by)
- **order**: [BTreeMap](https://doc.rust-lang.org/std/collections/struct.BTreeMap.html), [std::collections](https://doc.rust-lang.org/std/collections/index.html)

### `pl-rust-iterators`

- **next**: [Iterator](https://doc.rust-lang.org/std/iter/trait.Iterator.html), [std::iter](https://doc.rust-lang.org/std/iter/)
- **lazy**: [std::iter, laziness](https://doc.rust-lang.org/std/iter/#laziness), [Iterator](https://doc.rust-lang.org/std/iter/trait.Iterator.html), [BufRead::lines](https://doc.rust-lang.org/std/io/trait.BufRead.html#method.lines)
- **ways**: [The three forms of iteration](https://doc.rust-lang.org/std/iter/index.html#the-three-forms-of-iteration)
- **fold**: [Iterator](https://doc.rust-lang.org/std/iter/trait.Iterator.html): fold, sum, product, max, any, all, zip, collect

### `pl-rust-results`

- **option**: [f]; [Option](https://doc.rust-lang.org/std/option/)
- **chain**: [Option](https://doc.rust-lang.org/std/option/enum.Option.html): map, and_then, unwrap_or, unwrap_or_else; [Result::ok](https://doc.rust-lang.org/std/result/enum.Result.html#method.ok)
- **question**: [The question mark operator](https://doc.rust-lang.org/reference/expressions/operator-expr.html#the-question-mark-operator), [Result](https://doc.rust-lang.org/std/result/), [The Book, recoverable errors](https://doc.rust-lang.org/book/ch09-02-recoverable-errors-with-result.html); [g]
- **reason**: [Result::map_err](https://doc.rust-lang.org/std/result/enum.Result.html#method.map_err), [std::error](https://doc.rust-lang.org/std/error/), [The Book, to panic! or not](https://doc.rust-lang.org/book/ch09-03-to-panic-or-not-to-panic.html)

### `pl-rust-structs`

- **method**: [The Book, method syntax](https://doc.rust-lang.org/book/ch05-03-method-syntax.html)
- **selves**: [The Book, method syntax](https://doc.rust-lang.org/book/ch05-03-method-syntax.html), [API guidelines, naming](https://rust-lang.github.io/api-guidelines/naming.html)
- **door**: [Visibility](https://doc.rust-lang.org/reference/visibility-and-privacy.html), [String, UTF-8](https://doc.rust-lang.org/std/string/struct.String.html#utf-8), [The Book, modules](https://doc.rust-lang.org/book/ch07-02-defining-modules-to-control-scope-and-privacy.html)
- **drop**: [Drop](https://doc.rust-lang.org/std/ops/trait.Drop.html), [Destructors](https://doc.rust-lang.org/reference/destructors.html), [process::exit](https://doc.rust-lang.org/std/process/fn.exit.html), [File, errors on closing](https://doc.rust-lang.org/std/fs/struct.File.html)

### `pl-rust-enums`

- **data**: [The Book, enums](https://doc.rust-lang.org/book/ch06-01-defining-an-enum.html), [Option](https://doc.rust-lang.org/std/option/), [Result](https://doc.rust-lang.org/std/result/)
- **cases**: [Match expressions](https://doc.rust-lang.org/reference/expressions/match-expr.html), [The Book, match](https://doc.rust-lang.org/book/ch06-02-match.html)
- **patterns**: [The Book, pattern syntax](https://doc.rust-lang.org/book/ch19-03-pattern-syntax.html), [Patterns](https://doc.rust-lang.org/reference/patterns.html)
- **state**: [The Book, enums and matching](https://doc.rust-lang.org/book/ch06-00-enums.html); TCP states: [RFC 9293, §3.3.2](https://www.rfc-editor.org/rfc/rfc9293#section-3.3.2)

### `pl-rust-traits`

- **define**: [The Book, traits](https://doc.rust-lang.org/book/ch10-02-traits.html), [Orphan rules](https://doc.rust-lang.org/reference/items/implementations.html#orphan-rules), [Display](https://doc.rust-lang.org/std/fmt/trait.Display.html)
- **default**: [Default implementations](https://doc.rust-lang.org/book/ch10-02-traits.html#default-implementations), [Iterator](https://doc.rust-lang.org/std/iter/trait.Iterator.html), [io::Read](https://doc.rust-lang.org/std/io/trait.Read.html)
- **derive**: [Derive](https://doc.rust-lang.org/reference/attributes/derive.html), [PartialOrd](https://doc.rust-lang.org/std/cmp/trait.PartialOrd.html), [HashMap, keys](https://doc.rust-lang.org/std/collections/struct.HashMap.html), [assert_eq!](https://doc.rust-lang.org/std/macro.assert_eq.html)
- **std**: [std::ops](https://doc.rust-lang.org/std/ops/), [Duration](https://doc.rust-lang.org/std/time/struct.Duration.html), [ToString](https://doc.rust-lang.org/std/string/trait.ToString.html), [From](https://doc.rust-lang.org/std/convert/trait.From.html)

### `pl-rust-generics`

- **one**: [h]; [The Book, generics](https://doc.rust-lang.org/book/ch10-01-syntax.html)
- **bounds**: [Trait bounds](https://doc.rust-lang.org/book/ch10-02-traits.html#trait-bound-syntax), [slice::sort](https://doc.rust-lang.org/std/primitive.slice.html#method.sort), [thread::spawn](https://doc.rust-lang.org/std/thread/fn.spawn.html); C++ before concepts: [constraints and concepts](https://en.cppreference.com/w/cpp/language/constraints)
- **struct**: [The Book, generics in structs](https://doc.rust-lang.org/book/ch10-01-syntax.html)
- **number**: [Rust 1.47, traits on larger arrays](https://github.com/rust-lang/rust/blob/master/RELEASES.md), [i], [Const generics](https://doc.rust-lang.org/reference/items/generics.html#const-generics)

### `pl-rust-dyn`

- **table**: [Trait objects](https://doc.rust-lang.org/book/ch18-02-trait-objects.html), [Layout](https://doc.rust-lang.org/reference/type-layout.html#trait-object-layout), [io::Write](https://doc.rust-lang.org/std/io/trait.Write.html), [std::error](https://doc.rust-lang.org/std/error/)
- **list**: [Trait objects](https://doc.rust-lang.org/book/ch18-02-trait-objects.html) (the drawing example)
- **choice**: [serde_json::Value](https://docs.rs/serde_json/latest/serde_json/enum.Value.html), [The Book, trait objects](https://doc.rust-lang.org/book/ch18-02-trait-objects.html#trait-objects-perform-dynamic-dispatch)
- **steps**: [Returning closures](https://doc.rust-lang.org/book/ch20-04-advanced-functions-and-closures.html), [Fn](https://doc.rust-lang.org/std/ops/trait.Fn.html), [FnMut](https://doc.rust-lang.org/std/ops/trait.FnMut.html)

### `pl-rust-smart-pointers`

- **box**: [Box](https://doc.rust-lang.org/std/boxed/), [The Book, Box](https://doc.rust-lang.org/book/ch15-01-box.html), [Learning Rust with entirely too many linked lists](https://rust-unofficial.github.io/too-many-lists/)
- **rc**: [std::rc](https://doc.rust-lang.org/std/rc/), [The Book, Rc](https://doc.rust-lang.org/book/ch15-04-rc.html)
- **refcell**: [std::cell](https://doc.rust-lang.org/std/cell/), [The Book, interior mutability](https://doc.rust-lang.org/book/ch15-05-interior-mutability.html) (the mock object)
- **weak**: [Weak](https://doc.rust-lang.org/std/rc/struct.Weak.html), [The Book, reference cycles](https://doc.rust-lang.org/book/ch15-06-reference-cycles.html), [RFC 1066](https://rust-lang.github.io/rfcs/1066-safe-mem-forget.html)

### `pl-rust-threads`

- **spawn**: [std::thread](https://doc.rust-lang.org/std/thread/), [available_parallelism](https://doc.rust-lang.org/std/thread/fn.available_parallelism.html), [scope](https://doc.rust-lang.org/std/thread/fn.scope.html), [The Book, threads](https://doc.rust-lang.org/book/ch16-01-threads.html)
- **mutex**: [Mutex](https://doc.rust-lang.org/std/sync/struct.Mutex.html), [RwLock](https://doc.rust-lang.org/std/sync/struct.RwLock.html), [The Book, shared state](https://doc.rust-lang.org/book/ch16-03-shared-state.html); the blackout: [Tracking the blackout bug](https://attrition.org/pipermail/isn/2004-April/000051.html)
- **channel**: [std::sync::mpsc](https://doc.rust-lang.org/std/sync/mpsc/), [The Book, message passing](https://doc.rust-lang.org/book/ch16-02-message-passing.html)
- **safe**: [Send and Sync](https://doc.rust-lang.org/nomicon/send-and-sync.html), [The Book](https://doc.rust-lang.org/book/ch16-04-extensible-concurrency-sync-and-send.html), Firefox: [k]
