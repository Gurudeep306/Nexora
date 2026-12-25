import type { AtlasLanguage } from '@/pages/learn-ink/languages/atlas'

const scheme: AtlasLanguage = {
  ready: true,
  version: 'Guile 3.0',
  line: 'A small, clean Lisp: a few rules that fit together. These programs use Guile.',
  about: {
    why: 'First described at MIT in 1975. The idea: take away what is weak instead of adding features, until a few rules are enough.',
    use: 'Teaching, and scripts inside other programs: Guile drives the package manager Guix and the music writer LilyPond.',
    not: `Large programs that need many ready libraries. Each Scheme has its own, and they often don't fit another one.`,
  },
  docs: [
    { label: 'Guile reference manual', href: 'https://www.gnu.org/software/guile/manual/html_node/index.html' },
    { label: 'The R7RS standard', href: 'https://small.r7rs.org/' },
    { label: 'Where Scheme came from', href: 'https://people.csail.mit.edu/jaffer/r3rs_2.html' },
    { label: 'Where Guile came from', href: 'https://www.gnu.org/software/guile/manual/html_node/History.html' },
  ],
  stops: {
    'pl-arrays': {
      note: 'The everyday collection is a linked list. A vector, `#(3 1 4)`, has a fixed size and quick access.',
      code: `(define nums '(3 1 4))
(define more (cons 9 nums))
(format #t "~a\\n" more)
(format #t "~a ~a\\n" (car more) (cdr more))
(format #t "~a ~a\\n" (list-ref nums 2) (length more))

(define v (vector 3 1 4))
(vector-set! v 0 10)
(format #t "~a ~a\\n" v (vector-ref v 2))`,
      out: `(9 3 1 4)
9 (3 1 4)
4 4
#(10 1 4) 4`,
    },
    'pl-grids': {
      note: 'Guile has real grids: `make-array` takes the start value, then the rows and the columns.',
      code: `(define grid (make-array 0 2 3))
(array-set! grid 5 0 1)

(format #t "~a\\n" (array->list grid))
(format #t "~a\\n" (array-ref grid 0 1))
(format #t "~a\\n" (array-dimensions grid))`,
      out: `((0 5 0) (0 0 0))
5
(2 3)`,
    },
    'pl-strings': {
      note: 'Most names begin with `string-`; `substring` cuts a piece out. `string-append` joins and gives a new string.',
      code: `(define s "red,green,blue")
(define (show x) (display x) (newline))

(show (string-split s #\\,))
(show (substring s 4 9))
(show (string-upcase s))
(show (string-append "a" "-" "b"))
(show (string-join '("a" "b" "c") "-"))
(show (string-contains s "green"))
(show (string-contains s "pink"))`,
      out: `(red green blue)
green
RED,GREEN,BLUE
a-b
a-b-c
4
#f`,
    },
    'pl-maps-sets': {
      note: `Guile's hash table is the usual map. There is no set: use a table whose values are all \`#t\`.`,
      code: `(define counts (make-hash-table))

(for-each
 (lambda (w)
   (hash-set! counts w (+ 1 (hash-ref counts w 0))))
 '("tea" "milk" "tea"))

(format #t "~a\\n" (hash-ref counts "tea"))
(format #t "~a\\n" (hash-ref counts "sugar"))

(define prices '((tea . 10) (bus . 25)))
(format #t "~a\\n" (assq-ref prices 'bus))`,
      out: `2
#f
25`,
    },
    'pl-iteration': {
      note: '`map` and `filter` as everywhere. `fold` comes from a library called SRFI 1.',
      code: `(use-modules (srfi srfi-1))
(define nums '(1 2 3 4))

(define squares
  (map (lambda (n) (* n n)) (filter even? nums)))

(format #t "~a ~a\\n" squares (apply + squares))
(format #t "~a\\n" (fold * 1 nums))
(for-each (lambda (i x) (format #t "~a ~a\\n" i x))
          (iota 2)
          '("a" "b"))`,
      out: `(4 16) 20
24
0 a
1 b`,
    },
    'pl-conditions': {
      note: '`=` is for numbers, `equal?` for anything. Only `#f` counts as false: 0 and "" count as true.',
      code: `(define age 16)
(define (show x) (display x) (newline))

(show (<= 13 age 19))
(show (and (> age 10) (not (= age 18))))
(show (equal? "tea" "tea"))
(show (if 0 "0 is true" "0 is false"))
(show (or #f "nobody"))`,
      out: `#t
#t
#t
0 is true
nobody`,
    },
    'pl-if': {
      note: '`if` gives back a value: first the yes, then the no. `cond` is the long chain.',
      code: `(define marks 72)
(define (show x) (display x) (newline))

(show (if (>= marks 40) "pass" "fail"))

(show (cond ((>= marks 90) "A")
            ((>= marks 60) "B")
            (else "C")))

(show (case 6
        ((6 7) "weekend")
        (else "workday")))`,
      out: `pass
B
weekend`,
    },
    'pl-loops': {
      note: 'There is no loop to learn: a named `let` is a function that calls itself. `do` is there, but rare.',
      code: `(let loop ((i 1))
  (when (<= i 3)
    (format #t "~a\\n" i)
    (loop (+ i 1))))

(for-each (lambda (n) (format #t "n = ~a\\n" n))
          '(1 3))

(define (halve n)
  (if (> n 3) (halve (quotient n 2)) n))
(format #t "~a\\n" (halve 20))`,
      out: `1
2
3
n = 1
n = 3
2`,
    },
    'pl-patterns': {
      note: '`make-string` repeats a character. `iota` makes the numbers to go through.',
      code: `(for-each
 (lambda (row) (format #t "~a\\n" (make-string row #\\*)))
 (iota 4 1))

(for-each
 (lambda (row)
   (for-each (lambda (col) (format #t "~a " col))
             (iota row 1))
   (newline))
 (iota 3 1))`,
      out: `*
**
***
****
1 
1 2 
1 2 3 `,
    },
    'pl-debugging': {
      note: 'The last line says it: `+` was given the wrong type, and argument 2 was "20".',
      code: `(define (total prices)
  (apply + prices))

(format #t "~a\\n" (total '(10 20)))
(format #t "~a\\n" (total '(10 "20")))`,
      out: '30',
      err: `Backtrace:
           2 (primitive-load "main.scm")
In ice-9/eval.scm:
   202:51  1 (_ #f)
In unknown file:
           0 (+ 10 "20")

ERROR: In procedure +:
In procedure +: Wrong type argument in position 2: "20"`,
    },
    'pl-errors': {
      note: '`raise` can throw any value. `guard` catches it and looks at it like a `cond`.',
      code: `(use-modules (srfi srfi-34))

(define (read-age text)
  (or (string->number text)
      (raise (list 'not-a-number text))))

(for-each
 (lambda (text)
   (guard (e ((pair? e) (format #t "Problem: ~a\\n" e)))
     (format #t "~a\\n" (read-age text))))
 '("20" "abc"))`,
      out: `20
Problem: (not-a-number abc)`,
    },
    'pl-files': {
      note: '`call-with-output-file` opens a file, hands it to your function and closes it after.',
      code: `(use-modules (ice-9 rdelim))

(call-with-output-file "notes.txt"
  (lambda (out)
    (display "first line\\nsecond line\\n" out)))

(call-with-input-file "notes.txt"
  (lambda (in)
    (let loop ((line (read-line in)))
      (unless (eof-object? line)
        (format #t "~a\\n" (string-upcase line))
        (loop (read-line in))))))

(delete-file "notes.txt")
(format #t "~a\\n" (file-exists? "notes.txt"))`,
      out: `FIRST LINE
SECOND LINE
#f`,
    },
    'pl-functions': {
      note: '`define` makes functions too. The last value is the answer; a dot collects the rest in a list.',
      code: `(define (area width height) (* width height))

(define (total first . rest)
  (apply + first rest))

(define (in-order a b)
  (values (min a b) (max a b)))

(format #t "~a\\n" (area 3 4))
(format #t "~a\\n" (total 1 2 3))

(call-with-values (lambda () (in-order 9 2))
  (lambda (low high) (format #t "~a to ~a\\n" low high)))`,
      out: `12
6
2 to 9`,
    },
    'pl-scope': {
      note: '`let` makes a new name for the lines inside it. `set!` changes the nearest name there is.',
      code: `(define total 10)

(define (hide)
  (let ((total 99))
    (+ total 1)))

(define (change)
  (set! total (+ total 5)))

(format #t "~a ~a\\n" (hide) total)
(change)
(format #t "~a\\n" total)`,
      out: `100 10
15`,
    },
    'pl-passing': {
      note: 'A function gets the same list, not a copy. `cons` leaves yours alone; `set-car!` changes it.',
      code: `(define (add-item items) (cons 0 items))
(define (change-first! items) (set-car! items 99))

(define numbers (list 1 2 3))
(format #t "~a\\n" (add-item numbers))
(format #t "~a\\n" numbers)

(change-first! numbers)
(format #t "~a\\n" numbers)`,
      out: `(0 1 2 3)
(1 2 3)
(99 2 3)`,
    },
    'pl-recursion': {
      note: 'A call that is the last step takes no room on the stack, however often it repeats.',
      code: `(define (factorial n)
  (if (<= n 1)
      1
      (* n (factorial (- n 1)))))

(define (count-down n)
  (if (= n 0) "done" (count-down (- n 1))))

(format #t "~a\\n" (factorial 5))
(format #t "~a\\n" (factorial 25))
(format #t "~a\\n" (count-down 1000000))`,
      out: `120
15511210043330985984000000
done`,
    },
    'pl-closures': {
      note: '`lambda` makes a function without a name. It keeps the variables around it alive.',
      code: `(define (make-counter)
  (let ((count 0))
    (lambda ()
      (set! count (+ count 1))
      count)))

(define tick (make-counter))
(tick)
(tick)
(format #t "~a\\n" (tick))

(define (twice f) (lambda (x) (f (f x))))
(format #t "~a\\n" ((twice (lambda (n) (* n 2))) 5))`,
      out: `3
20`,
    },
    'pl-memory': {
      note: '`eq?` asks if it is the same object, `equal?` if it has the same contents.',
      code: `(define a (list 1 2 3))
(define b a)
(define c (list-copy a))

(set-car! b 99)
(format #t "~a ~a\\n" a c)
(format #t "~a ~a\\n" (eq? a b) (eq? a c))
(format #t "~a\\n" (equal? (list 1 2) (list 1 2)))`,
      out: `(99 2 3) (1 2 3)
#t #f
#t`,
    },
    'pl-structs': {
      note: 'You name everything: how to make a record, how to test for it, how to read and change each field.',
      code: `(use-modules (srfi srfi-9))

(define-record-type student
  (make-student name level)
  student?
  (name student-name)
  (level student-level set-student-level!))

(define asha (make-student "Asha" 'beginner))
(set-student-level! asha 'expert)

(format #t "~a, ~a\\n" (student-name asha) (student-level asha))
(format #t "~a\\n" (eq? (student-level asha) 'expert))
(format #t "~a\\n" (student? 5))`,
      out: `Asha, expert
#t
#f`,
    },
    'pl-modules': {
      note: `Guile's way: a module names what others may use after \`#:export\`. \`use-modules\` brings it in.`,
      code: `(use-modules (greeting))

(display (hello "Asha"))
(newline)`,
      files: [{ name: 'greeting.scm', code: `(define-module (greeting)
  #:export (hello))

(define word "Hello")

(define (hello name)
  (string-append word ", " name "!"))` }],
      out: 'Hello, Asha!',
    },
    'pl-testing': {
      note: 'SRFI 64 is the test library that comes with Guile. It also writes its report to a file.',
      code: `(use-modules (srfi srfi-64))

(define (leap? year)
  (or (and (zero? (modulo year 4))
           (positive? (modulo year 100)))
      (zero? (modulo year 400))))

(test-begin "leap")
(test-assert "every fourth year" (leap? 2028))
(test-assert "not 1900" (not (leap? 1900)))
(test-equal "2000 is one" #t (leap? 2000))
(test-end "leap")`,
      out: `*** Entering test group: leap ***
* PASS: every fourth year
* PASS: not 1900
* PASS: 2000 is one
*** Leaving test group: leap ***
*** Test suite finished. ***
*** # of expected passes    : 3`,
    },
    'pl-projects': {
      note: 'An expense list: `read` takes the name as a symbol and the price as a number.',
      code: `(use-modules (ice-9 format) (srfi srfi-1))

(define totals (make-hash-table))

(let loop ((item (read)))
  (unless (eof-object? item)
    (let ((price (read)))
      (hashq-set! totals item
                  (+ price (hashq-ref totals item 0)))
      (loop (read)))))

(define rows
  (sort (hash-map->list cons totals)
        (lambda (a b) (> (cdr a) (cdr b)))))

(for-each
 (lambda (row) (format #t "~6a ~4d\\n" (car row) (cdr row)))
 rows)
(format #t "Total: ~a\\n" (fold + 0 (map cdr rows)))`,
      in: `tea 10
bus 25
tea 20`,
      out: `tea      30
bus      25
Total: 55`,
    },
    'pl-next-language': {
      note: 'The trap: brackets are never just for grouping. `(5)` means: call 5 as a function.',
      code: `(use-modules (srfi srfi-34))

(define five 5)
(format #t "~a\\n" (+ five 1))
(format #t "~a\\n" (guard (e (#t "5 is not a function"))
                    (+ (five) 1)))

(format #t "~a\\n" '(+ 1 2))
(format #t "~a\\n" (+ 1 2))`,
      out: `6
5 is not a function
(+ 1 2)
3`,
    },
    'pl-first-program': {
      note: 'Everything is a list in brackets, with what to do first. `display` prints; `newline` ends the line.',
      code: `(display "Hello, Nexora!")
(newline)`,
      out: 'Hello, Nexora!',
    },
    'pl-variables': {
      note: '`define` makes a variable, `set!` changes it. The `!` warns: this changes something.',
      code: `(define name "Asha")
(define age 19)
(set! age (+ age 1))
(format #t "~a is ~a\\n" name age)

(let ((next (+ age 1)))
  (format #t "~a\\n" next))
(format #t "~a ~a\\n" (string? name) (number? age))`,
      out: `Asha is 20
21
#t #t`,
    },
    'pl-numbers': {
      note: '`/` keeps an exact fraction, and whole numbers never overflow.',
      code: `(define (show x) (display x) (newline))

(show (/ 7 2))
(show (quotient 7 2))
(show (/ 7 2.0))
(show (modulo -7 3))
(show (remainder -7 3))
(show (expt 2 100))
(show (+ 0.1 0.2))`,
      out: `7/2
3
3.5
2
-1
1267650600228229401496703205376
0.30000000000000004`,
    },
    'pl-bits': {
      note: '`#b110` is a binary number. In Guile the names are `logand`, `logior`, `logxor` and `ash`.',
      code: `(define a #b110)
(define b #b011)
(define (show n) (display (number->string n 2)) (newline))

(show (logand a b))
(show (logior a b))
(show (logxor a b))
(display (ash 1 4))
(newline)`,
      out: `10
111
101
16`,
    },
    'pl-text': {
      note: 'A string counts characters, not bytes. One character is written `#\\A`.',
      code: `(use-modules (rnrs bytevectors))
(define (show x) (display x) (newline))

(define word "नदी")
(show (string-length word))
(show (bytevector-length (string->utf8 word)))
(show (char->integer #\\A))
(show (integer->char 98))
(show (string-ref "Scheme" 0))`,
      out: `3
9
65
b
S`,
    },
    'pl-input-output': {
      note: '`read` reads one piece of data: a number comes in as a number. `read-line` gives a line of text.',
      code: `(use-modules (ice-9 rdelim) (ice-9 format))

(define name (read-line))
(define a (read))
(define b (read))

(format #t "Hello, ~a!\\n" name)
(format #t "Sum: ~a\\n" (+ a b))
(format #t "~,2f\\n" (/ a 2.0))`,
      in: `Asha
3 4`,
      out: `Hello, Asha!
Sum: 7
1.50`,
    },
  },
}
export default scheme
