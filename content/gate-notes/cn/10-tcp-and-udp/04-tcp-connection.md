---
id: tcp-connection
subject: cn
chapter: tcp-and-udp
title: Opening and closing a connection
order: 4
prerequisites: [tcp-segment]
pyq_topics: [cn/transport]
est_minutes: 40
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every run is computed by client/src/motion/network/rules/connection.ts; every answer is worked out again by _checks/cn/ch10_lessons.py."
  - "PYQs: src/gate/questions.json (cn/transport); every key derived again in _checks/cn/transport_pyqs.py."
  - "Facts checked against RFC 9293, Transmission Control Protocol, sections 3.3.2, 3.5 and 3.6, and RFC 6528 on first sequence numbers."
updated: "2026-12-24"
---

You open a web page, and your laptop sends three tiny segments back and forth before it asks for the page. That costs a whole round trip. Why not just ask at once?

**In the GATE 2027 syllabus.** Almost every year has a question on it.

:::why{#why}
- **The problem:** Both sides will count bytes. Each picks its own first number at random, and the other one must know it before the first byte makes sense.
- **The obvious way:** Send the number together with the data and hope.
- **Where it hurts:** The network loses segments and delivers old ones late. A server would accept a request from ten minutes ago as a new one, and keep memory for a client that is long gone.
- **The idea:** Say your number, hear it confirmed, and do the same in the other direction. Only then begin. At the end say goodbye in both directions too.
:::

:::terms{#terms}
- **Flag:** One bit in the header that says what this segment is for.
- **SYN:** “Let us begin. My first number is …”
- **ACK:** “I have everything before this number.”
- **FIN:** “I send nothing more.” Hearing still goes on.
- **RST:** “I know nothing about this connection. Stop.”
- **State:** What one side remembers about the connection at this moment, such as ESTABLISHED.
- **MSL:** The longest time an old segment is expected to survive in the network.
:::

## Two friends on a crackling line

Both must be sure, and neither can see the other. Follow after each sentence who knows what.

:::machine{#fig-agree spec="cn-10-story-agree" depth="quick"}
:::

- To be sure, each side needs an **answer** to its own sentence.
- That makes four messages: two numbers and two answers.
- The answer and the number of your friend fit into one sentence. So **three** are enough.

## What must be remembered, and what can go wrong

A connection is not a cable. It exists only as a note in the memory of both sides. From this all the rest of the lesson follows:

1. **A message is lost.** Then one note is newer than the other. *Repair:* whoever waits for an answer repeats the question.
2. **An old message comes late.** It would open a connection nobody wants. *Repair:* the third segment. Without it nothing opens.
3. **One side is finished, the other is not.** *Repair:* each direction is closed by itself, with its own FIN.
4. **The last goodbye is lost.** *Repair:* the one who said it stays near the phone for a while. That is TIME-WAIT.
5. **One side crashes.** Its note is gone. *Repair:* it answers “I do not know you”, the RST.

:::intuition{#picture title="Keep this picture" depth="quick"}
“Can you hear me?” “Yes, can you hear me?” “Yes.” After these three both know that the line works in both directions. With two, the second speaker would still be guessing.
:::

:::world{#world}
- **Every HTTPS page:** With HTTP/1.1 and HTTP/2 the three segments come before everything else. On a way with 200 ms RTT that is 200 ms in which nothing seems to happen.
- **Your own states:** `netstat -an` shows ESTABLISHED, TIME_WAIT and CLOSE_WAIT beside each connection. Close a page and look again.
- **SYN flood:** An attacker sends many SYNs and never the third segment. The server fills up with half-open notes.
- **Reusing connections:** Browsers keep a connection open for the next picture, to save the greeting.
:::

## The three segments

**Picture it:** now the same three sentences, written as TCP writes them. Exam questions give you some of the numbers and ask for the missing ones, so follow where each one comes from.

Each side picks a first number at random and must know that the other side has it. That needs a number and an ACK in each
direction. The server puts its ACK and its own number into one segment, so three are enough.

:::machine{#fig-handshake spec="cn-10-handshake" depth="quick"}
:::

**Rule:** a SYN with number $x$ is answered with $\text{ack} = x + 1$. A SYN uses up one number, a bare ACK none.

“Uses up one number” means: it is counted as if it were one byte. That way it can be confirmed like data. An ACK is never confirmed, so it needs no number.

Why not only two segments? Because the network can deliver a request that is long dead.

:::machine{#fig-old-syn spec="cn-10-old-syn" depth="quick"}
:::

::::example{#ex-fill level="medium" title="Fill in the numbers" depth="quick"}
P opens a connection to Q. P starts at 4200, Q at 900. Write all three segments.

:::step{why="Nothing has come from Q, so there is no ACK."}
P → Q: SYN, seq 4200.
:::

:::step{why="Q confirms 4200 by asking for the next number, and shows its own."}
Q → P: SYN and ACK, seq 900, ack 4201.
:::

:::step{why="The SYN of P used up 4200. Now P confirms 900."}
P → Q: ACK, seq 4201, ack 901.
:::

:::answer
SYN 4200; SYN+ACK 900, ack 4201; ACK, seq **4201**, ack **901**. Check: each SYN number comes back once, plus one.
:::
::::

**Spot it:** “three-way handshake”, with flags, SEQ or ACK numbers in the options.

:::trick{#trick-flags title="One SYN each, no ACK at the start" depth="quick"}
Write SYN once for each side and ACK on everything except the very first segment. The flags are 10, 11, 01 (SYN, ACK).

- **Works when:** one side calls and the other one listens.
- **Fails when:** both call at the same time. Then four segments travel, and two of them are SYN+ACK.
- **Example:** “the third has SYN = 1” is false: the client has already shown its number.
:::

:::trick{#trick-plus-one title="SYN and FIN cost one" depth="quick"}
The ACK number is the other side's sequence number, plus its data bytes, plus 1 if it has SYN or FIN.

- **Works when:** nothing before this segment is missing.
- **Fails when:** an earlier segment was lost. The ACK then stays at the hole.
- **Example:** SYN 4200 gives ack 4201. 100 bytes from 4201 give ack 4301.
:::

::::example{#ex-hs-data view="row" level="easy" title="The third segment brings the request" adds="the last ACK may carry data" depth="quick"}
The client starts at 3000, the server at 8000. A request of 400 bytes travels with the third segment. What does the server acknowledge?

:::step{why="SYN used up 3000."}
The request has the numbers 3001 to 3400.
:::

:::step{why="ACK names the next number wanted."}
The server answers ack 3401.
:::

:::answer
**3401**.
:::

:::machine{#mv-hs-data spec="cn-10-ex-hs-data" depth="quick"}
:::
::::

::::example{#ex-hs-both view="row" level="medium" title="Data both ways" adds="each direction counts for itself" depth="quick"}
The client starts at 700 and sends 200 bytes with the third segment. The server starts at 90 and then sends 500 bytes. Give the last
ACK number of each side.

:::step{why="From the client: SYN and 200 bytes."}
700 + 1 + 200 = 901 is wanted by the server.
:::

:::step{why="From the server: SYN and 500 bytes."}
90 + 1 + 500 = 591 is wanted by the client.
:::

:::answer
Server: ack **901**. Client: ack **591**.
:::

:::machine{#mv-hs-both spec="cn-10-ex-hs-both" depth="quick"}
:::
::::

::::example{#ex-hs-wrap view="row" level="medium" title="The largest first number" adds="after the last number comes 0" depth="quick"}
A client happens to choose $2^{32} - 1$. Which ACK number does the server send?

:::step{why="The field has 32 bits, so numbers are counted modulo 2^32."}
$2^{32} - 1 + 1 = 2^{32}$, and that is 0.
:::

:::answer
**0**. The first data byte has number 0 as well.
:::
::::

::::example{#ex-hs-time view="row" level="gate" title="When does the reply arrive?" adds="the price of a handshake in time" depth="quick"}
RTT is 80 ms. The client opens a connection and sends a small request as early as it may. The server needs 10 ms to answer. All
transmission times are negligible. When has the client the reply, counted from its SYN?

:::step{why="The client may send data as soon as SYN+ACK is here."}
The request leaves after one RTT: 80 ms.
:::

:::step{why="Request and reply need one more RTT, plus the server's work."}
80 + 80 + 10 = 170 ms.
:::

:::answer
**170 ms**. The third segment costs no time of its own: the request rides on it.
:::
::::

:::pyq{id="cse-2025-1-cs-12" view="row" title="Which flags are set?" tests="trick-flags" depth="quick"}
:::
:::pyq{id="cse-2024-1-cs-19" view="row" title="N_P and N_Q" tests="trick-plus-one" depth="quick"}
:::
:::pyq{id="cse-2021-2-cs-7" view="row" title="What does Q send back?" tests="trick-plus-one" depth="quick"}
:::
:::practice{id="nx-cn-10-04-q01" view="row" title="True about the three segments" depth="quick"}
:::
:::practice{id="nx-cn-10-04-q02" view="row" title="ACK after the first data" depth="quick"}
:::

## One of the three is lost

**Picture it:** the greeting has three segments, and each of them can vanish. Three different things then happen. Before you press play, ask for each side: is it waiting for something?

Nobody is told about a loss. Whoever waits for an answer sends the same segment again when its timer runs out.
The third segment is special: nothing answers it.

:::machine{#fig-lost spec="cn-10-lost-handshake" depth="quick"}
:::

**Rule:** a side is ESTABLISHED from the moment its **own** SYN is acknowledged.

::::example{#ex-lost-who level="medium" title="Who believes what?" depth="quick"}
The SYN+ACK is lost. Name both states before any timer runs out. Who sends next?

:::step{why="The client's SYN is not acknowledged."}
Client: SYN-SENT.
:::

:::step{why="The server got a SYN and answered; its own SYN is not acknowledged."}
Server: SYN-RECEIVED.
:::

:::answer
**Both** wait with a timer, because both have sent a SYN without an answer. The first timer to run out decides.
:::
::::

**Spot it:** “loss of the SYN+ACK”, “the final ACK is lost”, or a server with many half-open connections.

:::trick{#trick-own-syn title="Ask: has my SYN come back?" depth="quick"}
For each side, look for an ACK of its own SYN that **arrived**. Yes: ESTABLISHED. No: not yet.

- **Works when:** the question stops at some moment of the opening.
- **Fails when:** an RST has arrived since. Then nothing is left of the connection.
- **Example:** third segment lost: the client has its ACK and is ESTABLISHED, the server is still in SYN-RECEIVED.
:::

::::example{#ex-lost-first view="row" level="easy" title="The first segment is lost" adds="the same number is sent again" depth="quick"}
The SYN with number 1000 is lost. What does the client send when its timer runs out, and what does the server know until then?

:::step{why="Nothing has reached the server."}
The server is still in LISTEN and knows nothing.
:::

:::step{why="It is the same request, so it keeps its number."}
The client sends SYN 1000 again.
:::

:::answer
**SYN 1000**, not 1001. The connection opens one timeout later.
:::

:::machine{#mv-lost-first spec="cn-10-ex-lost-first" depth="quick"}
:::
::::

::::example{#ex-lost-third view="row" level="medium" title="Data repairs the lost ACK" adds="every later segment carries the same ACK" depth="quick"}
The third segment is lost. The client then sends 500 bytes. Is the connection stuck?

:::step{why="The client's own SYN was acknowledged."}
The client is ESTABLISHED and may send.
:::

:::step{why="Every segment after the SYN has an ACK number."}
The data says ack 5001. That is what the server was waiting for.
:::

:::answer
**No.** The first data segment moves the server to ESTABLISHED. No timer is needed.
:::

:::machine{#mv-lost-third spec="cn-10-ex-lost-third" depth="quick"}
:::
::::

::::example{#ex-syn-flood view="row" level="gate" title="A flood of SYNs" adds="half-open connections take up room" depth="quick"}
A server holds at most 256 connections in SYN-RECEIVED and gives each one up after 64 s. An attacker sends SYNs from addresses that
never answer. Which rate keeps the table full?

:::step{why="Each entry stays for the whole 64 s, because no third segment comes."}
In 64 s, all 256 places become free once.
:::

:::step{why="They must be filled as fast as they become free."}
256 / 64 = 4.
:::

:::answer
**4 SYNs a second**. A cure is the SYN cookie: the server hides the entry in its first number and keeps nothing until the third segment.
:::
::::

:::pyq{id="it-2008-it-69" view="row" title="Which statements about the loss are true?" tests="trick-own-syn" depth="quick"}
:::
:::practice{id="nx-cn-10-04-q03" view="row" title="States after a lost third segment" depth="quick"}
:::

:::proof{#proof-never-sure depth="deep"}
**No number of segments makes both sides sure.** Suppose a plan with the fewest segments after which both sides are sure that both are sure. Look at its last segment.
Its sender cannot know if it arrived, so it must be content in both cases. Then the plan also works without that segment, and
was not the shortest. So no such plan exists.

TCP does not try. After three segments each side knows that its **number** has arrived. What is still open, the fate of the third one,
is settled by the next data segment or by a timer.
:::

## Which state is it in?

**Picture it:** you have sent everything, but the other side is still sending you a large file. You want to say goodbye without cutting it off. On the phone you would say: “That was all from me, go on.”

Each direction ends by itself. FIN means: I send nothing more, but I still listen. So closing takes two FINs and two ACKs, and
either side may begin.

:::machine{#fig-close spec="cn-10-close" depth="quick"}
:::

**Rule:** the side that closes first goes through FIN-WAIT-1, FIN-WAIT-2 and TIME-WAIT. The other one goes through CLOSE-WAIT and LAST-ACK.

::::example{#ex-state level="medium" title="Read off the states" depth="quick"}
A client calls close. The server's ACK arrives, then 300 more bytes, then the server's FIN. Give the client's state after each event.

:::step{why="close sends the FIN."}
FIN-WAIT-1.
:::

:::step{why="Its FIN is confirmed; the other direction is still open."}
FIN-WAIT-2. The 300 bytes change nothing: it may still receive.
:::

:::step{why="Now both directions are finished, and its ACK may get lost."}
TIME-WAIT.
:::

:::answer
**FIN-WAIT-1, FIN-WAIT-2, FIN-WAIT-2, TIME-WAIT**.
:::
::::

**Spot it:** a state name such as FIN-WAIT-2 or CLOSE-WAIT, or “who may close first?”

:::trick{#trick-first-closer title="First to close, first to wait" depth="quick"}
Do not ask who is the client. Ask who sent the first FIN. That side has the states with **WAIT and a number**, then TIME-WAIT.

- **Works when:** one FIN arrives before the other side has sent its own.
- **Fails when:** the two FINs cross. Both go through CLOSING, and both end in TIME-WAIT.
- **Example:** a web server that closes first is in FIN-WAIT-2; the browser is in CLOSE-WAIT.
:::

:::trick{#trick-three-or-four title="Three segments or four?" depth="quick"}
Look at the second side when the FIN comes. Nothing left to send: its ACK and FIN share one segment, three in all. Otherwise four.

- **Works when:** you count only FINs and their ACKs.
- **Fails when:** the FINs cross. It is always four then, because each FIN left before the other came.
- **Example:** the server still has 300 bytes: FIN, ACK, (data), FIN, ACK.
:::

::::example{#ex-close-three view="row" level="easy" title="A server with nothing left" adds="ACK and FIN share a segment" depth="quick"}
The client closes, and the server closes at once. Which states does the client pass?

:::step{why="The answer has ACK and FIN together."}
The client gets both at once, so it never waits for a FIN alone.
:::

:::answer
FIN-WAIT-1, then **TIME-WAIT**. FIN-WAIT-2 is left out.
:::

:::machine{#mv-close-three spec="cn-10-ex-close-three" depth="quick"}
:::
::::

::::example{#ex-close-server view="row" level="medium" title="The server closes first" adds="the names do not belong to client or server" depth="quick"}
A web server closes a connection that has been quiet for too long. The browser closes a little later. Which side is in TIME-WAIT at the end?

:::step{why="The first FIN comes from the server."}
The server goes through FIN-WAIT-1 and FIN-WAIT-2; the browser is in CLOSE-WAIT.
:::

:::step{why="The browser's FIN is the second one."}
The browser waits in LAST-ACK for the server's ACK.
:::

:::answer
**The server.**
:::

:::machine{#mv-close-server spec="cn-10-ex-close-server" depth="quick"}
:::
::::

::::example{#ex-fin-data view="row" level="medium" title="The number of a FIN" adds="a FIN stands behind the data" depth="quick"}
The client's next number is 5000. It sends 1000 bytes and then closes. Give the number of its FIN, and the ACK for it.

:::step{why="The bytes use 5000 to 5999."}
The FIN has number 6000.
:::

:::step{why="A FIN uses up one number."}
The ACK is 6001.
:::

:::answer
FIN **6000**, ack **6001**.
:::

:::machine{#mv-fin-data spec="cn-10-ex-fin-data" depth="quick"}
:::
::::

::::example{#ex-close-both view="row" level="gate" title="Both close at once" adds="the state in the middle of the diagram" depth="quick"}
Both programs call close in the same millisecond. How many segments travel, and which states does each side pass?

:::step{why="Each side gets a FIN while it waits for an ACK."}
FIN-WAIT-1, then CLOSING.
:::

:::step{why="Each FIN is confirmed by a segment of its own."}
Two FINs and two ACKs. Then both are in TIME-WAIT.
:::

:::answer
**Four** segments. Both sides: FIN-WAIT-1, **CLOSING**, TIME-WAIT, CLOSED.
:::

:::machine{#mv-close-both spec="cn-10-ex-close-both" depth="quick"}
:::
::::

:::pyq{id="cse-2026-1-cs-8" view="row" title="One true statement about TCP" tests="trick-first-closer" depth="quick"}
:::
:::pyq{id="cse-2017-1-cs-14" view="row" title="Waiting for the server's FIN" tests="trick-first-closer" depth="quick"}
:::
:::practice{id="nx-cn-10-04-q04" view="row" title="Match events and states" depth="quick"}
:::
:::practice{id="nx-cn-10-04-q05" view="row" title="Segments after a half close" depth="quick"}
:::

## How long does TIME-WAIT last?

**Picture it:** you say the last “bye” and hang up at once. If your friend did not hear it, they ask again, and nobody is there any more. How long would you stay on the line to be safe?

The last ACK can be lost, and nobody confirms an ACK. So the side that sent it must stay long enough to answer once more.

:::machine{#fig-two-msl spec="cn-10-two-msl" depth="quick"}
:::

**Rule:** $T_{\text{wait}} = 2 \times \text{MSL}$, counted from the last ACK this side sent.

Why twice? Your ACK may live one MSL on its way there. If it is lost, the repeated FIN may take one MSL back. After that nothing old is left in the network either.

::::example{#ex-two-msl level="medium" title="From the ACK to the end" depth="quick"}
MSL is 60 s. A client sends its FIN at 0 s; ACK and FIN of the server arrive together at 0.1 s. When is the client CLOSED?

:::step{why="The wait begins with the last ACK, which leaves when the FIN arrives."}
TIME-WAIT begins at 0.1 s.
:::

:::step{why="One lifetime for the ACK, one for a FIN sent again."}
$2 \times 60 = 120$ s.
:::

:::answer
At **120.1 s**. The wait is over a thousand round trips long: it is measured in lifetimes, not in RTT.
:::
::::

**Spot it:** “maximum segment lifetime”, or “when may the same ports be used again?”

:::trick{#trick-who-waits title="One side waits, the other is gone" depth="quick"}
Add 2 MSL only for the side that closed first. The other side is CLOSED as soon as the last ACK arrives.

- **Works when:** the FINs did not cross.
- **Fails when:** both closed at once. Then both wait for 2 MSL.
- **Example:** MSL 30 s, the server closed second: it is free at once, the client after 60 s.
:::

::::example{#ex-msl-free view="row" level="easy" title="Two sides, two answers" adds="only one side pays" depth="quick"}
MSL is 120 s and RTT 0.2 s. The client closes first and sends the last ACK at time 0. When is each side CLOSED?

:::step{why="The server needs only this ACK, half an RTT away."}
Server: 0.1 s.
:::

:::step{why="The client waits for two lifetimes."}
Client: 240 s.
:::

:::answer
Server after **0.1 s**, client after **240 s**.
:::

:::machine{#mv-msl-free spec="cn-10-ex-msl-free" depth="quick"}
:::
::::

::::example{#ex-last-ack view="row" level="medium" title="The last ACK is lost" adds="the wait begins again" depth="quick"}
MSL is 60 s, one way takes 50 ms. The server sends its FIN at 50 ms. The client's last ACK, sent at 100 ms, is lost. The server's timer is
1 s. When is the client CLOSED?

:::step{why="The server hears nothing for 1 s."}
FIN again at 1050 ms. It arrives at 1100 ms.
:::

:::step{why="A new last ACK leaves, so the wait starts from there."}
1.1 s + 120 s.
:::

:::answer
**121.1 s**.
:::

:::machine{#mv-last-ack spec="cn-10-ex-last-ack" depth="quick"}
:::
::::

::::example{#ex-msl-ports view="row" level="gate" title="Running out of ports" adds="a wait limits the rate of connections" depth="quick"}
A client opens short connections to one port of one server and always closes first. It has 30000 ports to choose from, MSL is 30 s. The
connections themselves take no time. How many can it open in a second, on average?

:::step{why="Address and port of the server are fixed, so only the client's port can differ."}
A port is blocked for 2 × 30 = 60 s after each use.
:::

:::step{why="Each port serves one connection in 60 s."}
30000 / 60 = 500.
:::

:::answer
**500 a second**. If the server closed first, the client's ports would be free at once.
:::
::::

:::practice{id="nx-cn-10-04-q06" view="row" title="When may the ports be used again?" depth="quick"}
:::

## Crash, reset, half-open

**Picture it:** the power goes out at the server and comes back. It has forgotten all its connections. Your laptop has not noticed anything and still believes that it is connected.

A connection is two memories. If one side loses its memory, no message says so. The other side finds out only when it sends.

:::machine{#fig-crash spec="cn-10-crash" depth="quick"}
:::

**Rule:** a segment for a connection that does not exist is answered with RST.

::::example{#ex-crash level="medium" title="Two clients, one crash" depth="quick"}
A server restarts. Client A only waits. Client B sends 100 bytes. What does each learn, without keepalive?

:::step{why="The new server knows neither client, so it sends nothing by itself."}
A hears nothing, and may wait for ever.
:::

:::step{why="B's segment belongs to no connection."}
B gets RST and closes.
:::

:::answer
A stays **ESTABLISHED**, B is **CLOSED**. Nobody gets a FIN.
:::
::::

**Spot it:** “the server crashed and rebooted”, “no keepalive”, RST against FIN.

:::trick{#trick-who-speaks title="Who sends, learns" depth="quick"}
After a crash, ask only: does the living side send anything? Yes: RST comes back. No: it waits without end.

- **Works when:** the machine is up again and there is no keepalive timer.
- **Fails when:** the machine is still off. Then nobody can send RST, and the sender gives up after many timeouts.
- **Example:** a client that waits for the answer to a request sent long ago hears nothing.
:::

::::example{#ex-port-closed view="row" level="easy" title="Nobody listens" adds="RST also refuses a new connection" depth="quick"}
A client sends SYN to a machine that is running, but no program listens on that port. What comes back?

:::step{why="There is no socket in LISTEN, so there is nothing to connect to."}
The machine sends RST. No timer is needed.
:::

:::answer
**RST**. The program is told that the connection was refused.
:::

:::machine{#mv-port-closed spec="cn-10-ex-port-closed" depth="quick"}
:::
::::

::::example{#ex-crash-idle view="row" level="medium" title="Back in LISTEN" adds="the port itself is free again" depth="quick"}
The server program starts again and listens on its old port. Then a segment of the old connection arrives. Is it accepted?

:::step{why="LISTEN accepts only a SYN."}
100 bytes with an ACK number are not a request.
:::

:::answer
**No**, RST. But a new SYN from the same client would be welcome.
:::

:::machine{#mv-crash-idle spec="cn-10-ex-crash-idle" depth="quick"}
:::
::::

::::example{#ex-old-syn view="row" level="gate" title="The client says RST" adds="either side can send it, also in the handshake" depth="quick"}
An old SYN with number 700 reaches a server in LISTEN, which starts at 9000. The client has no such connection. Write the segments that follow
and the server's states.

:::step{why="The server cannot see that the SYN is old."}
SYN+ACK, seq 9000, ack 701. The server is in SYN-RECEIVED.
:::

:::step{why="The client has nothing with 700. It takes the number the other side is waiting for."}
RST, seq 701.
:::

:::answer
SYN+ACK, then **RST with seq 701**. The server: LISTEN, SYN-RECEIVED, **LISTEN**.
:::
::::

:::pyq{id="cse-2021-1-cs-44" view="row" title="The server crashed and rebooted" tests="trick-who-speaks" depth="quick"}
:::
:::practice{id="nx-cn-10-04-q07" view="row" title="What can come back?" depth="quick"}
:::
:::practice{id="nx-cn-10-04-q08" view="row" title="RST or FIN" depth="quick"}
:::

:::summary{#summary title="On one screen"}
- Opening: SYN x; SYN+ACK y, ack x + 1; ACK, ack y + 1. SYN and FIN cost one number, a bare ACK none.
- Three and not two: an old SYN must not connect the server to nobody.
- A side is ESTABLISHED when its own SYN is acknowledged. Data after a lost third segment repairs it.
- Closes first: FIN-WAIT-1, FIN-WAIT-2, TIME-WAIT. The other: CLOSE-WAIT, LAST-ACK. FINs cross: CLOSING.
- TIME-WAIT lasts 2 MSL from the last ACK sent: one lifetime for the ACK, one for the FIN that comes again.
- After a crash only a sender learns the truth, by RST. A side that waits may wait for ever.
:::

Next: [Loss, ACKs and the timer](lesson:tcp-loss-and-timer).
