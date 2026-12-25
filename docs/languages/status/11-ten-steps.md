# Part 11: the Java track in the ten-step flow

**Written into all 61 pages on 2026-12-24.** The owner's request of 2026-12-24: every topic starts from a real problem, says why the idea exists, builds it up, shows a
worked example, says where it is used and where not, and ends with the mistakes and a recap. Then come the questions.
This page says what each of the 61 pages is missing and what goes in. The lesson format's new blocks are `start`,
`recipe`, `worked`, `use` and `recap`; the text is written into them once they are in the launch branch.

**Raised on 2026-12-25.** Nothing was taken away. New on the pages:

- `reason` ("How to think of it yourself") and `tries` (examples from other settings) on all 61 pages.
- 41 stories, at least two in each chapter, in `pl-java-<chapter>/stories.ts`: the scene played out with no programming in it.
- `opening` on the first page of the track, `pl-java-collections/family`.
- Checked: `verify.mjs --strict` on all 15 chapters, `first-screen.cjs --steps` on all 61 pages, axe on all 61 in dark
  (1280 px) and light (390 px).
- One shared file changed: `story()` in `content/dsa/story.ts` takes `snug: true`, the tight spacing that `trace()` had
  already. A story with two or three rows of boxes needs it to stay readable on a phone.

## What is missing everywhere

All 61 pages were read on 2026-12-24. The same five things are missing on every one:

1. **No start.** The page opens on the animation. Nothing says what problem is being solved.
2. **Words come before their meaning.** The worst: interface, implements (collections), hash, bucket (maps), heap
   (queues), collector, lazy (streams), bytecode, JIT, heap memory (jvm), checked (exceptions), future, lock (threads).
3. **No steps with reasons.** The syntax card shows the form, not the order of thinking.
4. **One example only.** The prediction is a question, not a program followed from start to end.
5. **Uses, limits and mistakes are folded away** in "Deeper", or only in the replies to wrong answers. 20 pages have no
   "Deeper" at all.

What stays: every animation, syntax card, prediction, mistake, arrange, task and question. The mistakes for `recap` come
from the page's own find-the-mistake and known wrong answers, so nothing is said twice in different words.

## Page by page

**Scene**: the situation the page opens with. **Idea**: the core in one line, with its everyday match. **Terms**: words to
explain first. **Worked**: the second example. **Use / not**: where it fits, and where it does not. "Before" is given for
the first page of a chapter, with its source.

### Collections · `pl-java-collections`

Before: Java's first version had arrays, `Vector` and `Hashtable`, with different names for the same job. Each library
brought its own lists, and they did not fit together. One family of interfaces came with Java 1.2. Sources: the
[Collections Framework overview](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/doc-files/coll-overview.html),
the [design FAQ](https://web.pa.msu.edu/reference/jdk-1.2.2-docs/guide/collections/designfaq.html) that came with Java 1.2.

- **family** · Scene: a phone holds a playlist, the cities you have visited, songs waiting to download, and a phone book.
  Idea: ask what you need from the data, then pick the family; a row of seats, a guest list, a counter line, a phone book.
  Terms: collection, key, value, interface. Worked: one line of shop sales goes into all four; print what each keeps. Use:
  nearly every program. Not: a fixed number of plain ints, where an array is enough.
- **interface** · Scene: a charger fits every phone with the same socket. Idea: a method asks for the socket (List), not
  the phone (ArrayList). Terms: interface, class, implements. Worked: `longest(Collection<String>)` called with a list and
  with a set. Use: parameters, fields, results. Not: when you need something only the class has.
- **boxes** · Scene: a parcel service takes parcels only, so a single coin has to go into a box. Idea: collections hold
  objects, so an int travels in an Integer. Terms: primitive, object, boxing. Worked: follow `sum += xs.get(i)`: out of the
  box, add, back. Use: any number in a collection. Not: millions of numbers, take `int[]`.
- **read-only** · Scene: a class list on the notice board behind glass, and a photo of it on your phone. Idea: a view shows
  every later change, a copy does not. Terms: view, copy, reference. Worked: hand a list to a printer, change it, compare
  view and copy. Use: giving a list out of a class. Not: a list that you go on filling yourself.

### Lists · `pl-java-lists`

Before: an array has a fixed length. People made a larger one and copied by hand, and forgot a place or ran over the end.
Source: the [ArrayList API](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/ArrayList.html).

- **arraylist** · Scene: friends on a bench; to sit in the middle, everybody after you moves up. Idea: side by side, so
  place 500 is found at once, and squeezing in costs moves. Terms: position, size, capacity. Worked: `add(1, x)` on five
  items, then `remove(0)`: count the moves. Use: the default list. Not: adding at the front again and again.
- **linkedlist** · Scene: a treasure hunt where each note tells only where the next one is. Idea: joining is cheap,
  finding is slow. Terms: node, link, both ends. Worked: count links to place 0, 3 and the last of eight. Use: one long
  walk that adds and removes on its way. Not: `get(i)` in a loop, or a queue (ArrayDeque).
- **removing** · Scene: you count people in a queue while some of them leave. Idea: the list counts its changes, the walk
  checks the count. Terms: iterator, exception. Worked: remove the expired items of a fridge with `removeIf`, step by step.
  Use: cleaning a list. Not: removing in a for-each.
- **sublist** · Scene: a cardboard frame laid over a row of photos. Idea: the frame holds no photos of its own. Terms: from,
  to (left out). Worked: page 2 of the search results, 10 to a page. Use: pages, clearing a range. Not: keeping the window
  after the list has changed.

### Maps and sets · `pl-java-maps`

Before: to find a phone number you walked the whole list, and twice the names took twice as long. Sources: the
[HashMap API](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/HashMap.html);
[JEP 180](https://openjdk.org/jeps/180) for buckets that turn into trees (Java 8).

- **hashmap** · Scene: a cloakroom with numbered hooks; your ticket says which hook. Idea: work the place out from the key,
  don't look for it. Terms: key, value, hash, bucket. Worked: three names into four buckets, two of them in one. Use: look
  something up by name or number. Not: when order matters, or for asking by value.
- **equals-hashcode** · Scene: a cinema seat is the same seat on every ticket, though the tickets are different paper.
  Idea: hashCode picks the bucket, equals decides inside it. Terms: object, equal, the same. Worked: a library card as key,
  found again by a new card object. Use: your own class as a key. Not: a key whose fields change later.
- **update** · Scene: counting votes on a blackboard: a new name gets a line, a known one a stroke. Idea: "if new, start; else
  join" is one call. Terms: default, merge. Worked: word count of a sentence, line by line. Use: counting, summing,
  grouping. Not: when the new value needs several steps; write the if.
- **order** · Scene: three ways to keep visiting cards: in a heap, in the order received, by the alphabet. Idea: one word
  chooses the order. Terms: insertion order, sorted. Worked: the same five marks through all three maps. Use: Linked for
  menus and logs, Tree for reports. Not: a HashMap for output that people compare.
- **treemap** · Scene: a parcel of 7 kg pays the price of the step it reached: 0, 5, 10 kg. Idea: a sorted map can answer
  "nearest". Terms: floor, ceiling. Worked: the income step for a salary, with the exact edge and one below. Use: price
  steps, timetables, ranges. Not: plain look-up; HashMap is faster.

### Queues · `pl-java-queues`

Before: a queue made from a list moved everybody up at each service, and `java.util.Stack` let anyone reach into the
middle. Source: the [ArrayDeque API](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/ArrayDeque.html).

- **arraydeque** · Scene: a bank counter where nobody moves up; the "now serving" sign moves on. Idea: two marks go round a
  ring. Terms: head, tail, queue. Worked: five print jobs in a ring of four, with the wrap. Use: work in order of arrival,
  breadth-first search. Not: several threads; take a BlockingQueue.
- **stack-queue** · Scene: a pile of plates against a line at the canteen. Idea: the same class, taken from the other end.
  Terms: push, pop, top. Worked: the Back button: open three pages, go back twice, open one. Use: undo, brackets, going
  back. Not: `java.util.Stack` in new code.
- **priorityqueue** · Scene: a hospital's emergency room takes the most urgent patient, not the first. Idea: it keeps only
  the next one ready, not all in order. Terms: priority, heap, parent, child. Worked: offer 5, 2, 8, 1; watch 1 rise; poll
  twice. Use: schedulers, shortest paths, merging sorted files. Not: walking it in order.
- **top-k** · Scene: a talent show with three chairs: a better singer sends the worst of the three home. Idea: to keep the
  largest, watch the smallest of them. Terms: comparator, top. Worked: the 2 cheapest of six flights. Use: top 10 of a
  stream too large to keep. Not: k near n; sort instead.

### Sorting · `pl-java-sorting`

Before: each class wrote its own sort, with the comparing baked in. The library separates the two: it sorts, you say which
comes first. Sources: the [Comparable API](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Comparable.html);
[JDK-6804124](https://bugs.openjdk.org/browse/JDK-6804124), TimSort from Python into Java 7.

- **comparable** · Scene: two children stand back to back: taller, shorter or equal is all you need to line up a class.
  Idea: sorting asks one small question again and again. Terms: natural order, sign. Worked: three times of day compared by
  hour, then minute. Use: one obvious order. Not: when several orders are equally good.
- **comparator** · Scene: a merit list: marks first, and the name when marks are equal. Idea: an order is an object you can
  hand over and join. Terms: key, tie, reversed. Worked: flights by price, then by departure. Use: tables that sort by any
  column. Not: long chains inside a class with one natural order.
- **stable** · Scene: sort cards by name, then by class; inside a class the names are still in order. Idea: ties keep their
  order. Terms: stable, tie. Worked: a mail list sorted by date, then by sender. Use: sorting a table by a second column.
  Not: relying on it for a PriorityQueue.
- **traps** · Scene: a scale with a needle that runs past the end and points to the other side. Idea: `a - b` can run over
  the end of int. Terms: overflow. Worked: 2 000 000 000 and −2 000 000 000 through minus and through `Integer.compare`.
  Use: `Integer.compare` always. A true story: the sum of two ints broke `binarySearch` in the JDK itself, and lay there
  for about nine years: [Bloch, 2006](https://research.google/blog/extra-extra-read-all-about-it-nearly-all-binary-searches-and-mergesorts-are-broken/).

### Streams · `pl-java-streams`

Before: each question to a list was a loop with its own variables, and reading it meant running it in your head. Source:
the [java.util.stream description](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/package-summary.html).

- **collect** · Scene: a post office sorts letters into one bag per town. Idea: say the label for each item, and the bags
  are made for you. Terms: stream, collector, group. Worked: marks per class: names, then the average. Use: reports and
  sums per something. Not: one plain total.
- **one-pass** · Scene: a juice stall presses one orange per customer, not the whole sack. Idea: the end asks, and only then does
  an item walk through. Terms: lazy, end of a stream. Worked: the first even square above 50. Use: stop early, endless
  streams. Not: using one stream twice.
- **flat-map** · Scene: several shopping bags emptied onto one table. Idea: each item becomes many, all in one row. Terms:
  nested, flat. Worked: all tags of three posts, each once. Use: lists in lists, lines to words. Not: one to one; that is map.
- **optional** · Scene: a parcel marked "may be empty", so you look before you reach in. Idea: the type itself says that
  there may be no answer. Terms: null, Optional. Worked: find a contact, take the number, or say "no number". Use: results
  of a search. Not: fields, parameters, lists. History: Hoare called null his
  [billion-dollar mistake](https://www.infoq.com/presentations/Null-References-The-Billion-Dollar-Mistake-Tony-Hoare/).

### Text · `pl-java-text`

Before: in C a text is an array of characters that anyone can change, and whose length you have to look after. Java made
it an object that never changes. Source: the [String API](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/String.html).

- **pool** · Scene: two people hold tickets with the same words; is it one ticket or two? Idea: `==` asks for the same
  object, `equals` for the same text. Terms: reference, literal, pool. Worked: a typed password against a stored word. Use:
  equals for every text. Not: `==`, even when a test seems to pass.
- **builder** · Scene: write a letter on a whiteboard, and copy it to paper once at the end. Idea: a String is paper, a
  builder is the board. Terms: immutable, append. Worked: join 4 words with + and with a builder, and count copied
  letters. Use: building in a loop. Not: one line with two or three parts.
- **format** · Scene: a shop bill whose prices don't line up is hard to read. Idea: give each value a field with a width.
  Terms: format, width, precision. Worked: one bill line built up: `%s`, `%-8s`, `%8.2f`. Use: tables, bills, logs. Not:
  exact money sums; format shows, it does not calculate.
- **regex** · Scene: find every phone number in a page of notes. Idea: describe the shape, not the text. Terms: pattern,
  match, group. Worked: `\d+` walking over "room 12, floor 3". Use: small, flat patterns. Not: HTML or nested brackets, or
  patterns such as `.*.*=.*` on long input: that kind stopped [Cloudflare for 27 minutes](https://blog.cloudflare.com/details-of-the-cloudflare-outage-on-july-2-2019) in 2019.

### Classes · `pl-java-classes`

Before: data in one place, the functions that change it in another, and nothing to say which belong together. Classes come
from Simula, a language for simulations. Source: [ACM, Ole-Johan Dahl](https://amturing.acm.org/award_winners/dahl_6917600.cfm).

- **objects** · Scene: one TV, two remote controls. Idea: the variable is the remote, not the TV. Terms: class, object, field,
  method, reference. Worked: two names for one bank card, then a second card. Use: things with state and behaviour. Not: a
  few values that only travel together (record).
- **constructors** · Scene: a new phone asks for language and time before you can use it. Idea: nobody gets a half-made
  object. Terms: constructor, this, default value. Worked: a ticket that needs a name and a seat; the three steps of its
  birth. Use: whatever must be there from the start. Not: slow work such as loading files.
- **private** · Scene: a cash machine: you ask, it checks, and you never reach into the safe. Idea: one door, one check.
  Terms: private, public, getter. Worked: a thermostat that only takes 5 to 30. Use: every field. Not: a getter and setter
  for each field "just in case".
- **static** · Scene: each student has a roll number, the school has one bell. Idea: one per object, or one for all. Terms:
  static, instance. Worked: order numbers from one shared counter. Use: constants, helpers such as `Math.max`. Not: state
  that every part of a program changes.

### Inheritance · `pl-java-inheritance`

Before: similar classes were copied and then changed one by one, and a mistake had to be mended in each copy. Source:
[ACM, Kristen Nygaard](https://awards.acm.org/award_winners/nygaard_5916220).

- **extends** · Scene: a house plan, and a plan that says "like that one, with a garage". Idea: write only what is new.
  Terms: base class, subclass, super. Worked: a student ticket built on a ticket, base first. Use: a true "is a". Not: only
  to borrow code; use a field.
- **dispatch** · Scene: "please sign here": the same request, and each person signs differently. Idea: the object answers, not
  the variable. Terms: override, call. Worked: a list of three shapes, one loop, three areas. Use: one loop for many kinds.
  Not: calling such a method from a constructor.
- **overload** · Scene: two people called Ravi in one office; which one is meant is settled from the letter's address. Idea:
  overloads are chosen before the run, overrides during it. Terms: overload, override, signature. Worked: one call with an
  Object variable and one with a String. Use: `@Override`, always. Not: overloads that do different things.
- **instanceof** · Scene: a parcel desk asks "glass or not?" before throwing. Idea: ask, and get the thing by its real type.
  Terms: cast, pattern. Worked: a mixed list: add the numbers, count the texts. Use: at the edge of a program, with data
  from outside. Not: instead of an overridden method.

### Interfaces · `pl-java-interfaces`

Before: a class can extend only one other. A phone that is a camera and a player had no place in the tree. Source: Oracle's
[tutorial on interfaces](https://docs.oracle.com/javase/tutorial/java/IandI/nogrow.html).

- **interface** · Scene: a wall socket: it does not care whether a lamp or a fan is plugged in. Idea: a list of what can be asked,
  without how. Terms: interface, implements, abstract method. Worked: pay by card or by cash behind one `Payment`. Use: where
  parts should be exchangeable, also in tests. Not: for one class that will never have a sibling.
- **default** · Scene: a club adds a rule, and all old members would be out overnight. Idea: a new method brings its own body,
  so old classes still fit. Terms: default method. Worked: `log(text)` grows a `warn(text)`. Use: letting an interface grow;
  `List.sort` and `forEach` came to Java 8 that way. Not: keeping state.
- **abstract** · Scene: a form with printed parts and one gap to fill. Idea: the order is fixed, one step is open. Terms:
  abstract class. Worked: a report: header, body (open), footer. Use: shared fields and a fixed order. Not: when an interface
  is enough.
- **functional** · Scene: you give a tailor the rule "two fingers wider", not the finished coat. Idea: a lambda is the body of
  the one method. Terms: lambda, parameter, functional interface. Worked: the same discount as a class, then as a lambda.
  Use: comparing, filtering, reacting to a click. Not: more than a few lines; give it a name.

### Records, enums, sealed · `pl-java-records`

Before: a class for two values took dozens of lines, and people left out equals or used a class that only had the right
shape. Records are final since Java 16. Source: [JEP 395](https://openjdk.org/jeps/395).

- **record** · Scene: a 10-rupee coin is worth the same as any other one. Idea: it is what its parts are. Terms: component,
  equal. Worked: a price with amount and currency, in a set. Use: results, keys, messages. Not: something that changes over
  time.
- **compact** · Scene: a guard at the door checks each ticket once, so nobody inside has to. Idea: check on the way in, and copy
  what others can still change. Terms: compact constructor, defensive copy. Worked: a date range that refuses a wrong order.
  Use: every record with a rule. Not: work that can fail for outside reasons.
- **enum** · Scene: a traffic light has three states, and "purple" can't happen. Idea: name all values, and the compiler knows
  them. Terms: constant, ordinal. Worked: order status: NEW, PAID, SENT, and what may follow. Use: a fixed, small set. Not:
  values that users add, such as cities.
- **sealed** · Scene: a card, cash or a voucher: the till knows all ways to pay. Idea: a closed list, so the compiler finds the
  forgotten case. Terms: sealed, permits, exhaustive. Worked: add a third shape and read the compiler's answer. Use:
  messages, formulas, results. Not: families that others should extend. Source: [JEP 409](https://openjdk.org/jeps/409).

### Generics · `pl-java-generics`

Before: a list held anything, so each read needed a cast, and a wrong item was found only when the program ran. Generics
came in 2004. Sources: Oracle's [generics tutorial](https://docs.oracle.com/javase/tutorial/extra/generics/intro.html),
[why erasure](https://openjdk.org/projects/valhalla/design-notes/in-defense-of-erasure).

- **type-parameter** · Scene: a jar labelled "sugar" warns you before the salt goes in. Idea: the label is checked while
  compiling. Terms: type parameter, cast. Worked: a `Pair<A, B>` for a name and a mark. Use: containers and helpers. Not: a
  class that works for one type only.
- **bounds** · Scene: a race is open to anyone, if they can run. Idea: any type, as long as it can do this. Terms: bound.
  Worked: `largest` on words, then on dates. Use: when the method calls something on T. Not: a bound nobody uses.
- **wildcards** · Scene: a fruit basket and an apple basket: you may take fruit out of the apple basket, not put a pear in.
  Idea: reading and writing need different baskets. Terms: wildcard, producer, consumer. Worked: copy apples into the fruit
  basket. Use: parameters. Not: results.
- **erasure** · Scene: the labels help while packing, and are peeled off before the truck leaves. Idea: checked first, then
  forgotten. Terms: compile time, run time. Worked: the same class before and after rubbing out. Use: knowing why `new T()`
  fails. Not: `instanceof List<String>`.

### The JVM · `pl-java-jvm`

Before: a program was compiled for one kind of machine, and had to be built again for each other. Source: Gosling's white
paper, [The Java Language Environment](https://www.oracle.com/java/technologies/language-environment.html).

- **bytecode** · Scene: sheet music: written once, played on any piano. Idea: javac writes for a machine that each computer
  imitates. Terms: compiler, bytecode, stack. Worked: `(2 + 3) * 4` on the stack. Use: one file for all systems; other
  languages use it too. Not: something you write by hand.
- **jit** · Scene: a cook reads a recipe the first time, and knows it by heart after the tenth. Idea: what runs often becomes
  machine code. Terms: interpret, machine code, hot. Worked: calls of one method up to the limit, then after it. Use: servers
  that run for days. Not: judging speed by the first second.
- **garbage** · Scene: clearing a room: whatever no one can reach from the door goes. Idea: don't look for rubbish, mark what is
  alive. Terms: heap, root, reachable. Worked: a list lets go of two items; one is still held elsewhere. Use: automatic, all
  the time. Not: files and connections. History: McCarthy chose it for [Lisp](https://www-formal.stanford.edu/jmc/history/lisp/node3.html), whose building began in 1958.
- **generations** · Scene: a desk tray emptied each evening, and a cupboard cleared once a year. Idea: most things are needed for a
  moment only. Terms: young, old. Worked: eight requests, one session that stays. Use: short-lived objects are fine. Not:
  saving objects for later "to be kind to the collector".

### Exceptions · `pl-java-exceptions`

Before: functions gave back −1 or null for trouble, and one forgotten check let the program go on with nonsense. Source: the
[Java Language Specification, chapter 11](https://docs.oracle.com/javase/specs/jls/se21/html/jls-11.html).

- **checked** · Scene: rain is nobody's fault, so you pack an umbrella; a hole in the shoe should have been mended. Idea:
  trouble from outside must be planned for, mistakes must be fixed. Terms: exception, checked, catch. Worked: read a number
  from a text that may be wrong. Use: input, files, network. Not: `catch (Exception e) {}`.
- **throws** · Scene: a shop assistant can't decide on a refund and passes it up until someone can. Idea: it climbs the open
  calls until a catch fits. Terms: throw, throws, call stack. Worked: a trace of three lines, read from the top. Use: catch
  where you can do something. Not: catching only to throw the same again. True story: an unprotected conversion raised an
  error in both of [Ariane 5's](https://csapp.cs.cmu.edu/2e/docs/ariane5rep.html) guidance units, and nothing dealt with it.
- **resources** · Scene: a fridge door that shuts by itself. Idea: opened in the brackets, closed at the end, whatever happens.
  Terms: resource, close. Worked: copy from one file to another, with a failure in the middle. Use: files, connections,
  locks on files. Not: something others still use.
- **finally** · Scene: after cooking, burnt or not, you turn off the gas. Idea: this part always runs. Terms: finally, cause.
  Worked: a wrapped error: read the outer message, then "Caused by". Use: putting things back. Not: `return` in finally.

### Threads · `pl-java-threads`

Before: one thing at a time, so one slow answer kept everybody waiting. Source: Oracle's guide to
[virtual threads](https://docs.oracle.com/en/java/javase/21/core/virtual-threads.html) and [JEP 444](https://openjdk.org/jeps/444).

- **pool** · Scene: three cooks, a rail of orders; nobody hires a cook for each order. Idea: hand in work, get a ticket for the
  result. Terms: thread, task, pool, future. Worked: three sums, two threads, who does what when. Use: heavy work on many
  cores. Not: tiny tasks.
- **race** · Scene: two people read "5 left" on the same shelf, and both write 4. Idea: read, add, write are three steps, and
  someone can slip in between. Terms: shared, race. Worked: one bad order and one good order of six moves. Use: spotting it in
  code. Not: "it passed the test". True story: in the
  [Therac-25](https://web.mit.edu/6.033/2004/wwwdocs/papers/Therac_2.html), a radiation machine, two tasks shared data, and a fast change by the operator went unseen.
- **lock** · Scene: one key for the only bathroom. Idea: it protects only if everybody uses the same key. Terms: lock,
  synchronized, atomic. Worked: two withdrawals with the check inside the lock. Use: short steps on shared data. Not:
  slow work while holding the key.
- **virtual** · Scene: a waiter serves twenty tables, because tables mostly wait. Idea: waiting should cost nothing. Terms: blocking,
  virtual thread, carrier. Worked: 5 web calls of one second on one carrier. Use: many tasks that wait. Not: heavy
  computing; they add no cores.

## New pictures

Each `start` carries a picture. Twelve ideas need a drawing of their own, because the page's animation does not show the
scene: the notice board and the photo, the cloakroom, the talent show, the whiteboard, the two remotes, the form with a gap,
the jar labels, the cook who learns, the room to clear, the refund that climbs, the shared shelf, the waiter. The others use a
still of what the page already draws.

## To check while writing

- Each fact with a source above is read again at its source before it goes on a page.
- Every worked example runs in Java 21, and its output is recorded.
