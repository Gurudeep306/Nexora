---
id: cidr
subject: cn
chapter: ip-addressing
title: CIDR and aggregation
order: 3
prerequisites: [subnetting]
pyq_topics: [cn/ip]
est_minutes: 50
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every number is worked out by _checks/cn/ch07_lessons.py and ch07_practice.py."
  - "PYQs: src/gate/questions.json (cn/ip); every key derived again in _checks/cn/ip_pyqs.py."
  - "Facts checked against RFC 4632 (CIDR) and Kurose and Ross, Computer Networking, chapter 4."
updated: "2026-12-24"
---

A shop sells shoes in three sizes: 5, 10 and 50. That sounds silly, but until 1993 networks were sold like this. A college with 2000 machines had to take the size for
65,534, or eight pairs of the small one. How do you get a block that **fits**?

With [subnets](lesson:subnetting) you moved the border inside your own network. Now the whole Internet does it, before the block is even given out.

:::why{#why}
- **The problem:** A college needs 2000 addresses. The classes offer 254, 65,534 or 16 million hosts.
- **The obvious way:** Take the next larger size, class B.
- **Where it hurts:** 63,534 of 65,536 addresses lie idle, and class B networks run out. Eight class C networks waste little, but cost eight rows in every router of the world.
- **The idea:** Forget the classes. Write the length of the network part beside the address, `/21`, and cut each block as large as the need.
:::

:::terms{#terms}
- **Block:** A run of addresses that all begin with the same bits.
- **Prefix:** These common bits at the front. `/21` means 21 of them.
- **CIDR (Classless Inter-Domain Routing):** Addresses with a free border, in use since 1993. Say “cider”.
- **Aggregation:** Several neighbouring blocks written as one shorter prefix. Also called supernetting or summarising.
- **Provider (ISP):** The company that connects you, and gives you a part of its own block.
:::

Scope: **GATE 2027** (CIDR notation is named in the syllabus). Three questions in the last three years.

## Three sizes for the whole world

:::machine{#fig-sizes spec="cn-07-story-sizes" depth="quick"}
:::

Two things ran out at the same time, and each repair made the other one worse:

- **Large blocks** waste addresses.
- **Many small blocks** fill the routing tables.
- A block of the **right** size, written as one row, saves both.

:::intuition{#picture title="Keep this picture" depth="quick"}
A block of land is cut in half, and a half in half again. Every plot comes from such cuts. So plots have sizes 1, 2, 4, 8, …, each plot has a clean edge, and two halves of
the same plot can always be put together again.
:::

:::world{#world}
- **Your college:** Look up its web address with `nslookup`, then ask a whois page for that IP address. You see its block in CIDR form and the organisation that holds it.
- **Firewall rules:** “Allow 10.20.0.0/16” lets a whole company in with one line.
- **Cloud networks:** The first question when you make one is “which CIDR block?”.
- **Routing between providers:** Networks announce prefixes such as 198.51.0.0/17 to each other, not single hosts.
:::

## Why classes were given up

Build the right block for the 2000 machines, step by step:

1. Count what must fit: 2000 hosts and the 2 addresses that no host gets, so 2002.
2. Host bits come whole. 10 bits give 1024 addresses, too few. 11 bits give 2048.
3. All other bits are the prefix: 32 − 11 = **21**.

:::machine{#fig-cidr-why spec="cn-07-cidr-why" depth="quick"}
:::

:::theorem{#rule-block name="Size and start of a block"}
A block $/p$ holds $2^{32-p}$ addresses and starts at a **multiple of its size**: in its first address all $32 - p$ host bits are 0,
and a number that ends with $k$ zeros is a multiple of $2^k$.
:::

Try it with small numbers. A block of 4 has 2 host bits, so its first address ends with `00`: 0, 4, 8 or 12. The four addresses 2, 3, 4, 5 are `0010`, `0011`, `0100`, `0101`. They
share no front, so no prefix can name them, although they are four in a row.

Every question in this lesson uses these two facts.

## One prefix for a range

**Picture it:** a colleague writes “our machines go from 198.51.96.0 to 198.51.103.255”. The router wants one prefix. Is there one? A prefix is a promise about the front:
**everything** with this front belongs to it, and nothing else.

- Write the first and the last address in bits, one above the other.
- Read from the left. As long as they agree, this is the front.
- Then check the promise: behind the front, the first one must be all zeros and the last one all ones. Otherwise the block also holds strangers.

:::machine{#fig-front spec="cn-07-front" depth="quick"}
:::

**Rule:** one prefix is exact only when, after the common front, the first end has only zeros and the last end only ones.

In words: the range must be a whole plot, from edge to edge.

::::example{#ex-front level="easy" title="172.20.48.0 to 172.20.63.255" depth="quick"}
Write the range as one prefix, if that is possible.

:::step{why="The third octet runs from 48 to 63, the last one through all values."}
16 · 256 = 4096 = $2^{12}$ addresses, so the prefix would be /20.
:::

:::step{why="A /20 moves in steps of 16 in the third octet."}
48 = 3 · 16. It may start there.
:::

:::answer
**172.20.48.0/20.**
:::
::::

**Spot it:** “which prefix exactly represents the range from … to …”.

:::trick{#trick-size-start title="Size first, then start" depth="quick"}
Count the addresses: last minus first plus one. Is it a power of two? Then the prefix length is fixed. Is the start a multiple of that size? Then the prefix is right.

- **Works when:** the question asks for one exact prefix.
- **Fails when:** you skip the second test. 100.0 to 107.255 has the size of a /21, but 100 is no multiple of 8.
- **Example:** 2 · 256 addresses from .2.0: /23, and 2 is a multiple of 2.
:::

::::example{#ex-front-23 view="row" level="easy" title="Two blocks of 256" adds="two neighbours differ in one bit" depth="quick"}
Write 10.4.6.0 to 10.4.7.255 as one prefix.

:::step{why="6 is 0000 0110 and 7 is 0000 0111."}
The ends agree in 23 bits.
:::

:::answer
**10.4.6.0/23.**
:::

:::machine{#fig-ex-front-23 spec="cn-07-ex-front-23" depth="quick"}
:::
::::

::::example{#ex-front-bad view="row" level="medium" title="The same size, one step later" adds="a good size can still have a bad start" depth="quick"}
Now 10.4.5.0 to 10.4.6.255. One prefix?

:::step{why="5 is 0101 and 6 is 0110: the last two bits of the octet differ."}
Only 22 bits agree, and 10.4.4.0/22 also holds .4 and .7.
:::

:::answer
**No.** Two are needed: 10.4.5.0/24 and 10.4.6.0/24.
:::

:::machine{#fig-ex-front-bad spec="cn-07-ex-front-bad" depth="quick"}
:::
::::

::::example{#ex-range view="row" level="gate" title="The fewest prefixes for any range" adds="walk along the range and take the largest block each time" depth="quick"}
How many prefixes describe 198.51.100.32 to 198.51.100.159 exactly?

:::step{why="At 32 a block of 32 may start, one of 64 may not."}
32 to 63: /27. At 64 a block of 64 may start: /26.
:::

:::step{why="From 128 only 32 addresses are left."}
128 to 159: /27.
:::

:::answer
**3**, although the range has 128 = $2^7$ addresses.
:::

:::machine{#fig-ex-range spec="cn-07-range" depth="quick"}
:::
::::

:::pyq{id="cse-2024-2-cs-28" view="row" title="One prefix, exactly this range" tests="fig-front,trick-size-start" depth="quick"}
:::
:::practice{id="nx-cn-07-03-q01" view="row" title="Which prefix is exact?" depth="quick"}
:::
:::practice{id="nx-cn-07-03-q02" view="row" title="How many prefixes are needed?" depth="quick"}
:::

## Cut a block for a customer

**Picture it:** you are the provider. You hold 198.51.0.0/17, a plot of 32,768 addresses, and a customer needs 4000. You may not simply take the next 4000 numbers. Three things
can go wrong, so ask three questions:

1. Is it **large enough**? 4000 + 2 needs 4096 addresses, a /20.
2. Does it **start at a multiple of its size**? Otherwise it is no block at all.
3. Does it lie **inside** your own block, and is it still free? Otherwise you give away land of somebody else.

:::machine{#fig-align spec="cn-07-align" depth="quick"}
:::

**Rule:** half of a $/p$ is a $/(p+1)$, a quarter a $/(p+2)$. The parts must not overlap.

In words: one bit more in the prefix is one cut through the middle. The number after the slash grows while the block shrinks. That feels wrong at first: /24 is **smaller** than /20.

::::example{#ex-cut level="medium" title="Half to A, a quarter to B" depth="quick"}
The provider has 198.51.64.0/20. A gets half, B a quarter. A takes 198.51.64.0/21. What can B get?

:::step{why="/20 covers 16 values of the third octet: 64 to 79. Half of them are 64 to 71."}
The other half is 72 to 79.
:::

:::step{why="A quarter is a /22: steps of 4."}
72 and 76 are multiples of 4.
:::

:::answer
**198.51.72.0/22 or 198.51.76.0/22.** The provider keeps the other one.
:::
::::

**Spot it:** “an ISP has the block … and gives half of it to A”, “which of these can be assigned?”.

:::trick{#trick-divide-octet title="Divide one octet" depth="quick"}
Find the step: $2^{8-r}$, where $r$ is the number of prefix bits in that octet. Divide the octet by the step. A rest means that the block does not exist.

- **Works when:** you must strike options quickly.
- **Fails when:** the block is real but outside the provider's, or already given away. Test that as well.
- **Example:** 172.16.40.0/20: step 16, and 40/16 leaves 8. Strike it.
:::

::::example{#ex-align-22 view="row" level="easy" title="12 or 10?" adds="the step depends on the prefix, not on the address" depth="quick"}
Which exists, 172.16.12.0/22 or 172.16.10.0/22?

:::step{why="/22 has 6 bits in the third octet, so the step is 4."}
12 = 3 · 4, but 10 is no multiple of 4.
:::

:::answer
**172.16.12.0/22.**
:::

:::machine{#fig-ex-align-22 spec="cn-07-ex-align-22" depth="quick"}
:::
::::

::::example{#ex-align-half view="row" level="medium" title="A quarter across a border" adds="a wrong start takes addresses from two places" depth="quick"}
Why can 198.51.70.0/22 not be the quarter?

:::step{why="A /22 has 4 values of the third octet. 70 would run to 73."}
68 to 71 is one place, 72 to 75 is the next.
:::

:::answer
It would take **half of two places**. No prefix describes that.
:::

:::machine{#fig-ex-align-half spec="cn-07-ex-align-half" depth="quick"}
:::
::::

::::example{#ex-cut-need view="row" level="gate" title="3000 addresses" adds="three tests, one after the other" depth="quick"}
A provider has 172.16.0.0/16. A customer needs 3000 addresses. Which can be given: 172.16.48.0/21, 172.16.40.0/20, 172.17.0.0/20, 172.16.96.0/20?

:::step{why="Size: a /21 has only 2048."}
The first is too small.
:::

:::step{why="Start: a /20 has the step 16. Inside: the second octet must stay 16."}
40 is no multiple of 16. 172.17 lies outside.
:::

:::answer
Only **172.16.96.0/20**.
:::
::::

:::pyq{id="cse-2026-1-cs-46" view="row" title="6000 addresses from a /15" tests="fig-align,trick-divide-octet" depth="quick"}
:::
:::pyq{id="cse-2020-cs-38" view="row" title="1500 computers, one routing entry" tests="fig-align,ex-cut-need" depth="quick"}
:::
:::pyq{id="cse-2012-cs-34" view="row" title="Half to A and a quarter to B" tests="ex-cut,ex-align-half" depth="quick"}
:::
:::practice{id="nx-cn-07-03-q03" view="row" title="Which blocks can be given out?" depth="quick"}
:::
:::practice{id="nx-cn-07-03-q04" view="row" title="Half, a quarter, and what is left" depth="quick"}
:::

## Join routes into one

**Picture it:** a provider has given four neighbouring blocks to four customers. A router in another country does not care which customer is which: for all four the packet takes the
same way. So why should it hold four rows?

- Two halves of one plot, same way out: put them together. One bit less in the prefix.
- Two neighbours that are **not** halves of the same plot stay two rows. 1 and 2 stand side by side, but the plots are 0–1 and 2–3.
- After each joining, look again. The new block may have a partner too.

:::machine{#fig-join spec="cn-07-join" depth="quick"}
:::

:::theorem{#rule-join name="When two blocks join"}
Two blocks $/p$ join to a $/(p-1)$ when they are neighbours and the first starts at a multiple of the **double** size. Then they differ
only in bit $p$.
:::

In words: the only difference is their last prefix bit, 0 in one and 1 in the other. Leave this bit out, and the shorter prefix holds both and nothing else.

::::example{#ex-join level="medium" title="Four blocks of three sizes" depth="quick"}
Join 10.4.8.0/22, 10.4.12.0/23, 10.4.14.0/24 and 10.4.15.0/24.

:::step{why="Begin with the smallest. 14 is a multiple of 2."}
14 and 15 make 10.4.14.0/23.
:::

:::step{why="12 is a multiple of 4."}
12/23 and 14/23 make 10.4.12.0/22.
:::

:::answer
8 is a multiple of 8, so 8/22 and 12/22 make **10.4.8.0/21**.
:::
::::

**Spot it:** “aggregate”, “supernet”, “summarise the routing table”.

:::trick{#trick-smallest-unit title="Count in the smallest unit" depth="quick"}
Write every block as a list of its smallest pieces: 8, 9, 10, … Is the list without holes, its length a power of two, and its start a multiple of that length? Then all are one prefix.

- **Works when:** you must test many blocks at once.
- **Fails when:** one of the three is missing. Then several prefixes are left.
- **Example:** 4 to 7: 4 pieces from 4. One prefix, two bits shorter.
:::

::::example{#ex-join-pair view="row" level="easy" title="1 and 2 do not join" adds="neighbours are not always partners" depth="quick"}
Can 10.4.1.0/24 and 10.4.2.0/24 become one /23?

:::step{why="A /23 starts at an even value."}
1 is odd. Its partner is 0, and the partner of 2 is 3.
:::

:::answer
**No.** Two routes stay.
:::

:::machine{#fig-ex-join-pair spec="cn-07-ex-join-pair" depth="quick"}
:::
::::

::::example{#ex-join-mix view="row" level="medium" title="Start with the small ones" adds="a joined pair can join again" depth="quick"}
Join 172.16.4.0/23, 172.16.6.0/24, 172.16.7.0/24 and 172.16.0.0/22.

:::step{why="In units of /24: 4 and 5, 6, 7, and 0 to 3."}
0 to 7: eight pieces without a hole, from 0.
:::

:::answer
**172.16.0.0/21.**
:::

:::machine{#fig-ex-join-mix spec="cn-07-ex-join-mix" depth="quick"}
:::
::::

::::example{#ex-join-extra view="row" level="gate" title="One route that claims too much" adds="a shorter prefix may hold addresses that are not yours" depth="quick"}
A provider has customers at 172.16.0.0/24, 172.16.1.0/24 and 172.16.2.0/24 and announces 172.16.0.0/22. What is wrong, and what is exact?

:::step{why="A /22 holds 0 to 3."}
It also claims 172.16.3.0/24, which belongs to somebody else.
:::

:::answer
Exact: **172.16.0.0/23 and 172.16.2.0/24.** In practice the /22 works too, if the owner of .3 announces the longer /24.
:::
::::

:::pyq{id="cse-2022-cs-45" view="row" title="Aggregate a routing table" tests="fig-join,trick-smallest-unit" depth="quick"}
:::
:::practice{id="nx-cn-07-03-q05" view="row" title="Which prefixes cover exactly these?" depth="quick"}
:::
:::practice{id="nx-cn-07-03-q06" view="row" title="Routes after joining" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- A $/p$ holds $2^{32-p}$ addresses and starts at a multiple of that.
- One prefix for a range: size a power of two, start a multiple of it.
- Any other range: walk along it, each time the largest block that may start.
- Giving out: large enough, right start, inside the provider's block.
- Half is $/(p+1)$, a quarter $/(p+2)$.
- Two partners $/p$ join to $/(p-1)$ when the first starts at a multiple of the double size.
:::

Next: [longest prefix match](lesson:forwarding), where a router finds its way through such blocks.
