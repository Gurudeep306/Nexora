---
id: session-and-presentation
subject: cn
chapter: application-layer
title: The session and presentation layers
order: 5
prerequisites: [application-protocols]
pyq_topics: [cn/layering]
est_minutes: 30
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every number is worked out by _checks/cn/ch12_present.py."
  - "Facts checked against ITU-T X.200 (OSI model), X.225 (session protocol), RFC 3629 (UTF-8), RFC 9110 (ranges, content coding), RFC 8446 (TLS 1.3), and Tanenbaum, Computer Networks, chapter 1."
updated: "2026-12-24"
---

Your friend in the USA stands at the airport on 4 March. You arrive on 3 April. Your message was “03/04”, and it came through without a single wrong letter.

*Scope: GATE support.* TCP delivers bytes. This last lesson of the chapter asks what can still go wrong after that.

:::why{#why}
- **The problem:** Two programs can receive every bit and still not understand each other. And a talk of an hour can break after 50 minutes.
- **The obvious way:** Let each program care for it as it likes.
- **Where it hurts:** One machine writes the number 1, and another one reads 16,777,216. A transfer of 90 pages breaks at page 89 and starts from the first page.
- **The idea:** Agree on one form for the way, and on points from which you can go on. The OSI model gives each of these jobs a layer of its own.
:::

:::terms{#terms}
- **Session layer:** OSI layer 5. It keeps a talk in order: who may speak, and where to go on after a break.
- **Presentation layer:** OSI layer 6. It cares for the form of data: numbers, letters, size, secrecy.
- **Checkpoint:** A point up to which both sides agree that all is safe.
- **Byte order:** Which part of a number comes first in memory: the big one or the small one.
- **UTF-8:** The common way to write the letters of all scripts as bytes.
:::

## Everything arrived, and still wrong

:::machine{#fig-date spec="cn-12-story-date" depth="quick"}
:::

- The first trouble is about **meaning**. No checksum finds it, because no bit is wrong.
- The second is about **time**. A long talk needs places from which it can go on.

## Two jobs that TCP leaves open

1. **Send your own form.** *Fails:* the other machine reads it in its own way.
2. **Let the receiver know all forms.** *Fails:* with 10 kinds of machines everyone needs 10 translations.
3. **One form for the way.** Each machine needs only two translations: into it and out of it. That is **presentation**.
4. **Start again after a break.** *Fails:* a long transfer over a bad line may never end.
5. **Agree on checkpoints.** After a break you lose only what came after the last one. That is the **session**.

TCP/IP has no layers for this. The jobs did not vanish: programs and libraries do them.

:::intuition{#picture title="Keep this picture" depth="quick"}
Presentation is the common language of a meeting: everybody translates only into it. Session is the chairperson who says whose turn it is, and where the meeting stopped yesterday.
:::

:::world{#world}
- **Strange letters:** If a page shows `â‚¹` where a ₹ should be, the bytes are right. They were written as UTF-8 and read in an older alphabet.
- **A download that goes on:** After a break the browser asks only for the missing bytes. That is a checkpoint in use.
- **Staying logged in:** A cookie keeps your session with a website over many connections.
- **Programs in C:** `htons` and `htonl` turn numbers into the order of the network before they are sent.
:::

## Session: who talks, and from where to go on

**Picture it:** a file of 100 pages goes over a line that breaks now and then. Where does the second try begin? That depends only on what both sides had agreed on **before** the break.

The session layer keeps one **talk** alive, even when the connection below it breaks. It sets **checkpoints**: both sides
agree what has safely arrived.

:::machine{#fig-resume spec="cn-12-session-resume" depth="quick"}
:::

**Rule:** a break after b pages with a checkpoint every k pages costs **b mod k** pages again. Without checkpoints it costs
all b.

In words: b mod k is what came after the last checkpoint. Close checkpoints lose little, but each of them costs a message. Far ones cost little and lose much.

::::example{#ex-resume level="easy" title="A long night" depth="quick"}
200 pages, a checkpoint every 10. The line breaks after page 187. How many pages are sent in all?

:::step{why="The last checkpoint was after page 180."}
187 mod 10 = 7 pages are sent again.
:::

:::answer
200 + 7 = **207 pages**. Without checkpoints: 387.
:::
::::

**Spot it:** “dialogue control”, “token management”, “synchronisation”, “checkpoint”.

:::trick{#trick-mod title="Only the remainder is lost" depth="quick"}
Divide the pages sent by the distance of the checkpoints. The remainder is sent again.

- **Works when:** a checkpoint counts at once.
- **Fails when:** it must be confirmed first. Then a break before the confirmation loses one more distance.
- **Example:** break after 47, checkpoints every 5: 2 pages.
:::

::::example{#ex-resume-cost view="row" level="easy" title="Just before a checkpoint" adds="the worst break is just before the next checkpoint" depth="quick"}
10 pages, a checkpoint every 4, a break after page 9. How many are sent twice? What is the worst case?

:::step{why="9 = 2 · 4 + 1."}
1 page.
:::

:::answer
**1 page**; at worst 3, for a break after page 3 or 7.
:::

:::machine{#fig-ex-resume-cost spec="cn-12-ex-resume-cost" depth="quick"}
:::
::::

::::example{#ex-resume-turn view="row" level="medium" title="One pen for two writers" adds="a token lets only its owner speak" depth="quick"}
Two people change one document from two cities. Which session job keeps their changes apart?

:::step{why="Only the owner of the token may write, and he passes it on."}
Token management. The dialogue is half duplex.
:::

:::answer
**The token.**
:::

:::machine{#fig-ex-resume-turn spec="cn-12-ex-resume-turn" depth="quick"}
:::
::::

::::example{#ex-resume-best view="row" level="gate" title="How often is best?" adds="checkpoints cost time too, so there is a best distance" depth="quick"}
100 pages, 1 s each. A checkpoint costs 0.5 s. Exactly one break comes, right before a checkpoint at the worst moment. Is k = 5 or k = 10 better?

:::step{why="100/k checkpoints, and k − 1 pages sent again."}
k = 5: 100 + 10 + 4 = 114 s.
:::

:::step{why="Half as many checkpoints, but more pages again."}
k = 10: 100 + 5 + 9 = 114 s.
:::

:::answer
**The same.** The best lies between: k = 7 gives 113 s with 14 checkpoints.
:::
::::

:::practice{id="nx-cn-12-05-q01" view="row" title="Two breaks" depth="quick"}
:::

## Presentation: the same meaning

**Picture it:** you write 258 into memory. Some machines store the big part first: 1, 2. Others store the small part first: 2, 1. Each reads its own numbers correctly. Now one sends its bytes to the other.

All bits can arrive correctly and still mean something else. The presentation layer agrees on **one form for the wire**.

:::machine{#fig-order spec="cn-12-present-order" depth="quick"}
:::

Letters need an agreement too. UTF-8 gives every character of every script 1 to 4 bytes.

:::machine{#fig-utf8 spec="cn-12-present-utf8" depth="quick"}
:::

**Rule:** numbers travel in **network byte order**, the biggest part first. In UTF-8 a character with a number of up to 7 bits takes
1 byte, up to 11 bits 2, up to 16 bits 3, up to 21 bits 4.

::::example{#ex-form level="easy" title="Which byte goes first?" depth="quick"}
Port 5001 is written into a header. Which two bytes leave, and in which order?

:::step{why="5001 = 19 · 256 + 137."}
The big part is 19.
:::

:::answer
**19, then 137.**
:::
::::

**Spot it:** “syntax and semantics”, “data representation”, “big endian”, “character code”.

:::trick{#trick-free title="Count the free places" depth="quick"}
A first byte with n ones has 7 − n free bits, every further byte has 6.

- **Works when:** the character needs 2, 3 or 4 bytes.
- **Fails when:** it needs one. Then 7 bits are free, not 6.
- **Example:** 3 bytes: 4 + 6 + 6 = 16 bits.
:::

::::example{#ex-form-order view="row" level="easy" title="258 gets turned round" adds="a wrong byte order changes the value, not the bits" depth="quick"}
A little-endian laptop sends 258 as a 32-bit number without turning it. What does a big-endian server read?

:::step{why="258 = 1 · 256 + 2, stored as 02 01 00 00."}
2 · 2²⁴ + 1 · 2¹⁶.
:::

:::answer
**33 619 968**
:::

:::machine{#fig-ex-form-order spec="cn-12-ex-form-order" depth="quick"}
:::
::::

::::example{#ex-form-rupee view="row" level="medium" title="How long is ₹?" adds="the number of a character gives its length in UTF-8" depth="quick"}
₹ has the number 8377. How many bytes does UTF-8 use?

:::step{why="2¹³ = 8192 is the largest power of two in it."}
14 bits: more than 11, at most 16.
:::

:::answer
**3 bytes:** E2 82 B9.
:::

:::machine{#fig-ex-form-rupee spec="cn-12-ex-form-rupee" depth="quick"}
:::
::::

::::example{#ex-form-mixed view="row" level="gate" title="A message in two scripts" adds="Content-Length counts bytes, not letters" depth="quick"}
A page contains 100 English letters and 50 Hindi characters (numbers 2304 to 2431). What is its Content-Length in UTF-8?

:::step{why="2304 needs 12 bits."}
A Hindi character takes 3 bytes, an English letter 1.
:::

:::answer
100 + 150 = **250 bytes**
:::
::::

:::practice{id="nx-cn-12-05-q02" view="row" title="Read a stored number" depth="quick"}
:::
:::practice{id="nx-cn-12-05-q03" view="row" title="Bytes of a short text" depth="quick"}
:::

## Presentation: smaller and secret

**Picture it:** two more things can be done to the form of data. Make it shorter, so that it travels faster. Make it unreadable for everybody else. If you want both, does the order matter?

:::machine{#fig-pack spec="cn-12-present-pack" depth="quick"}
:::

:::machine{#fig-worth spec="cn-12-pack-worth" depth="quick"}
:::

**Rule:** **compress first, then encrypt.** Compressing lives from patterns, and a good cipher leaves none. Compressing at speed C to
the share r of the size saves time on a link of rate R when $C > \frac{R}{1-r}$.

The condition in words: packing must be quick enough. If the line is slow, almost any packing pays. If the line is very fast, the packing itself becomes the slowest step.

::::example{#ex-pack level="easy" title="Pack a file by hand" depth="quick"}
Write BBBBBBBBAAAA with run lengths. What share of the size is left?

:::step{why="Eight B, four A."}
8B4A: 4 letters instead of 12.
:::

:::answer
**One third.**
:::
::::

**Spot it:** “compression”, “encryption”, “in which order”.

:::trick{#trick-worth title="Is packing worth it?" depth="quick"}
Packing costs L/C and saves (1 − r) L/R. Compare the two; L cancels.

- **Works when:** packing ends before sending begins.
- **Fails when:** both run at the same time. Then C only has to keep up with R.
- **Example:** r = 0.5, R = 10 Mbps: C must be above 20 Mbps.
:::

::::example{#ex-pack-short view="row" level="easy" title="NETWORK gets longer" adds="a text without patterns grows when it is compressed" depth="quick"}
What does run-length coding do with NETWORK?

:::step{why="Every run has length 1."}
1N1E1T1W1O1R1K.
:::

:::answer
**14 letters instead of 7.**
:::

:::machine{#fig-ex-pack-short spec="cn-12-ex-pack-short" depth="quick"}
:::
::::

::::example{#ex-pack-again view="row" level="medium" title="Zip a zip" adds="compressing a second time gains nothing" depth="quick"}
A server packs every answer. Is that useful for JPEG pictures?

:::step{why="JPEG has already taken the patterns out."}
What is left looks like chance, just as after encryption.
:::

:::answer
**No.** It costs time and saves almost nothing.
:::

:::machine{#fig-ex-pack-again spec="cn-12-ex-pack-again" depth="quick"}
:::
::::

::::example{#ex-pack-worth view="row" level="gate" title="A fast link and a slow processor" adds="on a fast link packing can cost more time than it saves" depth="quick"}
A file of 80 Mbit shrinks to 40%. The processor packs 100 Mbit each second, before sending. Is it worth it at R = 20 and at R = 100 Mbps?

:::step{why="Pack 0.8 s, send 32 Mbit."}
R = 20: 0.8 + 1.6 = 2.4 s against 4 s.
:::

:::step{why="Same work, but a faster link."}
R = 100: 0.8 + 0.32 = 1.12 s against 0.8 s.
:::

:::answer
**Yes at 20, no at 100.** The border is 60 Mbps.
:::
::::

:::practice{id="nx-cn-12-05-q04" view="row" title="When does packing pay?" depth="quick"}
:::

## Where are these jobs today?

**Picture it:** the exam names a job and asks for its layer. In the OSI model there are seven layers for the answer, in the Internet only four or five. The same job has two right answers, depending on the model.

:::machine{#fig-homes spec="cn-12-present-homes" depth="quick"}
:::

**Rule:** in questions about **OSI**: dialogue, token, checkpoint → **session**. Format, compression, encryption → **presentation**. In
**TCP/IP** all of them belong to the **application layer** or to a library such as TLS.

::::example{#ex-homes level="easy" title="Name the layer" depth="quick"}
Name the OSI layer: turning EBCDIC letters into ASCII; going on after a crash; choosing a way through the network.

:::step{why="Form of the data, state of the talk, path of a packet."}
Presentation, session, network.
:::

:::answer
**6, 5 and 3.**
:::
::::

**Spot it:** “which layer is responsible for …”, “which OSI layers are missing in TCP/IP”.

:::trick{#trick-form-talk title="Form, talk or path?" depth="quick"}
Does the job change how data **looks**? Presentation. Does it order the **talk**? Session.

- **Works when:** the question speaks of the OSI model.
- **Fails when:** it speaks of a real protocol. TLS does jobs of both layers.
- **Example:** encryption: presentation in OSI, although IPsec does it in the network layer.
:::

::::example{#ex-homes-tls view="row" level="easy" title="Who does what for https?" adds="one real page uses jobs of both layers" depth="quick"}
A secure page is loaded. Which of its five jobs belong to the presentation layer?

:::step{why="Form of the data: secret, and of a named kind."}
Encrypting, and naming the kind.
:::

:::answer
**Two of five.** TLS does one, HTTP the other.
:::

:::machine{#fig-ex-homes-tls spec="cn-12-ex-homes-tls" depth="quick"}
:::
::::

::::example{#ex-homes-range view="row" level="medium" title="A download goes on" adds="HTTP sets its checkpoint with a byte number" depth="quick"}
A download of 10 MB breaks after 4 MB. How does a browser go on?

:::step{why="It knows how many bytes it has. That is its checkpoint."}
`Range: bytes=4000000-`
:::

:::answer
The server sends only **the last 6 MB**, with the code 206.
:::

:::machine{#fig-ex-homes-range spec="cn-12-ex-homes-range" depth="quick"}
:::
::::

::::example{#ex-homes-true view="row" level="gate" title="True or false?" adds="a missing layer does not mean a missing job" depth="quick"}
“TCP/IP has no presentation layer, so the byte order of its headers depends on the machine.”

:::step{why="The standards fix one order for all headers."}
The first half is true, the second is not.
:::

:::answer
**False.** Each program turns its numbers before it fills in a header.
:::
::::

:::practice{id="nx-cn-12-05-q05" view="row" title="Match jobs and layers" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- Session (5): dialogue, token, checkpoints. A break costs b mod k.
- Presentation (6): form of the data, compression, encryption.
- Network byte order: biggest part first.
- UTF-8: 7, 11, 16, 21 bits in 1, 2, 3, 4 bytes.
- Compress first, then encrypt.
- Packing pays when C > R/(1 − r).
- TCP/IP: done by the program, HTTP, MIME or TLS.
:::

Next: how two strangers can keep a secret, in [Secret and public keys](lesson:secret-and-public-keys).
