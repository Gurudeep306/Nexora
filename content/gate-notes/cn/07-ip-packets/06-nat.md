---
id: nat
subject: cn
chapter: ip-packets
title: NAT
order: 6
prerequisites: [ip-header]
pyq_topics: [cn/support]
est_minutes: 25
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every number is worked out by _checks/cn/ch07_lessons.py and ch07_practice.py."
  - "PYQs: src/gate/questions.json; every key derived again in _checks/cn/ip_pyqs.py."
  - "Facts checked against RFC 3022 (NAT with ports), RFC 1918, and Kurose and Ross, Computer Networking, chapter 4."
updated: "2026-12-24"
---

Millions of homes use the same private addresses, and each has one public address. **NAT** makes this work with a table and the port numbers.
After this lesson you can follow a packet out and its answer back in.

Scope: **GATE 2027** (NAT is named in the syllabus). Asked in 2024.

## What does the translator rewrite?

**Spot it:** a private and a public address, a table, or “which fields are modified?”

:::machine{#fig-nat spec="cn-07-nat" depth="quick"}
:::

**Rule:** going **out**, the **source** address and port are replaced. Coming **in**, the **destination** address and port. The other pair is never
touched. Every change in the IP header changes its checksum, and the TCP or UDP checksum too.

A packet from outside that fits no row is dropped.

::::example{#ex-nat level="medium" title="Out and back" depth="quick"}
NAT has the public address 203.0.113.5 and gives port 40001 to 192.168.1.10:51000. The laptop asks 198.51.100.80:443. Write source and destination of both packets outside.

:::step{why="Going out, replace the source."}
203.0.113.5:40001 → 198.51.100.80:443.
:::

:::step{why="The server answers what it saw."}
198.51.100.80:443 → 203.0.113.5:40001.
:::

:::answer
Inside, the answer goes to **192.168.1.10:51000**. The server never saw this address.
:::
::::

:::trick{#trick-inside-end title="Only the inside end changes" depth="quick"}
Mark the end that stands inside. Its address and port are replaced in both directions: it is the source going out, and the destination coming in.

- **Works when:** one side is private.
- **Fails when:** both sides are private and meet over two translators. Then each one changes its own end.
- **Example:** answer from the server: the destination changes.
:::

::::example{#ex-nat-ports view="row" level="easy" title="Two different ports" adds="a new port is chosen in any case" depth="quick"}
Laptop and phone use the source ports 50000 and 61000. Does the router need new ports?

:::step{why="Today the two could be told apart."}
But a third machine may choose 50000 too.
:::

:::answer
**It gives new ones anyway.** The rows are then always different.
:::

:::machine{#fig-ex-nat-ports spec="cn-07-ex-nat-ports" depth="quick"}
:::
::::

::::example{#ex-nat-stranger view="row" level="medium" title="A server at home" adds="a row can be written by hand" depth="quick"}
A web server on 192.168.1.20 must be reached from outside. Why does it fail, and what helps?

:::step{why="The first packet comes from outside."}
No row fits, so it is dropped.
:::

:::step{why="A fixed row: port 80 outside to 192.168.1.20:80."}
This is port forwarding.
:::

:::answer
**A fixed row in the table.** Without it nobody can start a connection inwards.
:::

:::machine{#fig-nat-in spec="cn-07-nat-in" depth="quick"}
:::
::::

::::example{#ex-nat-limit view="row" level="gate" title="How many at once?" adds="the port field sets the limit" depth="quick"}
The translator uses the ports 1,024 to 65,535 with one public address and one row for each connection. How many connections can be open at once?

:::step{why="The port has 16 bits."}
65,535 − 1,024 + 1 = 64,512.
:::

:::answer
**64,512.** A second public address doubles it. That is why one address serves many homes.
:::
::::

::::example{#ex-nat-lookup view="row" level="gate" title="Read the table" adds="the port alone finds the host" depth="quick"}
Rows: 192.168.1.10:50000 ↔ 40001, 192.168.1.11:50000 ↔ 40002. A packet arrives for 203.0.113.5:40002. Who gets it, and on which port?

:::step{why="Look for 40002."}
Row 2.
:::

:::step{why="Replace address and port."}
192.168.1.11, port 50000.
:::

:::answer
**The phone 192.168.1.11 on port 50000.**
:::
::::

:::pyq{id="cse-2024-1-cs-21" view="row" title="Modified on the way out" tests="trick-inside-end" depth="quick"}
:::

:::practice{id="nx-cn-07-06-q01" view="row" title="Modified on the way in" depth="quick"}
:::
:::practice{id="nx-cn-07-06-q02" view="row" title="Which host gets the answer?" depth="quick"}
:::
:::practice{id="nx-cn-07-06-q03" view="row" title="Rows in the table" depth="quick"}
:::
:::practice{id="nx-cn-07-06-q04" view="row" title="A packet that nobody asked for" depth="quick"}
:::
:::practice{id="nx-cn-07-06-q05" view="row" title="Why the TCP checksum too?" depth="quick"}
:::

:::proof{#why-nat-ports of="why the address alone is not enough" depth="deep"}
Suppose the router replaced only the address. Laptop and phone both send from port 50000 to the same server and port. Outside, both packets
carry the same four numbers: 203.0.113.5, 50000, 198.51.100.80, 80.

A TCP connection **is** these four numbers. So the server would take two connections for one, and no table could tell the answers apart. One of
the four must differ, and the only one the router may choose freely is the source port.
:::

:::summary{#summary title="On one screen" depth="quick"}
- Out: source address and port. In: destination address and port.
- The table: inside address and port ↔ outside port.
- Two hosts with one port get two outside ports.
- IP checksum and TCP or UDP checksum are changed as well.
- No row: dropped. Port forwarding writes a row by hand.
- At most about 64,000 rows for one public address.
:::

Next: [IPv6](lesson:ipv6), with enough addresses for everybody.
