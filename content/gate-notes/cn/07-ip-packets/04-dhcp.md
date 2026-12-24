---
id: dhcp
subject: cn
chapter: ip-packets
title: DHCP
order: 4
prerequisites: [arp]
pyq_topics: [cn/support]
est_minutes: 38
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every number is worked out by _checks/cn/ch07_lessons.py and ch07_practice.py."
  - "PYQs: src/gate/questions.json; every key derived again in _checks/cn/ip_pyqs.py."
  - "Facts checked against RFC 2131 (messages, ports, broadcast flag, T1 and T2) and Kurose and Ross, Computer Networking, chapter 4."
updated: "2026-12-24"
---

Your phone enters a café. It must ask for an address. But to ask, it has to send a packet, and a packet needs an address. How do you speak before you have a name, to someone you do
not know?

You know [who hands out addresses](lesson:address-assignment). This lesson shows the last step: the conversation between one device and one server.

:::why{#why}
- **The problem:** A device needs four values before it can do anything: address, mask, gateway, DNS server.
- **The obvious way:** A person types them in.
- **Where it hurts:** 300 phones a day are 1,200 values, and one wrong digit is enough. Nobody tells the person when a phone leaves, so after one day the 254 addresses of a /24 are gone.
- **The idea:** Let the device call out into the network: “Is there somebody who gives addresses?” A server answers, and **lends** one for a limited time.
:::

:::terms{#terms}
- **DHCP (Dynamic Host Configuration Protocol):** The rules of this conversation.
- **Client:** The device that needs an address.
- **Server:** The program that lends them. At home it runs in the router.
- **Lease:** The loan of an address, with an end.
- **Broadcast:** To everybody on the link. The only way to talk to somebody unknown.
- **Port:** A number that says which program a UDP message is for.
:::

Scope: **GATE support** (application and network layer). Asked in 2026.

## A guest in a dark hall

:::machine{#fig-rooms spec="cn-07-story-rooms" depth="quick"}
:::

- Without knowing a name you can still call out loud.
- Two offers are possible, so the choice must be heard by **both**.
- The room is lent, never given away.

## Why four messages?

Try to do it with fewer. Each time something breaks.

1. **One message:** the client takes a number and announces it. *Fails:* it may belong to somebody already.
2. **Two messages:** the client asks, the server gives an address. *Fails:* with two servers both give one, and one address is wasted.
3. **Three messages:** the client also says which offer it takes. *Fails:* it may not be heard, or the offer may be too old. The client would use an address that the server gives to
   another one.
4. **Four messages:** the server confirms. Only after this may the client use the address.

They are **D**iscover, **O**ffer, **R**equest, **A**ck. The first letters make DORA.

:::intuition{#picture title="Keep this picture" depth="quick"}
A library lends books. It does not ask whether you will come back: it writes a date into the book. Without a new stamp the book is free again after that date, even if you never say
goodbye.
:::

:::world{#world}
- **`ipconfig /release` and `/renew`:** On Windows you give your address back and play the whole conversation again.
- **`ipconfig /all`:** Shows the DHCP server, and when the lease began and when it ends.
- **169.254.x.x:** You called out and nobody answered. The device chose this address itself.
- **Fixed for one device:** In the home router you can bind an address to the MAC address of your printer. It still uses DHCP, but always gets the same one.
:::

## How a host gets its address

**Picture it:** now the real packets. Before each step stop and ask two questions: what does the laptop know at this moment, and what must it therefore write into the packet?

- Its own IP address? Not yet: 0.0.0.0.
- The address of the server? Unknown: 255.255.255.255, everybody on this link.
- Its MAC address? Yes, from the factory. By this the server tells the clients apart.

:::machine{#fig-dhcp spec="cn-07-dhcp" depth="quick"}
:::

**Rule:** Discover, Offer, Request, Ack. The client writes source **0.0.0.0** and target **255.255.255.255**, and uses UDP: client port **68**, server
port **67**. The Ack also brings mask, gateway and DNS server.

Why fixed ports on **both** sides? The server must be found, so its port is fixed. The client has no address yet, and its answer may come as a broadcast to all. The fixed port 68 makes only DHCP
clients read it.

::::example{#ex-dhcp level="medium" title="Fill in the first packet" depth="quick"}
Which addresses and ports stand in a Discover message, from the frame to UDP?

:::step{why="It knows no server."}
MAC target: ff:ff:ff:ff:ff:ff. IP target: 255.255.255.255.
:::

:::step{why="It has no IP address, but a MAC address."}
IP source: 0.0.0.0. MAC source: its own.
:::

:::step{why="The server listens on 67."}
UDP: from 68 to 67.
:::

:::answer
**0.0.0.0:68 → 255.255.255.255:67**, in a broadcast frame.
:::
::::

**Spot it:** Discover, Offer, Request, Ack; or “which protocol must broadcast?”

:::trick{#trick-why-broadcast title="Does the sender know an address?" depth="quick"}
Ask at each message what the sender knows. No server known, or more than one to tell: broadcast.

- **Works when:** a new client asks for its first address.
- **Fails when:** the client **renews**. It knows its server and has an address, so Request and Ack go directly.
- **Example:** the Request is a broadcast, because all servers with an offer must hear the choice.
:::

::::example{#ex-dhcp-one view="row" level="easy" title="Why not TCP?" adds="a connection needs two addresses" depth="quick"}
Why does DHCP use UDP?

:::step{why="A TCP connection is named by two IP addresses."}
The client has none.
:::

:::step{why="TCP cannot broadcast."}
The client does not know whom to ask.
:::

:::answer
**Without an address there is no connection.** So UDP, and DHCP itself repeats a lost message.
:::
::::

::::example{#ex-dhcp-two view="row" level="medium" title="Two servers offer" adds="the request also refuses" depth="quick"}
Two DHCP servers answer. How does the second one learn that its offer was not taken?

:::step{why="The Request names the server that was chosen."}
It is a broadcast, so both hear it.
:::

:::answer
**From the same Request.** It takes the address back and may offer it to others.
:::

:::machine{#fig-ex-dhcp-two spec="cn-07-ex-dhcp-two" depth="quick"}
:::
::::

::::example{#ex-dhcp-flag view="row" level="gate" title="Whom does the Offer go to?" adds="the client may ask for a broadcast answer" depth="quick"}
The client set the broadcast flag. To which addresses does the server send its Offer?

:::step{why="Some machines drop packets for an address that they do not have yet."}
The flag asks for broadcast.
:::

:::answer
**255.255.255.255**, in a broadcast frame. Without the flag: to the offered address, with the client’s MAC address.
:::

:::machine{#fig-ex-dhcp-flag spec="cn-07-ex-dhcp-flag" depth="quick"}
:::
::::

:::pyq{id="cse-2026-2-cs-12" view="row" title="Which protocol may broadcast?" tests="trick-why-broadcast" depth="quick"}
:::

:::practice{id="nx-cn-07-04-q01" view="row" title="The first message" depth="quick"}
:::
:::practice{id="nx-cn-07-04-q02" view="row" title="Which are broadcasts?" depth="quick"}
:::
:::practice{id="nx-cn-07-04-q04" view="row" title="Why is the Request a broadcast?" depth="quick"}
:::

## How long is the address mine?

**Picture it:** a café has 200 addresses and 600 guests a day. Nobody says goodbye. They put the phone away and walk out. How does the café get its addresses back?

- **For ever?** After 200 guests the café is full.
- **For five minutes?** Then every phone asks again all day long.
- **For some hours, and it can be made longer:** who is still there asks for more time. Who is gone asks nothing, and the address comes free by itself.

:::machine{#fig-lease spec="cn-07-lease" depth="quick"}
:::

:::theorem{#rule-lease name="Two alarms before the end"}
For a lease of $L$: at $T_1 = \frac{1}{2} L$ ask the own server, at $T_2 = \frac{7}{8} L$ ask any server, at $L$ stop using the address.
:::

In words: begin early, at half the time, and quietly with the server you know. Only when it stays silent and time runs short, call out to all.

::::example{#ex-lease level="medium" title="A lease of 24 hours" depth="quick"}
A client gets a lease of 24 hours at 08:00. When does it first ask for more time? When does it broadcast? When must it stop?

:::step{why="Half of 24 hours."}
20:00: a Request to its own server.
:::

:::step{why="7/8 × 24 = 21 hours."}
05:00 the next day: a Request to everybody.
:::

:::answer
**20:00, 05:00, and 08:00 the next day.** Check: 12 < 21 < 24.
:::
::::

**Spot it:** a lease time, and “when does the client …?”

:::trick{#trick-eighths title="Think in eighths" depth="quick"}
Divide the lease by 8. The alarms are at 4 and at 7 of these parts.

- **Works when:** the server gave no other times.
- **Fails when:** the server sends its own T1 and T2. Then use those.
- **Example:** lease 16 h: parts of 2 h, so 8 h and 14 h.
:::

::::example{#ex-lease-8 view="row" level="easy" title="A lease of 8 hours" adds="one part is one hour" depth="quick"}
When are the two alarms?

:::step{why="8 / 8 = 1 hour for each part."}
4 and 7.
:::

:::answer
After **4 hours** and after **7 hours**.
:::

:::machine{#fig-ex-lease-8 spec="cn-07-ex-lease-8" depth="quick"}
:::
::::

::::example{#ex-lease-48 view="row" level="medium" title="The server is away" adds="time left for others to answer" depth="quick"}
A lease of 48 hours, and the own server never answers. For how long can another server save the address?

:::step{why="T2 = 7/8 × 48 = 42 hours."}
48 − 42.
:::

:::answer
**6 hours.** After that the client starts again with Discover.
:::

:::machine{#fig-ex-lease-48 spec="cn-07-ex-lease-48" depth="quick"}
:::
::::

::::example{#ex-lease-choose view="row" level="gate" title="Long or short?" adds="a short lease frees addresses sooner" depth="quick"}
A café has 100 addresses. 300 guests come in a day, never more than 40 at once, each for about an hour. Which lease fits: 1 hour or 1 day?

:::step{why="With 1 day no address comes back before closing."}
300 guests need 300 addresses.
:::

:::step{why="With 1 hour it is back at most one hour after a guest has left."}
About 40 in use and 40 waiting to run out, at worst.
:::

:::answer
**1 hour.** With 1 day the 101st guest gets nothing.
:::
::::

:::practice{id="nx-cn-07-04-q03" view="row" title="When does it ask everybody?" depth="quick"}
:::
:::practice{id="nx-cn-07-04-q05" view="row" title="A renewal on the wire" depth="quick"}
:::

:::proof{#why-half of="the early renewal" depth="deep"}
If the client asked only at the end, one lost message or a server that restarts would cost the address and every open connection. Asking at one half
leaves half of the lease for repeated tries.

If the own server is gone for good, the last eighth is for the others. A broadcast disturbs everybody on the link, so it comes late.
:::

:::summary{#summary title="On one screen" depth="quick"}
- Discover, Offer, Request, Ack.
- Client: from 0.0.0.0, port 68, to 255.255.255.255, port 67. UDP.
- Discover and the first Request are broadcasts.
- The Ack brings address, mask, gateway, DNS server and lease.
- T1 = L/2: own server. T2 = 7L/8: any server. L: stop.
- A renewal is only Request and Ack, sent directly.
:::

Next: [ICMP](lesson:icmp), how the network reports trouble.
