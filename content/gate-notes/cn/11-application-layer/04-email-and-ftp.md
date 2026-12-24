---
id: email-and-ftp
subject: cn
chapter: application-layer
title: Email and FTP
order: 4
prerequisites: [application-protocols]
pyq_topics: [cn/application, cn/security]
est_minutes: 30
difficulty: core
status: draft
needs_review: true
sources:
  - "Nexora's own text, examples and figures. Every count is worked out by _checks/cn/ch11_mail.py and app_formulas.py."
  - "PYQs: src/gate/questions.json (cn/application); every key derived again in _checks/cn/app_pyqs.py."
  - "Facts checked against RFC 5321 (SMTP), RFC 1939 (POP3), RFC 9051 (IMAP), RFC 4648 (Base64) and RFC 959 (FTP)."
updated: "2026-12-23"
---

A mail must arrive although its reader is offline. A file must arrive while commands go on. This lesson follows both on
their way and names the protocol of every step.

*Scope: GATE support.*

## Which protocol on this leg?

A mail takes three legs: writer to her server, server to server, server to reader. The first two **push** the mail. On
the last one the reader **pulls** it when he is there.

:::machine{#fig-legs spec="cn-11-mail-legs" depth="quick"}
:::

**Rule:** pushing is **SMTP** (TCP, port 25). Pulling is **POP3** (110) or **IMAP** (143). A person in a **web browser**
uses HTTP on that leg. Between servers it is always SMTP.

::::example{#ex-legs level="easy" title="Three moments of one mail" depth="quick"}
Name the protocol: a phone app sends a mail; the servers pass it on; the reader's laptop program loads it and deletes
it from the server.

:::step{why="Whoever has the mail hands it over."}
Phone to server: SMTP. Server to server: SMTP.
:::

:::step{why="The reader asks for it."}
Loaded to one computer and deleted: POP3.
:::

:::answer
**SMTP, SMTP, POP3.**
:::
::::

**Spot it:** “send and retrieve”, “mail client”, “mail server”, “in a web browser”.

:::trick{#trick-push-pull title="Who has the mail?" depth="quick"}
Look at the side that opens the connection. If it already has the mail, the leg is SMTP. If it wants the mail, POP3 or IMAP.

- **Works when:** mail programs and servers are at work.
- **Fails when:** a browser is named. Then that leg is HTTP, sending and reading alike.
- **Example:** “retrieve mail”: SMTP cannot be the answer.
:::

::::example{#ex-legs-web view="row" level="easy" title="Webmail to webmail" adds="a browser changes the two outer legs and nothing else" depth="quick"}
Asha and Ben both use web pages for their mail, at two different companies. Is SMTP used at all?

:::step{why="Two companies have two servers."}
HTTP, then server to server, then HTTP.
:::

:::answer
**Yes, once:** between the two servers.
:::

:::machine{#fig-ex-legs-web spec="cn-11-ex-legs-web" depth="quick"}
:::
::::

::::example{#ex-legs-smtp view="row" level="medium" title="Read an SMTP talk" adds="each SMTP command has one job, and RCPT names the reader" depth="quick"}
A mail goes to three people on the same server. How often do MAIL, RCPT and DATA appear?

:::step{why="One sender, three readers, one text."}
MAIL once, RCPT three times, DATA once.
:::

:::answer
**1, 3 and 1.** The text crosses the network once.
:::

:::machine{#fig-ex-legs-smtp spec="cn-11-ex-legs-smtp" depth="quick"}
:::
::::

::::example{#ex-legs-pop view="row" level="gate" title="The cable before QUIT" adds="POP3 deletes only after QUIT" depth="quick"}
A mailbox holds 3 mails. A program sends RETR 1, DELE 1, RETR 2, DELE 2. Then the connection breaks. How many mails are on the
server?

:::step{why="DELE only marks a mail."}
Marked: 1 and 2. Deleted: none.
:::

:::step{why="Marks count only after QUIT."}
The server forgets them.
:::

:::answer
**3 mails.** After QUIT it would be 1.
:::

:::machine{#fig-ex-legs-pop spec="cn-11-ex-legs-pop" depth="quick"}
:::
::::

:::pyq{id="cse-2019-cs-16" view="row" title="Send, then retrieve" tests="fig-legs,trick-push-pull" depth="quick"}
:::
:::pyq{id="cse-2011-cs-4" view="row" title="Three things to do with mail" tests="fig-legs" depth="quick"}
:::
:::practice{id="nx-cn-11-04-q01" view="row" title="Four claims about mail" depth="quick"}
:::
:::practice{id="nx-cn-11-04-q02" view="row" title="After a broken session" depth="quick"}
:::

## How long is an attachment?

SMTP was made for lines of English text. **MIME** is no protocol: it is a way to **write** other things as such text. Its line
`Content-Type` names the kind, and Base64 turns bytes into letters.

:::machine{#fig-code spec="cn-11-mime-base64" depth="quick"}
:::

**Rule:** n bytes become $4\lceil n/3\rceil$ letters. A full group turns 3 bytes into 4, so the text is **one third longer**.

::::example{#ex-size level="easy" title="A small picture" depth="quick"}
A picture has 3000 bytes. How many letters does Base64 make?

:::step{why="Three bytes are one group."}
3000/3 = 1000 groups.
:::

:::step{why="Each group is four letters."}
1000 · 4 = 4000.
:::

:::answer
**4000 letters**, a third more.
:::
::::

**Spot it:** “MIME”, “Base64”, “size of the encoded message”.

:::trick{#trick-third title="Up to a multiple of 3, then a third more" depth="quick"}
Round n up to a multiple of 3. Add a third.

- **Works when:** line breaks are not counted.
- **Fails when:** they are. Then add 2 bytes for every line, as the question says.
- **Example:** 100 bytes: 102 + 34 = 136 letters.
:::

::::example{#ex-size-exact view="row" level="easy" title="When no = is needed" adds="a length divisible by 3 needs no filling" depth="quick"}
Does the code of “Nexora” end with =?

:::step{why="6 is a multiple of 3."}
Two full groups, 8 letters.
:::

:::answer
**No.**
:::

:::machine{#fig-ex-size-exact spec="cn-11-ex-size-exact" depth="quick"}
:::
::::

::::example{#ex-size-pad view="row" level="medium" title="What do two = signs tell?" adds="the number of = signs gives the length of the last group" depth="quick"}
A code has 8 letters and ends with ==. How many bytes were sent?

:::step{why="Two = mean that only two letters of the last group are real: 12 bits, one byte."}
First group 3 bytes, last group 1 byte.
:::

:::answer
**4 bytes.**
:::

:::machine{#fig-ex-size-pad spec="cn-11-ex-size-pad" depth="quick"}
:::
::::

::::example{#ex-size-time view="row" level="gate" title="The extra time of an attachment" adds="the code costs sending time in the same share" depth="quick"}
A file of 6 MB (6 · 10⁶ bytes) goes over an 8 Mbps link, once by FTP and once as a mail attachment. How much longer does the mail take?
Ignore headers and line breaks.

:::step{why="FTP sends the bytes as they are."}
48 Mbit / 8 Mbps = 6 s.
:::

:::step{why="Base64 adds one third."}
8 MB: 64 / 8 = 8 s.
:::

:::answer
**2 s** longer.
:::
::::

:::pyq{id="it-2007-cs-70" view="row" title="Four bytes in Base64" tests="fig-code" depth="quick"}
:::
:::practice{id="nx-cn-11-04-q03" view="row" title="Letters of an odd length" depth="quick"}
:::

## Two connections of FTP

FTP uses one TCP connection for commands and **another for every file**. So a command can be sent while a file is on its way.

:::machine{#fig-ftp spec="cn-11-ftp-two" depth="quick"}
:::

When its connection closes, the file is complete. The next one needs a new connection.

:::machine{#fig-session spec="cn-11-ftp-count" depth="quick"}
:::

**Rule:** connections of a session = **1 + number of transfers**, and a listing is a transfer. **Active:** the server
opens the data connection, from port 20. **Passive:** the client opens it.

::::example{#ex-ftp level="easy" title="How many at the same time?" depth="quick"}
A client logs in and fetches 5 files one after the other. How many TCP connections in all, and how many at most at one
moment?

:::step{why="One for control and one for each file."}
1 + 5 = 6.
:::

:::step{why="A data connection is closed before the next one opens."}
Control and one file: 2.
:::

:::answer
**6 in all, 2 at a time.**
:::
::::

**Spot it:** “control and data”, “out of band”, ports 20 and 21, PORT, PASV.

:::trick{#trick-one-plus title="One, plus every transfer" depth="quick"}
Count LIST, RETR and STOR, and add 1.

- **Works when:** each file ends with the closing of its connection, the normal case.
- **Fails when:** the question counts connections open **at one moment**. Then it is 2.
- **Example:** 1 listing, 2 downloads: 4 connections.
:::

::::example{#ex-ftp-session view="row" level="easy" title="Listings count too" adds="the list of a folder travels like a file" depth="quick"}
A session: LIST, two downloads, one upload. How many TCP connections?

:::step{why="Four transfers and the control connection."}
1 + 4.
:::

:::answer
**5**
:::

:::machine{#fig-ex-ftp-session spec="cn-11-ex-ftp-session" depth="quick"}
:::
::::

::::example{#ex-ftp-port view="row" level="medium" title="Read a PORT command" adds="a port is written as two bytes, high one first" depth="quick"}
A client sends `PORT 192,168,1,10,19,137`. Where will the server connect to?

:::step{why="The first four numbers are the address, the last two the port."}
19 · 256 + 137 = 5001.
:::

:::answer
**192.168.1.10, port 5001.**
:::

:::machine{#fig-ex-ftp-port spec="cn-11-ex-ftp-port" depth="quick"}
:::
::::

::::example{#ex-ftp-wall view="row" level="gate" title="Login works, LIST does not" adds="a firewall stops the connection that comes in" depth="quick"}
At home a user can log in to an FTP server in active mode, but each LIST fails. Why, and what helps?

:::step{why="The control connection goes out, the data connection comes in."}
The home router knows nobody inside who waits for it.
:::

:::answer
**Passive mode:** then the client opens both.
:::

:::machine{#fig-ex-ftp-wall spec="cn-11-ex-ftp-wall" depth="quick"}
:::
::::

:::practice{id="nx-cn-11-04-q04" view="row" title="Count the connections" depth="quick"}
:::
:::practice{id="nx-cn-11-04-q05" view="row" title="Which port is it?" depth="quick"}
:::
:::practice{id="nx-cn-11-04-q06" view="row" title="Active against passive" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- Push is SMTP; pull is POP3 or IMAP; a browser uses HTTP on its own leg.
- Server to server is always SMTP.
- POP3 deletes only after QUIT. IMAP keeps folders and marks on the server.
- MIME is a format. Base64: 4⌈n/3⌉ letters, a third more.
- FTP: control on port 21, one more connection for each listing or file.
- Active: the server connects from port 20. Passive: the client connects.
- PORT a,b,c,d,p,q: address a.b.c.d, port 256p + q.
:::

Next: what the session and presentation layers do, and who does it today.
