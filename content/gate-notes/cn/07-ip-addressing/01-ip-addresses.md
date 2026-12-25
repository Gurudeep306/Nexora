---
id: ip-addresses
subject: cn
chapter: ip-addressing
title: Addresses, classes and special ranges
order: 1
prerequisites: []
pyq_topics: [cn/ip]
est_minutes: 45
difficulty: basic
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every number is worked out by _checks/cn/ch07_lessons.py and ch07_practice.py."
  - "PYQs: src/gate/questions.json (cn/ip); every key derived again in _checks/cn/ip_pyqs.py."
  - "Facts checked against RFC 791 (addresses), RFC 1122 (special addresses), RFC 1918 (private blocks), and Kurose and Ross, Computer Networking, chapter 4."
updated: "2026-12-24"
---

You open a page that lies on a server in another country. Its packets come to **your** laptop, among billions of devices, within a blink. The machines on the way
have never heard of you. How does each of them know where to send the next packet?

Inside one building you can answer this already: a [switch](lesson:hubs-and-switches) learns every MAC address by heart. This chapter leaves the building.

:::why{#why}
- **The problem:** A packet must find one device among billions, through dozens of networks that belong to different owners.
- **The obvious way:** Use the MAC address. Every network card has one from the factory, and no two should be the same.
- **Where it hurts:** A MAC address says who built the card, not where it is. Every router would need a row for every device: 10 billion rows of 10 bytes are 100 GB. And each phone
  that moves would change them all.
- **The idea:** Give each device a second address that says **where** it is. The front names the network, the end names the device in it. Then a router needs to know only networks.
:::

:::terms{#terms}
- **Host:** Any device that sends and receives packets for itself: a laptop, a phone, a server, a printer.
- **Network:** Here, all machines that reach each other without a router in between.
- **Router:** A machine with a port in several networks. It passes packets from one to the next.
- **IP address:** The number of 32 bits that says where a host is. (Version 4. Version 6 has 128 bits.)
- **Octet:** 8 of these bits. An address has four.
- **/24:** Read “slash 24”: the first 24 bits name the network, the other 8 the host.
:::

Scope: **GATE 2027** (IP addressing). Classes are older than the addressing of today, but questions still use their names.

## A letter with only a name

The post solved this problem long ago. First watch it fail.

:::machine{#fig-letter spec="cn-07-story-letter" depth="quick"}
:::

- A **name** tells who you are. It does not help anybody on the way.
- A **place**, written from the large to the small, lets every office do one small step.
- No office knows the whole country. Each knows only what its own step needs.

On the Internet the sorting offices are the routers, the PIN code is the network part, and the house number is the host part.

## Build the address yourself

You are to number all machines of the world. Each idea fails, and the failure gives the next one.

1. **Count the machines:** 1, 2, 3, … *Fails:* neighbours in number are not neighbours in place. Every router needs a row for each machine.
2. **Two numbers: network, then machine.** One row for each network is enough. *Open:* how many bits for each part?
3. **8 bits for the network, 24 for the machine.** The very first plan of the Internet. *Fails:* only 256 networks, each with room for 16 million machines.
4. **Three sizes: large, middle, small.** The first bits say which size it is. These are the **classes** below. *Fails:* a college with 2000 machines finds no size that fits.
5. **Let the border stand anywhere,** and write down where. That is the **mask**, and it is what we use today.

:::machine{#fig-rows spec="cn-07-story-rows" depth="quick"}
:::

Steps 1 and 2 are in the figure. Step 4 is in this lesson, step 5 in the next ones:

- [Subnetting](lesson:subnetting): a network cuts itself into smaller ones.
- [CIDR](lesson:cidr): blocks of any size, cut and joined.
- [Forwarding](lesson:forwarding): how a router finds the right row.
- [Address assignment](lesson:address-assignment): who gives out the numbers, down to your laptop.

:::intuition{#picture title="Keep this picture" depth="quick"}
A MAC address is like a fingerprint: it tells one device from another, but not where it is. An IP address is like a postal address: it says how to reach you, and it changes when
you move.
:::

:::world{#world}
- **Your laptop:** `ipconfig` (Windows) or `ip addr` (Linux) shows its IPv4 address. At home it often begins with 192.168.
- **Your phone:** Look at the details of the Wi-Fi at home and then at college. The phone is the same, the IP address is another one.
- **`ping 127.0.0.1`:** You talk to your own machine. It answers without any cable or Wi-Fi.
- **The home router:** Its settings page has an address in place of a name, often 192.168.0.1 or 192.168.1.1.
:::

## How an address is made

**Picture it:** a packet carries its address as 32 zeros and ones. Machines like that. But read `11000000101010000000000100001010` to a friend over the phone, and one digit
will be wrong. We need a form for people that turns back into the same bits.

- Cut the 32 bits into four groups of 8.
- Write each group as an ordinary number.
- Put dots between them. The dots exist only on paper and screen, never in the packet.

:::machine{#fig-write spec="cn-07-write" depth="quick"}
:::

**Rule:** an octet is the sum of the places with a 1: 128, 64, 32, 16, 8, 4, 2, 1. The largest is 255.

Why these places? In 192 the 1 counts hundreds, the 9 tens and the 2 ones: each place is worth ten times the next. With two digits, 0 and 1, each place is worth **twice** the next. All eight
together give $255 = 2^8 - 1$. That is why 256 never stands in an address.

And how many addresses are there? Each of the 32 bits doubles the number: $2^{32}$ = 4,294,967,296. That is less than one for each person on earth.

::::example{#ex-write level="easy" title="From bits to dots" depth="quick"}
Write `11000110 00110011 01100100 01010000` in dotted decimal.

:::step{why="Add the places with a 1 in the first octet."}
128 + 64 + 4 + 2 = 198.
:::

:::step{why="The same for the other three."}
32 + 16 + 2 + 1 = 51, then 64 + 32 + 4 = 100, then 64 + 16 = 80.
:::

:::answer
**198.51.100.80**, the web server of our course.
:::
::::

Now both directions yourself:

:::machine{#fig-octet-task spec="cn-07-octet-task" depth="quick"}
:::

**Spot it:** bits to turn into dotted decimal, or a number such as 192 to turn into bits. Every mask question needs this.

:::trick{#trick-near-256 title="Near 256, count the zeros" depth="quick"}
For a large octet subtract the places with a 0 from 255. For a mask octet it is quicker still: 256 minus the last place with a 1.

- **Works when:** the octet has few zeros.
- **Fails when:** a mask octet has a 1 after a 0. Then only the sum is right.
- **Example:** 1111 0000: 256 − 16 = 240. And 1011 1111: 255 − 64 = 191.
:::

::::example{#ex-bits-203 view="row" level="easy" title="203 in bits" adds="take the largest place that fits, again and again" depth="quick"}
Write 203 as 8 bits.

:::step{why="128 fits, and 64 fits into the 75 that are left."}
11 are left.
:::

:::step{why="32 and 16 are too large. 8 fits, then 2 and 1."}
8 + 2 + 1 = 11.
:::

:::answer
`1100 1011`.
:::

:::machine{#fig-ex-bits-203 spec="cn-07-ex-bits-203" depth="quick"}
:::
::::

::::example{#ex-bits-write view="row" level="medium" title="0 and 255 in the middle" adds="an octet keeps its 8 bits even when it is 0" depth="quick"}
Write 10.0.255.6 in bits.

:::step{why="Every octet has 8 bits, also a small one."}
10 = `00001010`, 0 = `00000000`, 255 = `11111111`, 6 = `00000110`.
:::

:::answer
`00001010 00000000 11111111 00000110`. Without the zeros in front, the address would have fewer than 32 bits.
:::

:::machine{#fig-ex-bits-write spec="cn-07-ex-bits-write" depth="quick"}
:::
::::

::::example{#ex-bits-hex view="row" level="gate" title="An address in hexadecimal" adds="one hexadecimal digit is half an octet" depth="quick"}
A packet dump shows the destination `C0 A8 01 0A`. Which address is it?

:::step{why="A hexadecimal digit is 4 bits, so the first digit counts sixteens."}
C0 = 12 · 16 = 192. A8 = 10 · 16 + 8 = 168.
:::

:::answer
01 = 1 and 0A = 10: **192.168.1.10**.
:::
::::

:::practice{id="nx-cn-07-01-q06" view="row" title="Read the bits" depth="quick"}
:::

## One number, two parts

You can write the address now. But which bits are the network, and which are the host? Do it once by hand with your laptop at home, 192.168.1.10/24:

1. /24 says: 24 bits for the network. These are the first three numbers.
2. The network part is 192.168.1. Phone and printer at home share it.
3. The rest is 10. In this network it belongs to the laptop alone.

:::machine{#fig-address spec="cn-07-address" depth="quick"}
:::

Move the border in the figure. Each step to the right doubles the number of networks and halves the hosts in each. The whole chapter is about this border.

## Which class, and how many networks?

**Picture it:** the phone numbers of India. Delhi has the short code 11 and then 8 digits, because many people live there. A small town has a code of 4 digits and then only 6. Few
large places, many small ones, always 10 digits.

The Internet of 1981 did the same with 32 bits:

- a few huge networks: 8 bits for the network, 24 for hosts (class A),
- more middle ones: 16 and 16 (class B),
- very many small ones: 24 and 8 (class C).

One question is left. A packet carries only the address, no border. So the address must say its class itself, and it does so with its **first bits**.

:::machine{#fig-classes spec="cn-07-classes" depth="quick"}
:::

| Class | Starts with | First octet | Network bits | Free bits | Hosts in one network |
|---|---|---|---|---|---|
| A | `0` | 0 to 127 | 8 | 7 | $2^{24} - 2$ |
| B | `10` | 128 to 191 | 16 | 14 | $2^{16} - 2$ |
| C | `110` | 192 to 223 | 24 | 21 | $2^{8} - 2$ |
| D | `1110` | 224 to 239 | | | groups (multicast) |
| E | `1111` | 240 to 255 | | | kept back |

:::theorem{#rule-classes name="Networks in a class"}
Networks = $2^{\text{network bits} - \text{fixed first bits}}$. In class A take 2 away for use: networks 0 and 127 are kept back.
:::

In words: a bit that is always the same cannot count anything. Class C has 24 network bits, but 3 of them are always `110`. Only 21 can change, so there are $2^{21}$ networks.

::::example{#ex-class-a level="easy" title="Class A, networks and hosts" depth="quick"}
How many class A networks can be used, and how many hosts fit in one?

:::step{why="The first bit is always 0, so it cannot count anything."}
8 − 1 = 7 free bits: $2^7 = 128$ networks.
:::

:::step{why="Network 0 means “this network” and 127 is loopback."}
128 − 2 = 126 for use.
:::

:::answer
**126** networks with $2^{24} - 2$ = **16,777,214** hosts each.
:::
::::

**Spot it:** “class A, B or C”, “number of networks allowed”, an old question with no mask at all.

:::trick{#trick-class-halves title="Half, half of the rest, half again" depth="quick"}
Class A takes 1/2 of all addresses, B takes 1/4, C takes 1/8. So you never need the list: the borders are at 128, 192 and 224.

- **Works when:** the question asks for a class or for a share of the addresses.
- **Fails when:** it asks how many class A networks can be **used**. Then 128 becomes 126.
- **Example:** 200 lies between 192 and 224: class C.
:::

::::example{#ex-class-b view="row" level="easy" title="How many class B networks?" adds="the fixed bits are part of the network bits" depth="quick"}
A class B address has 16 network bits. How many class B networks are there?

:::step{why="Every class B address starts with 10. Those two bits are among the 16."}
16 − 2 = 14 bits are free.
:::

:::answer
$2^{14}$ = **16,384** networks. The answer $2^{16}$ would count bits that cannot change.
:::

:::machine{#fig-ex-class-b spec="cn-07-ex-class-b" depth="quick"}
:::
::::

::::example{#ex-class-edge view="row" level="medium" title="Four addresses at the borders" adds="a border value belongs to the upper class" depth="quick"}
Give the class of 191.255.255.255, 192.0.0.0, 127.255.255.255 and 223.255.255.255.

:::step{why="191 is 10111111 and 192 is 11000000."}
191 starts with `10`: B. 192 starts with `110`: C.
:::

:::step{why="127 is 01111111 and 223 is 11011111."}
127 starts with `0`: A. 223 starts with `110`: C.
:::

:::answer
**B, C, A, C.**
:::

:::machine{#fig-ex-class-edge spec="cn-07-ex-class-edge" depth="quick"}
:::
::::

::::example{#ex-class-share view="row" level="gate" title="Networks or addresses?" adds="many networks can still hold few addresses" depth="quick"}
Class C has far more networks than class B. Which class holds more **addresses**, and how many times more?

:::step{why="Networks times addresses in one network."}
B: $2^{14} \times 2^{16} = 2^{30}$. C: $2^{21} \times 2^{8} = 2^{29}$.
:::

:::answer
**Class B, twice as many.** The shares 1/4 and 1/8 say the same at once.
:::
::::

:::pyq{id="cse-2012-cs-23" view="row" title="Networks in class C" tests="fig-classes,rule-classes" depth="quick"}
:::
:::practice{id="nx-cn-07-01-q01" view="row" title="Which addresses are class B?" depth="quick"}
:::
:::practice{id="nx-cn-07-01-q02" view="row" title="Hosts in all networks of a class" depth="quick"}
:::

## Is this address special?

**Picture it:** some wishes need an address that belongs to **no single host**. Each of them got values of its own:

- **0.0.0.0:** “I have just been switched on and have no address yet.”
- **255.255.255.255:** “I want to reach everybody on this link.”
- **127.0.0.1:** “I want to talk to a program on my own machine.”
- **169.254.x.x:** “I asked for an address, and nobody answered.”
- **10, 172.16 to 172.31, 192.168:** “I need addresses at home without asking anybody.” These are the **private** blocks.
- **224 to 239:** “One packet for a whole group of hosts.” This is multicast.

The private ones are used again in millions of homes. So no router on the Internet knows a way to them.

To sort an address, hold it against them in this order:

:::machine{#fig-special spec="cn-07-special" depth="quick"}
:::

Two more depend on the mask. **Host bits all 0** names the network itself. **Host bits all 1** is its broadcast address:
everybody in that network.

**Rule:** a host needs an address of its own network that is neither the first nor the last one.

::::example{#ex-special level="easy" title="What does each address mean?" depth="quick"}
In the home network 192.168.1.0/24, what are 192.168.1.0, 192.168.1.255, 127.0.0.1 and 255.255.255.255?

:::step{why="The last 8 bits are the host part here."}
192.168.1.0 names the network. 192.168.1.255 reaches everybody in it.
:::

:::step{why="These two mean the same in every network."}
127.0.0.1 is the machine itself. 255.255.255.255 is everybody on this link.
:::

:::answer
**None of the four can be given to a host.**
:::
::::

**Spot it:** 0.0.0.0, 127, 255.255.255.255, 10, 172.16, 192.168, or “can this address be used on the Internet?”.

:::trick{#trick-first-octet title="Six first octets need a second look" depth="quick"}
Look at the first octet only: 0, 10, 127, 169, 172, 192, or anything from 224 on. For every other value stop: it is public.

- **Works when:** you must sort many addresses quickly.
- **Fails when:** you stop at 169, 172 or 192. Only 169.254, 172.16 to 172.31, and 192.168 are special there.
- **Example:** 172.32.0.1 is public, 172.31.0.1 is private.
:::

::::example{#ex-special-link view="row" level="easy" title="A laptop with 169.254.7.9" adds="an address can tell you what went wrong" depth="quick"}
A laptop shows the address 169.254.7.9 and reaches no web site. What happened?

:::step{why="169.254.0.0/16 is chosen by the host itself, without a server."}
It asked for an address and no DHCP server answered.
:::

:::answer
It can talk only to hosts on the **same link**. No router passes this address on.
:::

:::machine{#fig-ex-special-link spec="cn-07-ex-special-link" depth="quick"}
:::
::::

::::example{#ex-special-172 view="row" level="medium" title="The private block in the middle" adds="a block can end inside an octet" depth="quick"}
Which are private: 172.15.0.1, 172.20.1.1, 172.31.255.1, 172.32.0.1?

:::step{why="/12 is 8 bits of the first octet and 4 of the second."}
The second octet must begin like 16 = `0001 0000`, so with `0001`.
:::

:::step{why="0001 followed by any four bits."}
That is 16 to 31.
:::

:::answer
**172.20.1.1 and 172.31.255.1.**
:::

:::machine{#fig-ex-special-172 spec="cn-07-ex-special-172" depth="quick"}
:::
::::

::::example{#ex-special-source view="row" level="gate" title="Source or destination?" adds="some addresses are allowed on one side only" depth="quick"}
Which of 0.0.0.0, 255.255.255.255 and 224.0.0.5 may stand as the **source** of a packet on a link?

:::step{why="A host that asks for an address has none yet."}
0.0.0.0 is a source and never a destination.
:::

:::step{why="Many hosts together cannot send one packet."}
The broadcast and the multicast address are only destinations.
:::

:::answer
**Only 0.0.0.0.** DHCP uses it.
:::
::::

:::practice{id="nx-cn-07-01-q03" view="row" title="Which are private?" depth="quick"}
:::

## A number nobody else makes

**Picture it:** two cameras name their photos 1, 2, 3, … Put both on one computer, and photo 1 of the second overwrites photo 1 of the first. A good name must be different for
every camera, for every moment, and for two photos in one second.

The IP address is already different for every host. So start with it and build on:

- **Which host?** Its address, 32 bits.
- **Which one in this second?** A counter, as many bits as the rate needs.
- **Which second?** A clock, with all bits that are left.

:::machine{#fig-unique spec="cn-07-unique" depth="quick"}
:::

:::theorem{#rule-unique name="Wrap-around time"}
$T = 2^{\,\text{bits} - 32 - \lceil \log_2 r \rceil}$ seconds, for $r$ numbers a second and a clock that counts seconds.
:::

In words: the clock gets what address and counter leave over. A clock of $c$ bits can count $2^c$ seconds, then it stands at 0 again. One bit more doubles the time. A rate
twice as high halves it.

::::example{#ex-unique level="medium" title="56 bits, 300 a second" depth="quick"}
Hosts make up to 300 numbers a second, 56 bits long, from the address, a clock and a counter. When do they repeat?

:::step{why="2^8 = 256 is too small, 2^9 = 512 is enough."}
Counter: 9 bits.
:::

:::step{why="The address takes 32."}
Clock: 56 − 32 − 9 = 15 bits.
:::

:::answer
After $2^{15}$ = **32,768 seconds**, about 9 hours.
:::
::::

**Spot it:** “globally unique ID”, a clock, some numbers a second, “when does it wrap around?”.

:::trick{#trick-unique-sum title="Round the rate up, then subtract" depth="quick"}
Turn the rate into bits: 100 needs 7, 1000 needs 10, 4000 needs 12. Subtract it and 32 from the length. The rest is the power of two.

- **Works when:** the clock has steps of one second.
- **Fails when:** the clock ticks faster. Then count the numbers for each **tick**, and the time is $2^{\text{bits}}$ ticks.
- **Example:** 50 bits, 1000 a second: 50 − 32 − 10 = 8, so 256 s.
:::

::::example{#ex-unique-48 view="row" level="easy" title="Two bits fewer" adds="each lost bit halves the time" depth="quick"}
The number has 48 bits in place of 50, still 1000 a second. When does it repeat?

:::step{why="Address and counter need the same bits as before."}
48 − 32 − 10 = 6 bits for the clock.
:::

:::answer
After $2^6$ = **64 s**: a quarter of 256 s.
:::

:::machine{#fig-ex-unique-48 spec="cn-07-ex-unique-48" depth="quick"}
:::
::::

::::example{#ex-unique-1025 view="row" level="medium" title="One more a second" adds="just above a power of two a whole bit is lost" depth="quick"}
52 bits. Compare 1024 numbers a second with 1025.

:::step{why="1024 = 2^10 fits exactly."}
1024: 52 − 32 − 10 = 10 bits, 1024 s.
:::

:::step{why="1025 needs an eleventh bit."}
1025: 9 bits are left, 512 s.
:::

:::answer
**One number more a second halves the time.**
:::

:::machine{#fig-ex-unique-1025 spec="cn-07-ex-unique-1025" depth="quick"}
:::
::::

::::example{#ex-unique-back view="row" level="gate" title="How long must the number be?" adds="the same sum read backwards" depth="quick"}
A host makes 500 numbers a second. None may repeat within a day (86,400 s). How many bits are needed?

:::step{why="2^9 = 512 is enough for 500."}
Counter: 9 bits.
:::

:::step{why="2^16 = 65,536 is less than a day, 2^17 = 131,072 is more."}
Clock: 17 bits.
:::

:::answer
32 + 9 + 17 = **58 bits**.
:::
::::

:::pyq{id="cse-2014-3-cs-27" view="row" title="A 50-bit number for every host" tests="fig-unique,rule-unique" depth="quick"}
:::
:::practice{id="nx-cn-07-01-q04" view="row" title="When does it repeat?" depth="quick"}
:::
:::practice{id="nx-cn-07-01-q05" view="row" title="The shortest number that lasts" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- 32 bits in four octets; places 128, 64, 32, 16, 8, 4, 2, 1. The front names the network, the rest the host.
- First bits `0`, `10`, `110`: class A, B, C, with borders at 128, 192 and 224.
- Networks: $2^7$, $2^{14}$, $2^{21}$. The fixed first bits do not count.
- Private: 10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16.
- 127 is the machine itself; 0.0.0.0 is only a source; 255.255.255.255 is only a destination.
- Host bits all 0: the network. All 1: its broadcast address.
- Unique numbers: address, counter, clock. The clock gets what is left.
:::

Next: [subnetting](lesson:subnetting), where the border moves to any place we want.
