import type { AtlasLanguage } from '@/pages/learn-ink/languages/atlas'

const ocaml: AtlasLanguage = {
  ready: true,
  version: 'OCaml 5.3',
  line: 'Functions first, types worked out for you, and a fast compiler.',
  about: {
    why: 'A French research team worked on programs that prove theorems and needed a good language for it. Caml came in 1987, OCaml in 1996.',
    use: 'Trading systems at Jane Street, the proof assistant Rocq, and tools that check other programs.',
    not: 'Phone apps, and websites that need many ready-made parts: JavaScript and Python have far more libraries.',
  },
  docs: [
    { label: 'The OCaml manual', href: 'https://ocaml.org/manual/5.3/index.html' },
    { label: `OCaml's standard library`, href: 'https://ocaml.org/manual/5.3/stdlib.html' },
    { label: 'OCaml programming guidelines', href: 'https://ocaml.org/docs/guidelines' },
    { label: 'Where OCaml came from', href: 'https://ocaml.org/history' },
  ],
  stops: {
    'pl-arrays': {
      note: 'Items are separated by `;`. A list grows at the front with `::`; an array has a fixed size.',
      code: `let () =
  let nums = [ 3; 1; 4 ] in
  let more = 9 :: nums in
  Printf.printf "%d\\n" (List.hd more);
  Printf.printf "%d\\n" (List.length more);
  Printf.printf "%d\\n" (List.nth nums 2);

  let array = [| 1; 2; 3 |] in
  array.(0) <- 10;
  Array.iter (Printf.printf "%d ") array;
  Printf.printf "\\n%d\\n" (Array.length array)`,
      out: `9
4
4
10 2 3 
3`,
    },
    'pl-grids': {
      note: '`Array.make_matrix` makes separate rows. `Array.make 2 [| 0; 0 |]` puts the same row in twice.',
      code: `let show grid =
  Array.iter
    (fun row ->
      Array.iter (Printf.printf "%d ") row;
      print_newline ())
    grid

let () =
  let grid = Array.make_matrix 2 3 0 in
  grid.(0).(1) <- 5;
  show grid;
  let shared = Array.make 2 [| 0; 0 |] in
  shared.(0).(0) <- 9;
  show shared`,
      out: `0 5 0 
0 0 0 
9 0 
9 0 `,
    },
    'pl-strings': {
      note: '`^` joins two strings, and a string never changes. To build a long one, use a `Buffer`.',
      code: `let () =
  let s = "red,green,blue" in
  let parts = String.split_on_char ',' s in
  print_endline (String.concat "-" parts);
  print_endline (String.sub s 4 5);
  print_endline (String.uppercase_ascii s);
  Printf.printf "%b\\n" (String.starts_with ~prefix:"red" s);
  let b = Buffer.create 16 in
  List.iter (fun p -> Buffer.add_char b p.[0]) parts;
  print_endline (Buffer.contents b)`,
      out: `red-green-blue
green
RED,GREEN,BLUE
true
rgb`,
    },
    'pl-maps-sets': {
      note: 'A `Hashtbl` changes in place. A `Map` or a `Set` is made for one type, never changes and stays sorted.',
      code: `module Words = Map.Make (String)
module Names = Set.Make (String)

let () =
  let counts = Hashtbl.create 8 in
  let add w =
    let old = Hashtbl.find_opt counts w in
    Hashtbl.replace counts w (Option.value old ~default:0 + 1)
  in
  List.iter add [ "tea"; "milk"; "tea" ];
  Printf.printf "%d\\n" (Hashtbl.find counts "tea");
  Printf.printf "%b\\n" (Hashtbl.mem counts "sugar");

  let prices = Words.(empty |> add "tea" 10 |> add "bus" 25) in
  Words.iter (Printf.printf "%s %d\\n") prices;
  let seen = Names.of_list [ "tea"; "tea"; "bus" ] in
  Printf.printf "%d\\n" (Names.cardinal seen)`,
      out: `2
false
bus 25
tea 10
2`,
    },
    'pl-iteration': {
      note: '`|>` hands a value to the next function, so a chain reads from top to bottom.',
      code: `let () =
  let nums = [ 1; 2; 3; 4 ] in
  nums
  |> List.filter (fun n -> n mod 2 = 0)
  |> List.map (fun n -> n * n)
  |> List.fold_left ( + ) 0
  |> Printf.printf "%d\\n";

  Printf.printf "%d\\n" (List.fold_left ( * ) 1 nums);
  List.iteri (Printf.printf "%d %s\\n") [ "a"; "b" ]`,
      out: `20
24
0 a
1 b`,
    },
    'pl-conditions': {
      note: '`=` compares values and `<>` is not equal. `==` asks something else: is it the same object?',
      code: `let () =
  let age = 16 in
  Printf.printf "%b\\n" (age >= 13 && age <= 19);
  Printf.printf "%b\\n" (age <> 18);
  Printf.printf "%b\\n" (not (age = 16));
  let name = None in
  print_endline (Option.value name ~default:"nobody")`,
      out: `true
true
false
nobody`,
    },
    'pl-if': {
      note: '`if` and `match` give back a value. The compiler warns when a `match` forgets a case.',
      code: `let grade marks =
  match marks with
  | m when m >= 90 -> "A"
  | m when m >= 60 -> "B"
  | _ -> "C"

let kind = function
  | 'a' | 'e' | 'i' | 'o' | 'u' -> "vowel"
  | _ -> "other"

let () =
  let marks = 72 in
  print_endline (if marks >= 40 then "pass" else "fail");
  print_endline (grade marks);
  print_endline (kind 'e')`,
      out: `pass
B
vowel`,
    },
    'pl-loops': {
      note: '`for` counts by one, up or `downto`. No `break`: write a function that calls itself instead.',
      code: `let () =
  for i = 1 to 3 do
    Printf.printf "%d\\n" i
  done;
  for i = 2 downto 1 do
    Printf.printf "down %d\\n" i
  done;
  let n = ref 20 in
  while !n > 3 do
    n := !n / 2
  done;
  Printf.printf "%d\\n" !n`,
      out: `1
2
3
down 2
down 1
2`,
    },
    'pl-patterns': {
      note: '`String.make` repeats a character. `;` stands between steps, not after the last one.',
      code: `let () =
  for row = 1 to 4 do
    print_endline (String.make row '*')
  done;
  for row = 1 to 3 do
    for col = 1 to row do
      Printf.printf "%d " col
    done;
    print_newline ()
  done`,
      out: `*
**
***
****
1 
1 2 
1 2 3 `,
    },
    'pl-debugging': {
      note: 'Types are checked first, so nothing runs. The marks under the line show the exact place.',
      code: `let total prices = List.fold_left ( + ) 0 prices

let () =
  Printf.printf "%d\\n" (total [ 10; 20 ]);
  Printf.printf "%d\\n" (total [ 10; "20" ])`,
      err: `File "main.ml", line 5, characters 36-40:
5 |   Printf.printf "%d\\n" (total [ 10; "20" ])
                                        ^^^^
Error: This constant has type "string" but an expression was expected of type
         "int"`,
    },
    'pl-errors': {
      note: '`raise` throws, `try … with` catches. Functions ending in `_opt` give `None` instead.',
      code: `exception Bad_age of string

let read_age text =
  match int_of_string_opt text with
  | None -> raise (Bad_age text)
  | Some age -> age

let () =
  List.iter
    (fun text ->
      try Printf.printf "%d\\n" (read_age text)
      with Bad_age t -> Printf.printf "not a number: %s\\n" t)
    [ "20"; "abc" ]`,
      out: `20
not a number: abc`,
    },
    'pl-files': {
      note: 'The `with_open_…` functions close the file by themselves, also after an error.',
      code: `let () =
  Out_channel.with_open_text "notes.txt" (fun out ->
      output_string out "first line\\n";
      output_string out "second line\\n");

  In_channel.with_open_text "notes.txt" (fun file ->
      let rec loop () =
        match In_channel.input_line file with
        | None -> ()
        | Some line ->
            print_endline (String.uppercase_ascii line);
            loop ()
      in
      loop ());

  Sys.remove "notes.txt";
  Printf.printf "%b\\n" (Sys.file_exists "notes.txt")`,
      out: `FIRST LINE
SECOND LINE
false`,
    },
    'pl-functions': {
      note: 'Arguments follow the name without brackets. `~name` marks one with a label, `?` one you may leave out.',
      code: `let area width height = width * height
let strip = area 1

let greet ?(mark = "!") name = "Hello, " ^ name ^ mark
let share ~total ~people = total / people

let () =
  Printf.printf "%d\\n" (area 3 4);
  Printf.printf "%d\\n" (strip 7);
  print_endline (greet "Asha");
  print_endline (greet ~mark:"?" "Asha");
  Printf.printf "%d\\n" (share ~people:4 ~total:100)`,
      out: `12
7
Hello, Asha!
Hello, Asha?
25`,
    },
    'pl-scope': {
      note: '`let … in` gives a name to the lines after `in` only. A second `let` hides the first one.',
      code: `let total = 10

let change () =
  let total = 99 in
  let total = total + 1 in
  total

let () =
  Printf.printf "%d\\n" (change ());
  Printf.printf "%d\\n" total`,
      out: `100
10`,
    },
    'pl-passing': {
      note: `Lists can't change, so sharing them is safe. Arrays are shared too, and they can.`,
      code: `let add_item list = list @ [ 4 ]
let set_first array = array.(0) <- 99

let show list =
  List.iter (Printf.printf "%d ") list;
  print_newline ()

let () =
  let numbers = [ 1; 2; 3 ] in
  show (add_item numbers);
  show numbers;
  let array = [| 1; 2; 3 |] in
  set_first array;
  show (Array.to_list array)`,
      out: `1 2 3 4 
1 2 3 
99 2 3 `,
    },
    'pl-recursion': {
      note: 'A function that calls itself needs the word `rec`. `first :: rest` splits a list.',
      code: `let rec factorial n =
  if n <= 1 then 1 else n * factorial (n - 1)

let rec sum = function
  | [] -> 0
  | first :: rest -> first + sum rest

let () =
  Printf.printf "%d\\n" (factorial 5);
  Printf.printf "%d\\n" (factorial 20);
  Printf.printf "%d\\n" (sum [ 1; 2; 3; 4 ])`,
      out: `120
2432902008176640000
10`,
    },
    'pl-closures': {
      note: '`fun n -> n * 2` is a value. The `ref` made inside `counter` lives on with the function.',
      code: `let counter () =
  let count = ref 0 in
  fun () ->
    incr count;
    !count

let () =
  let tick = counter () in
  ignore (tick ());
  ignore (tick ());
  Printf.printf "%d\\n" (tick ());
  let double = fun n -> n * 2 in
  Printf.printf "%d\\n" (5 |> double |> succ)`,
      out: `3
11`,
    },
    'pl-memory': {
      note: '`b = a` for an array is a second name. `=` compares the contents, `==` asks if it is the same one.',
      code: `let () =
  let a = [| 1; 2; 3 |] in
  let b = a in
  let c = Array.copy a in
  Printf.printf "%b %b\\n" (a = b) (a = c);
  Printf.printf "%b %b\\n" (a == b) (a == c);
  b.(0) <- 99;
  Printf.printf "%d %d\\n" a.(0) c.(0)`,
      out: `true true
true false
99 1`,
    },
    'pl-structs': {
      note: `A record can't change unless a field says \`mutable\`. \`with\` makes a changed copy.`,
      code: `type level = Beginner | Expert of int
type student = { name : string; level : level }

let describe s =
  match s.level with
  | Beginner -> s.name ^ " is new"
  | Expert years -> Printf.sprintf "%s, %d years" s.name years

let () =
  let asha = { name = "Asha"; level = Beginner } in
  let later = { asha with level = Expert 5 } in
  print_endline (describe asha);
  print_endline (describe later);
  Printf.printf "%b\\n" (asha = { later with level = Beginner })`,
      out: `Asha is new
Asha, 5 years
true`,
    },
    'pl-modules': {
      note: 'Every file is a module, named after the file with a capital letter: `greeting.ml` is `Greeting`.',
      code: `let () =
  print_endline (Greeting.hello "Asha");
  let sorted = List.sort compare [ 3; 9; 4 ] in
  List.iter (Printf.printf "%d ") sorted;
  print_newline ()`,
      files: [{ name: 'greeting.ml', code: `let word = "Hello"
let hello name = Printf.sprintf "%s, %s!" word name` }],
      out: `Hello, Asha!
3 4 9 `,
    },
    'pl-testing': {
      note: '`assert` is built in. Alcotest and OUnit are the usual tools, installed apart.',
      code: `let is_leap year =
  (year mod 4 = 0 && year mod 100 <> 0) || year mod 400 = 0

let cases = [ (2028, true); (1900, false); (2000, true) ]

let () =
  List.iter
    (fun (year, expected) -> assert (is_leap year = expected))
    cases;
  Printf.printf "%d tests passed\\n" (List.length cases)`,
      out: '3 tests passed',
    },
    'pl-projects': {
      note: 'An expense list: a `Hashtbl` holds the totals, and a sorted list prints them.',
      code: `let totals = Hashtbl.create 16

let add item price =
  let old = Hashtbl.find_opt totals item in
  let old = Option.value old ~default:0 in
  Hashtbl.replace totals item (old + price)

let rec read_all () =
  match read_line () with
  | line ->
      Scanf.sscanf line "%s %d" add;
      read_all ()
  | exception End_of_file -> ()

let () =
  read_all ();
  let rows = List.of_seq (Hashtbl.to_seq totals) in
  let largest_first (_, a) (_, b) = compare b a in
  List.iter
    (fun (item, sum) -> Printf.printf "%-6s %4d\\n" item sum)
    (List.sort largest_first rows);
  let sums = List.map snd rows in
  Printf.printf "Total: %d\\n" (List.fold_left ( + ) 0 sums)`,
      in: `tea 10
bus 25
tea 20`,
      out: `tea      30
bus      25
Total: 55`,
    },
    'pl-next-language': {
      note: 'The trap: `==` is not the everyday equals. Two equal strings are different objects; use `=`.',
      code: `let () =
  let typed = String.concat "" [ "te"; "a" ] in
  Printf.printf "%b\\n" (typed == "tea");
  Printf.printf "%b\\n" (typed = "tea");
  Printf.printf "%b\\n" (typed != "tea");
  Printf.printf "%b\\n" (typed <> "tea")`,
      out: `false
true
true
false`,
    },
    'pl-first-program': {
      note: 'A program runs from top to bottom. `let () =` says: do this, there is no value to keep.',
      code: 'let () = print_endline "Hello, Nexora!"',
      out: 'Hello, Nexora!',
    },
    'pl-variables': {
      note: '`let` names a value for good. A `ref` is a box whose value can change: `:=` sets it, `!` reads it.',
      code: `let name = "Asha"
let age = ref 19

let () =
  age := !age + 1;
  Printf.printf "%s is %d\\n" name !age;
  let next = !age + 1 in
  print_int next;
  print_newline ()`,
      out: `Asha is 20
21`,
    },
    'pl-numbers': {
      note: 'Decimals have their own signs: `+.`, `*.`, `/.`. An `int` has 63 bits and wraps around.',
      code: `let () =
  Printf.printf "%d\\n" (7 / 2);
  Printf.printf "%g\\n" (7. /. 2.);
  Printf.printf "%g\\n" (float_of_int 7 /. 2.);
  Printf.printf "%d\\n" (-7 mod 3);
  Printf.printf "%b\\n" (max_int + 1 = min_int);
  Printf.printf "%g\\n" (2. ** 10.);
  Printf.printf "%.17g\\n" (0.1 +. 0.2)`,
      out: `3
3.5
3.5
-1
true
1024
0.30000000000000004`,
    },
    'pl-bits': {
      note: 'Words, not signs: `land`, `lor`, `lxor`, `lsl`. Printing binary is up to you.',
      code: `let rec binary n =
  if n < 2 then string_of_int n
  else binary (n / 2) ^ string_of_int (n mod 2)

let () =
  let a = 0b110 and b = 0b011 in
  print_endline (binary (a land b));
  print_endline (binary (a lor b));
  print_endline (binary (a lxor b));
  print_endline (string_of_int (1 lsl 4))`,
      out: `10
111
101
16`,
    },
    'pl-text': {
      note: 'A string is a row of bytes, so `length` counts bytes. `s.[0]` is one `char`, one byte.',
      code: `let () =
  let word = "नदी" in
  Printf.printf "%d\\n" (String.length word);
  Printf.printf "%b\\n" (String.is_valid_utf_8 word);
  Printf.printf "%d\\n" (Char.code 'A');
  Printf.printf "%c\\n" (Char.chr 98);
  Printf.printf "%c\\n" "OCaml".[0]`,
      out: `9
true
65
b
O`,
    },
    'pl-input-output': {
      note: '`read_line` reads a line, `Scanf` reads by a pattern. `Printf` checks the types.',
      code: `let () =
  let name = read_line () in
  let a, b = Scanf.scanf "%d %d" (fun a b -> (a, b)) in
  Printf.printf "Hello, %s!\\n" name;
  Printf.printf "Sum: %d\\n" (a + b);
  Printf.printf "%.2f\\n" (float_of_int a /. 2.)`,
      in: `Asha
3 4`,
      out: `Hello, Asha!
Sum: 7
1.50`,
    },
  },
}
export default ocaml
