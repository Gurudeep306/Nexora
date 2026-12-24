import type { AtlasLanguage } from '@/pages/learn-ink/languages/atlas'

const clojure: AtlasLanguage = {
  ready: true,
  version: 'Clojure 1.12',
  line: `A Lisp on Java's machine: data that never changes, and brackets everywhere.`,
  about: {
    why: 'Rich Hickey wanted a Lisp for functional programming, on a platform people already used, and made for many threads. He found none.',
    use: `Business systems on Java's machine, such as those of the Brazilian bank Nubank.`,
    not: 'Tiny command-line tools, because it starts slowly, and teams that want types checked before the program runs.',
  },
  docs: [
    { label: 'Clojure reference', href: 'https://clojure.org/reference/reader' },
    { label: 'Clojure API', href: 'https://clojure.github.io/clojure/' },
    { label: 'Clojure style guide', href: 'https://guide.clojure.style/' },
    { label: 'Where Clojure came from', href: 'https://clojure.org/about/rationale' },
  ],
  stops: {
    'pl-arrays': {
      note: 'The everyday list is a vector: `[3 1 4]`, no commas needed. `conj` gives a new, longer one.',
      code: `(def nums [3 1 4])
(def more (conj nums 5))

(println more)
(println (nums 0) (last nums))
(println (get nums 99))
(println (count more))
(println (subvec more 1 3))
(println (assoc nums 0 10))`,
      out: `[3 1 4 5]
3 4
nil
4
[1 4]
[10 1 4]`,
    },
    'pl-grids': {
      note: 'A vector of vectors. `get-in` and `assoc-in` take the row and the column as a path.',
      code: `(def grid (vec (repeat 2 (vec (repeat 3 0)))))
(def changed (assoc-in grid [0 1] 5))

(doseq [row changed]
  (println row))
(println (get-in changed [0 1]))
(println grid)`,
      out: `[0 5 0]
[0 0 0]
5
[[0 0 0] [0 0 0]]`,
    },
    'pl-strings': {
      note: 'The text functions live in `clojure.string`. To cut or join plain text there are `subs` and `str`.',
      code: `(require '[clojure.string :as str])

(def s "red,green,blue")
(println (str/split s #","))
(println (str/upper-case s))
(println (str/replace s "red" "pink"))
(println (str/includes? s "blue"))
(println (subs s 4 9))
(println (str/join "-" ["a" "b"]))`,
      out: `[red green blue]
RED,GREEN,BLUE
pink,green,blue
true
green
a-b`,
    },
    'pl-maps-sets': {
      note: 'A map is written `{:tea 10}`. A keyword such as `:tea` looks itself up in it.',
      code: `(def counts (frequencies ["tea" "milk" "tea"]))
(println (counts "tea"))
(println (get counts "sugar" 0))

(def prices {:tea 10 :bus 25})
(println (:tea prices))
(println (count (assoc prices :milk 30)))

(println (contains? #{1 2 3} 2))
(println (count (set [1 2 2 3])))`,
      out: `2
0
10
3
true
3`,
    },
    'pl-iteration': {
      note: '`->>` hands a value on from step to step, so a chain reads from top to bottom.',
      code: `(println (->> [1 2 3 4]
              (filter even?)
              (map #(* % %))
              (reduce +)))

(println (reduce * 1 [1 2 3 4]))
(println (for [x [1 2] y [:a :b]] [x y]))
(println (map-indexed vector ["a" "b"]))`,
      out: `20
24
([1 :a] [1 :b] [2 :a] [2 :b])
([0 a] [1 b])`,
    },
    'pl-conditions': {
      note: 'The sign comes first and takes many values: `(<= 13 age 19)`. Only `false` and `nil` count as false.',
      code: `(def age 16)
(println (<= 13 age 19))
(println (and (> age 10) (not= age 18)))
(println (not (= age 16)))
(println (if 0 "0 is true" "0 is false"))
(println (or nil "nobody"))`,
      out: `true
true
false
0 is true
nobody`,
    },
    'pl-if': {
      note: '`if` gives back a value: first the yes, then the no. `cond` is the long chain.',
      code: `(def marks 72)
(println (if (>= marks 40) "pass" "fail"))

(println (cond
           (>= marks 90) "A"
           (>= marks 60) "B"
           :else "C"))

(println (case "tue"
           ("sat" "sun") "weekend"
           "workday"))`,
      out: `pass
B
workday`,
    },
    'pl-loops': {
      note: '`doseq` goes through items. `loop` starts names off, and `recur` jumps back with new values.',
      code: `(doseq [i (range 1 4)]
  (println i))

(doseq [n [1 2 3 4 5]
        :when (odd? n)
        :while (< n 4)]
  (println "n =" n))

(loop [n 20]
  (if (> n 3)
    (recur (quot n 2))
    (println n)))`,
      out: `1
2
3
n = 1
n = 3
2`,
    },
    'pl-patterns': {
      note: '`repeat` gives the same thing many times; `apply str` makes one text of it.',
      code: `(doseq [row (range 1 5)]
  (println (apply str (repeat row "*"))))

(doseq [row (range 1 4)]
  (println (apply str (interpose " " (range 1 (inc row))))))`,
      out: `*
**
***
****
1
1 2
1 2 3`,
    },
    'pl-debugging': {
      note: `Read the kind of error and the place first. Messages are Java's: a \`String\` can't be a \`Number\`.`,
      code: `(defn total [prices]
  (reduce + prices))

(println (total [10 20]))
(println (total [10 "20"]))`,
      out: '30',
      err: `Execution error (ClassCastException) at user/total (main.clj:2).
class java.lang.String cannot be cast to class java.lang.Number (java.lang.String and java.lang.Number are in module java.base of loader 'bootstrap')

Full report at:
…`,
    },
    'pl-errors': {
      note: '`ex-info` makes an error that carries a map of data; `ex-data` gets the map back.',
      code: `(defn read-age [text]
  (or (parse-long text)
      (throw (ex-info "not a number" {:text text}))))

(doseq [text ["20" "abc"]]
  (try
    (println (read-age text))
    (catch Exception e
      (println "Problem:" (ex-message e) (ex-data e)))
    (finally
      (println "checked" text))))`,
      out: `20
checked 20
Problem: not a number {:text abc}
checked abc`,
    },
    'pl-files': {
      note: '`spit` writes a whole file and `slurp` reads one. `with-open` closes what it opened.',
      code: `(require '[clojure.java.io :as io]
         '[clojure.string :as str])

(spit "notes.txt" "first line\\n")
(spit "notes.txt" "second line\\n" :append true)

(with-open [file (io/reader "notes.txt")]
  (doseq [line (line-seq file)]
    (println (str/upper-case line))))

(io/delete-file "notes.txt")
(println (.exists (io/file "notes.txt")))`,
      out: `FIRST LINE
SECOND LINE
false`,
    },
    'pl-functions': {
      note: '`defn` names a function, the arguments stand in `[ ]`. One name can have a version per number of them.',
      code: `(defn area
  ([side] (area side side))
  ([width height] (* width height)))

(defn min-max [nums]
  [(apply min nums) (apply max nums)])

(println (area 3 4))
(println (area 5))

(let [[low high] (min-max [4 9 2])]
  (println low "to" high))`,
      out: `12
25
2 to 9`,
    },
    'pl-scope': {
      note: 'A name made by `let` ends with the bracket that closes the `let`. It only hides an outer one.',
      code: `(def total 10)

(defn change []
  (let [total 99
        total (inc total)]
    total))

(println (change))
(println total)`,
      out: `100
10`,
    },
    'pl-passing': {
      note: `Lists, vectors and maps can't change, so a function can't touch yours. An \`atom\` is shared.`,
      code: `(defn add-item [items] (conj items 4))
(defn add-to-box [box] (swap! box conj 4))

(def numbers [1 2 3])
(println (add-item numbers))
(println numbers)

(def box (atom [1 2 3]))
(add-to-box box)
(println @box)`,
      out: `[1 2 3 4]
[1 2 3]
[1 2 3 4]`,
    },
    'pl-recursion': {
      note: `Java's machine has a limited stack, so long repeats use \`recur\`, which takes no new place on it.`,
      code: `(defn factorial [n]
  (if (<= n 1)
    1
    (*' n (factorial (dec n)))))

(println (factorial 5))
(println (factorial 25))

(defn count-down [n]
  (if (zero? n) "done" (recur (dec n))))
(println (count-down 100000))`,
      out: `120
15511210043330985984000000N
done`,
    },
    'pl-closures': {
      note: '`fn` makes a function without a name, and `#(* % 2)` is the short way to write one.',
      code: `(defn counter []
  (let [n (atom 0)]
    (fn [] (swap! n inc))))

(def tick (counter))
(tick)
(tick)
(println (tick))

(def twice #(* % 2))
(println ((comp inc twice) 5))`,
      out: `3
11`,
    },
    'pl-memory': {
      note: 'A "changed" vector shares most of its parts with the old one, so a new version costs little.',
      code: `(def a [1 2 3])
(def b a)
(def c (vec (map identity a)))

(println (identical? a b))
(println (identical? a c))
(println (= a c))

(def longer (conj a 4))
(println a longer)`,
      out: `true
false
true
[1 2 3] [1 2 3 4]`,
    },
    'pl-structs': {
      note: 'Most programs use a plain map as a record, with keywords as field names and as enum values.',
      code: `(def asha {:name "Asha" :level :beginner})
(def later (assoc asha :level :expert :years 5))

(println (:name later) (:level later))
(println (:level asha))
(println (update later :years inc))

(let [{:keys [name years]} later]
  (println name years))

(defrecord Point [x y])
(println (= (->Point 1 2) (->Point 1 2)))`,
      out: `Asha :expert
:beginner
{:name Asha, :level :expert, :years 6}
Asha 5
true`,
    },
    'pl-modules': {
      note: 'A file is a namespace. `:require` brings it in, with a short name after `:as`.',
      code: `(ns main
  (:require [greeting :as g]
            [clojure.set :as set]))

(println (g/hello "Asha"))
(println (set/union #{1} #{2}))`,
      files: [{ name: 'greeting.clj', code: `(ns greeting)

(def ^:private word "Hello")

(defn hello [person]
  (str word ", " person "!"))` }],
      out: `Hello, Asha!
#{1 2}`,
    },
    'pl-testing': {
      note: '`clojure.test` comes with the language. `is` checks one thing; `deftest` names a group.',
      code: `(require '[clojure.test :refer [deftest is run-tests]])

(defn leap? [year]
  (or (and (zero? (mod year 4)) (pos? (mod year 100)))
      (zero? (mod year 400))))

(deftest every-fourth-year
  (is (leap? 2028)))

(deftest centuries
  (is (not (leap? 1900)))
  (is (leap? 2000)))

(run-tests)`,
      out: `Testing user

Ran 2 tests containing 3 assertions.
0 failures, 0 errors.`,
    },
    'pl-projects': {
      note: 'An expense list: `line-seq` gives the lines, and a map of totals grows with `update`.',
      code: `(require '[clojure.string :as str])

(defn parse [line]
  (let [[item price] (str/split line #" ")]
    [item (parse-long price)]))

(defn add [totals [item price]]
  (update totals item (fnil + 0) price))

(let [lines (line-seq (java.io.BufferedReader. *in*))
      totals (reduce add {} (map parse lines))]
  (doseq [[item sum] (sort-by val > totals)]
    (println (format "%-6s %4d" item sum)))
  (println "Total:" (reduce + (vals totals))))`,
      in: `tea 10
bus 25
tea 20`,
      out: `tea      30
bus      25
Total: 55`,
    },
    'pl-next-language': {
      note: `The trap: \`map\` is lazy. Its work isn't done until someone needs the result.`,
      code: `(defn check [n]
  (println "checking" n)
  n)

(def results (map check [1 2]))
(println "nothing checked yet")
(println (reduce + results))

(run! check [3])`,
      out: `nothing checked yet
checking 1
checking 2
3
checking 3`,
    },
    'pl-first-program': {
      note: 'Everything is a list in brackets: first what to do, then what to do it with.',
      code: '(println "Hello, Nexora!")',
      out: 'Hello, Nexora!',
    },
    'pl-variables': {
      note: '`def` names a value for the whole file, `let` for a few lines. What must change sits in an `atom`.',
      code: `(def person "Asha")
(def age (atom 19))

(swap! age + 1)
(println person "is" @age)

(let [next-age (inc @age)]
  (println next-age)
  (println (class next-age)))`,
      out: `Asha is 20
21
java.lang.Long`,
    },
    'pl-numbers': {
      note: `\`/\` keeps an exact fraction. Too large for 64 bits is an error, unless you use \`*'\` or an \`N\`.`,
      code: `(println (/ 7 2))
(println (quot 7 2))
(println (/ 7 2.0))
(println (mod -7 3) (rem -7 3))
(println (reduce *' (repeat 100 2)))
(println (+ 0.1 0.2))`,
      out: `7/2
3
3.5
2 -1
1267650600228229401496703205376N
0.30000000000000004`,
    },
    'pl-bits': {
      note: 'The names are words: `bit-and`, `bit-or`, `bit-xor`, `bit-shift-left`.',
      code: `(def a 2r110)
(def b 2r011)
(defn show [n] (println (Long/toBinaryString n)))

(show (bit-and a b))
(show (bit-or a b))
(show (bit-xor a b))
(println (bit-shift-left 1 4))`,
      out: `10
111
101
16`,
    },
    'pl-text': {
      note: `Text is Java's text: \`count\` counts UTF-16 pieces. One character is written \`\\\\A\`.`,
      code: `(def word "नदी")
(println (count word))
(println (count (.getBytes word "UTF-8")))
(println (int \\A))
(println (char 98))
(println (first "Clojure"))
(println (str "Clo" "jure"))`,
      out: `3
9
65
b
C
Clojure`,
    },
    'pl-input-output': {
      note: `\`read-line\` gives text. \`parse-long\` makes a number of it, or \`nil\` if it can't.`,
      code: `(require '[clojure.string :as str])

(let [person (read-line)
      nums (map parse-long (str/split (read-line) #" "))]
  (println (str "Hello, " person "!"))
  (println "Sum:" (apply + nums))
  (println (format "%.2f" (/ (first nums) 2.0))))`,
      in: `Asha
3 4`,
      out: `Hello, Asha!
Sum: 7
1.50`,
    },
  },
}
export default clojure
