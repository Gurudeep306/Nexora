import type { AtlasLanguage } from '@/pages/learn-ink/languages/atlas'

const commonlisp: AtlasLanguage = {
  ready: true,
  version: 'SBCL 2.6',
  line: 'The large, practical Lisp: old, fast, and able to change its own language.',
  about: {
    why: 'By 1981 Lisp had split into many versions. Their makers met and agreed on a common one, which became a standard in 1994.',
    use: 'Programs that keep growing for decades, such as the algebra system Maxima.',
    not: 'Phone apps and small websites. Fewer people use it today, so there are fewer up-to-date libraries.',
  },
  docs: [
    { label: 'Common Lisp HyperSpec', href: 'https://www.lispworks.com/documentation/HyperSpec/Front/index.htm' },
    { label: 'SBCL manual', href: 'https://www.sbcl.org/manual/' },
    { label: 'Common Lisp style guide', href: 'https://google.github.io/styleguide/lispguide.html' },
    { label: 'Where Common Lisp came from', href: 'https://www.lispworks.com/documentation/HyperSpec/Body/01_ab.htm' },
  ],
  stops: {
    'pl-arrays': {
      note: 'The everyday collection is a linked list; `push` adds at the front. A vector has quick access by place.',
      code: `(let ((nums (list 3 1 4)))
  (push 9 nums)
  (format t "~a~%" nums)
  (format t "~a ~a~%" (first nums) (rest nums))
  (format t "~a ~a~%" (nth 3 nums) (length nums)))

(let ((v (make-array 0 :adjustable t :fill-pointer t)))
  (vector-push-extend 3 v)
  (vector-push-extend 1 v)
  (setf (aref v 0) 10)
  (format t "~a~%" v))`,
      out: `(9 3 1 4)
9 (3 1 4)
4 4
#(10 1)`,
    },
    'pl-grids': {
      note: 'Arrays have real rows and columns. `aref` takes both numbers.',
      code: `(let ((grid (make-array '(2 3) :initial-element 0)))
  (setf (aref grid 0 1) 5)
  (format t "~a~%" (aref grid 0 1))
  (format t "~a~%" (array-dimensions grid))
  (dotimes (row 2)
    (dotimes (col 3)
      (format t "~a " (aref grid row col)))
    (terpri)))`,
      out: `5
(2 3)
0 5 0 
0 0 0 `,
    },
    'pl-strings': {
      note: 'Strings use the same functions as lists. There is no built-in split; libraries add one.',
      code: `(let ((s "red,green,blue"))
  (format t "~a~%" (string-upcase s))
  (format t "~a~%" (subseq s 4 9))
  (format t "~a~%" (search "green" s))
  (format t "~a~%" (position #\\, s))
  (format t "~a~%" (substitute #\\- #\\, s))
  (format t "~a~%" (reverse s)))

(format t "~a~%" (concatenate 'string "a" "-" "b"))
(format t "~{~a~^-~}~%" '("a" "b" "c"))`,
      out: `RED,GREEN,BLUE
green
4
3
red-green-blue
eulb,neerg,der
a-b
a-b-c`,
    },
    'pl-maps-sets': {
      note: `For text keys a hash table has to be told \`:test #'equal\`. Lists serve as small sets.`,
      code: `(let ((counts (make-hash-table :test #'equal)))
  (dolist (w '("tea" "milk" "tea"))
    (incf (gethash w counts 0)))
  (format t "~a~%" (gethash "tea" counts))
  (format t "~a~%" (gethash "sugar" counts 0))
  (format t "~a~%" (hash-table-count counts)))

(let ((seen '()))
  (dolist (n '(1 2 2 3))
    (pushnew n seen))
  (format t "~a~%" seen))`,
      out: `2
0
2
(3 2 1)`,
    },
    'pl-iteration': {
      note: '`remove-if-not` is filter, `mapcar` is map, `reduce` is fold.',
      code: `(let ((nums '(1 2 3 4)))
  (format t "~a~%"
          (reduce #'+ (mapcar (lambda (n) (* n n))
                              (remove-if-not #'evenp nums))))
  (format t "~a~%"
          (loop for n in nums
                when (evenp n) sum (* n n)))
  (format t "~a~%" (reduce #'* nums)))

(loop for item in '("a" "b")
      for i from 0
      do (format t "~a ~a~%" i item))`,
      out: `20
20
24
0 a
1 b`,
    },
    'pl-conditions': {
      note: 'False is `NIL`, which is also the empty list. All the rest is true, also 0 and "".',
      code: `(let ((age 16)
      (name nil))
  (format t "~a~%" (<= 13 age 19))
  (format t "~a~%" (and (> age 10) (/= age 18)))
  (format t "~a~%" (not (= age 16)))
  (format t "~a~%" (or name "nobody")))

(format t "~a~%" (if (= 0 0.0) "equal" "different"))
(format t "~a~%" (null '()))`,
      out: `T
T
NIL
nobody
equal
T`,
    },
    'pl-if': {
      note: '`if` gives back a value: first the yes, then the no. `cond` is the long chain, `t` its last case.',
      code: `(defun grade (marks)
  (cond ((>= marks 90) "A")
        ((>= marks 60) "B")
        (t "C")))

(defun kind (letter)
  (case letter
    ((#\\a #\\e #\\i #\\o #\\u) "vowel")
    (otherwise "other")))

(let ((marks 72))
  (format t "~a~%" (if (>= marks 40) "pass" "fail"))
  (format t "~a~%" (grade marks)))
(format t "~a~%" (kind #\\e))`,
      out: `pass
B
vowel`,
    },
    'pl-loops': {
      note: '`loop` is a small language of its own, and reads almost like English.',
      code: `(loop for i from 1 to 3
      do (format t "~a~%" i))

(loop for n from 1
      while (< n 4)
      when (oddp n)
        do (format t "n = ~a~%" n))

(dotimes (i 2)
  (format t "round ~a~%" i))

(let ((n 20))
  (loop while (> n 3)
        do (setf n (floor n 2)))
  (format t "~a~%" n))`,
      out: `1
2
3
n = 1
n = 3
round 0
round 1
2`,
    },
    'pl-patterns': {
      note: '`make-string` repeats a character, and `~{ ~}` in a format goes through a list by itself.',
      code: `(loop for row from 1 to 4
      do (format t "~a~%"
                 (make-string row :initial-element #\\*)))

(loop for row from 1 to 3
      do (format t "~{~a~^ ~}~%"
                 (loop for col from 1 to row collect col)))`,
      out: `*
**
***
****
1
1 2
1 2 3`,
    },
    'pl-debugging': {
      note: 'At the prompt an error opens a debugger inside the stopped program. A script shows the message and its calls, and ends.',
      code: `(defun total (prices)
  (reduce #'+ prices))

(format t "~a~%" (total '(10 20)))
(format t "~a~%" (total '(10 "20")))`,
      out: '30',
      err: `Unhandled TYPE-ERROR in thread #<SB-THREAD:THREAD tid=… "main thread" RUNNING
                                  {…}>:
  The value
    "20"
  is not of type
    NUMBER`,
    },
    'pl-errors': {
      note: '`handler-case` catches by the kind of error. `unwind-protect` always runs its last part.',
      code: `(define-condition bad-age (error)
  ((text :initarg :text :reader bad-text)))

(defun read-age (text)
  (handler-case (parse-integer text)
    (parse-error () (error 'bad-age :text text))))

(dolist (text '("20" "abc"))
  (unwind-protect
       (handler-case (format t "~a~%" (read-age text))
         (bad-age (e)
           (format t "not a number: ~a~%" (bad-text e))))
    (format t "checked ~a~%" text)))`,
      out: `20
checked 20
not a number: abc
checked abc`,
    },
    'pl-files': {
      note: '`with-open-file` closes the file by itself, also after an error.',
      code: `(with-open-file (out "notes.txt" :direction :output)
  (format out "first line~%")
  (format out "second line~%"))

(with-open-file (in "notes.txt")
  (loop for line = (read-line in nil)
        while line
        do (format t "~a~%" (string-upcase line))))

(delete-file "notes.txt")
(format t "~a~%" (probe-file "notes.txt"))`,
      out: `FIRST LINE
SECOND LINE
NIL`,
    },
    'pl-functions': {
      note: '`defun` makes a function. `&optional` and `&key` mark arguments that may be left out.',
      code: `(defun area (width &optional (height width))
  (* width height))

(defun greet (name &key (mark "!"))
  (format nil "Hello, ~a~a" name mark))

(format t "~a~%" (area 3 4))
(format t "~a~%" (area 5))
(format t "~a~%" (greet "Asha" :mark "?"))

(multiple-value-bind (whole rest) (floor 7 2)
  (format t "~a rest ~a~%" whole rest))`,
      out: `12
25
Hello, Asha?
3 rest 1`,
    },
    'pl-scope': {
      note: '`let` hides a name for the code inside it. A starred variable is special: called functions see the new value.',
      code: `(defparameter *total* 10)

(defun show ()
  (format t "~a~%" *total*))

(let ((*total* 99))
  (show))
(show)

(let ((count 1))
  (let ((count 2))
    (format t "~a~%" count))
  (format t "~a~%" count))`,
      out: `99
10
2
1`,
    },
    'pl-passing': {
      note: 'A function gets the same list, not a copy. `cons` leaves yours alone; `setf` on a part changes it.',
      code: `(defun add-item (items)
  (cons 0 items))

(defun change-first (items)
  (setf (first items) 99))

(let ((numbers (list 1 2 3)))
  (format t "~a~%" (add-item numbers))
  (format t "~a~%" numbers)
  (change-first numbers)
  (format t "~a~%" numbers))`,
      out: `(0 1 2 3)
(1 2 3)
(99 2 3)`,
    },
    'pl-recursion': {
      note: 'Lists and recursion fit together: work on the first item, then on the rest.',
      code: `(defun factorial (n)
  (if (<= n 1)
      1
      (* n (factorial (- n 1)))))

(defun total (items)
  (if (null items)
      0
      (+ (first items) (total (rest items)))))

(format t "~a~%" (factorial 5))
(format t "~a~%" (factorial 25))
(format t "~a~%" (total '(1 2 3 4)))`,
      out: `120
15511210043330985984000000
10`,
    },
    'pl-closures': {
      note: `Functions have names of their own: \`#'\` takes a function as a value, \`funcall\` calls it.`,
      code: `(defun make-counter ()
  (let ((count 0))
    (lambda () (incf count))))

(let ((tick (make-counter)))
  (funcall tick)
  (funcall tick)
  (format t "~a~%" (funcall tick)))

(format t "~a~%" (mapcar #'abs '(-1 2 -3)))
(format t "~a~%" (mapcar (lambda (n) (* n 2)) '(1 2 3)))`,
      out: `3
(1 2 3)
(2 4 6)`,
    },
    'pl-memory': {
      note: '`eq` asks if it is the same object, `equal` if it has the same contents.',
      code: `(let* ((a (list 1 2 3))
       (b a)
       (c (copy-list a)))
  (format t "~a ~a~%" (eq a b) (eq a c))
  (format t "~a~%" (equal a c))
  (setf (first b) 99)
  (format t "~a ~a~%" a c))`,
      out: `T NIL
T
(99 2 3) (1 2 3)`,
    },
    'pl-structs': {
      note: '`defstruct` writes the rest: `make-student`, `student-name` and `copy-student`.',
      code: `(defstruct student
  name
  (level :beginner))

(let* ((asha (make-student :name "Asha"))
       (later (copy-student asha)))
  (setf (student-level later) :expert)
  (format t "~a~%" (student-name asha))
  (format t "~s ~s~%"
          (student-level asha)
          (student-level later))
  (format t "~a~%" asha))`,
      out: `Asha
:BEGINNER :EXPERT
#S(STUDENT :NAME Asha :LEVEL BEGINNER)`,
    },
    'pl-modules': {
      note: 'A package is a set of names; `load` reads a file. Larger projects describe their files with ASDF.',
      code: `(load "greeting.lisp")

(format t "~a~%" (greeting:hello "Asha"))
(format t "~a~%" (sort (list 3 9 4) #'<))`,
      files: [{ name: 'greeting.lisp', code: `(defpackage :greeting
  (:use :common-lisp)
  (:export #:hello))
(in-package :greeting)

(defvar *word* "Hello")

(defun hello (name)
  (format nil "~a, ~a!" *word* name))` }],
      out: `Hello, Asha!
(3 4 9)`,
    },
    'pl-testing': {
      note: '`assert` is built in. FiveAM is a well-known test library, installed apart.',
      code: `(defun leap-year-p (year)
  (or (and (zerop (mod year 4))
           (plusp (mod year 100)))
      (zerop (mod year 400))))

(defparameter *cases* '((2028 t) (1900 nil) (2000 t)))

(loop for (year expected) in *cases*
      do (assert (eq (leap-year-p year) expected)))

(format t "~a tests passed~%" (length *cases*))`,
      out: '3 tests passed',
    },
    'pl-projects': {
      note: 'An expense list: `read` takes the name as a symbol, and a hash table holds the totals.',
      code: `(defparameter *totals* (make-hash-table))

(loop for item = (read *standard-input* nil)
      while item
      do (incf (gethash item *totals* 0) (read)))

(defun rows ()
  (sort (loop for item being the hash-keys of *totals*
                using (hash-value sum)
              collect (cons item sum))
        #'> :key #'cdr))

(loop for (item . sum) in (rows)
      do (format t "~(~6a~) ~4d~%" item sum))

(format t "Total: ~a~%"
        (reduce #'+ (rows) :key #'cdr))`,
      in: `tea 10
bus 25
tea 20`,
      out: `tea      30
bus      25
Total: 55`,
    },
    'pl-next-language': {
      note: 'The trap: `sort` may destroy the list you give it. Sort a copy, and keep the result.',
      code: `(let* ((nums (list 3 1 2))
       (sorted (sort (copy-list nums) #'<)))
  (format t "~a~%" nums)
  (format t "~a~%" sorted))

(format t "~a~%" (eq "tea" (copy-seq "tea")))
(format t "~a~%" (equal "tea" (copy-seq "tea")))`,
      out: `(3 1 2)
(1 2 3)
NIL
T`,
    },
    'pl-first-program': {
      note: 'Everything is a list in brackets, with what to do first. `~%` in a `format` text ends the line.',
      code: '(format t "Hello, Nexora!~%")',
      out: 'Hello, Nexora!',
    },
    'pl-variables': {
      note: '`defparameter` makes a global one, with stars around its name. `let` makes local ones, `setf` changes both.',
      code: `(defparameter *name* "Asha")

(let ((age 19))
  (setf age (+ age 1))
  (format t "~a is ~a~%" *name* age)
  (incf age)
  (format t "~a~%" age))

(format t "~a~%" (stringp *name*))`,
      out: `Asha is 20
21
T`,
    },
    'pl-numbers': {
      note: '`/` keeps an exact fraction, and whole numbers never overflow. `1.0` is a small float, `1.0d0` a double.',
      code: `(format t "~a~%" (/ 7 2))
(format t "~a~%" (floor 7 2))
(format t "~a~%" (/ 7 2.0))
(format t "~a ~a~%" (mod -7 3) (rem -7 3))
(format t "~a~%" (expt 2 100))
(format t "~a~%" (+ 0.1d0 0.2d0))`,
      out: `7/2
3
3.5
2 -1
1267650600228229401496703205376
0.30000000000000004d0`,
    },
    'pl-bits': {
      note: 'The names are `logand`, `logior`, `logxor` and `ash`. `~b` in a format prints binary.',
      code: `(let ((a #b110)
      (b #b011))
  (format t "~b~%" (logand a b))
  (format t "~b~%" (logior a b))
  (format t "~b~%" (logxor a b))
  (format t "~a~%" (ash 1 4)))`,
      out: `10
111
101
16`,
    },
    'pl-text': {
      note: `A string is a vector of characters, one is written \`#\\A\`. Counting bytes needs SBCL's own function.`,
      code: `(let ((word "नदी"))
  (format t "~a~%" (length word))
  (format t "~a~%" (length (sb-ext:string-to-octets word))))

(format t "~a~%" (char-code #\\A))
(format t "~a~%" (code-char 98))
(format t "~a~%" (char "Lisp" 0))
(format t "~a~%" (count #\\s "sessions"))`,
      out: `3
9
65
b
L
4`,
    },
    'pl-input-output': {
      note: '`read-line` gives a line of text. `read` reads one piece of Lisp, so a number comes in as a number.',
      code: `(let* ((name (read-line))
       (a (read))
       (b (read)))
  (format t "Hello, ~a!~%" name)
  (format t "Sum: ~a~%" (+ a b))
  (format t "~,2f~%" (/ a 2)))`,
      in: `Asha
3 4`,
      out: `Hello, Asha!
Sum: 7
1.50`,
    },
  },
}
export default commonlisp
