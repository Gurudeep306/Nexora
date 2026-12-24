---
id: application-protocols
subject: cn
chapter: application-layer
title: Who speaks which protocol?
order: 1
prerequisites: [ports-and-udp]
pyq_topics: [cn/application]
est_minutes: 40
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every number is worked out by _checks/cn/ch12_protocols.py and app_formulas.py."
  - "PYQs: src/gate/questions.json (cn/application); every key derived again in _checks/cn/app_pyqs.py."
  - "Facts checked against RFC 9110 (HTTP), 5321 (SMTP), 1939 (POP3), 959 (FTP), 854 (Telnet), 4251 (SSH), 3416 (SNMP), 5905 (NTP), and Kurose and Ross, chapter 2."
updated: "2026-12-24"
---

Your mail app and your browser both talk to a server through TCP. Give the mail server a request of the browser, and it answers with an error, although every byte arrived. Why?

*Scope: GATE support.* This lesson opens the chapter on the top layer, the one you see. First which protocols there are, then names, web pages, mail and files one by one.

:::why{#why}
- **The problem:** TCP and UDP bring bytes from one program to another. But bytes alone mean nothing. Is `2` a page number, a price or a mail?
- **The obvious way:** Every programmer invents a format for the own program.
- **Where it hurts:** Then a browser of one company could read only pages from servers of the same company. With 10 kinds of browsers and 10 kinds of servers, 100 pairs would have to be made to fit.
- **The idea:** One public list of words for each job. Whoever keeps to it can talk to everybody else who does.
:::

:::terms{#terms}
- **Application protocol:** The agreement which messages exist, in which order they come, and what each part means.
- **Client and server:** The client begins and asks. The server waits and answers.
- **Command:** The first word of a request, such as `GET`. It says what is wanted.
- **Port:** The number of the door behind which the program waits. You know it from [Ports and UDP](lesson:ports-and-udp).
- **State:** What a server remembers from one message to the next, such as “this person has logged in”.
:::

## Every counter has its own words

At a railway station you change your language at every counter, without noticing it.

:::machine{#fig-counters spec="cn-12-story-counters" depth="quick"}
:::

- Hearing every word and **understanding** it are two different things. TCP does the first.
- A person can ask back. A program can only do what was written down before.

## What a protocol has to settle

Invent one for fetching a file, and watch what is missing each time.

1. **“Send me the file.”** *Fails:* which one? So a request needs a **command and a name**.
2. **The file comes.** *Fails:* what if there is none? So an answer begins with a **result**, such as 200 or 404.
3. **Bytes arrive.** *Fails:* where do they end, and is it a picture or a text? So the answer carries **length and kind**.
4. **Not everyone may have it.** So some protocols begin with a **login**, and the server must remember it.
5. **Where is the server program?** So each protocol has a **known port**.

Different jobs need different answers to these five points. That is why there is not one protocol but many.

:::intuition{#picture title="Keep this picture" depth="quick"}
TCP is the telephone line, the application protocol is the language spoken on it. A perfect line does not help if one side speaks Tamil and the other one Danish.
:::

:::world{#world}
- **Web pages:** HTTP, in the browser and in most phone apps too.
- **Names:** DNS, before almost every connection. You never see it.
- **Mail:** SMTP brings it to the server. IMAP or POP3 fetches it to your device.
- **Try it:** The command `ssh` followed by a name opens a session on another computer. The word before `://` in the address bar names the protocol.
:::

## Which protocol says this?

**Picture it:** you look over someone's shoulder at one line of traffic: `RETR 2`. Nobody tells you which program it was. But the word itself betrays it, just as the word “platform” betrays a railway station.

:::machine{#fig-words spec="cn-12-app-words" depth="quick"}
:::

**Rule:** a command names what its protocol **moves**. HTTP asks for files by name: GET, HEAD, POST. SMTP hands over mail:
HELO, MAIL, RCPT, DATA. POP3 fetches mail by number: RETR 2, DELE 2. FTP needs a second connection: PORT, PASV, and
a login: USER, PASS.

::::example{#ex-words level="easy" title="Three words, three protocols" depth="quick"}
Match POST, DATA and PASV.

:::step{why="A form is sent to a web page."}
POST: HTTP.
:::

:::step{why="The text of a mail follows."}
DATA: SMTP.
:::

:::step{why="The server shall open a port for the file."}
PASV: FTP.
:::

:::answer
**HTTP, SMTP, FTP.**
:::
::::

**Spot it:** a list of commands to match: HEAD, RCPT, HELO, PORT.

:::trick{#trick-surest title="Start with the surest word" depth="quick"}
Match the word that only one protocol can use, strike the options, and go on with the next.

- **Works when:** each option names a protocol for every word.
- **Fails when:** the word is shared: USER, PASS, RETR, DELE and QUIT exist in FTP and POP3.
- **Example:** RCPT is SMTP alone, HEAD is HTTP alone.
:::

::::example{#ex-words-web view="row" level="easy" title="Which one brings no file?" adds="HEAD is GET without the file" depth="quick"}
Which protocol uses HEAD, and what for?

:::step{why="It wants only the header of an answer."}
To see length, date or existence of a file without loading it.
:::

:::answer
**HTTP.**
:::

:::machine{#fig-ex-words-web spec="cn-12-ex-words-web" depth="quick"}
:::
::::

::::example{#ex-words-same view="row" level="medium" title="RETR alone does not decide" adds="the argument of a shared command shows the protocol" depth="quick"}
Two talks contain RETR: `RETR 2` and `RETR a.txt`. Which protocols are they?

:::step{why="Mails in a box are numbered; files have names."}
A number: POP3. A name: FTP.
:::

:::answer
**POP3, then FTP.**
:::

:::machine{#fig-ex-words-same spec="cn-12-ex-words-same" depth="quick"}
:::
::::

::::example{#ex-words-codes view="row" level="gate" title="Which program was called?" adds="the first answer of a server betrays its protocol" depth="quick"}
You connect to a machine without knowing the port. It says `+OK ready` at once. After a wrong word it says `-ERR`. What runs there?

:::step{why="HTTP waits for a request, so it is silent at first."}
Not HTTP.
:::

:::step{why="SMTP and FTP answer with three digits, such as 220."}
Not SMTP, not FTP.
:::

:::answer
**POP3.**
:::
::::

:::pyq{id="it-2005-cs-25" view="row" title="PROMPT, HEAD, RCPT" tests="fig-words,trick-surest" depth="quick"}
:::
:::pyq{id="it-2006-cs-18" view="row" title="HELO and PORT" tests="fig-words,trick-surest" depth="quick"}
:::
:::practice{id="nx-cn-12-01-q01" view="row" title="Four lines from a cable" depth="quick"}
:::

## Transport, port, memory, connections

**Picture it:** now you know the words. An exam question also asks what lies *under* a protocol. Think of the job each time: may a byte be missing? Must the server remember who you are?

Four questions tell the protocols apart. Ask one of them at a time.

:::machine{#fig-facts spec="cn-12-app-facts" depth="quick"}
:::

**Rule:** files, mails and logins use **TCP**; DNS uses **UDP**. A protocol with a **login or an order of commands** keeps
state. HTTP and DNS do not. HTTP and FTP may use **several** TCP connections between the same two machines.

::::example{#ex-facts level="easy" title="Reliable or quick?" depth="quick"}
A new protocol asks a sensor for its temperature every second. TCP or UDP?

:::step{why="A lost value is replaced by the next one a second later."}
Nothing has to be sent again.
:::

:::answer
**UDP.** A handshake would take longer than the question.
:::
::::

**Spot it:** “uses UDP”, “stateful”, “multiple TCP connections”, “port”.

:::trick{#trick-restart title="Switch the server off and on" depth="quick"}
Imagine a restart between two requests. If the client must begin again, the protocol is stateful.

- **Works when:** you ask about the protocol itself, as exams do.
- **Fails when:** the option is TCP. It has state too, but it is no application protocol.
- **Example:** POP3: login lost, stateful. HTTP: the next GET works, stateless.
:::

::::example{#ex-facts-forget view="row" level="easy" title="What is in the notebook?" adds="state means what the server keeps for one client" depth="quick"}
What does an FTP server keep that an HTTP server does not?

:::step{why="Between two commands the FTP server must still know the client."}
Who logged in, and the folder.
:::

:::answer
**The user and the current folder.**
:::

:::machine{#fig-ex-facts-forget spec="cn-12-ex-facts-forget" depth="quick"}
:::
::::

::::example{#ex-facts-restart view="row" level="medium" title="A restart in between" adds="a stateless request can be answered by any server" depth="quick"}
A busy site puts three equal servers behind one address. Each request may go to another one. Why is this easy for HTTP, but not
for POP3?

:::step{why="An HTTP request says all that is needed."}
Any server can answer it.
:::

:::step{why="Login and marks are known to one server only."}
POP3 must stay with the same one.
:::

:::answer
**HTTP is stateless.**
:::

:::machine{#fig-ex-facts-restart spec="cn-12-ex-facts-restart" depth="quick"}
:::
::::

::::example{#ex-facts-dns view="row" level="gate" title="Does DNS ever use TCP?" adds="UDP is the normal case of DNS, not the only one" depth="quick"}
True or false: “A firewall may drop TCP on port 53, since DNS uses only UDP.”

:::step{why="A long answer is cut short in UDP and marked so."}
The resolver asks again over TCP.
:::

:::step{why="A second server copies the whole zone."}
Zone transfers use TCP.
:::

:::answer
**False.** For “which uses UDP?” the answer is still DNS.
:::
::::

:::pyq{id="cse-2016-1-cs-25" view="row" title="Which are stateful?" tests="fig-facts,trick-restart" depth="quick"}
:::
:::pyq{id="cse-2007-cs-20" view="row" title="Which one uses UDP?" tests="fig-facts" depth="quick"}
:::
:::pyq{id="cse-2015-1-cs-17" view="row" title="Several connections at once" tests="fig-facts" depth="quick"}
:::
:::pyq{id="it-2007-cs-69" view="row" title="Five clauses, five protocols" tests="fig-facts,trick-restart" depth="quick"}
:::
:::practice{id="nx-cn-12-01-q02" view="row" title="Three questions at once" depth="quick"}
:::
:::practice{id="nx-cn-12-01-q03" view="row" title="After the restart" depth="quick"}
:::

## One server, or peers?

**Picture it:** a new version of a game has 10 GB, and 1,000 people want it tonight. One server must send all of it 1,000 times. But after an hour many of them already have some pieces. Could they help?

In **client-server**, one side always waits and the other asks. In **peer-to-peer** (P2P) every machine does both: who has a piece passes it on.

:::machine{#fig-share spec="cn-12-app-share" depth="quick"}
:::

**Rule:** a file of F bits for N receivers. The server sends at $u_s$, each receiver takes in d and sends u.

$$T_{server} = \max\left(\frac{NF}{u_s}, \frac{F}{d}\right) \qquad T_{peers} = \max\left(\frac{F}{u_s}, \frac{F}{d}, \frac{NF}{u_s + Nu}\right)$$

In words: the slowest step decides. One server must push out N copies alone. With peers each new receiver also brings its own u, so for many people the time grows only slowly.

::::example{#ex-share level="easy" title="Ten receivers" depth="quick"}
F = 600 Mbit, $u_s$ = 30, u = 3, d = 60 Mbps, N = 10. Find both times.

:::step{why="The server sends all ten copies."}
6000/30 = 200 s. Receiving takes 10 s.
:::

:::step{why="Now ten more machines send."}
6000/(30 + 30) = 100 s.
:::

:::answer
**200 s and 100 s.**
:::
::::

**Spot it:** “client-server application”, “P2P”, “distribution time”.

:::trick{#trick-many title="For huge N, only F/u is left" depth="quick"}
When N is very large, the peers' time comes near F/u and stays below it. The server's time grows without end.

- **Works when:** NF/($u_s$ + Nu) is the largest of the three.
- **Fails when:** d is smaller than u, or the server is slower than u. Then F/d or F/$u_s$ decides.
- **Example:** 600 Mbit, u = 3: never more than 200 s.
:::

::::example{#ex-share-ping view="row" level="easy" title="Is ping client-server?" adds="ping talks to the system, not to a server program" depth="quick"}
Which program waits on the other side when you ping a machine?

:::step{why="ICMP is handled by the operating system."}
None. There is no port either.
:::

:::answer
**Ping is no client-server application.**
:::

:::machine{#fig-ex-share-ping spec="cn-12-ex-share-ping" depth="quick"}
:::
::::

::::example{#ex-share-three view="row" level="medium" title="Do three peers help?" adds="with few peers the gain is small" depth="quick"}
The same file and speeds, N = 3. How much time do the peers save?

:::step{why="1800 Mbit, from the server alone or with 9 Mbps more."}
1800/30 = 60 s against 1800/39 ≈ 46.2 s.
:::

:::answer
**About 13.8 s.**
:::

:::machine{#fig-ex-share-three spec="cn-12-ex-share-three" depth="quick"}
:::
::::

::::example{#ex-share-slow view="row" level="gate" title="More peers, no gain" adds="the download speed of a receiver can be the limit" depth="quick"}
F = 600 Mbit, $u_s$ = 100, u = 10, d = 12 Mbps, N = 20, with peers. Find the time.

:::step{why="Work out all three."}
600/100 = 6 s, 600/12 = 50 s, 12000/300 = 40 s.
:::

:::answer
**50 s.** Each receiver is busy taking in the file.
:::

:::machine{#fig-ex-share-slow spec="cn-12-ex-share-slow" depth="quick"}
:::
::::

:::pyq{id="cse-2010-cs-16" view="row" title="Which one is not client-server?" tests="ex-share-ping" depth="quick"}
:::
:::pyq{id="it-2008-it-20" view="row" title="Proxy, KaZaA, SLIP, DNS" tests="fig-share" depth="quick"}
:::
:::practice{id="nx-cn-12-01-q04" view="row" title="How many times faster?" depth="quick"}
:::

## Login, counters and clocks

**Picture it:** a router stands in a cupboard in another city. You want to change a setting, see how busy it is, and have the right time in its log. Nobody wants to travel for that.

Three helpers of every network: **SSH** (TCP 22) works on a far machine, **SNMP** (UDP 161) reads the counters of routers, **NTP** (UDP 123)
sets clocks. **Telnet** (TCP 23) is the old login without encryption.

:::machine{#fig-login spec="cn-12-app-login" depth="quick"}
:::

**Rule:** Telnet can be read on the way, SSH cannot. For NTP, with $t_1$ sent, $t_2$ received, $t_3$ answered, $t_4$ back:
offset $= \frac{(t_2 - t_1) + (t_3 - t_4)}{2}$, RTT $= (t_4 - t_1) - (t_3 - t_2)$.

::::example{#ex-login level="easy" title="Who can read it?" depth="quick"}
A router on the way copies all packets of a Telnet and an SSH login. What does it learn?

:::step{why="Telnet sends letters as they are."}
Telnet: name, password and every command.
:::

:::answer
SSH: only who talks to whom, when and how much.
:::
::::

**Spot it:** “remote login”, “network management”, “clock synchronisation”.

:::trick{#trick-difference title="Counters: difference, then divide" depth="quick"}
A counter alone says nothing. Take two readings: load = 8 · (difference in bytes) / (time · R).

- **Works when:** the counter did not run over in between.
- **Fails when:** it did. Then add 2³² to the later reading of a 32-bit counter.
- **Example:** 5 MB in 10 s on 10 Mbps: 4/10 = 40%.
:::

::::example{#ex-login-wrap view="row" level="easy" title="When does a counter run over?" adds="a fast link fills a 32-bit counter in seconds" depth="quick"}
A 32-bit byte counter on a full 1 Gbps link. After how long does it start again at 0?

:::step{why="It holds 2³² bytes."}
2³² · 8 / 10⁹ ≈ 34.4 s.
:::

:::answer
**About 34 s.** Ask more often, or use 64 bits.
:::
::::

::::example{#ex-login-count view="row" level="medium" title="How busy is the link?" adds="two readings of a counter give a rate" depth="quick"}
Readings 10 s apart: 4 000 000 and 9 000 000 bytes. The link has 10 Mbps. How busy is it?

:::step{why="5 000 000 bytes are 40 Mbit."}
40 Mbit / 10 s = 4 Mbps.
:::

:::answer
**40%**
:::

:::machine{#fig-ex-login-count spec="cn-12-ex-login-count" depth="quick"}
:::
::::

::::example{#ex-login-time view="row" level="gate" title="Set a clock over the network" adds="equal ways cancel when both differences are added" depth="quick"}
$t_1$ = 100, $t_2$ = 158, $t_3$ = 162, $t_4$ = 120 (ms). How wrong is our clock?

:::step{why="The way counts plus in the first and minus in the second difference."}
(58 + 42)/2 = 50.
:::

:::step{why="Out for 20 ms, of which 4 at the server."}
RTT = 16 ms.
:::

:::answer
**50 ms behind**, if both ways take equally long.
:::

:::machine{#fig-ex-login-time spec="cn-12-ex-login-time" depth="quick"}
:::
::::

:::practice{id="nx-cn-12-01-q05" view="row" title="Four times on two clocks" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- HTTP 80, SMTP 25, POP3 110, IMAP 143, FTP 21 and 20, Telnet 23, SSH 22: TCP. DNS 53: UDP.
- Login or order of commands: stateful. HTTP and DNS: stateless.
- Several TCP connections at once: HTTP and FTP.
- Ping: ICMP, no port, no server program.
- Server alone: NF/u_s grows with N. Peers: NF/(u_s + Nu) stays below F/u.
- SSH is encrypted, Telnet is not. SNMP reads counters over UDP.
- NTP: the offset is the mean of the two differences.
:::

Next: [DNS](lesson:dns), which turns a name into an address.
