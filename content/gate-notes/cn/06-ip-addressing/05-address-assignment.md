---
id: address-assignment
subject: cn
chapter: ip-addressing
title: How an address is given out
order: 5
prerequisites: [cidr]
pyq_topics: [cn/ip]
est_minutes: 35
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every number is worked out by _checks/cn/ch06_lessons.py and ch06_practice.py."
  - "Who gives out addresses: IANA IPv4 address space registry (https://www.iana.org/assignments/ipv4-address-space/), IRINN (https://irinn.in/about, https://irinn.in/faq), RIPE NCC, February 2011, on the last free blocks."
  - "Settings of a host and DHCP: RFC 1122 and RFC 2131."
updated: "2026-12-23"
---

No two hosts on the Internet may have the same public address. So somebody must give them out, and in an order. Follow one
address from the world registry to a router at home, and then to a laptop, by hand and by a server.

Scope: **GATE 2027** (IP addressing, CIDR). This lesson puts the tools of the chapter to work.

## The whole story in one animation

From 32 empty bits to a laptop that can send. Play it once, then open any act again.

:::machine{#fig-life spec="cn-06-life" depth="quick"}
:::

## How large must the block be?

Two addresses come on top of the hosts. Then look for the first power of two that is enough.

:::machine{#fig-need spec="cn-06-need" depth="quick"}
:::

:::theorem{#rule-need name="The prefix for a need"}
$h = \lceil \log_2(N + 2) \rceil$ host bits for $N$ hosts, and the prefix is $/(32 - h)$. It follows from $2^{h-1} < N + 2 \le 2^h$.
:::

::::example{#ex-need level="easy" title="A school with 700 devices" depth="quick"}
Which prefix does it need, and how many addresses are left over?

:::step{why="700 + 2 = 702. 2^9 = 512 is too small, 2^10 = 1024 is enough."}
10 host bits: /22.
:::

:::step{why="1024 − 2 hosts can be numbered."}
1022 − 700 = 322.
:::

:::answer
**/22**, with room for **322** more devices.
:::
::::

**Spot it:** “a company needs 2000 addresses”, “the smallest prefix that is enough”.

:::trick{#trick-bits-ladder title="A ladder from /24" depth="quick"}
/24 has 254 hosts. One step shorter doubles the block, one step longer halves it: /23 has 510, /22 has 1022, /21 has 2046; /25 has 126, /26 has 62.

- **Works when:** the need is below about 8000.
- **Fails when:** the need is just at a power of two. 256 hosts do not fit in a /24.
- **Example:** 500 hosts: below 510, so /23.
:::

::::example{#ex-need-30 view="row" level="easy" title="A small office" adds="the smallest block that is enough can be exactly full" depth="quick"}
An office has 30 devices. Which prefix?

:::step{why="30 + 2 = 32 = 2^5."}
5 host bits.
:::

:::answer
**/27**, and it is full. Device 31 needs a /26.
:::

:::machine{#fig-ex-need-30 spec="cn-06-ex-need-30" depth="quick"}
:::
::::

::::example{#ex-need-255 view="row" level="medium" title="254 or 255 hosts" adds="one more host can double the block" depth="quick"}
Compare the blocks for 254 and for 255 hosts.

:::step{why="254 + 2 = 256 = 2^8."}
254: /24.
:::

:::step{why="255 + 2 = 257 needs a ninth bit."}
255: /23.
:::

:::answer
**/24 and /23.** The second leaves 255 addresses unused.
:::

:::machine{#fig-ex-need-255 spec="cn-06-ex-need-255" depth="quick"}
:::
::::

::::example{#ex-need-router view="row" level="gate" title="Do not forget the router" adds="router ports are hosts too" depth="quick"}
A subnet has 126 computers and one router port on it. Is a /25 enough?

:::step{why="The router needs an address on this link as well."}
126 + 1 = 127 hosts, and with 2 more 129 addresses.
:::

:::answer
**No.** A /25 has 126 for hosts. It takes a /24.
:::
::::

:::practice{id="nx-cn-06-05-q01" view="row" title="The prefix for 1000 hosts" depth="quick"}
:::

## Who fixes which bits?

Addresses are handed down like land. Each hand fixes some more bits and passes the rest on.

:::machine{#fig-hands spec="cn-06-hands" depth="quick"}
:::

| Who | Does what |
|---|---|
| **IANA** | keeps the list for the world; gave its last free /8 blocks to the five regions in February 2011 |
| **APNIC** | the region Asia and Pacific; one of five regional registries |
| **IRINN** | the registry for India, under APNIC; its smallest IPv4 block is a /24 |
| **Provider** | cuts its block for customers |

**Rule:** from a $/p$ come $2^{q-p}$ blocks $/q$. The blocks in our figures are examples; 203.0.113.0/24 is really kept for books.

::::example{#ex-hands level="medium" title="A provider and its customers" depth="quick"}
A provider holds a /20. Every customer gets a /26. How many customers, and how many hosts each?

:::step{why="The customer number stands in the bits between the two borders."}
26 − 20 = 6 bits: $2^6 = 64$ customers.
:::

:::step{why="What is behind /26 belongs to the customer."}
$2^6 - 2 = 62$ hosts.
:::

:::answer
**64 customers with 62 hosts each.**
:::
::::

**Spot it:** a provider, its customers and their subnets, each with a prefix; “how many customers”, “how many hosts in each”.

:::trick{#trick-middle-bits title="The number between two borders" depth="quick"}
Which customer is it? Read the bits between the provider's border and the customer's border as a number. Number × size gives the start of the block.

- **Works when:** all customers have blocks of the same size.
- **Fails when:** the sizes differ. Then place the blocks, largest first.
- **Example:** customer 5 in 203.0.112.0/20 with /26: 5 · 64 = 320, so 203.0.113.64/26.
:::

::::example{#ex-hands-org view="row" level="easy" title="An office with two floors" adds="the office cuts its block again without asking anybody" depth="quick"}
An office has 198.51.100.0/24 and gives each floor a half. In which half is the printer 198.51.100.200?

:::step{why="Halves of a /24 start at 0 and 128."}
200 lies in 128 to 255.
:::

:::answer
In the second one, **198.51.100.128/25**. Outside, nobody sees this border: routers there still know only the /24.
:::

:::machine{#fig-ex-hands-org spec="cn-06-ex-hands-org" depth="quick"}
:::
::::

::::example{#ex-hands-isp view="row" level="medium" title="The third of 32 customers" adds="customers are counted from 0" depth="quick"}
A provider holds 198.51.96.0/19 and gives out /24 blocks in order. Which one does the third customer get?

:::step{why="5 bits between /19 and /24. The first customer has number 0."}
The third has number 2.
:::

:::answer
96 + 2 = 98: **198.51.98.0/24**.
:::

:::machine{#fig-ex-hands-isp spec="cn-06-ex-hands-isp" depth="quick"}
:::
::::

::::example{#ex-hands-table view="row" level="gate" title="How many routes does the world see?" adds="giving out in order keeps routing tables short" depth="quick"}
The provider has 16 customers, each with a /24 from its own /20. How many routes must far routers know? And if the 16 blocks came from anywhere?

:::step{why="All 16 begin with the same 20 bits."}
One route for the /20 is enough.
:::

:::answer
**1, against up to 16.** This is why addresses are given out by providers and not at random.
:::
::::

:::practice{id="nx-cn-06-05-q02" view="row" title="Which block is customer 5?" depth="quick"}
:::
:::practice{id="nx-cn-06-05-q03" view="row" title="Three levels of cutting" depth="quick"}
:::

## How one device gets its address

A host needs four values: **address, mask, gateway, DNS server**. Somebody types them in, or a DHCP server sends them.

:::machine{#fig-device spec="cn-06-device" depth="quick"}
:::

**Rule:** by hand for machines that others must find: servers, printers, routers. By DHCP for everything that comes and goes.

::::example{#ex-device level="medium" title="Fill in the four values" depth="quick"}
A printer joins the network 198.51.100.64/27, whose router has the first host address. The printer takes the last one.

:::step{why="/27 has the step 32: 64 to 95."}
Hosts are .65 to .94.
:::

:::step{why="Mask with 27 ones."}
255.255.255.224.
:::

:::answer
Address **198.51.100.94**, mask **255.255.255.224**, gateway **198.51.100.65**, and the DNS server of the provider.
:::
::::

**Spot it:** “configured with IP address … and netmask …”, “default gateway”, a host that reaches some hosts but not others.

:::trick{#trick-which-setting title="What still works tells you what is wrong" depth="quick"}
Names fail but addresses work: DNS server. Near works and far does not: gateway. Only some hosts fail: mask. It works now and then: the address is used twice.

- **Works when:** exactly one value is wrong.
- **Fails when:** the address is 169.254.x.x. Then no value came at all.
- **Example:** the printer answers, no web site does, not even by its address: gateway.
:::

::::example{#ex-device-gateway view="row" level="easy" title="A gateway that is not near" adds="the gateway must lie in the host's own network" depth="quick"}
A laptop has 192.168.1.10/24 and the gateway 192.168.2.1. What works?

:::step{why="With /24 the gateway gives 192.168.2.0, the laptop 192.168.1.0."}
The gateway itself would be reached only through a gateway.
:::

:::answer
**Only hosts of 192.168.1.0/24.**
:::

:::machine{#fig-ex-device-gateway spec="cn-06-ex-device-gateway" depth="quick"}
:::
::::

::::example{#ex-device-mask view="row" level="medium" title="A mask that is too short" adds="a wrong mask makes far hosts look near" depth="quick"}
The laptop 192.168.1.10 has the mask 255.255.0.0 by mistake. Which hosts can it no longer reach?

:::step{why="Everything that begins with 192.168 looks near now."}
For these it asks on its own link in place of the gateway.
:::

:::answer
The hosts of **192.168.0.0/16 outside 192.168.1.0/24**. All others still go through the gateway.
:::

:::machine{#fig-ex-device-mask spec="cn-06-ex-device-mask" depth="quick"}
:::
::::

::::example{#ex-device-twice view="row" level="gate" title="One address, two hosts" adds="the network does not notice a double address by itself" depth="quick"}
The laptop is given the address of the phone. What happens to the packets of both?

:::step{why="The router asks who has this address, and two hosts answer."}
It keeps one MAC address, that of the later answer.
:::

:::answer
**Both lose packets**, now one, now the other. DHCP servers write down what is lent out, so it does not happen there.
:::

:::machine{#fig-ex-device-twice spec="cn-06-ex-device-twice" depth="quick"}
:::
::::

:::practice{id="nx-cn-06-05-q04" view="row" title="Which settings are possible?" depth="quick"}
:::
:::practice{id="nx-cn-06-05-q05" view="row" title="Which value is wrong?" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- Need: hosts + 2, up to the next power of two. $/(32 - h)$.
- Router ports need addresses too.
- IANA, regional registry (APNIC), IRINN or provider, organisation, subnet, host.
- Each hand fixes more bits, from the front to the back.
- $/p$ gives $2^{q-p}$ blocks $/q$.
- A host needs address, mask, gateway and DNS server.
- By hand for machines that must be found, by DHCP for the rest.
:::

Next: what an IP packet carries, field by field.
