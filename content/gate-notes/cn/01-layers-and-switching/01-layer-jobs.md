---
id: layer-jobs
subject: cn
chapter: layers-and-switching
title: What each layer does
order: 1
prerequisites: []
pyq_topics: [cn/layering]
est_minutes: 35
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every answer is checked by _checks/cn/ch01_lessons.py, ch01_tricks.py and ch01_practice.py."
  - "PYQs: src/gate/questions.json (cn/layering); every key derived again in _checks/cn/ch01_pyqs.py."
  - "Facts checked against RFC 1122, Kurose and Ross, Computer Networking, chapter 1, and Tanenbaum and Wetherall, Computer Networks, chapter 1."
updated: "2026-12-24"
---

You tap a photo, and a second later it is on your screen. It lay on a computer in another city, and it came over wires, light and radio, through
machines that nobody planned together. How can that work at all?

This lesson opens the whole subject: why networks exist, what they are made of, and why the work is cut into **layers**.

Scope: **GATE 2027** (principles of layering).

:::why{#why}
- **The problem:** A computer alone knows only what is on its own disk. Your bank account, your exam result and your friend’s photo are on machines in other cities.
- **The obvious way:** Pull a cable to every machine you need, or carry a disk there.
- **Where it hurts:** The disk takes a day, and the answer another day. And 1000 machines with a cable for every pair need 499,500 cables.
- **The idea:** One network for all. Every machine has one cable to a box nearby, the boxes pass data on, and everybody follows the same rules.
:::

:::terms{#terms}
- **Host:** A machine at the edge of the network that runs programs: laptop, phone, server.
- **Link:** One cable or one radio connection between two neighbours.
- **Switch and router:** The boxes in between. A switch joins the machines of one building, a router joins networks.
- **Packet:** A piece of data with an address on it.
- **Protocol:** The rules for one conversation: who says what, in which form, and what the answer is.
- **Process:** A running program. A host runs many at the same time.
- **Port:** The number that says which process on a host is meant.
- **Layer:** One part of the whole job, with its own protocols.
:::

## A world without networks

Four friends want to share photos. The simplest idea is a cable for every pair.

:::machine{#fig-cables spec="cn-01-story-cables" depth="quick"}
:::

- The number of cables grows much faster than the number of houses: $n(n-1)/2$ for $n$ of them.
- One box in the middle cuts it down to one cable for each house.
- But a **shared** box must be told whom a photo is for. From here on the cables are the easy part, and the rules are the hard one.

## What a network is made of

Join many such boxes, and you have the Internet. Watch one photo come through it:

:::machine{#fig-photo spec="cn-01-story-photo" depth="quick"}
:::

- **Hosts** at the edge want something or have something.
- **Links** carry bits from one neighbour to the next. They know nothing else.
- **Switches and routers** choose the next step for each packet.
- **Protocols** make machines of different makers understand each other.

## One big program, or small jobs?

Somebody has to write the software for all this. Build it yourself. Each idea fails, and its failure gives the next part.

1. **One program does everything**, from the photo down to the voltage. *Fails:* you change from cable to Wi-Fi, and every program in the world must be written again.
2. **Give the signals to a part of their own.** It puts bits on a cable, on glass or on radio. *Fails:* noise breaks bits, and several machines hear them.
3. **Add a part that brings data safely to the next machine.** *Fails:* the server is not the next machine. It is many links away.
4. **Add a part that finds the way**, router by router. *Fails:* the host has the packet, but the browser, the mail program and a game all run there.
5. **Add a part that finds the right program**, and can ask again for what got lost. Now the programs themselves only have to agree on what they say.

Five parts stand there now. These are the five **layers**. The post has worked like this for a long time:

:::machine{#fig-letter spec="cn-01-story-letter" depth="quick"}
:::

:::intuition{#picture title="Keep this picture" depth="quick"}
You write to Asha. The post office plans the way. The driver takes a bag along one road. Everybody does one job and trusts the one below.

That is why a plane can replace a train without a word to you.
:::

:::world{#world}
- **Change the lowest part:** Load a page over Wi-Fi, then over a cable. The browser is the same program, and it does not notice.
- **See the third part:** Type `tracert example.com` on Windows, or `traceroute example.com` on Linux and Mac. Each line is one router on the way.
- **See your own numbers:** `ipconfig /all` (Windows) or `ip addr` (Linux) shows an address for the link and one for the network.
- **See the top part:** Press F12 in the browser and open “Network”. Every line is one request of the application layer.
:::

## One question for each layer

Now the five parts get their names. Each layer answers **one question**. It uses the layer under it and does not know how that one works.

:::machine{#fig-jobs spec="cn-01-jobs" depth="quick"}
:::

The lower a layer, the shorter its reach. Physical and data link end at the next machine. Network reaches the far host.
Transport reaches one process on that host.

## The order of this course

The chapters climb this ladder from the bottom, and each one begins with what the one before could not do.

1. **The ground:** layers, wrapping and delay (this chapter), then how a bit becomes a signal: the physical layer.
2. **One link:** find broken frames, repeat them, share one channel, and build a whole LAN with Ethernet and switches.
3. **The whole world:** addresses, the packet that carries them, and how routers find the way.
4. **Two programs:** TCP and UDP bring data to the right process, and slow down when the network is full.
5. **What programs say:** names, web and mail, and how to keep all of it secret.
6. **Everything together:** one click followed through every layer.

## Which layer does this job?

**Picture it:** a friend calls: “The page does not load.” The cable may be out, the Wi-Fi may break frames, a router may be down, or
the web server may be wrong. The first question is always **which part** has failed.

- Each part works over its own distance: one wire, one neighbour, the far host, one program.
- So do not learn a list by heart. Ask: **between whom** is this job done?

:::machine{#fig-between spec="cn-01-between" depth="quick"}
:::

**Rule:** two ends of a wire: physical. Two neighbours: data link. Two hosts: network. Two processes: transport. What the
programs mean: application.

Read it as a reach that grows. The lowest layer sees one piece of wire. Each layer above sees further, up to two programs that do not know how far apart they are.

::::example{#ex-job level="easy" title="Three jobs" depth="quick"}
Name the layer: (1) choosing the next router, (2) dropping a frame whose check is wrong, (3) giving data to the right program.

:::step{why="The next router lies on the way to a far host."}
(1) is between hosts: **network**.
:::

:::step{why="A frame exists on one link only, so its check protects that link."}
(2) is between neighbours: **data link**.
:::

:::step{why="A program is found by its port."}
(3) is between processes: **transport**.
:::

:::answer
Network, data link, transport.
:::
::::

:::trap{#trap-bit-frame title="Bits or frames?"}
Knowing where a **bit** begins is physical. Knowing where a **frame** begins is data link. Questions put the two words side by side.
:::

**Spot it:** a list of jobs beside a list of layers, or “which pair is incorrect?”.

:::trick{#trick-certain-first title="Match the certain pair first" depth="quick"}
In a matching question fix the pair that can mean only one thing, strike the options without it, and read only what is left.

- **Works when:** one job is unmistakable, such as routing or framing.
- **Fails when:** you start with a loose phrase. “Host to host” would fit network, but if routing is also in the list, routing takes network and it means transport.
- **Example:** routing goes to network. Keep the options with that pair.
:::

::::example{#ex-job-share view="row" level="easy" title="Many machines on one cable" adds="sharing a cable belongs to the lower half of the data link layer" depth="quick"}
Five machines hang on one cable. Which layer decides who may send now?

:::step{why="All five hear each other directly."}
They are neighbours on one link, so this is **data link**.
:::

:::answer
Data link, in its lower half: the **medium access control** (MAC) sublayer.
:::

:::machine{#fig-ex-job-share spec="cn-01-ex-share" depth="quick"}
:::
::::

::::example{#ex-job-twice view="row" level="medium" title="A job that two layers do" adds="the same job can be done twice, over different distances" depth="quick"}
Every link on a path checks its frames. TCP checks again. Is the second check useless?

:::step{why="A router takes the frame off before it writes the next one."}
Inside a router the packet has **no** frame around it. A fault in its memory passes every link check.
:::

:::step{why="Only the two ends see the whole way."}
TCP's check covers the way from end to end.
:::

:::answer
Not useless. Error control exists on **data link** (one link) and on **transport** (end to end).
:::

:::machine{#fig-ex-job-twice spec="cn-01-ex-twice" depth="quick"}
:::
::::

::::example{#ex-job-odd view="row" level="gate" title="Find the wrong pair" adds="test each pair with its reach, and stop at the first that does not fit" depth="quick"}
Which pair is wrong? (P) Transport, port numbers. (Q) Network, delivery to the next neighbour. (R) Data link, frame check.
(S) Physical, voltage of a 1.

:::step{why="Ports name processes, a frame check guards one link, a voltage is a signal."}
P, R and S fit.
:::

:::step{why="The next neighbour is one link away."}
Q describes the reach of the **data link** layer. Network goes from host to host.
:::

:::answer
**Q**
:::
::::

:::pyq{id="cse-2025-1-cs-6" view="row" title="Three layers, three jobs" tests="fig-between,trick-certain-first" depth="quick"}
:::
:::pyq{id="cse-2014-3-cs-23" view="row" title="Find the wrong pair" tests="fig-between,trap-bit-frame" depth="quick"}
:::
:::pyq{id="cse-2004-cs-15" view="row" title="Four jobs for three layers" tests="fig-between" depth="quick"}
:::
:::practice{id="nx-cn-01-01-q01" view="row" title="Who chooses the way?" depth="quick"}
:::
:::practice{id="nx-cn-01-01-q02" view="row" title="Which jobs end at the next machine?" depth="quick"}
:::

## Put a protocol in its layer

**Picture it:** you look at the traffic of your own laptop with a program such as Wireshark. Names rush past: DNS, TCP, ARP, ICMP. Each of them is one conversation, and
each one lives in one layer. Where does a name belong?

- A protocol is wrapped by the layers under it. So look first at **what carries it**.
- Then look at **its job**. If the two disagree, the job decides.

:::machine{#fig-rack spec="cn-01-rack" depth="quick"}
:::

**Rule:** talks to a program: application. Has ports: transport. Has host addresses or finds ways: network. Makes frames:
data link.

The first question that gets a “yes” from the top is the answer. ICMP shows why ports matter: it rides in IP like TCP, but it cannot reach a program.

::::example{#ex-rack level="medium" title="DNS, ICMP and PPP" depth="quick"}
Put DNS, ICMP and PPP in their layers.

:::step{why="A program asks a server program, over UDP."}
DNS: **application**, although every web page needs it.
:::

:::step{why="It rides in IP, has no ports, and reports on IP."}
ICMP: **network**.
:::

:::step{why="It makes frames between two neighbours."}
PPP: **data link**.
:::

:::answer
Application, network, data link.
:::
::::

Now place these yourself:

:::machine{#fig-place spec="cn-01-place" depth="quick"}
:::

**Spot it:** names such as SMTP, BGP, PPP beside layer names.

:::trick{#trick-job-not-carrier title="A routing protocol belongs to network" depth="quick"}
If the protocol's job is to find ways, file it under network, whatever carries it: RIP rides in UDP, OSPF in IP, BGP in TCP.

- **Works when:** the question asks for the layer of a routing protocol.
- **Fails when:** the question asks what may stand in the protocol field of IP. RIP may not, because UDP carries it.
- **Example:** BGP uses TCP port 179 and is still matched with the network layer.
:::

::::example{#ex-rack-mail view="row" level="easy" title="Three protocols of mail and files" adds="protocols that programs speak are all application" depth="quick"}
In which layer are SMTP, FTP and HTTP?

:::step{why="Mail, file and web programs speak them. TCP carries all three."}
Each is what one program says to another.
:::

:::answer
All in the **application** layer.
:::

:::machine{#fig-ex-rack-mail spec="cn-01-ex-mail" depth="quick"}
:::
::::

::::example{#ex-rack-icmp view="row" level="medium" title="It rides in IP. Is it transport?" adds="riding in IP does not make a protocol transport" depth="quick"}
TCP and ICMP both ride directly in IP. Why is only TCP a transport protocol?

:::step{why="Transport connects processes, and ports name them."}
TCP's header has ports. ICMP's has a type and a code.
:::

:::answer
ICMP cannot reach a process, so it is **network**, beside IP.
:::

:::machine{#fig-ex-rack-icmp spec="cn-01-ex-icmp" depth="quick"}
:::
::::

::::example{#ex-rack-match view="row" level="gate" title="Match four at once" adds="two sure pairs can be enough to answer" depth="quick"}
Match: P. UDP, Q. OSPF, R. Ethernet, S. DNS with 1. application, 2. transport, 3. network, 4. data link. Options: (A) P-2, Q-3, R-4, S-1.
(B) P-2, Q-1, R-4, S-3. (C) P-3, Q-2, R-4, S-1. (D) P-2, Q-3, R-1, S-4.

:::step{why="UDP has ports."}
P-2 strikes C.
:::

:::step{why="A program asks for a name."}
S-1 strikes B and D.
:::

:::answer
**(A)**, after two pairs.
:::
::::

:::pyq{id="cse-2007-cs-70" view="row" title="SMTP, BGP, TCP and PPP" tests="fig-rack,trick-job-not-carrier" depth="quick"}
:::
:::practice{id="nx-cn-01-01-q03" view="row" title="Which are network layer protocols?" depth="quick"}
:::

## Seven layers or five?

**Picture it:** a shop sells a “layer 3 switch”, and a company looks for somebody for its “layer 7 firewall”. These numbers come from an old plan.

- In the 1970s each maker had a network of its own, and they could not talk to each other. The standards body ISO drew a common model for all, with **seven** layers: OSI.
- The Internet was already running, with **five** (some books join the lowest two and say four). It won, and the numbers of OSI stayed in our language.

:::machine{#fig-osi spec="cn-01-osi" depth="quick"}
:::

**Rule:** count from the wire: 1 physical, 2 data link, 3 network, 4 transport, 5 session, 6 presentation, 7 application.

The number of a device says how deep it looks into the data. Layers 5 and 6 have no box of their own in the Internet: the program does their work.

::::example{#ex-osi level="easy" title="Devices with a number" depth="quick"}
What does a layer 2 switch read, and a layer 3 switch?

:::step{why="Layer 2 is data link."}
A layer 2 switch reads **MAC addresses**.
:::

:::step{why="Layer 3 is network."}
A layer 3 switch reads **IP addresses** too, so it can route.
:::

:::answer
MAC addresses; MAC and IP addresses.
:::
::::

**Spot it:** “OSI”, “session layer”, “presentation layer”, or a layer called by its number.

:::trick{#trick-please title="One sentence for seven names" depth="quick"}
From layer 1 up: **P**lease **D**o **N**ot **T**hrow **S**ausage **P**izza **A**way: physical, data link, network, transport, session, presentation, application.

- **Works when:** you need a number or the order.
- **Fails when:** you start at the top. Then “layer 2” would be presentation, and it is data link.
- **Example:** layer 4 is the fourth word, *Throw*: transport.
:::

::::example{#ex-osi-lock view="row" level="easy" title="Who encrypts in OSI?" adds="presentation is about the form of the data" depth="quick"}
In which OSI layer are encryption and character codes placed, and where does the Internet do them?

:::step{why="Both change the form of the data, not its way."}
OSI: **presentation**, layer 6.
:::

:::answer
In the Internet the application does it, often with a library such as TLS.
:::

:::machine{#fig-ex-osi-lock spec="cn-01-ex-osi6" depth="quick"}
:::
::::

::::example{#ex-osi-resume view="row" level="medium" title="Go on where it stopped" adds="session keeps the thread of a long dialogue" depth="quick"}
A copy of 9 GB breaks at 7 GB and goes on from the last checkpoint. Which OSI layer is this?

:::step{why="Checkpoints belong to the dialogue, not to one connection."}
**Session**, layer 5.
:::

:::answer
Session. In the Internet, the file program itself does it.
:::

:::machine{#fig-ex-osi-resume spec="cn-01-ex-osi5" depth="quick"}
:::
::::

::::example{#ex-osi-wall view="row" level="gate" title="What a layer 4 firewall can see" adds="a layer number says how deep a device looks" depth="quick"}
A firewall reads headers up to layer 4. Can it block (i) one host, (ii) port 23, (iii) pages with a certain word?

:::step{why="Host addresses are in layer 3, ports in layer 4."}
(i) and (ii): yes.
:::

:::step{why="Words of a page are application data, above layer 4."}
(iii): no.
:::

:::answer
**(i) and (ii) only.**
:::
::::

:::practice{id="nx-cn-01-01-q04" view="row" title="What does the number say?" depth="quick"}
:::
:::practice{id="nx-cn-01-01-q05" view="row" title="Layers the Internet does not have" depth="quick"}
:::

:::summary{title="On one screen"}
- One layer, one question. A layer uses the one below and does not look inside it.
- Ask “between whom?”: wire ends, neighbours, hosts, processes, programs.
- Bit timing is physical, framing is data link.
- Error control is on data link (each link) and transport (end to end).
- A routing protocol is filed under network, whatever carries it.
- Count OSI layers from the wire. Session and presentation are the application's own work in the Internet.
:::

Next: [Wrapping, unwrapping and who opens what](lesson:encapsulation).
