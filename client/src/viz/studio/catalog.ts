/*
  The reusable Nexora Motion catalog. Every entry is editable MotionScript,
  not a bespoke React component: one compiler, one renderer, one player.
*/
import type { Template } from './templates.ts'

function scene(id: string, title: string, category: string, tags: string[], blurb: string, body: string): Template {
  return {
    id, title, category, tags, blurb,
    script: `title "${title}"
canvas 640 340
motion smooth duration=620 stagger=26
intro "${blurb}"
explain "${title}" "${blurb}"
${body.trim()}
`,
  }
}

export const EXTRA_TEMPLATES: Template[] = [
  scene('bubble-sort', 'Bubble sort', 'Algorithms', ['sorting', 'array', 'swap'], 'Adjacent pairs move the largest unsorted value to the right.', `
array a x=48 y=130 cell=52 gap=12 values=7,3,9,2
step "7 and 3 are out of order, so they exchange places."
  explain "Swap an inverted pair" "The two values glide into each other's cells." why="A larger value must not appear before a smaller one in ascending order." key="Each pass moves one large value toward its final position."
  swap a0 a1
  highlight a0 a1 tone=warning
step "9 moves past 2."
  restore a0 a1
  swap a2 a3
  highlight a2 a3 tone=warning
step "The last cell is sorted; the next pass only compares the remaining prefix."
  restore a2 a3
  dim a3
  highlight a0 a1 a2
step "The array is ordered."
  restore a0 a1 a2 a3
  highlight a0 a1 a2 a3 tone=success
`),
  scene('insertion-sort', 'Insertion sort', 'Algorithms', ['sorting', 'array'], 'Grow a sorted prefix by inserting one new value at a time.', `
array a x=48 y=130 cell=52 gap=12 values=5,2,8,4
pointer key on=a1 label=key
step "2 belongs before 5; shift 5 one place to the right."
  explain "Make room for the key" "The larger value moves right while the key remains identified." why="The prefix before the key is already sorted, so we only shift within that prefix." key="Stable when equal values are not moved past each other."
  swap a0 a1
  move keyText -64 0
  highlight a0 a1
step "The prefix 2, 5 is sorted; 8 is already in place."
  restore a0 a1
  dim a0 a1
  move keyText 64 0
step "4 will be inserted into the sorted prefix next."
  move keyText 64 0
  highlight a3 tone=accent
`),
  scene('selection-sort', 'Selection sort', 'Algorithms', ['sorting', 'minimum'], 'Find the minimum of the unsorted suffix and move it to the front.', `
array a x=48 y=130 cell=52 gap=12 values=8,3,6,2
pointer min on=a0 label=min
step "3 is smaller than 8: the minimum pointer moves."
  highlight a1
  move minText 64 0
step "2 is the new minimum."
  restore a1
  highlight a3
  move minText 128 0
step "Swap the minimum with the first unsorted value."
  swap a0 a3
  restore a3
  highlight a0 tone=success
  move minText -192 0
`),
  scene('merge-sort', 'Merge two sorted runs', 'Algorithms', ['sorting', 'merge', 'divide and conquer'], 'Two sorted queues merge by repeatedly taking the smaller front value.', `
queue left 60 90 48 items=3,8,12 cap=3 label="left"
queue right 60 190 48 items=1,5,9 cap=3 label="right"
queue out 390 140 48 items=1 cap=5 label="merged" hidden=true
step "1 is smaller than 3, so it leaves the right run first."
  set right items=5,9 highlight=0
  show out
  highlight out tone=success
step "3 is the next smallest front value."
  set left items=8,12 highlight=
  set out items=1,3 highlight=1
step "5 follows 3."
  set right items=9 highlight=
  set out items=1,3,5 highlight=2
`),
  scene('quicksort', 'Quicksort partition', 'Algorithms', ['sorting', 'pivot', 'partition'], 'A pivot separates smaller values from larger values.', `
array a x=40 y=130 cell=48 gap=10 values=8,3,7,2,9,4
pointer pivot on=a5 label=pivot side=bottom
step "3 and 7 stay on the left because they are at most the pivot, 4."
  highlight a1 a2 tone=success
  highlight a5 tone=warning
step "8, 2 and 9 need rearranging around the partition boundary."
  swap a0 a3
  highlight a0 a3
step "Place the pivot between the two partitions."
  swap a3 a5
  move pivotText -174 0
  restore a0 a1 a2 a3 a5
  highlight a3 tone=success
`),
  scene('binary-tree-dfs', 'Depth-first tree traversal', 'Trees & graphs', ['tree', 'dfs', 'recursion'], 'Follow one branch to its leaf before backtracking.', `
tree t x=320 y=55 gapX=120 gapY=88 r=24 values=A,B,C,D,E,F,G
step "Visit A, then choose its left child B."
  highlight t0 t1
  highlight tEdge0 tone=accent
step "Continue down to leaf D."
  highlight t3 tone=success
  highlight tEdge2 tone=accent
step "Backtrack to B and visit E."
  restore tEdge2
  highlight t4 tone=success
  highlight tEdge3 tone=accent
step "The left subtree is complete; continue from A into C."
  restore t0 t1 t3 t4 tEdge0 tEdge3
  highlight t2 tone=accent
  highlight tEdge1 tone=accent
`),
  scene('bst-insert', 'Binary-search-tree insertion', 'Trees & graphs', ['tree', 'bst'], 'Compare at each node and descend to the empty child position.', `
tree t x=320 y=55 gapX=125 gapY=88 r=25 values=8,3,10,1,6,14
node new4 195 320 25 label=4 tone=success hidden=true
arrow newEdge t4 new4 tone=success hidden=true
pointer p on=t0 label=p
step "4 is smaller than 8: follow the left edge."
  move pText -125 88
  highlight t0 t1
step "4 is larger than 3: move toward 6."
  restore t0
  move pText 62 88
  highlight t1 t4
step "4 belongs at the empty left child of 6."
  restore t1 t4
  show new4 newEdge
  hide pText pArrow
`),
  scene('avl-rotation', 'AVL tree rotation', 'Trees & graphs', ['tree', 'avl', 'balance'], 'Rotate an unbalanced subtree while preserving inorder order.', `
node a 220 70 28 label=10
node b 150 160 28 label=6
node c 80 250 28 label=3
arrow ab a b
arrow bc b c
text note 410 150 "balance = +2" mono=true tone=warning
step "The left-left chain is unbalanced at 10."
  highlight a b c tone=warning
step "6 rises; 10 becomes its right child."
  at b 220 70
  at a 290 160
  at c 150 160
  set ab from=b to=a
  set bc from=b to=c
  label note "balance = 0" tone=success
step "The inorder sequence is still 3, 6, 10."
  restore a b c
  highlight a b c tone=success
`),
  scene('min-heap', 'Heapify a min-heap', 'Trees & graphs', ['heap', 'tree', 'priority queue'], 'Swap a parent with its smaller child until the heap rule holds.', `
tree h x=320 y=55 gapX=130 gapY=92 r=27 values=9,4,7,1,6
step "1 is smaller than its parent, 4."
  highlight h1 h3 tone=warning
step "Swap the values while the tree shape stays fixed."
  label h1 "1"
  label h3 "4"
  restore h1 h3
  highlight h1 tone=success
step "1 is smaller than the root, 9: bubble up once more."
  label h0 "1"
  label h1 "9"
  highlight h0 tone=success
`),
  scene('graph-dijkstra', 'Dijkstra shortest path', 'Trees & graphs', ['graph', 'shortest path'], 'Settle the closest unvisited node and relax its outgoing edges.', `
node a 100 160 28 label=A
node b 290 70 28 label=B
node c 290 250 28 label=C
node d 510 160 28 label=D
arrow ab a b label=2
arrow ac a c label=5
arrow bd b d label=3
arrow cd c d label=1
text dist 320 315 "A=0  B=∞  C=∞  D=∞" mono=true
step "Settle A; relax B to 2 and C to 5."
  highlight a tone=success
  highlight ab ac
  label dist "A=0  B=2  C=5  D=∞"
step "B is closest; D becomes 5 via B."
  highlight b tone=success
  highlight bd
  label dist "A=0  B=2  C=5  D=5"
step "C is next; the path through C improves D to 6? No: 5 is shorter."
  highlight c tone=success
  highlight cd tone=warning
step "D is settled at distance 5 along A → B → D."
  restore ab ac bd cd
  highlight ab bd d tone=success
  label dist "A=0  B=2  C=5  D=5  ✓"
`),
  scene('union-find', 'Union by size', 'Trees & graphs', ['graph', 'disjoint set'], 'Attach the smaller root below the larger root.', `
node ra 180 70 28 label=A
node a1 120 180 24 label=1
node a2 240 180 24 label=2
arrow aa1 ra a1
arrow aa2 ra a2
node rb 470 70 28 label=B
node b1 470 180 24 label=3
arrow bb1 rb b1
arrow union rb ra tone=accent hidden=true
step "The roots A and B represent different sets."
  highlight ra rb
step "B's tree is smaller, so B points to A."
  show union
  restore ra rb
  highlight ra tone=success
step "One root now represents the combined set."
  dim rb
  highlight union tone=success
`),
  scene('hash-table', 'Hash-table collision', 'Data structures', ['hashing', 'collision'], 'A second key with the same bucket index joins that bucket chain.', `
grid buckets 100 60 5 1 cell=54 values=[["0"],["1"],["2"],["3"],["4"]]
node k1 340 141 26 label=14
arrow b1 buckets k1 head=none hidden=true
node k2 480 141 26 label=24 tone=accent hidden=true
arrow collision k1 k2 tone=warning hidden=true
step "Hash 14 into bucket 4."
  set buckets highlight=[[4,0]]
  show b1
step "24 hashes to the same bucket: a collision occurs."
  show k2 collision
  highlight k2 tone=warning
step "Separate chaining preserves both keys in the bucket."
  restore k2 collision
  highlight k1 k2 tone=success
`),
  scene('trie', 'Trie prefix lookup', 'Data structures', ['trie', 'strings'], 'Each edge consumes one character of the query.', `
node root 90 160 25 label=∅
node c 220 160 25 label=c
node a 350 160 25 label=a
node t 480 160 25 label=t
arrow e1 root c
arrow e2 c a
arrow e3 a t
text query 320 290 "query = cat" mono=true size=20
step "Consume c and follow its edge."
  highlight root c e1
step "Consume a."
  restore root
  highlight c a e2
step "Consume t; the terminal node confirms the word."
  restore c
  highlight a t e3 tone=success
`),
  scene('lru-cache', 'LRU cache eviction', 'Operating systems', ['cache', 'lru', 'memory'], 'Recent use moves an entry forward; the least recent entry leaves when full.', `
queue cache 100 100 62 items=A,B,C cap=4 label="oldest → newest"
text hit 470 105 "request B" mono=true size=20
step "B is already cached: mark a hit and make B most recent."
  highlight hit tone=success
  set cache items=A,C,B highlight=2
step "D arrives at a full cache."
  label hit "request D" tone=accent
  set cache items=A,C,B,D highlight=3
step "A is least recently used, so the next request evicts A."
  set cache items=C,B,D highlight=
  label hit "evicted A" tone=warning
`),
  scene('paging', 'Virtual-memory paging', 'Operating systems', ['paging', 'memory', 'tlb'], 'Translate a virtual page into a physical frame.', `
table vpn 55 75 100 38 rows=[["VPN","PFN"],["0","5"],["1","2"],["2","7"]] header=true
arrow map 270,155 390,155
box frame 390 120 150 70 label="frame 2" mono=true
text address 55 260 "VPN 1 · offset 24" mono=true
step "VPN 1 selects the second page-table row."
  set vpn highlight=[[2,0],[2,1]]
  highlight address
step "The table supplies physical frame 2."
  highlight map frame
step "The offset stays unchanged inside that frame."
  label frame "frame 2 · offset 24" tone=success
`),
  scene('cpu-pipeline', 'Five-stage CPU pipeline', 'Operating systems', ['cpu', 'pipeline'], 'Instructions occupy different stages in successive cycles.', `
flow f x=36 y=105 w=96 h=52 gap=24 values=Fetch,Decode,Execute,Memory,Write
text cycle 320 55 "cycle 1" mono=true size=20 anchor=middle
step "Instruction I1 enters Fetch."
  highlight f0
  label cycle "cycle 1 · I1 Fetch"
step "I1 advances while I2 enters behind it."
  restore f0
  highlight f0 f1
  label cycle "cycle 2 · I1 Decode · I2 Fetch"
step "Three instructions now overlap without sharing a stage."
  highlight f0 f1 f2
  label cycle "cycle 3 · three in flight"
`),
  scene('producer-consumer', 'Producer–consumer buffer', 'Operating systems', ['concurrency', 'buffer', 'semaphore'], 'Producers fill slots while consumers remove them in FIFO order.', `
queue buffer 110 120 54 items=P1 cap=5 label="bounded buffer"
box producer 40 45 140 50 label="producer"
box consumer 460 45 140 50 label="consumer"
arrow pin producer buffer
arrow pout buffer consumer
step "The producer adds P2 to the next free slot."
  highlight producer pin
  set buffer items=P1,P2 highlight=1
step "The consumer removes P1 from the front."
  restore producer pin
  highlight consumer pout
  set buffer items=P2 highlight=0
step "The buffer is ready for another producer or consumer."
  restore consumer pout buffer
`),
  scene('deadlock', 'Circular-wait deadlock', 'Operating systems', ['deadlock', 'locks', 'processes'], 'Two processes each hold what the other needs.', `
node p1 130 90 30 label=P1
node p2 510 250 30 label=P2
box r1 420 60 100 50 label=R1
box r2 120 220 100 50 label=R2
arrow hold1 p1 r1 label=holds
arrow hold2 p2 r2 label=holds
arrow wait1 r2 p1 label=waits tone=warning
arrow wait2 r1 p2 label=waits tone=warning
step "P1 holds R1 and P2 holds R2."
  highlight p1 p2 r1 r2
step "Each process requests the other resource, closing the cycle."
  highlight wait1 wait2 tone=danger
step "Neither request can complete: break one of the four deadlock conditions."
  dim p1 p2 r1 r2
  highlight wait1 wait2 tone=danger
`),
  scene('dfa', 'Deterministic finite automaton', 'Theory & compilers', ['dfa', 'automata'], 'Each input symbol causes exactly one state transition.', `
node q0 100 160 30 label=q0
node q1 320 80 30 label=q1
node q2 540 160 30 label=q2 tone=success
arrow a01 q0 q1 label=0
arrow a10 q1 q0 label=1 curve=-0.25
arrow a12 q1 q2 label=0
loop l0 on=q0 angle=180 label=1 head=end
loop l2 on=q2 angle=0 label=0,1 head=end
text input 320 290 "input: 0 0 1" mono=true size=20 anchor=middle
step "Read the first 0: q0 moves to q1."
  highlight q0 q1 a01
step "Read the next 0: q1 moves to q2."
  restore q0 q1 a01
  highlight q1 q2 a12
step "The final 1 loops at the accepting state q2."
  restore q1 a12
  highlight q2 l2 tone=success
`),
  scene('pda', 'Pushdown-automaton stack', 'Theory & compilers', ['pda', 'stack'], 'A stack remembers unmatched opening symbols.', `
stack s 110 50 100 38 items=Z cap=6 label="stack"
queue input 330 120 48 items=["(₁","(₂",")₁",")₂"] cap=4 label="input"
step "Read an opening parenthesis and push it."
  set input items=["(₂",")₁",")₂"] highlight=0
  set s items=["Z","(₁"] highlight=1
step "The second opening parenthesis is pushed too."
  set input items=[")₁",")₂"] highlight=0
  set s items=["Z","(₁","(₂"] highlight=2
step "Each closing parenthesis pops one matching symbol."
  set input items=[")₂"] highlight=0
  set s items=["Z","(₁"] highlight=1
step "Input and unmatched opens are exhausted together."
  set input items= highlight=
  set s items=Z highlight=0
  highlight s tone=success
`),
  scene('parser-stack', 'Shift–reduce parsing', 'Theory & compilers', ['parser', 'compiler', 'stack'], 'Shift input tokens, then reduce matching handles to grammar symbols.', `
stack parse 80 55 110 36 items=$ cap=6 label="parser stack"
queue tokens 350 110 48 items=id₁,+,id₂ cap=3 label="input"
code grammar 330 190 250 24 "E → E + T" "T → id"
step "Shift the first id."
  set tokens items=+,id₂ highlight=0
  set parse items=$,id₁ highlight=1
step "Reduce id to T."
  set parse items=$,T highlight=1
  set grammar current=1
step "Shift + and the final id."
  set tokens items= highlight=
  set parse items=$,T,+,id₂ highlight=3
  set grammar current=0
step "Reduce the complete expression to E."
  set parse items=$,E highlight=1 tone=success
`),
  scene('recursion-tree', 'Recursion and call stack', 'Programming', ['recursion', 'call stack'], 'Each recursive call adds a frame; returning removes it.', `
tree calls x=230 y=55 gapX=110 gapY=85 r=25 values="f(3),f(2),f(1),f(0)"
stack frames 470 55 120 34 items="f(3)" cap=4 label="call stack"
step "f(3) calls f(2): push a new frame."
  highlight calls0 calls1
  set frames items="f(3),f(2)" highlight=1
step "Continue to the base case f(0)."
  highlight calls3 tone=success
  set frames items="f(3),f(2),f(1),f(0)" highlight=3
step "The base case returns; its frame pops."
  set frames items="f(3),f(2),f(1)" highlight=
  restore calls3
`),
  scene('function-execution', 'Function execution', 'Programming', ['function', 'scope', 'code'], 'Trace arguments, local state and the returned value.', `
code c 45 45 320 26 "function double(n) {" "  return n * 2" "}" "double(6)"
box scope 440 55 140 55 label="n = –" mono=true
box result 440 170 140 55 label="result = –" mono=true
step "The call binds the argument 6 to n."
  set c current=3
  set scope label="n = 6" tone=accent
step "The return expression evaluates to 12."
  set c current=1
  set result label="result = 12" tone=success
step "The function returns 12 and its local scope disappears."
  dim scope
  set c current=3 marks=3
`),
  scene('async-await', 'Async await scheduling', 'Web & networks', ['javascript', 'async', 'event loop'], 'Await pauses a function without blocking the main thread.', `
flow f x=45 y=105 w=120 h=52 gap=55 values=Start,Await,Resume
code c 70 215 500 22 "const data = await fetch(url)" "render(data)"
text free 420 65 "main thread free" tone=success hidden=true
step "fetch starts; the function reaches await."
  highlight f0 f1
  set c current=0
step "While waiting, other main-thread work can run."
  dim f0
  highlight f1 tone=warning
  show free
step "The response resolves; rendering resumes."
  restore f0 f1
  hide free
  highlight f2 tone=success
  set c current=1
`),
  scene('http-request', 'HTTP request lifecycle', 'Web & networks', ['http', 'request', 'web'], 'A request crosses DNS, connection, server and response phases.', `
flow h x=35 y=110 w=105 h=54 gap=42 values=DNS,Connect,Server,Response
box client 45 40 100 45 label="browser"
box server 495 220 100 45 label="server"
step "Resolve the host name to an IP address."
  highlight h0 client
step "Establish the connection and send the request."
  restore h0
  highlight h1 server
step "The server handles the request and produces a response."
  restore h1
  highlight h2 server
step "The response returns and the browser renders it."
  restore h2 server
  highlight h3 client tone=success
`),
  scene('tcp-handshake', 'TCP three-way handshake', 'Web & networks', ['tcp', 'network'], 'SYN, SYN-ACK and ACK establish a reliable connection.', `
box client 80 50 130 48 label="client"
box server 430 50 130 48 label="server"
line timeline1 145,110 145,295
line timeline2 495,110 495,295
arrow syn 145,130 495,130 label="SYN"
arrow ack 495,190 145,190 label="SYN + ACK"
arrow final 145,250 495,250 label="ACK"
step "The client sends SYN to begin synchronization."
  highlight client syn
step "The server replies with SYN + ACK."
  restore client syn
  highlight server ack
step "The final ACK completes the connection."
  restore server ack
  highlight client server final tone=success
`),
  scene('load-balancer', 'Load balancing', 'Web & networks', ['distributed systems', 'scaling'], 'A load balancer distributes incoming requests across healthy workers.', `
box lb 260 45 120 50 label="load balancer"
node w1 120 230 30 label=W1
node w2 320 230 30 label=W2
node w3 520 230 30 label=W3
arrow e1 lb w1
arrow e2 lb w2
arrow e3 lb w3
queue requests 220 130 40 items=R1,R2,R3 cap=3
step "R1 goes to worker 1."
  set requests items=R2,R3 highlight=0
  highlight lb e1 w1
step "R2 goes to the next healthy worker."
  restore lb e1 w1
  set requests items=R3 highlight=0
  highlight e2 w2
step "R3 uses worker 3; no single worker receives everything."
  restore e2 w2
  set requests items= highlight=
  highlight e3 w3 tone=success
`),
  scene('sql-join', 'SQL inner join', 'Databases', ['sql', 'join', 'tables'], 'Match rows when the foreign key equals the primary key.', `
table users 35 55 90 34 rows=[["id","name"],["1","Ada"],["2","Linus"]] header=true
table orders 350 55 100 34 rows=[["id","user_id"],["10","2"],["11","1"]] header=true
table result 190 225 120 34 rows=[["name","order"],["Linus","10"]] header=true hidden=true
step "Order 10 refers to user 2."
  set orders highlight=[[1,2]]
  set users highlight=[[2,0]]
step "The matching rows combine into one output row."
  show result
  set result highlight=[[1,0],[1,1]] tone=success
step "Order 11 matches Ada in the same way."
  set result rows=[["name","order"],["Linus","10"],["Ada","11"]] highlight=[[2,0],[2,1]]
`),
  scene('database-transaction', 'Atomic database transaction', 'Databases', ['transaction', 'acid', 'rollback'], 'A transfer commits both updates or neither update.', `
box a 70 70 170 60 label="A = 100" mono=true
box b 400 70 170 60 label="B = 40" mono=true
flow tx x=115 y=215 w=105 h=45 gap=48 values=Begin,Debit,Credit,Commit
step "Begin the transaction; debit A by 30."
  highlight tx0 tx1
  label a "A = 70" tone=warning
step "Credit B by the same 30."
  restore tx0
  highlight tx2
  label b "B = 70" tone=warning
step "Commit makes both changes durable together."
  restore a b tx1 tx2
  highlight tx3 a b tone=success
`),
  scene('b-tree', 'B-tree node split', 'Databases', ['b-tree', 'index'], 'A full node splits around its median key.', `
box root 250 45 140 55 label="2 · 5 · 8 · 9" mono=true tone=warning
text capacity 320 130 "capacity = 3 keys" anchor=middle tone=muted
box median 265 40 110 48 label="8" mono=true tone=success hidden=true
box left 100 180 130 48 label="2 · 5" mono=true hidden=true
box right 410 180 140 48 label="9 · 10" mono=true hidden=true
arrow el median left hidden=true
arrow er median right hidden=true
step "Inserting 10 overflows the node."
  label root "2 · 5 · 8 · 9 · 10"
  highlight root tone=danger
step "The median 8 moves up; the remaining keys form two nodes."
  hide root capacity
  show median left right el er
`),
  scene('matrix-multiplication', 'Matrix multiplication', 'Math & AI', ['matrix', 'linear algebra'], 'One output cell is the dot product of a row and a column.', `
grid a 55 85 2 2 cell=56 values=[["1","2"],["3","4"]]
text times 245 150 "×" size=24 anchor=middle
grid b 280 85 2 2 cell=56 values=[["5","6"],["7","8"]]
grid out 500 85 2 2 cell=56 values=[["–","–"],["–","–"]]
step "Row 1 of A and column 1 of B produce 1×5 + 2×7 = 19."
  set a highlight=[[0,0],[0,1]]
  set b highlight=[[0,0],[1,0]]
  set out values=[["19","–"],["–","–"]] highlight=[[0,0]]
step "Row 1 and column 2 produce 22."
  set b highlight=[[0,1],[1,1]]
  set out values=[["19","22"],["–","–"]] highlight=[[0,1]]
step "The remaining row produces 43 and 50."
  restore a b
  set a highlight=[[1,0],[1,1]]
  set out values=[["19","22"],["43","50"]] highlight=[[1,0],[1,1]] tone=success
`),
  scene('gradient-descent', 'Gradient descent', 'Math & AI', ['optimization', 'machine learning'], 'Repeatedly move opposite the gradient toward lower loss.', `
chart loss 70 45 430 220 max=100 bars="Start: 92, Step 1: 92, Step 2: 92" unit=""
node point 160 80 14 label=x tone=accent hidden=true
step "The first gradient step lowers the loss."
  set loss bars=[{"label":"Start","value":92},{"label":"Step 1","value":61,"tone":"accent"},{"label":"Step 2","value":61}]
step "Another step continues downhill."
  set loss bars=[{"label":"Start","value":92},{"label":"Step 1","value":61},{"label":"Step 2","value":34,"tone":"accent"}]
step "Updates stop near the minimum."
  set loss bars=[{"label":"Start","value":92,"tone":"muted"},{"label":"Step 1","value":61,"tone":"muted"},{"label":"Step 2","value":34,"tone":"success"}]
`),
  scene('neural-network', 'Neural-network forward pass', 'Math & AI', ['neural network', 'inference'], 'Activations flow from inputs through hidden units to an output.', `
node x1 80 100 23 label=x1
node x2 80 230 23 label=x2
node h1 300 70 23 label=h1
node h2 300 170 23 label=h2
node h3 300 270 23 label=h3
node out 530 170 26 label=y
arrow a11 x1 h1 head=none
arrow a12 x1 h2 head=none
arrow a21 x2 h2 head=none
arrow a23 x2 h3 head=none
arrow b1 h1 out head=none
arrow b2 h2 out head=none
arrow b3 h3 out head=none
step "Input values activate the first layer."
  highlight x1 x2
step "Weighted sums and nonlinearities activate hidden units."
  restore x1 x2
  highlight a11 a12 a21 a23 h1 h2 h3
step "The output layer combines hidden activations."
  restore a11 a12 a21 a23 h1 h2 h3
  highlight b1 b2 b3 out tone=success
`),
  scene('bayes-rule', 'Bayesian evidence update', 'Math & AI', ['probability', 'bayes'], 'New evidence moves probability from a prior to a posterior.', `
chart p 80 45 450 220 max=1 bars="Prior: 0.2, Posterior: 0.2"
flow evidence x=105 y=285 w=120 h=38 gap=70 values=Prior,Evidence,Posterior
step "A positive test is new evidence."
  highlight evidence1
step "Bayes' rule reweights the prior by likelihood and evidence."
  set p bars=[{"label":"Prior","value":0.2,"tone":"muted"},{"label":"Posterior","value":0.7,"tone":"accent"}]
  highlight evidence2
step "The posterior becomes the prior for the next update."
  set p bars=[{"label":"Prior","value":0.2,"tone":"muted"},{"label":"Posterior","value":0.7,"tone":"success"}]
  restore evidence1 evidence2
`),
  scene('state-machine', 'State-machine transition', 'Interface & product', ['state', 'workflow', 'ui'], 'Events move a component or workflow between explicit states.', `
node idle 100 160 30 label=Idle
node loading 320 75 34 label=Loading
node done 540 160 30 label=Done tone=success
arrow submit idle loading label=submit
arrow resolve loading done label=resolve
arrow reset done idle label=reset curve=0.35
step "Submit starts the loading state and disables duplicate submission."
  highlight idle loading submit
step "Resolve moves to Done; the success UI replaces the spinner."
  restore idle loading submit
  highlight loading done resolve tone=success
step "Reset returns to Idle, ready for another input."
  restore loading done resolve
  highlight done idle reset
`),
  scene('request-state', 'Interface request states', 'Interface & product', ['ui', 'loading', 'error', 'empty'], 'One data region transitions through loading, content, empty and error states.', `
flow s x=40 y=100 w=110 h=52 gap=38 values=Idle,Loading,Content,Error
text region 320 240 "Waiting for input" size=20 anchor=middle
step "Start the request: show a calm loading indicator."
  highlight s0 s1
  label region "Loading…"
step "Data arrives: replace the indicator with content."
  restore s0 s1
  highlight s2 tone=success
  label region "12 results" tone=success
step "A later failure preserves context and offers a retry."
  restore s2
  highlight s3 tone=danger
  label region "Could not load · Retry" tone=danger
`),
  scene('content-pipeline', 'Content publishing pipeline', 'Interface & product', ['cms', 'workflow', 'pipeline'], 'Draft content moves through validation, review and publication.', `
flow p x=35 y=110 w=110 h=52 gap=40 values=Draft,Validate,Review,Published
code check 120 220 400 23 "schema: valid" "links: checked" "preview: approved"
step "Run schema and content checks on the draft."
  highlight p0 p1
  set check current=0
step "A reviewer checks the rendered result."
  restore p0
  highlight p1 p2
  set check current=2
step "Publication makes the exact reviewed version available."
  restore p1 p2
  highlight p3 tone=success
`),
  scene('comparison-dashboard', 'Before-and-after metrics', 'Data & analytics', ['chart', 'comparison', 'performance'], 'Animate measured values while keeping labels and units readable.', `
chart c 70 40 480 230 max=100 unit=" ms" bars="Before: 92, After: 92"
text saving 320 315 "54 ms faster · 59% lower" anchor=middle tone=success size=18 hidden=true
step "The optimized path reduces measured latency."
  explain "Compare like with like" "The After bar shrinks while the axis and units remain fixed." why="A shared scale preserves the meaning of the comparison." key="Motion emphasizes the data; it never changes the measurement."
  set c bars=[{"label":"Before","value":92,"tone":"muted"},{"label":"After","value":38,"tone":"success"}]
step "The saving is 54 ms, about 59%."
  show saving
`),
  scene('binary-addition', 'Binary addition with carry', 'Digital logic', ['bits', 'carry'], 'Add corresponding bits and propagate each carry left.', `
bits a 140 70 bits="0101" cell=52 labels=8,4,2,1
bits b 140 145 bits="0011" cell=52
bits out 140 245 bits="0000" cell=52 tone=success
text op 80 175 "+" size=24
step "1 + 1 produces 0 and carries 1."
  set a highlight=3
  set b highlight=3
  set out bits="0001" highlight=3
step "The carry makes the next column 1 + 1 + 0 = 10."
  set out bits="0011" highlight=2
step "The final sum is 1000, decimal 8."
  set out bits="1000" highlight=0,1,2,3
  restore a b
`),
  scene('flip-flop', 'D flip-flop clock edge', 'Digital logic', ['flip-flop', 'clock', 'state'], 'The stored bit changes only at the active clock edge.', `
bits d 65 65 bits=1 cell=48 labels=D
gate ff 280 65 110 80 kind=buf label="D FF"
bits q 480 65 bits=0 cell=48 labels=Q
line clk 80,220 180,220 180,180 280,180 280,220 380,220 380,180 480,180 480,220 570,220
arrow din d ff head=none
arrow qout ff q head=none
step "D is 1, but Q remains 0 before the clock edge."
  highlight d q
  dim clk
step "The rising edge samples D into the flip-flop."
  restore clk
  highlight ff clk
  set q bits=1 highlight=0
step "Q holds the sampled value until the next active edge."
  restore ff clk d
  highlight q tone=success
`),
]
