---
id: signatures-and-firewalls
subject: cn
chapter: network-security
title: Hashes, signatures and firewalls
order: 2
prerequisites: [secret-and-public-keys]
pyq_topics: [cn/security]
est_minutes: 40
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every number is worked out by _checks/cn/ch13_guard.py."
  - "Facts checked against RFC 8446 (TLS 1.3), RFC 5246 (TLS 1.2), RFC 4301 and 4303 (IPsec, ESP), RFC 6151 (MD5), and Kurose and Ross, Computer Networking, chapter 8."
updated: "2026-12-24"
---

Your bank gets a message: “Pay 500 to Eve. Yours, Asha.” It was perfectly encrypted with the bank's public key. Should the bank pay?

*Scope: GATE support.* The [last lesson](lesson:secret-and-public-keys) kept a message secret. But anyone can use a public key, so secrecy says nothing about the sender.

:::why{#why}
- **The problem:** A locked message can come from the wrong person, or be changed on the way. The receiver sees only that it could be opened.
- **The obvious way:** Lock the whole message with the sender's own private key. Whoever can open it with the public key knows who it was.
- **Where it hurts:** These sums are slow, and a film of 1 GB would take very long. And who says that this public key really is Asha's?
- **The idea:** First squeeze the message into a short fingerprint, and lock only that. And let somebody whom all trust confirm whose key it is.
:::

:::terms{#terms}
- **Hash function:** A public recipe that makes a short number of fixed length from a message of any length.
- **Digest:** That number, the fingerprint of the message.
- **Collision:** Two different messages with the same digest.
- **Signature:** The digest, locked with the private key of the sender.
- **Certificate:** A signed note that says: this public key belongs to this name.
- **Firewall:** A machine or program that lets some packets pass and stops others.
:::

## A seal under an order

:::machine{#fig-order spec="cn-13-story-seal" depth="quick"}
:::

- The box kept the order secret. It did not say **who** had closed it.
- A seal helps only if it belongs to **this** text. Otherwise it can be moved to another one.

## Four questions, four tools

1. **Can others read it?** Lock it with the receiver's public key. *Still open:* who sent it?
2. **Who sent it?** Use something that only the sender has: the private key. *Still open:* it is slow for long messages.
3. **Was it changed?** Lock only the digest. If one letter changes, the digest no longer fits. *Still open:* whose key is this?
4. **Whose key is it?** A certificate, signed by somebody whom your browser trusts already.

One question remains, and it is another kind: should this packet come in **at all**? Keys do not answer that. A guard at the door does, the firewall.

:::intuition{#picture title="Keep this picture" depth="quick"}
Encryption is an envelope, a signature is a seal. The envelope hides the text, the seal shows who wrote it and that nothing was changed. You can use one without the other.
:::

:::world{#world}
- **The address bar:** Click on the sign beside a web address and open the certificate. You see the name, who signed it, and until when it is valid.
- **Updates:** Your phone checks the signature of a new version before it installs it.
- **Downloads:** Some pages print a SHA-256 digest beside a file. `sha256sum` on Linux works it out again, and you compare.
- **College or office:** A page that opens at home but not there is often stopped by a firewall.
:::

## Hashes

**Picture it:** you download a file of 4 GB and want to know if it is exactly the one on the server. Comparing all bytes would mean to download it again. Comparing 32 bytes is enough, if they depend on every single bit of the file.

A **hash function** makes a short **digest** of fixed length from a message of any length. It needs no key.

:::machine{#fig-digest spec="cn-13-digest" depth="quick"}
:::

:::machine{#fig-birthday spec="cn-13-birthday" depth="quick"}
:::

**Rule:** collisions always exist. With N possible digests, about **1.18 √N** messages give one with chance ½.

In words: there are more messages than digests, so some must share one. How soon you meet one by chance grows only with the **root** of N. For a digest of 256 bits even that is far out of reach.

::::example{#ex-hash level="easy" title="When is a clash certain?" depth="quick"}
A digest has 3 bits. How many messages are needed to be sure that two share a digest?

:::step{why="2³ = 8 values. Eight messages may all differ."}
The ninth finds no free value.
:::

:::answer
**9 messages.** About 1.18 · √8, so 4, are enough for an even chance.
:::
::::

**Spot it:** “message digest”, “fixed length”, “collision”, SHA-1, MD5.

:::trick{#trick-half title="Halve the bits" depth="quick"}
A clash among n-bit digests takes about 2 to the n/2 tries.

- **Works when:** both messages may be chosen freely.
- **Fails when:** one message is given. Then about 2ⁿ tries are needed.
- **Example:** 128 bits: 2⁶⁴ tries for a clash.
:::

::::example{#ex-hash-swap view="row" level="easy" title="Pay 12 or pay 21?" adds="a hash that ignores order clashes at once" depth="quick"}
A hash adds the character codes and takes the rest by 8. Find a message with the same digest as “Pay 12”.

:::step{why="The order does not change a sum."}
Swap two characters.
:::

:::answer
**“Pay 21”.** A good hash changes completely with every small change.
:::

:::machine{#fig-ex-hash-swap spec="cn-13-ex-hash-swap" depth="quick"}
:::
::::

::::example{#ex-hash-names view="row" level="medium" title="Which one makes a digest?" adds="SHA and MD make digests; the others encrypt" depth="quick"}
Sort: AES, SHA-256, RSA, MD5, DES.

:::step{why="Can it be undone with a key?"}
AES and DES: with the same key. RSA: with the other key. SHA-256 and MD5: never.
:::

:::answer
**SHA-256 and MD5** make digests.
:::
::::

::::example{#ex-hash-16 view="row" level="gate" title="A digest of 16 bits" adds="the birthday bound with real numbers" depth="quick"}
How many messages give a clash with chance ½?

:::step{why="N = 2¹⁶, √N = 256."}
1.18 · 256 = 302.
:::

:::answer
**About 302**, though there are 65536 digests.
:::

:::machine{#fig-ex-hash-16 spec="cn-13-ex-hash-16" depth="quick"}
:::
::::

:::pyq{id="cse-2014-1-cs-24" view="row" title="Digest makers" tests="fig-digest,ex-hash-names" depth="quick"}
:::
:::pyq{id="it-2006-cs-20" view="row" title="Lengths and clashes" tests="fig-digest" depth="quick"}
:::
:::pyq{id="it-2007-cs-15" view="row" title="One-to-one or not?" tests="fig-digest" depth="quick"}
:::
:::practice{id="nx-cn-13-02-q01" view="row" title="Four times the values" depth="quick"}
:::

## Sign and check

**Picture it:** now put the two together. Asha has a digest and a private key, the bank has Asha's public key. Before you play, say which key is used at which end. Then compare with the secret of the last lesson.

A **signature** is the digest, locked with the sender's private key.

:::machine{#fig-sign spec="cn-13-sign" depth="quick"}
:::

:::machine{#fig-seal spec="cn-13-seal" depth="quick"}
:::

**Rule:** send **{m, K⁻(H(m))}** with the **sender's private** key. Check with the **sender's public** key.

The bank works out H(m) itself, opens the signature, and compares. Equal means two things at once: it was Asha, and nothing was changed. It does not mean that m was secret.

::::example{#ex-sign level="easy" title="Check it by hand" depth="quick"}
Asha's public key is (3, 33). Ben gets a message with digest 27 and the signature 3. Is it hers?

:::step{why="Open the signature: 3³ mod 33."}
27.
:::

:::answer
**Yes**, both digests are 27.
:::
::::

**Spot it:** “digitally signed”, “verification”, “K⁻ and K⁺”.

:::trick{#trick-last title="Last on, first off" depth="quick"}
Write the sender's keys in order. The receiver undoes them backwards, each with its partner key.

- **Works when:** every step is undone.
- **Fails when:** only a check is asked. Then one key is enough: the sender's public one.
- **Example:** X⁻, Y⁺ are undone by Y⁻, X⁺.
:::

::::example{#ex-sign-change view="row" level="easy" title="Pay 900" adds="a changed message no longer fits the old signature" depth="quick"}
Eve turns 100 into 900 and leaves the signature. What does Ben find?

:::step{why="His own digest changes, the opened one does not."}
3 against 27.
:::

:::answer
**They differ. He refuses.**
:::

:::machine{#fig-ex-sign-change spec="cn-13-ex-sign-change" depth="quick"}
:::
::::

::::example{#ex-sign-judge view="row" level="medium" title="Can Ben show it to a judge?" adds="a shared key proves nothing to a third person" depth="quick"}
Asha and Ben share a secret key and lock the digest with it. Asha denies the message. Can Ben prove it?

:::step{why="Who can have made this digest?"}
Both have the key, so Ben could have made it himself.
:::

:::answer
**No.** Only a private key has one owner.
:::
::::

::::example{#ex-sign-clash view="row" level="gate" title="An old signature on a new text" adds="who controls both texts can swap them" depth="quick"}
Eve finds “Pay 010” with the digest of “Pay 100”. Why is this hard for her, but easier for Asha herself?

:::step{why="Eve must match a given digest: 2ⁿ tries. Asha chooses both texts before she signs."}
Asha needs only 2 to the n/2.
:::

:::answer
**Only the signer can use the birthday attack.**
:::

:::machine{#fig-ex-sign-clash spec="cn-13-ex-sign-clash" depth="quick"}
:::
::::

:::pyq{id="cse-2013-cs-13" view="row" title="Signed and encrypted" tests="fig-seal,trick-last" depth="quick"}
:::
:::pyq{id="cse-2016-1-cs-52" view="row" title="Which formula signs?" tests="fig-sign" depth="quick"}
:::
:::pyq{id="cse-2016-2-cs-23" view="row" title="Salim checks" tests="fig-sign,trick-last" depth="quick"}
:::
:::pyq{id="cse-2017-1-cs-15" view="row" title="Who can use a clash?" tests="fig-ex-sign-clash,trick-half" depth="quick"}
:::
:::practice{id="nx-cn-13-02-q02" view="row" title="Make the signature" depth="quick"}
:::
:::practice{id="nx-cn-13-02-q03" view="row" title="Who can have written it?" depth="quick"}
:::

## What can the box in the middle see?

**Picture it:** a guard at the gate reads what stands on the outside of a parcel. A stricter one opens it. If the parcel is locked, both see only the outside. How far can a machine look into a packet?

A device reads the headers up to its own layer. A **firewall** decides by them which packets may pass.

:::machine{#fig-look spec="cn-13-look" depth="quick"}
:::

:::machine{#fig-firewall spec="cn-13-firewall" depth="quick"}
:::

**Rule:** what stands in no header up to its layer, or behind a lock, a device **cannot** use.

::::example{#ex-look level="easy" title="Four wishes" depth="quick"}
Which can a layer-4 firewall do: block ping; block one address; block one web page; block port 25?

:::step{why="Protocol number and address: IP. Port: TCP. The page: HTTP."}
Three stand in layers 3 and 4.
:::

:::answer
**All but the web page.**
:::
::::

**Spot it:** “layer-4 firewall”, “sniffing at R2”, “cannot block”.

:::trick{#trick-header title="Is it in a header?" depth="quick"}
Name the header field that the wish needs. No field up to layer 4, no blocking.

- **Works when:** the device judges packet by packet.
- **Fails when:** a proxy reads the application. It can also ask for a login.
- **Example:** “user Ben” stands in no TCP or IP field.
:::

::::example{#ex-look-rules view="row" level="easy" title="The first rule that fits" adds="the order of the rules decides" depth="quick"}
Rule 1 allows port 80 for all, rule 3 denies Eve. Does Eve reach port 80?

:::step{why="Read from the top and stop at the first fit."}
Rule 1 fits.
:::

:::answer
**Yes.** Rule 3 must stand first.
:::

:::machine{#fig-ex-look-rules spec="cn-13-ex-look-rules" depth="quick"}
:::
::::

::::example{#ex-look-sniff view="row" level="medium" title="Listening at R1" adds="link addresses live for one hop only" depth="quick"}
Q–R1–R2–R3–H, encrypted above TCP. What does Eve learn at R1 that she cannot learn at R2?

:::step{why="Every router makes a new frame."}
At R1 the frame from Q arrives.
:::

:::answer
**The MAC address of Q.** IP addresses and ports are seen at both.
:::

:::machine{#fig-ex-look-sniff spec="cn-13-ex-look-sniff" depth="quick"}
:::
::::

::::example{#ex-look-ack view="row" level="gate" title="A firewall without memory" adds="ACK = 0 marks the first packet of a connection" depth="quick"}
A filter drops packets from outside with SYN = 1 and ACK = 0. Can outsiders open a TCP connection? What still gets in?

:::step{why="Every connection begins with SYN alone."}
None can be opened.
:::

:::answer
**No.** But a packet with ACK = 1 of no connection passes; only a list of connections stops it.
:::
::::

:::pyq{id="cse-2011-cs-2" view="row" title="What it cannot do" tests="fig-look,trick-header" depth="quick"}
:::
:::pyq{id="it-2007-cs-18" view="row" title="The least machine" tests="fig-firewall" depth="quick"}
:::
:::pyq{id="cse-2014-2-cs-27" view="row" title="Sniffing at R2" tests="fig-ex-look-sniff" depth="quick"}
:::
:::practice{id="nx-cn-13-02-q04" view="row" title="Which packets pass?" depth="quick"}
:::

## TLS, IPsec and the VPN

**Picture it:** you have all the parts now: a public key to begin, a secret key for the data, a digest, a signature, a certificate. Where in the row of layers do you put them, and how many round trips does it cost?

**TLS** stands between TCP and HTTP and uses every part of this chapter. **IPsec** locks one layer lower. A **VPN** is a tunnel: a
locked packet inside a new one.

:::machine{#fig-tls spec="cn-13-tls" depth="quick"}
:::

:::machine{#fig-where spec="cn-13-where" depth="quick"}
:::

**Rule:** first byte of an HTTPS page after **1 (TCP) + 1 (TLS 1.3) + 1 (request) = 3 RTT**.

::::example{#ex-tls level="easy" title="How long until the first byte?" depth="quick"}
RTT 40 ms, TLS 1.3, address known.

:::step{why="Three round trips."}
3 · 40 ms.
:::

:::answer
**120 ms.** Plain HTTP: 80 ms.
:::
::::

**Spot it:** HTTPS, “certificate”, “tunnel”.

:::trick{#trick-right title="Everything to its right" depth="quick"}
Write the headers from outside to inside and set the lock. All to its right is hidden, all to its left is open.

- **Works when:** you know which header brings the lock.
- **Fails when:** a tunnel ends on the way. After the gateway the inner packet is open again.
- **Example:** IP, TCP, TLS | HTTP: ports are open.
:::

::::example{#ex-tls-old view="row" level="easy" title="With TLS 1.2" adds="the older handshake takes one more round trip" depth="quick"}
The same page, RTT 40 ms.

:::step{why="Hello and certificate, then keys and “finished”."}
1 + 2 + 1 = 4 RTT.
:::

:::answer
**160 ms.**
:::
::::

::::example{#ex-tls-tunnel view="row" level="medium" title="Room for a tunnel" adds="a tunnel makes the packet longer, so the inner one must shrink" depth="quick"}
MTU 1500. IPsec adds 36 bytes and a new IP header of 20. What is the longest inner packet?

:::step{why="x + 36 + 20 ≤ 1500."}
x ≤ 1444.
:::

:::answer
**1444 bytes.**
:::

:::machine{#fig-ex-tls-tunnel spec="cn-13-ex-tls-tunnel" depth="quick"}
:::
::::

::::example{#ex-tls-chain view="row" level="gate" title="Why trust this key?" adds="a certificate is a signed public key; trust starts at a list" depth="quick"}
A site sends its certificate and that of the Middle CA. Which signatures does the browser check, and with which keys?

:::step{why="Each certificate is opened with the key of its signer."}
The site's with the Middle CA's public key, the Middle CA's with that of the Root CA.
:::

:::answer
**Two.** The key of the Root CA came with the browser.
:::

:::machine{#fig-ex-tls-chain spec="cn-13-ex-tls-chain" depth="quick"}
:::
::::

:::practice{id="nx-cn-13-02-q05" view="row" title="An HTTPS page with images" depth="quick"}
:::
:::practice{id="nx-cn-13-02-q06" view="row" title="The tunnel cuts packets" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- Hash: any length in, fixed length out, no key; collisions exist.
- N digests: about 1.18 √N messages for a clash; n bits, 2 to the n/2 tries.
- Signature: sender's private key on the digest; checked with the sender's public key.
- Signed and secret: X⁻, Y⁺, then Y⁻, X⁺.
- A device sees the headers up to its layer, and nothing behind a lock.
- MAC addresses change at every router; IP addresses and ports do not.
- HTTPS with TLS 1.3: 3 RTT to the first byte.
:::

Next: [the whole journey](lesson:one-click), from pressing Enter to the page.
