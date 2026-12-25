# Part 11: a source for each use and fact in the ten steps

Written 2026-12-24, one line per page. How they were checked:

- **By running it in Java 21**: what the mistakes say you will see (each exception, each line that does not compile), and
  what the library does in the `use` blocks.
- **By opening the page**: `ArrayDeque`, `LinkedHashMap`, `List`, `Lock`, `Optional`, `Stack`, `ThreadPoolExecutor`,
  `Timer`, JEP 254, the guides to virtual threads, garbage collection and HotSpot performance, the Kotlin FAQ and Lucene.
  The history (Bloch, McCarthy, Ariane 5, Therac-25, Cloudflare, erasure) was read for the plan, `11-ten-steps.md`.
- **Linked, but not opened again**: the other API and language pages. The reviewer may want to start there.

**collections**

- family, the opening (Java began in 1991, for consumer devices with different processors): [The Prehistory of Java](https://ibiblio.org/java/slides/hope/02.html), read on 2026-12-25
- family: [Files](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/nio/file/Files.html), [System getenv](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/System.html#getenv()), [ZoneId](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/time/ZoneId.html)
- interface: [Collections sort](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Collections.html#sort(java.util.List)), [ProcessBuilder](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/ProcessBuilder.html), [ArrayList](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/ArrayList.html)
- boxes: [Integer getInteger](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Integer.html#getInteger(java.lang.String)), [Map](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Map.html), [docs.oracle.com autoboxing](https://docs.oracle.com/javase/1.5.0/docs/guide/language/autoboxing.html)
- read-only: [System getenv](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/System.html#getenv()), [List](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/List.html)

**lists**

- arraylist: [ArrayList](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/ArrayList.html), [ArrayDeque](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/ArrayDeque.html)
- linkedlist: [LinkedHashMap](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/LinkedHashMap.html), [LinkedList](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/LinkedList.html), [ArrayDeque](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/ArrayDeque.html)
- removing: [Collection removeIf](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Collection.html#removeIf(java.util.function.Predicate)), [HashMap values](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/HashMap.html#values()), [ConcurrentModificationException](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/ConcurrentModificationException.html)
- sublist: [List subList](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/List.html#subList(int,int))

**maps**

- hashmap: [HashMap](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/HashMap.html), [System getenv](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/System.html#getenv()), [docs.oracle.com HttpHeaders](https://docs.oracle.com/en/java/javase/21/docs/api/java.net.http/java/net/http/HttpHeaders.html)
- equals-hashcode: [Object hashCode](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Object.html#hashCode()), [List](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/List.html), [Map](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Map.html)
- update: [Map](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Map.html)
- order: [LinkedHashMap](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/LinkedHashMap.html), [TreeMap](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/TreeMap.html)
- treemap: [NavigableMap](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/NavigableMap.html), [TreeMap](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/TreeMap.html)

**queues**

- arraydeque: [ArrayDeque](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/ArrayDeque.html), [ThreadPoolExecutor](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/ThreadPoolExecutor.html)
- stack-queue: [Stack](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Stack.html), [Deque](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Deque.html), [docs.oracle.com jvms-2](https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-2.html#jvms-2.5.2)
- priorityqueue: [Timer](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Timer.html), [PriorityQueue](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/PriorityQueue.html)
- top-k: [PriorityQueue](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/PriorityQueue.html), [lucene.apache.org TopDocsCollector](https://lucene.apache.org/core/9_1_0/core/org/apache/lucene/search/TopDocsCollector.html)

**sorting**

- comparable: [Comparable](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Comparable.html), [LocalDate](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/time/LocalDate.html), [BigDecimal](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/math/BigDecimal.html), [TreeMap](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/TreeMap.html)
- comparator: [Comparator](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Comparator.html), [String CASE_INSENSITIVE_ORDER](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/String.html#CASE_INSENSITIVE_ORDER)
- stable: [List sort](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/List.html#sort(java.util.Comparator)), [PriorityQueue](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/PriorityQueue.html), [Arrays](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Arrays.html)
- traps: [Integer compare](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Integer.html#compare(int,int)), [BigDecimal](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/math/BigDecimal.html), [research.google ](https://research.google/blog/extra-extra-read-all-about-it-nearly-all-binary-searches-and-mergesorts-are-broken/)

**streams**

- collect: [Collectors](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Collectors.html), [Stream toList](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Stream.html#toList())
- one-pass: [package-summary](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/package-summary.html), [Files lines](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/nio/file/Files.html#lines(java.nio.file.Path))
- flat-map: [Stream flatMap](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Stream.html#flatMap(java.util.function.Function))
- optional: [Optional](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Optional.html), [Stream findFirst](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Stream.html#findFirst()), [infoq.com ](https://www.infoq.com/presentations/Null-References-The-Billion-Dollar-Mistake-Tony-Hoare/)

**text**

- pool: [String](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/String.html), [String intern](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/String.html#intern())
- builder: [StringBuilder](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/StringBuilder.html), [String join](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/String.html#join(java.lang.CharSequence,java.lang.CharSequence...))
- format: [Formatter](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Formatter.html)
- regex: [Pattern](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/regex/Pattern.html), [Matcher](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/regex/Matcher.html), [blog.cloudflare.com ](https://blog.cloudflare.com/details-of-the-cloudflare-outage-on-july-2-2019/)

**classes**

- objects: [Object toString](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Object.html#toString()), [StringBuilder](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/StringBuilder.html), [amturing.acm.org dahl_6917600](https://amturing.acm.org/award_winners/dahl_6917600.cfm)
- constructors: [ArrayList <init>](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/ArrayList.html#%3Cinit%3E(int)), [docs.oracle.com jls-12](https://docs.oracle.com/javase/specs/jls/se21/html/jls-12.html#jls-12.5)
- private: [openjdk.org 254](https://openjdk.org/jeps/254), [docs.oracle.com jls-6](https://docs.oracle.com/javase/specs/jls/se21/html/jls-6.html#jls-6.6)
- static: [Math](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Math.html), [Integer](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Integer.html)

**inheritance**

- extends: [NumberFormatException](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/NumberFormatException.html), [LinkedHashMap](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/LinkedHashMap.html), [Stack](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Stack.html), [awards.acm.org nygaard_5916220](https://awards.acm.org/award_winners/nygaard_5916220)
- dispatch: [PrintStream println](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/io/PrintStream.html#println(java.lang.Object)), [docs.oracle.com jls-15](https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.12.4)
- overload: [PrintStream](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/io/PrintStream.html), [Override](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Override.html), [StringBuilder](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/StringBuilder.html)
- instanceof: [Object equals](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Object.html#equals(java.lang.Object)), [openjdk.org 394](https://openjdk.org/jeps/394)

**interfaces**

- interface: [Iterable](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Iterable.html), [docs.oracle.com createinterface](https://docs.oracle.com/javase/tutorial/java/IandI/createinterface.html)
- default: [List sort](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/List.html#sort(java.util.Comparator)), [Comparator reversed](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Comparator.html#reversed()), [docs.oracle.com nogrow](https://docs.oracle.com/javase/tutorial/java/IandI/nogrow.html)
- abstract: [AbstractList](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/AbstractList.html)
- functional: [package-summary](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/function/package-summary.html), [Thread](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Thread.html), [Collection removeIf](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Collection.html#removeIf(java.util.function.Predicate))

**records**

- record: [Record](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Record.html), [openjdk.org 395](https://openjdk.org/jeps/395)
- compact: [Record](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Record.html), [List copyOf](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/List.html#copyOf(java.util.Collection))
- enum: [Enum](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Enum.html), [DayOfWeek](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/time/DayOfWeek.html)
- sealed: [openjdk.org 409](https://openjdk.org/jeps/409), [openjdk.org 441](https://openjdk.org/jeps/441)

**generics**

- type-parameter: [Collections](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Collections.html), [docs.oracle.com intro](https://docs.oracle.com/javase/tutorial/extra/generics/intro.html)
- bounds: [Collections](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Collections.html), [Number](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Number.html)
- wildcards: [List addAll](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/List.html#addAll(java.util.Collection)), [Collections copy](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Collections.html#copy(java.util.List,java.util.List))
- erasure: [Class isInstance](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Class.html#isInstance(java.lang.Object)), [openjdk.org in-defense-of-erasure](https://openjdk.org/projects/valhalla/design-notes/in-defense-of-erasure), [docs.oracle.com nonReifiableVarargsType](https://docs.oracle.com/javase/tutorial/java/generics/nonReifiableVarargsType.html)

**jvm**

- bytecode: [UnsupportedClassVersionError](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/UnsupportedClassVersionError.html), [docs.oracle.com jvms-4](https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-4.html), [kotlinlang.org faq](https://kotlinlang.org/docs/faq.html), [docs.oracle.com javac](https://docs.oracle.com/en/java/javase/21/docs/specs/man/javac.html)
- jit: [System nanoTime](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/System.html#nanoTime()), [docs.oracle.com java-hotspot-virtual-machine-performance](https://docs.oracle.com/en/java/javase/21/vm/java-hotspot-virtual-machine-performance-enhancements.html), [github.com jmh](https://github.com/openjdk/jmh)
- garbage: [System gc](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/System.html#gc()), [www-formal.stanford.edu node3](https://www-formal.stanford.edu/jmc/history/lisp/node3.html), [docs.oracle.com hotspot-virtual-machine-garbage-collecti](https://docs.oracle.com/en/java/javase/21/gctuning/hotspot-virtual-machine-garbage-collection-tuning-guide.pdf)
- generations: [OutOfMemoryError](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/OutOfMemoryError.html), [docs.oracle.com hotspot-virtual-machine-garbage-collecti](https://docs.oracle.com/en/java/javase/21/gctuning/hotspot-virtual-machine-garbage-collection-tuning-guide.pdf)

**exceptions**

- checked: [IOException](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/io/IOException.html), [Integer parseInt](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Integer.html#parseInt(java.lang.String)), [docs.oracle.com jls-11](https://docs.oracle.com/javase/specs/jls/se21/html/jls-11.html)
- throws: [Throwable](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Throwable.html), [csapp.cs.cmu.edu ariane5rep](https://csapp.cs.cmu.edu/2e/docs/ariane5rep.html)
- resources: [AutoCloseable](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/AutoCloseable.html), [Files lines](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/nio/file/Files.html#lines(java.nio.file.Path)), [Throwable getSuppressed](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Throwable.html#getSuppressed())
- finally: [Lock](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/locks/Lock.html), [Throwable](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Throwable.html)

**threads**

- pool: [ExecutorService](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/ExecutorService.html), [Future](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/Future.html), [Thread](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Thread.html)
- race: [AtomicInteger](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/atomic/AtomicInteger.html), [web.mit.edu Therac_2](https://web.mit.edu/6.033/2004/wwwdocs/papers/Therac_2.html), [docs.oracle.com interfere](https://docs.oracle.com/javase/tutorial/essential/concurrency/interfere.html)
- lock: [AtomicInteger](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/atomic/AtomicInteger.html), [ConcurrentHashMap](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/ConcurrentHashMap.html), [docs.oracle.com deadlock](https://docs.oracle.com/javase/tutorial/essential/concurrency/deadlock.html)
- virtual: [Thread](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Thread.html), [Semaphore](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/Semaphore.html), [openjdk.org 444](https://openjdk.org/jeps/444), [docs.oracle.com virtual-threads](https://docs.oracle.com/en/java/javase/21/core/virtual-threads.html)
