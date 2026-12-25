---
id: nat
subject: cn
chapter: ip-packets
title: NAT
order: 6
prerequisites: [ip-header]
pyq_topics: [cn/support]
est_minutes: 35
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every number is worked out by _checks/cn/ch08_lessons.py and ch08_practice.py."
  - "PYQs: src/gate/questions.json; every key derived again in _checks/cn/ip_pyqs.py."
  - "Facts checked against RFC 3022 (NAT with ports), RFC 1918, and Kurose and Ross, Computer Networking, chapter 4."
updated: "2026-12-24"
---

Look up the address of your laptop: 192.168.1.10. Then open a web page that shows “your IP address”: it is a completely different one. Your phone in the same room gets the same answer.
Who has changed it, and how does each page still find its way to the right screen?

:::why{#why}
- **The problem:** IPv4 has about 4.3 billion addresses. A home with five devices would need five of them, and there are far too few.
- **The obvious way:** Use [private addresses](lesson:ip-addresses) at home. They are free, and everybody may use the same ones.
- **Where it hurts:** Packets go out, but no answer comes back. No router in the world knows which of the millions of 192.168.1.10 is meant.
- **The idea:** Give the whole home **one** public address. The router puts it on every packet that leaves, and remembers in a table who inside had sent it.
:::

:::terms{#terms}
- **Private address:** From 10.0.0.0/8, 172.16.0.0/12 or 192.168.0.0/16. Valid only inside.
- **Public address:** Unique in the whole world.
- **Port:** A number from 0 to 65,535 that tells the programs on one machine apart.
- **NAT (Network Address Translation):** Replacing addresses in packets that pass. With ports, as in every home, it is also called NAPT or PAT.
- **NAT table:** One row for each conversation: inside address and port, and the port used outside.
:::

Scope: **GATE 2027** (NAT is named in the syllabus). Asked in 2024.

## One address, two devices

:::machine{#fig-desk spec="cn-08-story-desk" depth="quick"}
:::

- The sender's address does not matter on the way out. It matters for the **answer**.
- One public address brings the answer to the house. The **port** brings it to the right device.

## Build the table yourself

1. **Replace only the address.** *Fails:* two devices talk to the same server, and the answers cannot be told apart.
2. **Remember the port of each device too.** *Fails:* laptop and phone may both have chosen port 51000. Each chooses alone.
3. **Let the router choose a new port** that is still free outside. Now each row has a number of its own.
4. **Write the row when a packet goes out.** So a stranger who sends first from outside finds no row, and the packet is dropped.
5. **Delete a row when it is not used for some time.** Otherwise the table fills up.

Point 4 has a price. A server at home cannot be reached. For it you write a row by hand: this is **port forwarding**.

:::intuition{#picture title="Keep this picture" depth="quick"}
An office has one postal address and one reception. On each letter that goes out, the reception writes “ref. 40001”. The answer comes back with this number, and a look into the book
says which desk it is for.
:::

:::world{#world}
- **Two addresses:** Compare `ipconfig` with a page that shows your public address. The difference is NAT.
- **Mobile networks:** Many providers put thousands of phones behind one public address, with a second NAT of their own.
- **Games and video calls:** Two players at home are both hidden behind a table. A helper server outside brings them together.
- **Not a firewall by plan:** NAT stops strangers only because no row exists. It does not check what comes in through an existing one.
:::

## What does the translator rewrite?

**Picture it:** you are the reception. Two letters lie before you, one on its way out and one that has just come in. For each ask: which of the two names on the envelope is **one of ours**?

- Going out: ours is the **sender**. Write the public address over it, and a number.
- Coming in: ours is the **receiver**. Look up the number and write the inside address over it.
- The name of the other side stays in both cases. Nobody may change where a letter goes.

:::machine{#fig-nat spec="cn-08-nat" depth="quick"}
:::

**Rule:** going **out**, the **source** address and port are replaced. Coming **in**, the **destination** address and port. The other pair is never
touched. Every change in the IP header changes its checksum, and the TCP or UDP checksum too.

In words: seen from outside, the home router itself seems to be talking. The server never learns that there is a laptop.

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

**Spot it:** a private and a public address, a table, or “which fields are modified?”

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

:::machine{#fig-ex-nat-ports spec="cn-08-ex-nat-ports" depth="quick"}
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

:::machine{#fig-nat-in spec="cn-08-nat-in" depth="quick"}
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

:::practice{id="nx-cn-08-06-q01" view="row" title="Modified on the way in" depth="quick"}
:::
:::practice{id="nx-cn-08-06-q02" view="row" title="Which host gets the answer?" depth="quick"}
:::
:::practice{id="nx-cn-08-06-q03" view="row" title="Rows in the table" depth="quick"}
:::
:::practice{id="nx-cn-08-06-q04" view="row" title="A packet that nobody asked for" depth="quick"}
:::
:::practice{id="nx-cn-08-06-q05" view="row" title="Why the TCP checksum too?" depth="quick"}
:::

:::proof{#why-nat-ports of="the need for ports in NAT" depth="deep"}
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
