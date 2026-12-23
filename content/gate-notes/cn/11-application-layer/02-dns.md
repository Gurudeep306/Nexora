---
id: dns
subject: cn
chapter: application-layer
title: DNS
order: 2
prerequisites: [ports-and-udp]
pyq_topics: [cn/application]
est_minutes: 45
difficulty: core
status: draft
needs_review: true
sources:
  - "Nexora's own text, examples and figures. Every count and time is worked out by _checks/cn/ch11_dns.py and app_formulas.py."
  - "PYQs: src/gate/questions.json (cn/application); every key derived again in _checks/cn/app_pyqs.py."
  - "Facts checked against RFC 1034 and RFC 1035, and Kurose and Ross, Computer Networking, chapter 2."
updated: "2026-12-23"
---

You type a name, but a packet needs an **IP address**. DNS finds it. After this lesson you can count every
question on the way, for any name and any cache.

*Scope: GATE 2027.*

DNS uses **UDP, port 53**: one small question, one small answer, no connection to pay for. TCP is used when an
answer does not fit and when a whole zone is copied.

## Who asks whom?

**Spot it:** “iterative”, “recursive”, “local DNS server”, “which server contacts which?”.

No server knows all names. The names form a tree, read from the **right**: root, `com`, `example.com`. Each
part that is run on its own is a **zone**, and its server knows whom to ask next.

:::machine{#fig-walk spec="cn-11-dns-walk" depth="quick"}
:::

The host asks its **resolver** and waits. In **iterative** mode the resolver then asks each server itself. In
**recursive** mode every server passes the question on and waits for the answer.

**Rule:** a server that says “ask that one” is iterative. A server that does the asking for you is recursive.

::::example{#ex-who level="easy" title="Who sends how many questions?" depth="quick"}
`www.example.com`, all caches empty. How many questions does the resolver send in each mode?

:::step{why="Three zones lie on the way: root, com and example.com."}
Iterative: it asks all three, so **3**.
:::

:::step{why="The root server asks com, and com asks example.com."}
Recursive: it asks only the root, so **1**.
:::

:::answer
3 and 1. The number of questions in the whole network is the same.
:::
::::

:::trick{#trick-signpost title="Address or signpost?" depth="quick"}
Look at what the root server sends back. A signpost to the next server means iterative, the final address means recursive.

- **Works when:** the root was really asked.
- **Fails when:** the server that answers is responsible for the name itself. It sends the address in both modes.
- **Example:** “The root replies with the server of `in`”: iterative.
:::

::::example{#ex-who-mixed view="row" level="easy" title="Two modes in one lookup" adds="the host's own question is recursive even when the resolver works iteratively" depth="quick"}
A host asks its resolver for `mail.example.org`. The resolver works iteratively. How many questions does the **host** send?

:::step{why="It wants the address, not a list of servers to try."}
The host asks its resolver to do the whole work.
:::

:::answer
**One.** This is why pictures show a recursive arrow from the host and iterative arrows from the resolver.
:::

:::machine{#fig-ex-who-mixed spec="cn-11-ex-who-mixed" depth="quick"}
:::
::::

::::example{#ex-who-wait view="row" level="medium" title="Who has to wait?" adds="recursion makes the servers near the root remember open questions" depth="quick"}
`www.example.com` is looked up recursively. Which servers must keep the question open while they wait?

:::step{why="Each of them has asked the next one and owes an answer to the one before."}
Resolver, root and `com` wait.
:::

:::answer
**Three:** resolver, root and `com`. Only `example.com` answers at once. This load is why real root servers refuse recursion.
:::

:::machine{#fig-ex-who-wait spec="cn-11-ex-who-wait" depth="quick"}
:::
::::

::::example{#ex-who-root view="row" level="gate" title="Work for the root server" adds="the mode moves work to other machines, it does not remove it" depth="quick"}
A resolver looks up 1,000 different names ending in `.com`, with no cache at all. How many messages does the root server send in each mode?

:::step{why="It answers every question with a signpost."}
Iterative: 1,000 answers.
:::

:::step{why="It must ask com for every name and then hand the answer back."}
Recursive: 1,000 questions and 1,000 answers.
:::

:::answer
**1,000 and 2,000.** With a cache, the iterative root would be asked once.
:::
::::

:::practice{id="nx-cn-11-02-q01" view="row" title="What does the root server do?" depth="quick"}
:::

## How many queries?

**Spot it:** “no records are cached”, “number of query-response pairs”.

The resolver asks **one server for each zone** on the way. So walk down the name from the right and count zones.

:::machine{#fig-count spec="cn-11-dns-count" depth="quick"}
:::

**Rule:** d zones, root included, and nothing cached: **d pairs and d RTT**. If the host is another machine
than the resolver, its own question adds one pair and one RTT.

::::example{#ex-count level="medium" title="A long name" depth="quick"}
`www.cse.example.edu`, nothing cached, and every part before `www` is a zone of its own. How many pairs does the resolver need?

:::step{why="Read from the right and add one part each time."}
Zones: root, `edu`, `example.edu`, `cse.example.edu`.
:::

:::step{why="www is a host inside the last zone. It has no server of its own."}
The last one knows the address of `www`.
:::

:::answer
**4 pairs.** With the question of the host to the resolver it would be 5.
:::
::::

:::trick{#trick-count-parts title="Count the parts of the name" depth="quick"}
The host part has no server, but the root has one. They cancel, so the number of pairs is the number of parts in the name.

- **Works when:** every part right of the host is a zone, and nothing is cached.
- **Fails when:** the question gives the levels itself, or two parts share a zone. Then count zones.
- **Example:** `ftp.lab.example.org` has 4 parts: 4 pairs.
:::

::::example{#ex-count-host view="row" level="easy" title="Count the host's question too" adds="the pair between host and resolver counts when the question asks for all pairs" depth="quick"}
`www.example.com`, nothing cached. How many pairs are there **in total**, seen by everybody?

:::step{why="Root, com, example.com."}
The resolver makes 3.
:::

:::step{why="The host asked the resolver, and that is a pair as well."}
Add 1.
:::

:::answer
**4 pairs.** Read whether the question says “by the resolver” or “in total”.
:::

:::machine{#fig-ex-count-host spec="cn-11-ex-count-host" depth="quick"}
:::
::::

::::example{#ex-count-shared view="row" level="medium" title="A dot that is not a zone" adds="not every dot in a name starts a new zone" depth="quick"}
`mail.cs.example.edu`. The server of `example.edu` also holds all names that end in `cs.example.edu`. How many pairs?

:::step{why="cs has no server of its own."}
Zones: root, `edu`, `example.edu`.
:::

:::answer
**3 pairs**, although the name has four parts.
:::

:::machine{#fig-ex-count-shared spec="cn-11-ex-count-shared" depth="quick"}
:::
::::

::::example{#ex-count-time view="row" level="gate" title="Servers at different distances" adds="with different RTTs the times add up, one server after the other" depth="quick"}
RTT from the resolver: root 40 ms, `com` 30 ms, `example.com` 20 ms. Host to resolver: 2 ms. How long does `www.example.com` take, iteratively and with empty caches?

:::step{why="Each answer names the next server, so nothing can be asked in advance."}
40 + 30 + 20 = 90 ms.
:::

:::step{why="The host's question and its answer frame everything."}
Add 2 ms.
:::

:::answer
**92 ms.**
:::
::::

:::pyq{id="cse-2022-cs-25" view="row" title="Pairs for a name with four parts" tests="fig-count,trick-count-parts" depth="quick"}
:::
:::practice{id="nx-cn-11-02-q02" view="row" title="Time until the browser has the address" depth="quick"}
:::
:::practice{id="nx-cn-11-02-q03" view="row" title="Count for a name with five parts" depth="quick"}
:::

## What does the cache save?

**Spot it:** “cached”, “TTL”, a second lookup shortly after the first.

The resolver keeps **everything** it hears: addresses, and also which server is responsible for which zone. Each entry
carries a **TTL**, the seconds it may be used.

:::machine{#fig-remember spec="cn-11-dns-remember" depth="quick"}
:::

**Rule:** start at the server of the **longest known ending** of the name. If c zones from the root can be skipped,
d − c pairs are left. If the address itself is there, 0.

::::example{#ex-cache level="medium" title="A neighbour of a known name" depth="quick"}
The resolver has just found `www.example.com`. Now `mail.example.com` is asked for. How many pairs?

:::step{why="The address of www does not help: it is another host."}
Look for the longest known ending. The server of `example.com` is in the cache.
:::

:::answer
**1 pair**, with `example.com` only.
:::
::::

:::trick{#trick-longest-ending title="Cover the known ending" depth="quick"}
Cover the longest ending of the name whose server is known. Ask that server, then one more for each zone still visible.

- **Works when:** the entry has not run out.
- **Fails when:** the TTL is over. Then the entry counts as absent, even if it was used a second ago.
- **Example:** `com` known, `www.sample.com` wanted: ask `com` and `sample.com`, 2 pairs.
:::

::::example{#ex-cache-top view="row" level="easy" title="Only the top level is shared" adds="another domain under the same top level still saves the root" depth="quick"}
First `www.example.com`, then `www.sample.com`. How many pairs does the second lookup need?

:::step{why="The server of com was named by the root in the first lookup."}
The longest known ending is `com`.
:::

:::answer
**2 pairs:** `com` and `sample.com`.
:::

:::machine{#fig-ex-cache-top spec="cn-11-ex-cache-top" depth="quick"}
:::
::::

::::example{#ex-cache-ttl view="row" level="medium" title="A hit does not renew the TTL" adds="the TTL runs from the lookup, not from the last use" depth="quick"}
An address has a TTL of 60 s. `www.example.com` is asked for at 0 s, 50 s and 70 s. How many pairs in all?

:::step{why="Root, com and example.com."}
At 0 s: 3 pairs. The entry lives until 60 s.
:::

:::step{why="Using an entry does not make it younger."}
At 50 s: 0 pairs. At 70 s it is gone, but the server of `example.com` is still known: 1 pair.
:::

:::answer
**4 pairs.**
:::

:::machine{#fig-ex-cache-ttl spec="cn-11-ex-cache-ttl" depth="quick"}
:::
::::

::::example{#ex-cache-mean view="row" level="gate" title="The average lookup" adds="a hit still costs the way to the resolver" depth="quick"}
Host to resolver: 5 ms RTT. A miss needs three servers at 40 ms each. 80% of the names are in the cache. What is the mean time?

:::step{why="Every lookup goes to the resolver."}
A hit takes 5 ms, a miss 5 + 120 = 125 ms.
:::

:::step{why="Weigh the two by how often they happen."}
0.8 × 5 + 0.2 × 125 = 4 + 25.
:::

:::answer
**29 ms.** Shorter: 5 + 0.2 × 120.
:::
::::

:::practice{id="nx-cn-11-02-q04" view="row" title="Three lookups, one cache" depth="quick"}
:::

## Which record answers?

**Spot it:** A, AAAA, NS, MX, CNAME, or “which record gives the mail server?”.

A question has a name **and a type**. The server looks for a row where both fit.

:::machine{#fig-records spec="cn-11-dns-records" depth="quick"}
:::

| Type | Name → value |
|---|---|
| A, AAAA | host → IPv4, IPv6 address |
| NS | zone → its name server |
| MX | domain → its mail server |
| CNAME | alias → real name |
| PTR | turned address → name |

::::example{#ex-mail level="easy" title="Where does mail for a domain go?" depth="quick"}
A mail server has a mail for `asha@example.com`. Which records does it ask for?

:::step{why="The part after @ is a domain, not a machine."}
MX of `example.com`: it names `mail.example.com`.
:::

:::step{why="A name is not enough to open a connection."}
A of `mail.example.com`: the address.
:::

:::answer
**MX, then A.**
:::
::::

:::trick{#trick-right-side title="Look at what must come out" depth="quick"}
An address comes out of A and AAAA. A **name** comes out of all the others in the table, so one more A question follows if a connection is wanted.

- **Works when:** the question names what is known and what is wanted.
- **Fails when:** the server adds the address by itself in the same answer. Then no second question is sent.
- **Example:** mail server of a domain: MX, a name.
:::

::::example{#ex-rec-alias view="row" level="easy" title="An alias on the way" adds="a CNAME sends the search on to another name" depth="quick"}
`www.shop.example` is a CNAME of `web.shop.example`, which has the A record 192.0.2.8. What does a question for A of `www.shop.example` return?

:::step{why="There is no A row for www, only the alias."}
The server goes on with `web.shop.example`.
:::

:::answer
Both rows: the alias and **192.0.2.8**.
:::

:::machine{#fig-ex-rec-alias spec="cn-11-ex-rec-alias" depth="quick"}
:::
::::

::::example{#ex-rec-none view="row" level="medium" title="The name exists, the type does not" adds="“no such record” is an answer and not an error" depth="quick"}
`web.shop.example` has an A record only. Somebody asks for AAAA. What comes back?

:::step{why="The name fits, but the type does not."}
No row has both.
:::

:::answer
An answer with **no record**. It does not send the A record instead: the asker must ask again with type A.
:::

:::machine{#fig-ex-rec-none spec="cn-11-ex-rec-none" depth="quick"}
:::
::::

::::example{#ex-rec-count view="row" level="gate" title="Pairs until the mail can leave" adds="a second question to a known zone costs one more pair" depth="quick"}
All caches are empty, and no server adds extra records. The mail server resolves by itself. How many pairs for a mail to `ben@example.com`, whose mail server is `mail.example.com`?

:::step{why="Root, com, example.com."}
MX of `example.com`: 3 pairs.
:::

:::step{why="The server of example.com is known now."}
A of `mail.example.com`: 1 pair.
:::

:::answer
**4 pairs.**
:::
::::

:::practice{id="nx-cn-11-02-q05" view="row" title="Which statements about records hold?" depth="quick"}
:::

## From address to name

**Spot it:** “reverse lookup”, “PTR”, `in-addr.arpa`.

An address has its big part on the **left**, a name on the **right**. Turn the four numbers round and the address can be
walked like any name, under `in-addr.arpa`.

:::machine{#fig-reverse spec="cn-11-dns-reverse" depth="quick"}
:::

**Rule:** the name for `a.b.c.d` is `d.c.b.a.in-addr.arpa`, and the record is PTR. The walk goes root,
`arpa`, `in-addr.arpa`, `a.in-addr.arpa`, `b.a.in-addr.arpa` and so on.

::::example{#ex-reverse level="easy" title="Write the name" depth="quick"}
Which name is asked for to find who has 192.0.2.44?

:::step{why="The last number becomes the first part of the name."}
Turn round: 44, 2, 0, 192.
:::

:::answer
**`44.2.0.192.in-addr.arpa`**, type PTR.
:::
::::

:::trick{#trick-no-forward title="Strike the servers of the forward name" depth="quick"}
A reverse lookup starts from the address, so the domain is not known yet. Strike every option that asks a server of the domain. In the rest, the first number of the address must come first.

- **Works when:** the options list servers in order.
- **Fails when:** an option jumps to a zone nobody has named yet. Then its order can be right and the option still wrong.
- **Example:** for 192.0.2.44, `192.in-addr.arpa` comes before `0.192.in-addr.arpa`.
:::

::::example{#ex-rev-back view="row" level="easy" title="Read one backwards" adds="the same turn leads back to the address" depth="quick"}
Which address belongs to `7.113.0.203.in-addr.arpa`?

:::step{why="Leave out in-addr.arpa and turn the numbers round."}
7, 113, 0, 203 becomes 203, 0, 113, 7.
:::

:::answer
**203.0.113.7**
:::

:::machine{#fig-ex-rev-back spec="cn-11-ex-rev-back" depth="quick"}
:::
::::

::::example{#ex-rev-zone view="row" level="medium" title="The zone of a whole network" adds="a network prefix becomes the ending of a zone" depth="quick"}
A university has all addresses 172.20.x.y. Which zone does it run for reverse lookups?

:::step{why="Only the first two numbers are fixed."}
Turn 172.20 round: 20.172.
:::

:::answer
**`20.172.in-addr.arpa`**. The numbers x and y stand to the left of it.
:::

:::machine{#fig-ex-rev-zone spec="cn-11-ex-rev-zone" depth="quick"}
:::
::::

::::example{#ex-rev-agree view="row" level="gate" title="Must both directions agree?" adds="A and PTR are two records in two zones, kept by different owners" depth="quick"}
A of `web.example.com` is 198.51.100.80. Must PTR of that address give `web.example.com`?

:::step{why="One lies under com, the other under in-addr.arpa."}
The two records are in different zones.
:::

:::answer
**No.** The owner of the addresses writes the PTR record. It may name another host or be missing.
:::
::::

:::pyq{id="it-2005-cs-77" view="row" title="Steps of a reverse lookup" tests="fig-reverse,trick-no-forward" depth="quick"}
:::
:::practice{id="nx-cn-11-02-q06" view="row" title="Which name is walked?" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- Names are read from the right: root, top level, domain, host.
- Iterative: “ask that one”. Recursive: “I ask for you”. The number of pairs is the same.
- d zones and nothing cached: d pairs, d RTT. The host's own question is one more.
- Cache: start at the longest known ending. The TTL runs from the lookup, not from the last use.
- A gives an address. NS, MX, CNAME and PTR give a name.
- `a.b.c.d` backwards is `d.c.b.a.in-addr.arpa`.
- UDP port 53; TCP for long answers and zone copies.
:::

Next: HTTP, which needs the address that you can find now.
