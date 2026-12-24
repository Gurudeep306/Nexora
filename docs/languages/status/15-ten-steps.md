# Part 15: the Rust track in the ten-step flow

The owner's request of 2026-12-24: every topic starts from a real problem, says why the idea came about, builds it up,
shows a worked example, says where it is used and where not, and ends with the mistakes and a recap. Then come the
questions. This page collects what goes into each of the 63 pages. The five new blocks (`start`, `recipe`, `worked`, `use`,
`recap`) are written once they are in the launch branch.

## What is missing everywhere

1. **No start.** The page opens on the animation. Nothing says what problem is being solved.
2. **Words before their meaning**: owner, heap, move, borrow, lifetime, slice, capacity, variant, trait, bound, vtable.
3. **No steps with reasons** beside the syntax card.
4. **No program followed from start to end** that is not also a question.
5. **Uses and limits** are only in "Deeper".

What stays: every animation, syntax card, prediction, mistake, arrange, task and question.

## Page by page

**Scene**: the everyday situation. **Before**: what people did, and what went wrong. **Idea**: the core, with its everyday
match. **Worked**: the second example. **Use / not**. Sources are at the end; a letter in brackets names one.

### Ownership · `pl-rust-ownership`

- **owner** · Scene: a library book has one borrower on its card, and that person brings it back. Before: in C you free
  memory by hand; forget it and it leaks, do it twice and the program may crash. About 70% of Chromium's serious security
  bugs were memory mistakes, half of them use after free [a]. Idea: one name is responsible, and cleans up at its brace.
  Terms: heap, owner, scope, free. Worked: two texts in two blocks, who is freed when. Use: every String, Vec, file and
  lock. Not: plain numbers, which own nothing.
- **move** · Scene: you sell a scooter: the papers change hands, the scooter does not get a twin. Before: C++ copied the
  whole text by default, or two pointers freed one block. Idea: `=` hands over the papers. Terms: move, valid. Worked:
  three names passing one text on. Use: giving big values away for free. Not: when both still need it.
- **copy** · Scene: tell a friend a phone number and you both have it; hand over the phone and you do not. Before: hidden
  copies of large lists made programs slow with no sign in the code. Idea: small values are copied, large ones only when
  you write `clone`. Terms: Copy, clone, stack. Worked: a number, a pair and a text through the same three lines. Use:
  `clone` for a backup. Not: `clone` only to quiet the compiler inside a loop.
- **functions** · Scene: you lend a pen, or you give it as a present. Before: a C comment had to say who frees the pointer.
  Idea: the signature says who keeps it. Terms: signature, parameter, return. Worked: a name through `polite` and back.
  Use: take a value that you store or use up. Not: a function that only reads.
- **out** · Scene: take a book from the middle of a shelf and the shelf must still be whole. Before: C++ leaves an empty,
  moved-from value in the list, and nothing warns you. Idea: close the gap, leave a stand-in, or copy. Terms: index, take,
  replace. Worked: `remove`, `take` and `clone` on one list, printed after each. Use: queues, state machines. Not: `remove(0)`
  again and again on a long list.

### Borrowing · `pl-rust-borrowing`

- **look** · Scene: a visitor reads the notice in your hall; the notice stays yours. Before: passing a big value meant a copy,
  or a pointer that might be empty. Idea: `&` lends for reading. Terms: reference, borrow. Worked: two readers of one list.
  Use: nearly every parameter. Not: small numbers, copy them.
- **change** · Scene: one person edits a shared shopping list while holding the only pen. Before: any function with a pointer
  could change your data, and the call did not show it. Idea: `&mut` is the pen, and the call shows it too. Terms: mutable.
  Worked: grace marks added in a function. Use: change in place. Not: when a new value is clearer.
- **either** · Scene: a timetable is on the board: many may read, or one may rewrite it. Before: in C++ a list grows, moves,
  and an old pointer reads freed memory. Idea: many readers or one writer. Terms: shared, exclusive, data race. Worked: the
  list that grows while someone looks at place 0. Use: it holds everywhere. Not: several owners who change (RefCell, Mutex).
- **until** · Scene: a meeting room is free when the last person leaves, not when the booking ends. Before: until 2018 a loan
  lasted to the closing brace, and good programs were refused [b]. Idea: a loan ends at its last use. Terms: loan, last use.
  Worked: read, print, then change. Use: put the reading first. Not: a reference kept in a struct, it lives on.
- **message** · Scene: a doctor asks where it hurts, since when, and what you did before. Before: "Segmentation fault" and
  nothing else. Idea: a message has three places: lent here, changed here, used again here. Terms: error code. Worked: one
  message, read in that order, then fixed. Use: every borrow error. Not: pasting the suggestion without reading.

### Lifetimes · `pl-rust-lifetimes`

- **outlive** · Scene: a note says "the key is under the mat", but the house has been sold. Before: C happily returns the address
  of something already gone. Idea: the note may not live longer than the house. Terms: lifetime, dangling. Worked: a
  reference set inside a block and read outside, then repaired. Use: every reference has one. Not: values that own.
- **write** · Scene: a parcel label "from A or B": you may keep it only as long as both are around. Before: the docs of a C
  function had to say which argument the result points into. Idea: `'a` ties the result to its sources. Terms: lifetime
  parameter. Worked: the longer of two words, sources ending at different times. Use: two references in, one out. Not: a
  result that is a new value.
- **rules** · Scene: a form with the usual answers printed already. Before: early Rust asked for every `'a`; the same few
  patterns came back over and over, so the compiler learned them [c]. Idea: three rules fill in the rest. Terms: elision. Worked:
  three signatures, filled in by hand. Use: leave them out when you can. Not: when the message asks for them.
- **records** · Scene: a bookmark is useless without its book. Before: a struct with a pointer in it outlived its data. Idea: a
  struct that looks has to say for how long. Terms: field, borrow. Worked: a card into a line of text. Use: parsers, views.
  Not: data that you store; own it.
- **back** · Scene: a cook can hand you a dish, not the kitchen counter it stood on. Before: returning a local array in C gives
  garbage, often only later. Idea: hand back what came in, what is in the program itself, or something new. Terms: 'static.
  Worked: three functions, one of each kind. Use: fixed texts as `&'static str`. Not: `'static` to quiet an error.

### Vec and slices · `pl-rust-vec`

- **grow** · Scene: six chairs, and a seventh guest comes: everybody moves to a bigger table. Before: arrays in C have a fixed size;
  people forgot to make room and wrote over the end. Idea: spare room, and a move when it is used up. Terms: length,
  capacity. Worked: five pushes, room after each. Use: the default list. Not: a fixed, small number of items, take an array.
- **slices** · Scene: a cardboard window over a row of photos. Before: C passes a pointer and a length apart; Heartbleed (2014)
  trusted a length nobody checked, and sent out private memory [d]. Idea: place and length travel together and are checked.
  Terms: slice, range. Worked: first half, second half, and a range too long. Use: parameters `&[T]`. Not: to keep the part
  after the list is gone.
- **change** · Scene: someone joins the middle of a queue and all behind take a step. Before: the moving was written by hand, one place
  off. Idea: the end is cheap, the middle costs moves. Terms: shift. Worked: insert, remove, swap_remove, moves counted. Use:
  `push`, `pop`, `retain`. Not: the front of a long list (VecDeque).
- **sort** · Scene: a dictionary: open the middle and throw half away. Before: every program had its own sort, and its own bugs. Idea:
  sort once, then ask quickly. Terms: binary search, Ok, Err. Worked: find 7, then find where 6 belongs. Use: many
  questions to one list. Not: one question, or a list that changes all the time.

### Strings · `pl-rust-strings`

- **owned** · Scene: your own notebook, and a finger on one word of it. Before: C strings end at a zero byte; forget it and you read on
  into other data. Idea: String owns, `&str` points at a piece. Terms: String, &str. Worked: the first word of a line. Use:
  `&str` for parameters, String to keep. Not: `&String` as a parameter.
- **utf8** · Scene: one parcel is small, another needs three boxes. Before: one byte a letter had no room for the world's scripts, and
  the same byte meant different letters in different places. Idea: a letter takes 1 to 4 bytes. Terms: byte, char, UTF-8.
  Worked: "aé₹" byte by byte. Use: `chars` for letters, `len` for storage. Not: `s[0]`.
- **build** · Scene: add a line to a letter, or type a clean new one. Before: joining in a loop copied the whole text each time. Idea:
  add in place, or make a new one. Terms: append, format. Worked: a bill of three lines. Use: `push_str` in loops, `format!`
  for one text. Not: `+` in a long loop.
- **apart** · Scene: a form comes back as one line, "Asha, 82". Before: C's `atoi` answers 0 for "abc", the same as for "0". Idea: cut,
  clean, read, and each reading may fail. Terms: split, trim, parse. Worked: one line of marks, one of them broken. Use:
  input and small files. Not: real CSV with quotes; take a library.

### Maps · `pl-rust-maps`

- **insert** · Scene: a cloakroom: give a number, get a coat, or hear "nothing here". Before: other languages answer null or make an
  empty entry, and you notice later. Idea: every answer says whether there was something. Terms: key, value, hash. Worked: a
  phone book with one missing name. Use: finding by name. Not: numbers 0 to n, a Vec is enough.
- **entry** · Scene: a tally sheet: make a line for a new name, then add a stroke. Before: look, look again, then put in: three searches,
  and an easy slip. Idea: find the line once, fill it if new. Terms: entry. Worked: counting five words. Use: counting,
  collecting. Not: only reading.
- **group** · Scene: letters sorted into pigeonholes, a new one opened when needed. Before: "is there a list yet?" before each push. Idea:
  the empty list comes by itself. Terms: default, group key. Worked: words by first letter. Use: reports by city, by day. Not:
  when only the number counts.
- **order** · Scene: a timetable: the first bus from now on. Before: all keys were copied out and sorted for each question. Idea: a map that
  stays sorted. Terms: BTreeMap, range. Worked: the next bus, and all between 9 and 11. Use: order and ranges. Not: only single
  lookups. Deeper: HashMap starts each map with a random key, since crafted keys once brought web servers down [e].

### Iterators · `pl-rust-iterators`

- **next** · Scene: a ticket machine: press, take one, until it says empty. Before: `for (i = 0; i <= n; i++)`, one step too far. Idea: one
  question, "next?", answered with Some or None. Terms: iterator, item. Worked: a for loop taken apart. Use: every loop. Not:
  when you need the place itself (`enumerate`).
- **lazy** · Scene: a kitchen cooks when you order, not the whole menu. Before: each step built a full list that was thrown away. Idea:
  nothing runs until someone asks at the end. Terms: adapter, closure, lazy. Worked: the first large square, counting the
  work. Use: long or endless rows. Not: a chain nobody can read.
- **ways** · Scene: look at the photos, write on them, or give them away. Before: it was not visible whether a loop changed the list. Idea:
  `&v`, `&mut v`, `v`. Terms: iter, iter_mut, into_iter. Worked: one list, three loops. Use: `&` by default. Not: `v` when you
  need it later.
- **fold** · Scene: a till adds each price to the running sum. Before: a variable outside, changed inside, forgotten at the start. Idea: carry
  one value along. Terms: fold, collect, sum. Worked: sum, then longest, with the same tool. Use: ends of a chain. Not: when a
  plain loop is clearer.

### Option and Result · `pl-rust-results`

- **option** · Scene: a letterbox with a letter, or empty. Before: Tony Hoare put the null reference into ALGOL W because it was easy;
  he later called it his billion-dollar mistake [f]. Idea: "maybe nothing" is written in the type. Terms: Option, Some, None.
  Worked: look up two names, one missing. Use: anything that may be absent. Not: failures that need a reason.
- **chain** · Scene: a relay: if one runner is missing, the rest do not run. Before: an `if` for each step, nested deeper each time. Idea:
  None falls through. Terms: map, and_then. Worked: "21 km" to a number, and "km". Use: two or three small steps. Not: long
  chains with side effects.
- **question** · Scene: security at an airport: the first failed check sends you back. Before: C returns a number for the error, and
  nobody is made to look at it [g]. Idea: `?` opens an Ok or leaves with the Err. Terms: Result, Ok, Err. Worked: a sum of three
  words, the second broken. Use: functions that can fail. Not: where you can repair it on the spot.
- **reason** · Scene: "Error 5" against "Your ticket is for tomorrow". Before: one number for every failure. Idea: the Err says what and
  why. Terms: error type, From. Worked: an age, refused in two ways. Use: libraries take an enum, small programs a text. Not:
  `unwrap` on what a user typed.

### Structs · `pl-rust-structs`

- **method** · Scene: "how large are you?" asked of a room. Before: loose functions, `rect_area(r)`, and you had to know the name. Idea: the
  value before the dot comes in as self. Terms: impl, method, self. Worked: `r.area()` and `Rect::area(&r)`. Use: what belongs to
  the type. Not: helpers that need no value of it.
- **selves** · Scene: look at a car, repaint it, or scrap it. Before: a method's name had to hint whether it changes things. Idea: three
  kinds of self. Terms: &self, &mut self, self. Worked: an order printed, changed, sent. Use: `&self` first. Not: `self` when it
  is used again.
- **door** · Scene: a bank counter: nobody reaches into the safe. Before: any line could set a mark of 900. Idea: private fields and a
  checking `new`. Terms: pub, private, module. Worked: 150 refused, 90 + 35 stays 100. Use: values with a rule. Not: plain data
  with no rule.
- **drop** · Scene: the last one out switches off the light. Before: every early `return` needed its own clean-up. Idea: the end of the value
  does it. Terms: Drop, scope. Worked: three doors, in reverse. Use: files, locks, connections. Not: calling `drop` by hand
  everywhere.

### Enums and match · `pl-rust-enums`

- **data** · Scene: pay by card, by cash or by voucher: each needs other details. Before: one struct with all fields, most of them empty.
  Idea: one of several, each with its own data. Terms: enum, variant. Worked: three shapes and their areas. Use: "either this or
  that". Not: things that all have the same fields.
- **cases** · Scene: a traffic light gets a new colour; every driver must learn it. Before: a `switch` without the new case went on
  silently. Idea: match wants an answer for each. Terms: match, arm. Worked: add a colour, follow the message. Use: your own
  enums. Not: `_` on them, it hides the next case.
- **patterns** · Scene: sorting post by size, by town, by "all the rest". Before: long rows of `if` in an order nobody checked. Idea: the
  first fitting shape wins. Terms: pattern, guard. Worked: marks through ranges. Use: ranges, lists, pairs. Not: one single
  test, take `if let`.
- **state** · Scene: a ticket gate: locked, card, open, person, locked. Before: three true/false flags, eight mixes, most of them nonsense.
  Idea: exactly one state. Terms: state, event. Worked: an order from new to sent. Use: orders, games, connections. Not: two
  things that change independently.

### Traits · `pl-rust-traits`

- **define** · Scene: every shop takes UPI, however it is run inside. Before: one function for each type, `price_tea`, `price_book`. Idea: a
  promise, kept by each type. Terms: trait, impl. Worked: tea and book at one till. Use: several types, one ability. Not: a single
  type.
- **default** · Scene: a form with a standard answer that you may change. Before: the same helper copied into every type. Idea: write one
  method, get the rest. Terms: default method. Worked: a person and a robot say hello. Use: helpers built on the required one.
  Not: a default that is wrong for some.
- **derive** · Scene: a carbon copy of a form, field by field. Before: comparing was written by hand and forgot the newest field. Idea: the
  compiler writes it from the fields. Terms: derive, Debug, PartialEq. Worked: version 1.4.2 against 1.10.0. Use: plain data.
  Not: when a field must not count.
- **std** · Scene: any plug of the right shape fits the socket. Before: your own types could not use `+`, `==` or a loop. Idea: keep Rust's
  promise and its signs work. Terms: Iterator, Display, Add. Worked: a countdown that gets `sum` free. Use: Display, From, Iterator.
  Not: `+` for something that does not add.

### Generics · `pl-rust-generics`

- **one** · Scene: one recipe with "fruit of your choice". Before: Java's lists held any Object; you cast on the way out, and a wrong cast
  failed while the program ran [h]. Idea: a blank for a type, filled at the call. Terms: type parameter. Worked: largest of numbers
  and of letters. Use: same steps, other types. Not: a function used with one type.
- **bounds** · Scene: "driver wanted, licence needed" stands in the advert, not in the first accident. Before: C++ templates complained
  deep inside, after the call. Idea: say what T must be able to do. Terms: bound, where. Worked: who may come in? Use: as few as
  the body needs. Not: bounds "just in case".
- **struct** · Scene: a box that holds one kind of thing, printed on the lid. Before: a stack for numbers, copied for words. Idea: T in the
  struct. Terms: Stack<T>. Worked: two stacks side by side. Use: containers. Not: a struct with one real use.
- **number** · Scene: an egg box for 6 is another box than for 10. Before: Rust 1.51 (2021) [i]; until then libraries wrote each length out.
  Idea: a number as part of the type. Terms: const generic. Worked: the last 3 values. Use: fixed sizes. Not: a size that comes
  from input.

### Trait objects · `pl-rust-dyn`

- **table** · Scene: press "call" and the phone looks up whom. Before: C kept function pointers by hand, and a wrong one jumped anywhere.
  Idea: a pointer to the value, and one to a table of its methods. Terms: dyn, vtable. Worked: one call for a dog and for a cat.
  Use: the type is known only while running. Not: hot loops over one type.
- **list** · Scene: a basket with tea, a book and a pen, and one total. Before: one list per type. Idea: `Box<dyn Trait>` makes them the same
  size. Terms: Box<dyn>. Worked: the basket. Use: mixed lists, plug-ins. Not: few known kinds, an enum.
- **choice** · Scene: a tailor, a fixed set of sizes, or one size for all. Before: people took one way for everything. Idea: two questions
  decide. Terms: static, dynamic. Worked: a discount in all three ways. Use: generic first, enum for closed sets, dyn for open
  ones. Not: dyn out of habit.
- **steps** · Scene: a list of jobs to be done in order. Before: a number per job and a long `if`. Idea: a function can lie in a list. Terms:
  closure, Fn. Worked: +3, *2, -1 on 5. Use: steps, callbacks. Not: when a match says it better.

### Box, Rc and RefCell · `pl-rust-smart-pointers`

- **box** · Scene: a locker key: small, whatever is inside. Before: `malloc` and a `free` that someone forgets. Idea: a small owner of a value on
  the heap. Terms: heap, pointer. Worked: a list that contains itself. Use: recursive types, dyn. Not: a single number.
- **rc** · Scene: a shared flat: the last to leave gives back the key. Before: nobody knew who may free it. Idea: count the owners. Terms:
  reference count. Worked: the count through three lines. Use: shared parts in one thread. Not: across threads (Arc).
- **refcell** · Scene: one shared notebook, and you ask "is anyone writing?" at the door. Before: the compiler refused good programs that it
  could not prove. Idea: the same rule, checked while running. Terms: interior mutability, borrow_mut. Worked: one account, two
  holders. Use: shared and changing, one thread. Not: to escape the compiler; a mistake stops the program.
- **weak** · Scene: you know a neighbour's address; that does not keep them there. Before: two that own each other are never freed. Idea: know,
  but do not count. Terms: Weak, upgrade, cycle. Worked: a folder and its file. Use: child to parent. Not: when nobody else owns
  the value.

### Threads · `pl-rust-threads`

- **spawn** · Scene: a friend cuts vegetables while you cook, and you wait before serving. Before: a thread used a local value after its
  function had ended. Idea: give the value away, then wait. Terms: thread, move, join. Worked: a sum in another thread. Use: long
  independent work. Not: tiny jobs.
- **mutex** · Scene: one key to one bathroom. Before: the lock and the data lay side by side, and someone forgot the lock. In 2003 two
  processes writing at once helped silence a grid's alarms before a blackout [j]. Idea: the data is inside the lock. Terms: Mutex,
  lock, Arc. Worked: two threads, one counter. Use: shared changing data. Not: holding the lock while waiting.
- **channel** · Scene: a conveyor belt at the till. Before: shared lists with flags to say "ready". Idea: send the value, and it is no longer
  yours. Terms: channel, sender, receiver. Worked: three values and the end. Use: producers and workers. Not: when all need the
  same data.
- **safe** · Scene: some goods may fly, some may not, and it says so on the box. Before: a comment, "not thread safe". Idea: two marks on
  types, checked by the compiler. Terms: Send, Sync. Worked: Rc refused, Arc accepted. Use: Firefox could make its style engine
  parallel with these checks [k]. Not: it does not prevent deadlocks.

## Sources

Read or found on 2026-12-24; the pages link the Book and the std docs already.

- [a] Chromium, [Memory safety](https://www.chromium.org/Home/chromium-security/memory-safety/): 912 serious bugs since 2015.
- [b] RFC 2094, [Non-lexical lifetimes](https://rust-lang.github.io/rfcs/2094-nll.html).
- [c] The Book, [Validating references with lifetimes](https://doc.rust-lang.org/book/ch10-03-lifetime-syntax.html).
- [d] NIST, [Heartbleed, CVE-2014-0160](https://pages.nist.gov/BF/info/bfvul/bfcve-2014-0160/).
- [e] CERT, [VU#903934](https://www.kb.cert.org/vuls/id/903934); std, [HashMap](https://doc.rust-lang.org/std/collections/struct.HashMap.html). To be read before the text is written.
- [f] Tony Hoare, [Null references](https://www.infoq.com/presentations/Null-References-The-Billion-Dollar-Mistake-Tony-Hoare/). The page gives 1964 and 1965, so name no year.
- [g] SEI CERT C, [EXP12-C](https://wiki.sei.cmu.edu/confluence/display/c/EXP12-C.+Do+not+ignore+values+returned+by+functions). To be read first.
- [h] Oracle, [Generics: introduction](https://docs.oracle.com/javase/tutorial/extra/generics/intro.html).
- [i] [Announcing Rust 1.51.0](https://blog.rust-lang.org/2021/03/25/Rust-1.51.0/).
- [j] The Register, [Tracking the blackout bug](https://www.theregister.com/2004/04/08/blackout_bug_report/). To be read first; if it does not say this, the sentence goes.
- [k] Rust blog, [Fearless concurrency in Firefox Quantum](https://blog.rust-lang.org/2017/11/14/Fearless-Concurrency-In-Firefox-Quantum/). To be read first.

"Before" lines without a letter describe a mistake that the page's own program shows, or one the page's linked chapter
describes. One that cannot be backed when the text is written is left out.
