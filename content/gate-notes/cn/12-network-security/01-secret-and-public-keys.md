---
id: secret-and-public-keys
subject: cn
chapter: network-security
title: Secret keys, public keys, RSA
order: 1
prerequisites: []
pyq_topics: [cn/security]
est_minutes: 35
difficulty: core
status: draft
needs_review: true
sources:
  - "Nexora's own text, examples and figures. Every number is worked out by _checks/cn/ch12_keys.py."
  - "Facts checked against RFC 8017 (RSA), RFC 7919 (Diffie-Hellman groups), and Kurose and Ross, Computer Networking, chapter 8."
updated: "2026-12-24"
---

Everything on a cable can be copied. A **key** makes the copy useless. This lesson shows who needs which key, and works out the
two famous methods with numbers small enough for paper.

*Scope: GATE support.*

## Whose key, and how many?

**Spot it:** “sender's private key”, “symmetric”, “number of keys required”.

With **secret key** (symmetric) cryptography one key locks and opens. With **public key** cryptography everybody owns a
pair: what one key locks, only the other opens.

:::machine{#fig-lock spec="cn-12-lock" depth="quick"}
:::

:::machine{#fig-pairs spec="cn-12-pairs" depth="quick"}
:::

**Rule:** for a secret, lock with the **receiver's public** key. For n people: **n(n − 1)/2** secret keys, or **2n** keys in
pairs.

::::example{#ex-keys level="easy" title="Ten friends" depth="quick"}
Ten people want to talk, each two of them in private. How many keys with each method?

:::step{why="Each has 9 partners, and every key has two owners."}
Secret keys: 10 · 9 / 2 = 45.
:::

:::answer
**45 secret keys**, or **20** keys in 10 pairs.
:::
::::

:::trick{#trick-owner title="Who must be the only one?" depth="quick"}
Ask who alone may do the step, reading or writing. The step needs **their private** key; the other step its partner.

- **Works when:** a pair of keys is used.
- **Fails when:** the cryptography is symmetric. There both use the same key.
- **Example:** only Ben may read, so Ben's private key opens and Ben's public key locks.
:::

::::example{#ex-keys-leave view="row" level="easy" title="One more person" adds="a newcomer needs as many secret keys as there were people" depth="quick"}
A group of 4 uses secret keys. A fifth person joins. How many new keys?

:::step{why="One with each of the 4."}
6 keys become 10.
:::

:::answer
**4 new keys.** With pairs: 2.
:::

:::machine{#fig-ex-keys-leave spec="cn-12-ex-keys-leave" depth="quick"}
:::
::::

::::example{#ex-keys-both view="row" level="medium" title="Secret or proof?" adds="the same lock gives secrecy or proof, by whose key it is" depth="quick"}
Asha locks one copy with Ben's public key and one with her own private key. What does each give?

:::step{why="Who can open it? Who can have made it?"}
Copy 1: only Ben opens it, anybody could have made it. Copy 2: anybody opens it, only Asha can have made it.
:::

:::answer
**A secret; a proof.**
:::

:::machine{#fig-ex-keys-both spec="cn-12-ex-keys-both" depth="quick"}
:::
::::

::::example{#ex-keys-hybrid view="row" level="gate" title="Both methods together" adds="public keys carry a secret key, which does the long work" depth="quick"}
A public key locks 1 Mbit in 1 s, a secret key 1000 times as fast. Asha sends 500 Mbit. How long with a public key alone? How long
if it only locks a new 256-bit secret key?

:::step{why="500 Mbit at 1 Mbps, against 500 Mbit at 1000 Mbps."}
500 s against 0.5 s and 0.256 ms for the key.
:::

:::answer
**500 s against about 0.5 s.** This is why real systems mix them.
:::
::::

:::pyq{id="it-2004-it-25" view="row" title="Which key does the sender use?" tests="fig-lock,trick-owner" depth="quick"}
:::
:::pyq{id="cse-2015-1-cs-21" view="row" title="Keys for N people" tests="fig-pairs" depth="quick"}
:::
:::pyq{id="it-2008-it-70" view="row" title="Both kinds counted" tests="fig-pairs" depth="quick"}
:::
:::practice{id="nx-cn-12-01-q01" view="row" title="The group grows" depth="quick"}
:::

## RSA by hand

**Spot it:** two primes, “totient”, “public key e, private key d”.

RSA gets a pair of keys from two primes. Multiplying them is easy; finding them again from a long product is not.

:::machine{#fig-rsa spec="cn-12-rsa" depth="quick"}
:::

:::machine{#fig-rsa-inverse spec="cn-12-rsa-inverse" depth="quick"}
:::

**Rule:** n = pq, φ = (p − 1)(q − 1), **e·d ≡ 1 (mod φ)**. Lock: c = mᵉ mod n. Open: m = cᵈ mod n.

::::example{#ex-rsa level="easy" title="From 3 and 11 to the keys" depth="quick"}
p = 3, q = 11, e = 3. Find d, and lock m = 4.

:::step{why="φ = 2 · 10."}
n = 33, φ = 20. 3d = 20 + 1, so d = 7.
:::

:::step{why="4³ = 64."}
c = 64 mod 33 = 31.
:::

:::answer
**d = 7, c = 31.**
:::
::::

:::trick{#trick-rest title="Add φ until e divides" depth="quick"}
Go through φ + 1, 2φ + 1, 3φ + 1 … The first multiple of e, divided by e, is d.

- **Works when:** e is small, or close to a divisor of φ + 1.
- **Fails when:** e shares a divisor with φ. Then no d exists.
- **Example:** φ = 40, e = 7: 41, 81, 121, 161 = 7 · 23, so d = 23.
:::

::::example{#ex-rsa-seal view="row" level="easy" title="Send 7" adds="locking is a power modulo n, never modulo φ" depth="quick"}
p = 5, q = 11, e = 3. What travels for m = 7, and what is d?

:::step{why="7³ = 343 = 6 · 55 + 13."}
c = 13. φ = 40, 81 = 3 · 27.
:::

:::answer
**c = 13, d = 27.**
:::

:::machine{#fig-ex-rsa-seal spec="cn-12-ex-rsa-seal" depth="quick"}
:::
::::

::::example{#ex-rsa-power view="row" level="medium" title="A large exponent" adds="square, take the rest, go on" depth="quick"}
Find 7¹¹ mod 13.

:::step{why="Squares: 7² = 49, 10² = 100, 9 stays 9² = 81."}
7² ≡ 10, 7⁴ ≡ 9, 7⁸ ≡ 3.
:::

:::step{why="11 = 8 + 2 + 1."}
3 · 10 · 7 = 210 = 16 · 13 + 2.
:::

:::answer
**2.**
:::

:::machine{#fig-ex-rsa-power spec="cn-12-ex-rsa-power" depth="quick"}
:::
::::

::::example{#ex-rsa-factor view="row" level="gate" title="φ gives the primes away" adds="n and φ together give sum and difference of the primes" depth="quick"}
n = 143 and φ = 120. Find p and q.

:::step{why="φ = pq − (p + q) + 1."}
p + q = 143 − 120 + 1 = 24.
:::

:::step{why="(p − q)² = 24² − 4 · 143 = 4."}
p − q = 2.
:::

:::answer
**13 and 11.**
:::

:::machine{#fig-ex-rsa-factor spec="cn-12-ex-rsa-factor" depth="quick"}
:::
::::

:::trick{#trick-sum title="Sum of the primes" depth="quick"}
p + q = n − φ + 1. Then find two primes with this sum and the last digit of n.

- **Works when:** n and φ are both given.
- **Fails when:** only n is given. Then try primes up to √n.
- **Example:** 3007 and 2880: sum 128, 31 · 97 ends in 7.
:::

:::pyq{id="cse-2009-cs-46" view="row" title="Modulo n or modulo φ?" tests="fig-rsa" depth="quick"}
:::
:::pyq{id="cse-2017-1-cs-44" view="row" title="The private key" tests="fig-rsa-inverse,trick-rest" depth="quick"}
:::
:::pyq{id="cse-2019-cs-54" view="row" title="The larger prime" tests="fig-ex-rsa-factor,trick-sum" depth="quick"}
:::
:::practice{id="nx-cn-12-01-q02" view="row" title="Find d" depth="quick"}
:::
:::practice{id="nx-cn-12-01-q03" view="row" title="How far apart?" depth="quick"}
:::
:::practice{id="nx-cn-12-01-q04" view="row" title="What travels?" depth="quick"}
:::

## Diffie-Hellman by hand

**Spot it:** “primitive root”, “common secret key”, “agree on a modulus”.

Two strangers need the same secret key, but every word they say is heard. Each one keeps a number and sends only a power of g.

:::machine{#fig-dh spec="cn-12-dh" depth="quick"}
:::

**Rule:** A = gᵃ mod p and B = gᵇ mod p travel. Both get **K = gᵃᵇ mod p**.

::::example{#ex-dh level="easy" title="Modulus 23, base 5" depth="quick"}
Asha takes a = 6, Ben b = 9. Find the key.

:::step{why="5⁶ and 5⁹, modulo 23."}
A = 8, B = 11.
:::

:::step{why="Each raises the other's number to their own secret."}
11⁶ ≡ 9, and 8⁹ ≡ 9.
:::

:::answer
**K = 9.**
:::
::::

:::trick{#trick-ab title="Shorten the exponent" depth="quick"}
Multiply the secrets, take the rest modulo **p − 1**, and raise g once.

- **Works when:** p is prime and does not divide g.
- **Fails when:** you reduce modulo p instead of p − 1.
- **Example:** p = 7, g = 3, secrets 2 and 5: 10 mod 6 = 4, 3⁴ = 81, 81 mod 7 = 4.
:::

::::example{#ex-dh-small view="row" level="easy" title="Modulus 11, base 2" adds="what travels is not the key" depth="quick"}
a = 4, b = 7. What does Eve see, and what is the key?

:::step{why="2⁴ = 16, 2⁷ = 128."}
A = 5, B = 7. K = 7⁴ mod 11 = 3.
:::

:::answer
**Eve sees 5 and 7; the key is 3.**
:::

:::machine{#fig-ex-dh-small spec="cn-12-ex-dh-small" depth="quick"}
:::
::::

::::example{#ex-dh-eve view="row" level="medium" title="Eve tries every power" adds="with a small p the secret is found by trying" depth="quick"}
p = 11, g = 2, A = 5. Find a.

:::step{why="Double and take the rest."}
2, 4, 8, 5.
:::

:::answer
**a = 4.** With a p of 2048 bits this list never ends. Small numbers are for paper only.
:::
::::

::::example{#ex-dh-middle view="row" level="gate" title="Eve answers instead of Ben" adds="without a signature nobody knows whose number arrived" depth="quick"}
p = 23, g = 5, a = 6, b = 9. Eve replaces both numbers by her own with z = 4. Which keys come out?

:::step{why="5⁴ mod 23 = 4, and both get this 4."}
Asha: 4⁶ ≡ 2. Ben: 4⁹ ≡ 13.
:::

:::answer
**2 and 13.** Eve has both and reads everything.
:::

:::machine{#fig-ex-dh-middle spec="cn-12-ex-dh-middle" depth="quick"}
:::
::::

:::pyq{id="it-2005-cs-79" view="row" title="Modulus 7, root 3" tests="fig-dh,trick-ab" depth="quick"}
:::
:::practice{id="nx-cn-12-01-q05" view="row" title="The common key" depth="quick"}
:::
:::practice{id="nx-cn-12-01-q06" view="row" title="Be Eve" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- Secret: lock with the receiver's public key, open with the receiver's private key.
- Proof: lock with the sender's private key, open with the sender's public key.
- n people: n(n − 1)/2 secret keys, or 2n keys in pairs.
- RSA: n = pq, φ = (p − 1)(q − 1), ed ≡ 1 (mod φ), powers modulo n.
- From n and φ: p + q = n − φ + 1.
- Diffie-Hellman: K = gᵃᵇ mod p; only gᵃ and gᵇ travel. It does not prove who sent them.
:::

Next: [Hashes, signatures and firewalls](/courses/cn/signatures-and-firewalls).
