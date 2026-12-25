---
id: ports-and-udp
subject: cn
chapter: tcp-and-udp
title: Ports and UDP
order: 1
prerequisites: [encapsulation]
pyq_topics: [cn/transport]
est_minutes: 35
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every number is computed by client/src/motion/network/transport/doors.ts and worked out again by _checks/cn/_ch10_ports.py."
  - "PYQs: src/gate/questions.json (cn/transport); every key derived again in _checks/cn/transport_pyqs.py."
  - "Facts checked against RFC 768 (UDP), RFC 9293 (TCP), RFC 1071 (the checksum), RFC 6335 (port numbers) and RFC 9000 (QUIC)."
updated: "2026-12-24"
---

Music plays, a chat is open, and the browser loads a page. All three get their data through one cable to one address. Why does the song never end up in the chat?

**GATE support.** The 2027 syllabus names TCP and sockets; both stand on the ports of this lesson. It opens the chapter on the layer *between* the network and the programs. First the doors, then the calls a
program makes, then TCP piece by piece.

:::why{#why}
- **The problem:** [IP](lesson:ip-header) brings packets from machine to machine. But a machine runs dozens of programs, and each wants only its own data.
- **The obvious way:** Give every packet to every program, and let each pick out what is meant for it.
- **Where it hurts:** 50 programs would look at 1,000 packets a second, and each could read the data of all the others.
- **The idea:** Write a second, small number into each packet: the door behind which the right program waits.
:::

:::terms{#terms}
- **Transport layer:** The part of the system that brings data from program to program. TCP and UDP are its two protocols.
- **Port:** A number from 0 to 65535 that stands for one door of a machine.
- **Socket:** The door itself, seen by the program: it reads and writes there.
- **Segment, datagram:** What TCP and what UDP hand to IP: a header and data.
- **Checksum:** A small sum over the data. If it does not fit at the other end, something was damaged.
:::

## A letter without a room number

The same trouble exists on paper. Three hundred students share one address.

:::machine{#fig-hostel spec="cn-10-story-hostel" depth="quick"}
:::

- The address and the room are two questions, and **two different people** answer them: the post and the gate.
- So the post needs no list of rooms. In a network, the routers need to know nothing about your programs.

## From “just deliver it” to two protocols

1. **Add only the port.** Data goes to the right program and that is all. *Fails:* damaged data is handed over as if it were good.
2. **Add a checksum.** Damaged data is thrown away. That is **UDP**, 8 bytes and finished. *Fails:* what is thrown away or lost stays lost, and the order may change.
3. **Add numbers, answers and a timer.** Everything arrives, in order. That is **TCP**. *Price:* a greeting before the first byte, and waiting whenever a piece is missing.

Neither is “the better one”. A film needs every byte. A call needs the next word now, not the lost one later.

:::intuition{#picture title="Keep this picture" depth="quick"}
UDP is a postcard: written, thrown in, forgotten. TCP is a phone call: first someone picks up, then you talk in order, and you ask again when a word is lost. Both need the room number.
:::

:::world{#world}
- **Your own doors:** `netstat -an` lists the open sockets of your computer, on Windows, macOS and most Linux systems. The number behind the last colon or dot is the port.
- **Web pages:** The server waits at port 443 for HTTPS. Your browser takes any free high port for itself.
- **DNS:** A name is usually looked up with one UDP datagram there and one back, at port 53.
- **Calls and games:** They mostly use UDP. A word that comes two seconds late is worth nothing.
:::

## What does the transport layer add?

**Picture it:** you are asked what *every* transport protocol must do. Think of the way from the inside. IP has already found the machine. What is the least that is still missing before a program can use the data?

Watch what a port number adds:

:::machine{#fig-ports spec="cn-10-get-port" depth="quick"}
:::

An IP address finds the machine; a **port** finds the program in it. That is the one thing every transport protocol must do. Order,
repair and speed control are extras: TCP has them, UDP does not.

**Rule:** transport = program to program. A port has 16 bits, so it lies between 0 and 65535.

::::example{#ex-layers level="medium" title="Who does it?" depth="quick"}
A packet goes from a browser to a web server over three routers. Which of them looks at the port numbers?

:::step{why="Routers work with the IP header only."}
The three routers read the destination address and pass the packet on.
:::

:::step{why="Only the last machine has several programs to choose from."}
The server's system reads the destination port.
:::

:::answer
Only the **server**. The transport layer lives in the two end machines.
:::
::::

**Spot it:** “over and above the network layer”, “end to end”, “port number”.

:::trick{#trick-must title="Must, or may?" depth="quick"}
For “must be done by a transport protocol”, test each option with **UDP**. What UDP does not do is not a must.

- **Works when:** the question speaks of transport protocols in general.
- **Fails when:** it names TCP. Then order, repair and speed control are all true.
- **Example:** “recovery from losses”: UDP has none, so it is not a must.
:::

::::example{#ex-swap-web view="row" level="easy" title="Ports of the answer" adds="source and destination change places" depth="quick"}
A browser sends from port 50123 to port 443. Which ports has the answer?

:::step{why="The answer must find the program that asked."}
Destination 50123, source 443.
:::

:::answer
**443 → 50123**.
:::

:::machine{#mv-swap-web spec="cn-10-ex-swap-web" depth="quick"}
:::
::::

::::example{#ex-swap-dns view="row" level="medium" title="Who needs a fixed port?" adds="only one side must be known beforehand" depth="quick"}
Why does a name server always use port 53, while the client's port changes every time?

:::step{why="The first packet must find its goal without any help."}
The client has to know the server's port beforehand.
:::

:::step{why="The server learns the client's port from that packet."}
Any free number will do, usually one from 49152 on.
:::

:::answer
The side that is **called** needs a fixed port.
:::

:::machine{#mv-swap-dns spec="cn-10-ex-swap-dns" depth="quick"}
:::
::::

::::example{#ex-port-count view="row" level="gate" title="How many connections at most?" adds="what makes two connections different" depth="quick"}
A client has one IP address and uses the 16384 ports from 49152 to 65535. How many TCP connections can it have to one web server at port 443, and
how many to two such servers?

:::step{why="Address and port of the server are fixed, and so is the client's address."}
Only the client's port can differ: 16384.
:::

:::step{why="With another server address, the same client port may be used again."}
2 × 16384.
:::

:::answer
**16384** and **32768**.
:::
::::

:::pyq{id="cse-2003-cs-28" view="row" title="What must be added to IP?" tests="trick-must" depth="quick"}
:::
:::practice{id="nx-cn-10-01-q01" view="row" title="Jobs of the transport layer" depth="quick"}
:::

## Which socket gets it?

**Picture it:** a web server has one door, 443, and a thousand visitors at the same time. If the door number were all, their data would be mixed. A DNS server also has one door, but there each question stands alone.

A socket is the place where a program and the network meet. The two protocols look for it in different ways.

:::machine{#fig-sockets spec="cn-10-sockets" depth="quick"}
:::

**Rule:** UDP looks at **two** values: destination address and port. TCP looks at **four**: source address and port, destination address and port.

So all UDP senders land in one box, and the program reads from whom each datagram came. With TCP every visitor has a box of its own, although all of them use the same server port.

::::example{#ex-demux level="medium" title="Same port, two clients" depth="quick"}
A and B both send from port 5000 to a server at port 80. How many sockets receive them with UDP, and how many with TCP?

:::step{why="For UDP only the destination counts, and that is the same."}
One socket.
:::

:::step{why="For TCP the source addresses differ."}
Two connections, so two sockets.
:::

:::answer
UDP: **1**. TCP: **2**, and a third one that listens.
:::
::::

**Spot it:** several clients of one server, “same port”, “how many sockets”.

:::trick{#trick-two-or-four title="Two values or four" depth="quick"}
Write source and destination of each segment. UDP: cover the source with your hand. TCP: compare everything. Different lines mean different sockets.

- **Works when:** the TCP segments belong to connections that are already open.
- **Fails when:** the segment is a SYN. It fits no connection and goes to the listening socket.
- **Example:** (A, 5000) and (A, 5001) to port 80: UDP one, TCP two.
:::

::::example{#ex-sockets-udp view="row" level="easy" title="Three senders, UDP" adds="how the program tells them apart" depth="quick"}
Three datagrams come from A:5000, B:5000 and A:5001. In how many queues do they wait, and how can the program answer each of them?

:::step{why="All have the same destination."}
One queue.
:::

:::step{why="The source address and port come along with each datagram."}
recvfrom gives them to the program.
:::

:::answer
**One** queue; the program uses the **source** of each datagram.
:::

:::machine{#mv-sockets-udp spec="cn-10-ex-sockets-udp" depth="quick"}
:::
::::

::::example{#ex-sockets-tcp view="row" level="medium" title="A stranger at a TCP port" adds="a segment that fits no connection" depth="quick"}
A server has connections with A:5000 and B:5000. A segment with data arrives from A:5001. What happens?

:::step{why="No connection has these four values."}
It goes to the listening socket.
:::

:::step{why="That one accepts only a SYN."}
The answer is RST.
:::

:::answer
No program gets the data. The sender gets **RST**.
:::

:::machine{#mv-sockets-tcp spec="cn-10-ex-sockets-tcp" depth="quick"}
:::
::::

::::example{#ex-count-sockets view="row" level="gate" title="Counting sockets and ports" adds="many sockets share one local port" depth="quick"}
A web server at port 80 serves 40 clients, each with 6 connections. How many TCP sockets and how many local ports does the server use?

:::step{why="Each connection has a socket of its own."}
40 × 6 = 240, and one more that listens.
:::

:::step{why="All of them have the local port 80."}
The clients' ports are not the server's ports.
:::

:::answer
**241 sockets, 1 port**.
:::
::::

:::practice{id="nx-cn-10-01-q02" view="row" title="UDP and TCP sockets" depth="quick"}
:::

## Header and checksum

**Picture it:** what is the smallest header that does this job? Ask which field you could leave out. Without the ports nobody knows the door. Without the length nobody knows the end. Without the checksum nobody notices damage. So four fields are left, 2 bytes each.

:::machine{#fig-udp spec="cn-10-udp" depth="quick"}
:::

**Rule:** $\text{Length} = 8 + \text{data}$, so the smallest value is 8.

**Rule:** $\text{data}_{\max} = 65535 - 20 - 8 = 65507$ bytes over IPv4.

The length counts the header too. An empty datagram has length 8, not 0. At the other end 16 bits stop at 65535, and the IP header needs its 20 bytes as well.

TCP and UDP use the same checksum. A sum is easy to compute and to check, and it finds every single wrong bit.

:::machine{#fig-sum spec="cn-10-sum" depth="quick"}
:::

**Rule:** $\text{sum} + \text{checksum} = \text{FFFF}$, where a carry out of the 16 bits is added again at the right.

::::example{#ex-length level="medium" title="Read the length field" depth="quick"}
A UDP header is `C350 0035 0024 1A2B`. How much data follows, and how long is the IPv4 packet without options?

:::step{why="The third field is the length: hex 24 is 36."}
36 − 8 = 28 bytes of data.
:::

:::step{why="IP adds its own 20 bytes."}
20 + 36 = 56.
:::

:::answer
**28 bytes** of data in a packet of **56 bytes**. Check: 20 + 8 + 28 = 56.
:::
::::

::::example{#ex-sum level="medium" title="Three words" depth="quick"}
Compute the checksum of `6660`, `D555` and `8F0C`.

:::step{why="6660 + D555 = 1 3BB5. The carry is added at the right."}
3BB5 + 1 = 3BB6.
:::

:::step{why="No carry this time."}
3BB6 + 8F0C = CAC2.
:::

:::step{why="Flip every bit: each digit becomes F minus itself."}
FFFF − CAC2 = 353D.
:::

:::answer
**353D**. Check: CAC2 + 353D = FFFF.
:::
::::

**Spot it:** “UDP length field”, “largest datagram”, “16-bit one's complement sum”.

:::trick{#trick-hex-sum title="Add in hex, carry at the end" depth="quick"}
Add all words as ordinary hex numbers. Then add what stands left of the last four digits to those four digits. Subtract from FFFF.

- **Works when:** the words have 16 bits.
- **Fails when:** adding the carry makes a new carry. Then add once more.
- **Example:** 6660 + D555 + 8F0C = 1CAC1. CAC1 + 1 = CAC2, checksum 353D.
:::

:::trick{#trick-sum-blind title="What a sum cannot see" depth="quick"}
Ask if the damage changes the **sum**. Two words that change places do not, nor +1 in one word and −1 in another.

- **Works when:** the check is a sum: TCP, UDP, IP header.
- **Fails when:** it is a CRC. There the place of each bit counts, and a swap is noticed.
- **Example:** `4500 0028` and `0028 4500` have the same checksum.
:::

::::example{#ex-udp-max view="row" level="easy" title="The largest datagram" adds="the limit comes from IP" depth="quick"}
A program hands 65507 bytes to UDP. What stands in the length field, and how long is the IPv4 packet?

:::step{why="The header counts."}
65507 + 8 = 65515.
:::

:::step{why="And 20 bytes of IP."}
65535, the largest number that 16 bits can hold.
:::

:::answer
**65515**, in a packet of **65535** bytes. One byte more does not fit.
:::

:::machine{#mv-udp-max spec="cn-10-ex-udp-max" depth="quick"}
:::
::::

::::example{#ex-sum-two view="row" level="medium" title="A carry that comes round" adds="the check at the receiver" depth="quick"}
Compute the checksum of `F0F0` and `1234`. What does the receiver get when it adds everything?

:::step{why="F0F0 + 1234 = 1 0324."}
0324 + 1 = 0325.
:::

:::step{why="FFFF − 0325."}
FCDA.
:::

:::answer
**FCDA**. The receiver gets 0325 + FCDA = **FFFF**.
:::

:::machine{#mv-sum-two spec="cn-10-ex-sum-two" depth="quick"}
:::
::::

::::example{#ex-sum-swap view="row" level="gate" title="Which damage is noticed?" adds="errors that cancel in a sum" depth="quick"}
The words `4500 0028 C0A8` are sent. Which is noticed: (i) the first two change places, (ii) one bit flips, (iii) `4500` becomes `4501` and `0028` becomes `0027`?

:::step{why="The order does not matter for a sum."}
(i) is not noticed.
:::

:::step{why="One bit changes the sum by a power of two, and that is never 0 modulo FFFF."}
(ii) is always noticed.
:::

:::step{why="+1 and −1 cancel."}
(iii) is not noticed.
:::

:::answer
Only **(ii)**.
:::

:::machine{#mv-sum-swap spec="cn-10-ex-sum-swap" depth="quick"}
:::
::::

:::practice{id="nx-cn-10-01-q03" view="row" title="Checksum of three words" depth="quick"}
:::
:::practice{id="nx-cn-10-01-q04" view="row" title="From length to packet" depth="quick"}
:::

## TCP or UDP?

**Picture it:** you write a program and must choose. A bank transfer with a missing digit is a disaster. A video call that stops for half a second to repeat a lost picture is annoying.

The data decides, not the taste.

Ask what the program cannot live without. Then only one protocol is left.

:::machine{#fig-choose spec="cn-10-choose" depth="quick"}
:::

**Rule:** every byte, in order: TCP. No waiting, one short question, or many receivers: UDP.

TCP does **not** promise a speed, a delay, or the borders of messages. QUIC, used by HTTP/3, does TCP's work inside the program, on
top of UDP.

::::example{#ex-choose level="medium" title="Four programs" depth="quick"}
Choose for: remote login, a live voice call, sending email, a DNS question.

:::step{why="A lost key or a lost line cannot be accepted."}
Remote login and email: TCP.
:::

:::step{why="A late sound is useless; one small question needs no handshake."}
Voice call and DNS: UDP.
:::

:::answer
**TCP, UDP, TCP, UDP**.
:::
::::

**Spot it:** a list of applications, or “which statement about TCP is false?”

:::trick{#trick-late title="Is late worse than lost?" depth="quick"}
Imagine one packet missing. If the program would rather go on without it, choose UDP. If it must have it, choose TCP.

- **Works when:** the program sends many packets.
- **Fails when:** the whole exchange is one question and one answer. Then UDP is chosen to save the handshake, and the program asks again.
- **Example:** a stored film is watched with a buffer, so it can wait: TCP.
:::

::::example{#ex-choose-call view="row" level="easy" title="A voice call" adds="sending again can do harm" depth="quick"}
Why would TCP make a call worse when a packet is lost?

:::step{why="TCP keeps the order."}
Everything behind the lost packet waits until it has come again.
:::

:::answer
One lost packet of 20 ms becomes a pause of **at least one RTT**.
:::

:::machine{#mv-choose-call spec="cn-10-ex-choose-call" depth="quick"}
:::
::::

::::example{#ex-choose-dns view="row" level="medium" title="A DNS question" adds="the time of a handshake" depth="quick"}
RTT is 40 ms. How long until the answer is there, with UDP and with TCP? Ignore all other times.

:::step{why="UDP: question and answer."}
40 ms.
:::

:::step{why="TCP: one RTT to open, then question and answer."}
80 ms.
:::

:::answer
**40 ms** against **80 ms**.
:::

:::machine{#mv-choose-dns spec="cn-10-ex-choose-dns" depth="quick"}
:::
::::

::::example{#ex-choose-false view="row" level="gate" title="True of TCP, or not?" adds="what TCP never promises" depth="quick"}
Which are false? (i) 100 bytes per second are guaranteed. (ii) Two writes come out as two reads. (iii) Data flows both ways at once. (iv) A receiver can
name blocks it got behind a hole.

:::step{why="TCP slows down as much as it must, and it is a stream."}
(i) and (ii) are false.
:::

:::step{why="Full duplex, and the SACK option of RFC 2018."}
(iii) and (iv) are true.
:::

:::answer
**(i) and (ii)**.
:::
::::

:::pyq{id="cse-2015-3-cs-22" view="row" title="Three statements about TCP" tests="trick-late" depth="quick"}
:::
:::pyq{id="cse-2013-cs-12" view="row" title="Multimedia, files, DNS and email" tests="trick-late" depth="quick"}
:::
:::pyq{id="cse-2012-cs-22" view="row" title="The transport protocol of email" tests="trick-late" depth="quick"}
:::
:::pyq{id="it-2004-it-23" view="row" title="Which statement about TCP is false?" tests="trick-late" depth="quick"}
:::
:::practice{id="nx-cn-10-01-q05" view="row" title="When UDP is the better choice" depth="quick"}
:::

:::summary{#summary title="On one screen"}
- The address finds the machine, the port finds the program. Ports have 16 bits.
- UDP finds its socket by two values, TCP by four. Every TCP connection has a socket of its own.
- UDP header: source port, destination port, length, checksum. 8 bytes; the length counts them too.
- At most 65507 bytes of data in one datagram over IPv4.
- Checksum: add 16-bit words, bring the carry round, flip. The receiver wants FFFF. A swap is not seen.
- Every byte in order: TCP. Late is useless, one question, or many receivers: UDP. TCP promises no speed and no message borders.
:::

Next: [Sockets](lesson:sockets).
