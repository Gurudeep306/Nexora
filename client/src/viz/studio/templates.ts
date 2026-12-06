/*
  The studio's starter library. Each template is MotionScript, not a frozen
  JSON blob: opening one puts the commands in the script panel, so the shortest
  way to learn the language is to change a number and recompile.

  tests/motion-studio.test.js compiles every template and validates the result,
  and round-trips it through specToScript.
*/
import { compileScript } from './script.ts'
import { EXTRA_TEMPLATES } from './catalog.ts'
import type { VizSpec } from '../schema.ts'

export interface Template {
  id: string
  title: string
  blurb: string
  category: string
  tags: string[]
  script: string
}

const LINEAR = `title "Linear search"
canvas 640 280
intro "Looking for 14: check each element from the left."
array a x=48 y=110 cell=52 gap=12 values=9,3,21,14,7
pointer i on=a0 label=i
step "9 is not 14."
  highlight a0
step "Move to 3."
  restore a0
  highlight a1
  move iText 64 0
step "Move to 21."
  restore a1
  highlight a2
  move iText 64 0
step "14 is the target: stop here."
  restore a2
  highlight a3 tone=success
  move iText 64 0
`

const BINARY = `title "Binary search"
canvas 640 320
motion smooth duration=680 stagger=32
intro "A sorted array, target 14. lo, hi and mid narrow the range."
explain "Start with the whole array" "The search range contains all seven elements, and the middle pointer is on 21." why="Sorted order lets one comparison eliminate an entire half." key="Invariant: if 14 exists, it is always between lo and hi."
array a x=48 y=140 cell=44 gap=8 values=3,7,9,14,21,26,32
pointer lo on=a0 label=lo side=bottom
pointer hi on=a6 label=hi side=bottom
pointer mid on=a3 label=mid
step "The middle element is 21; 14 is smaller, so the right half is out."
  explain "Discard the right half" "The cells 21, 26 and 32 fade away while hi glides to the current middle." why="Every value to the right of 21 is even larger, so none can be 14." key="One comparison removes three candidates."
  highlight a3
  dim a4 a5 a6
  move hiText -208 0
step "Now the middle is 9; 14 is larger, so the left half is out."
  explain "Move the middle, then narrow again" "The mid pointer travels to 9, lo advances to 14, and the eliminated cells leave the active range." why="Because 14 is larger than 9, it can only appear to the right of 9." key="Pointers move together; arrows remain attached throughout the motion."
  motion smooth duration=760 stagger=38
  restore a3
  highlight a1
  move midText -104 0
  dim a0
  move loText 104 0
step "The middle element is 14: found."
  explain "The target is found" "The mid pointer settles on 14 and the cell changes to the success role." why="Equality ends the search immediately; there is no reason to inspect another cell." key="Binary search takes O(log n) time and O(1) extra space."
  motion snappy duration=520 stagger=24
  restore a1
  highlight a2 tone=success
  move midText 52 0
`

const LINKED = `title "Reversing a linked list"
canvas 640 300
intro "Three nodes; each next pointer is about to turn around."
node n1 120 130 30 label=A
node n2 320 130 30 label=B
node n3 520 130 30 label=C
arrow e1 n1 n2
arrow e2 n2 n3
text tail 120 220 "head" tone=accent
text head 520 60 "head" tone=accent hidden=true
step "Reverse the first link: B now points back to A."
  highlight n1 n2
  set e1 from=n2 to=n1
step "Reverse the second link."
  restore n1 n2
  highlight n2 n3
  set e2 from=n3 to=n2
step "C is the new head; A is the tail."
  restore n2 n3
  highlight n3 tone=success
  show head
  hide tail
`

const STACK_QUEUE = `title "Stack and queue"
canvas 640 320
intro "A stack drops items in from above; a queue slides them along."
stack s 90 60 120 36 items=a,b cap=5 label="stack"
queue q 330 130 44 items=a,b,c cap=5 label="queue"
step "Push c onto the stack."
  set s items=a,b,c highlight=2
step "Enqueue d at the back of the queue."
  set q items=a,b,c,d highlight=3
step "Pop c; dequeue a from the front."
  set s items=a,b highlight=
  set q items=b,c,d highlight=
`

const TREE = `title "Breadth-first search"
canvas 640 380
intro "A queue holds the frontier; nodes are visited level by level."
node root 320 70 26 label=A
node nb 180 180 26 label=B
node nc 460 180 26 label=C
node nd 110 285 26 label=D
node ne 250 285 26 label=E
arrow ab root nb
arrow ac root nc
arrow bd nb nd
arrow be nb ne
queue q 400 300 36 items=A cap=5 label="frontier"
step "Visit A; its children join the queue."
  highlight root tone=success
  set q items=B,C
step "Visit B; D and E join."
  highlight nb tone=success
  set q items=C,D,E
step "Visit C; nothing new to add."
  highlight nc tone=success
  set q items=D,E
step "D and E are leaves: the search is done."
  highlight nd ne tone=success
  set q items=
`

const GATES = `title "Half adder"
canvas 640 320
intro "One XOR for the sum, one AND for the carry."
text inA 60 90 "A = 1" mono=true size=20
text inB 60 210 "B = 1" mono=true size=20
gate gx 260 60 100 60 kind=xor label="XOR"
gate gc 260 190 100 60 kind=and label="AND"
arrow ax inA gx head=none
arrow ac inA gc head=none
arrow bx inB gx head=none
arrow bc inB gc head=none
text sum 470 95 "Sum = 0" mono=true size=20
text carry 470 225 "Carry = 1" mono=true size=20
arrow os gx sum
arrow oc gc carry
step "1 XOR 1 is 0; 1 AND 1 is 1."
  highlight gx gc
  highlight carry tone=success
step "Change A to 0: the sum becomes 1 and the carry falls."
  label inA "A = 0"
  restore gx gc carry
  label sum "Sum = 1"
  label carry "Carry = 0"
  highlight sum tone=success
`

const SCHEDULE = `title "Round-robin scheduling"
canvas 640 300
intro "Three processes share one CPU in slices of 3 time units."
gantt g 90 90 460 36 t0=0 t1=12 bars="0-3: P1 | accent,3-6: P2,6-9: P1 | accent,9-12: P3" cursor=0 label="time"
step "P1 runs first."
  set g cursor=3
step "P2 takes the next slice."
  set g cursor=6
step "P1 resumes exactly where it stopped."
  set g cursor=9
step "P3 finishes the round."
  set g cursor=12
`

const CHART = `title "Where the time goes"
canvas 640 340
intro "One request, measured in milliseconds."
chart c x=100 y=40 w=420 h=220 max=100 unit=" ms" bars="Parse: 18, Solve: 62, Render: 12"
step "Solving dominates the request."
  set c bars=[{"label":"Parse","value":18},{"label":"Solve","value":62,"tone":"accent"},{"label":"Render","value":12}]
step "With a cache, solving drops and the scale follows."
  set c max=40 bars=[{"label":"Parse","value":18},{"label":"Solve","value":22,"tone":"success"},{"label":"Render","value":12}]
`

const TRACE = `title "Tracing a loop"
canvas 640 330
intro "Code on the left, the variables it changes on the right."
code c 40 50 320 24 "total = 0" "for n in [2, 4, 6]:" "  total = total + n" "print(total)"
box total 450 60 150 48 label="total = 0" mono=true
box n 450 150 150 48 label="n = –" mono=true
step "The loop starts: n is 2."
  set c current=1
  set n label="n = 2"
step "Add n: total becomes 2."
  set c current=2
  set total label="total = 2" tone=accent
step "Next pass: n = 4, total = 6."
  set c current=1
  set n label="n = 4"
  set total label="total = 6"
step "The last pass makes 12."
  set c current=2
  set total label="total = 12" tone=success
step "The loop ends; print the total."
  set c current=3 marks=3
`

export const TEMPLATES: Template[] = [
  { id: 'linear-search', title: 'Linear search', blurb: 'An array, a moving pointer, and a found element.', category: 'Algorithms', tags: ['array', 'search'], script: LINEAR },
  { id: 'binary-search', title: 'Binary search', blurb: 'Three pointers narrow a sorted range.', category: 'Algorithms', tags: ['array', 'search', 'explained'], script: BINARY },
  { id: 'linked-list', title: 'Linked-list reversal', blurb: 'Arrows re-attach to new nodes; a label is revealed.', category: 'Data structures', tags: ['list', 'pointers'], script: LINKED },
  { id: 'stack-queue', title: 'Stack and queue', blurb: 'Items drop in, slide along and leave.', category: 'Data structures', tags: ['stack', 'queue'], script: STACK_QUEUE },
  { id: 'tree-bfs', title: 'Breadth-first search', blurb: 'A tree, its edges, and the frontier queue.', category: 'Trees & graphs', tags: ['tree', 'bfs', 'queue'], script: TREE },
  { id: 'half-adder', title: 'Half adder', blurb: 'Logic gates, wires and changing labels.', category: 'Digital logic', tags: ['gates', 'bits'], script: GATES },
  { id: 'round-robin', title: 'Round-robin timeline', blurb: 'A Gantt chart with a gliding now cursor.', category: 'Operating systems', tags: ['scheduling', 'gantt'], script: SCHEDULE },
  { id: 'metrics', title: 'Bar-chart story', blurb: 'Bars and scale change together.', category: 'Data & analytics', tags: ['chart', 'metrics'], script: CHART },
  { id: 'code-trace', title: 'Code trace', blurb: 'A gliding current line beside changing variables.', category: 'Programming', tags: ['code', 'variables'], script: TRACE },
  ...EXTRA_TEMPLATES,
]

/** Compile a template. Templates are tested, so a failure here is a bug. */
export function templateSpec(template: Template): VizSpec {
  const { spec, errors } = compileScript(template.script)
  if (!spec) throw new Error(`Template ${template.id}: ${errors.map((e) => `${e.line}: ${e.message}`).join('; ')}`)
  return spec
}
