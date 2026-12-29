---
id: protection-and-security
subject: os
chapter: files-disks-io
title: "Protection and security"
order: 6
prerequisites: []
pyq_topics: []
est_minutes: 90
difficulty: advanced
scope: beyond
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and animations; every number is computed by content/gate-notes/_checks/os/oslib_c7_06.py and re-checked in ch7_l06_protection-and-security.py (C programs compiled with gcc there)."
  - "Silberschatz, Galvin, Gagne, Operating System Concepts, 10th ed., ch. 14 Protection (14.1-14.5: domains, access matrix, global table/ACLs/capability lists/lock-key, revocation) and ch. 15 Security (15.2 program threats, 15.3 worms, 15.5 authentication)."
  - "Tanenbaum, Bos, Modern Operating Systems, 4th ed., ch. 9 Security (9.1 threats, 9.2 cryptography, 9.3 protection domains / ACLs / capabilities, 9.4 authentication, 9.6 buffer-overflow exploits, 9.7 malware, 9.8 layered defence)."
  - "Stallings, Operating Systems: Internals and Design Principles, 9th ed., ch. 15 Operating System Security (15.1 intruders and malicious software, 15.2 buffer overflow, 15.3 access control, 15.4 Unix access control, 15.5 hardening)."
  - "Arpaci-Dusseau, Operating Systems: Three Easy Pieces (free online), ch. 53-56 Security (intro, authentication, access control incl. capabilities and the confused deputy, cryptography)."
  - "Hailperin, Operating Systems and Middleware, 2nd ed. (CC BY-SA), ch. 11 Security (conditions of use, threats, access control, cryptography)."
  - "POSIX / Linux man pages and xv6 (MIT) for the exact system-call behaviour in the C programs (snprintf, open, access, stat, umask, getuid/geteuid/setuid/seteuid)."
updated: "2026-12-03"
---

You arrive at a hotel. At the reception you show your passport. You get a card that opens your room and the gym. It does not open the kitchen, and it does not open the room next door.

A cook's card opens the kitchen but no guest room. If you lose your card, the reception makes it worthless in a second.

Many people under one roof, and everybody can go only where they should. A computer has the same task, with programs and files in the place of guests and doors.

:::why{#why-protection}
- **The problem:** many users and programs share one computer. A mistake in one, or a nasty one, must not harm the others.
- **The obvious way:** trust everybody. That works until the first mistake.
- **A better way:** write down for each one what they may do with each thing, and check it **at every access**.
- **The idea behind it all:** give everyone only the rights they need for their work, and no more. Then every accident stays small.
:::

:::viz{#story-hotel-viz spec="os-story-hotel" mode="animate"}
:::

:::terms{#terms-protection}
- **Authentication:** proving who you are.
- **Authorisation:** what you are then allowed to do.
- **Object:** a thing that is protected, such as a file or a device.
- **Domain:** the set of rights a process has at the moment.
- **ACL:** a list at the *object*: who may use it.
- **Capability:** a ticket held by the *user* of the object.
- **Setuid:** a program that runs with the rights of its owner.
:::

:::world{#world-protection}
- **Your phone** asks: "May this app use the camera?" The app gets one right, and not all.
- **`sudo` on Linux:** you work as a normal user, and take more rights only for one command.
- **Sharing a document by link** is like a capability: whoever has the link gets in. Sharing with named persons is an ACL.
- **A code by SMS** in addition to the password: two different proofs are harder to steal than one.
:::

This lesson goes **beyond the GATE syllabus**, so it has no past questions. But you know its parts already: user and kernel mode, the protection bits of a page, and the rights of a file. Here they get one common picture. It is also a favourite topic in interviews.



## Where this fits

- **You can already:** read `rw-r--r--` ([file systems](lesson:file-systems)), and explain protection bits in a page table and user and kernel mode.
- **What is still missing:** the general idea of which these are three examples.
- **What you get here:** the access matrix and two ways to store it, how rights are given and taken back, how a password is kept, and the best-known attacks.

## What protection is, and what it is not

:::intuition{#prot-analogy title="The watchman's rule book" depth="standard"}
Two words are often mixed up.

- **Protection** is about the rules *inside*: which card opens which door.
- **Security** is wider: is the whole hotel safe? Also from somebody who climbs through a window, steals a card, or puts on a uniform and says "I am the plumber".

Good locks do not help if the reception gives a card to anybody who asks. You need both.
:::

:::definition{#prot-goals term="Protection and its goals" depth="standard"}
**Protection** is the set of mechanisms inside the operating system that control access to resources:
each resource (file, memory segment, device, another process) has an owner and a set of allowed
operations, and the OS checks every access against the rules. The goals are:

- **Prevent mischief**: a process must not read, modify or delete another process's resources
  without permission — whether by accident or on purpose.
- **Ensure accountability**: every access can be attributed to some process (and through it, some
  user), so misuse can be traced.
- **Enforce policy**: the owner (or the administrator) decides the rules; the system merely enforces
  them. A protection system that lets a process edit its own permissions is not protection.

**Security** is broader: it also covers authentication (proving who you are), attacks from outside
(malware, network intruders), cryptography, and physical security. The OS provides the mechanisms;
security is the goal.
:::

- **Object** (or resource): anything that must be protected. Files, memory, devices, and other processes too.
- **Access right:** one allowed action on one object, such as read, write, execute, print or delete.
- **Domain:** all the rights that a process has at the moment.

:::note{#prot-gate-note title="Why this matters" depth="quick"}
GATE asks about the same machinery in other places: privileged instructions need kernel mode, page-table entries carry protection bits, and the mode of a file decides who may read it.

*Common mistake:* "this program is trusted, so let it through". The OS checks **every** access against the rules, no matter who asks.
:::

## Protection domains

:::intuition{#domain-analogy title="Security zones in a factory" depth="standard"}
At a door in the hotel nobody asks "are you a cook?". The door only looks at the **card**. If the cook has a day off and carries a guest's card, the kitchen stays closed.

A **protection domain** is such a card: a list of pairs (object, right). The process holds it at the moment, and it is checked at each access.
:::

:::definition{#domain-def term="Protection domain" depth="standard"}
A **protection domain** is a set of **(object, access-right) pairs**. Every process runs in exactly
one domain at a time. Every operation the process performs — open a file, write memory, print —
is checked as: *is (object, right) in the current domain's set?* If yes, it runs; if no, the kernel
refuses it (usually with an error return).

A domain can also hold the special right **switch** on another domain: a process in domain D1 with
`switch` on D2 may change its own domain to D2. Switching is itself an access-checked operation.
:::

:::viz{#domains-viz spec="os-protection-and-security-domains" mode="animate" depth="standard"}
:::

In the animation, D1 holds `rw` on `report` and `code`, `switch` on D2, and nothing on `printer`.
D2 holds `r` on `report` and `code` and `p` (print) on `printer`. D3 holds only `r` on `report` and
`p` on `printer`. When D1 switches to D2, the process loses its write rights immediately — the same
process, a different badge.

**Why it matters:** with domains, a helper program such as a mail service can have *exactly* the rights it needs.

*Common mistake:* saying that a process "is" privileged. Its **current domain** is, and that can change while it runs.

::::example{#ex-domains level="easy" title="Reading the domains of the animation" depth="quick"}
Using the three domains of the animation, answer: (a) may a process in D3 write `report`? (b) may a
process in D2 switch to D1? (c) may a process in D1 print on `printer`?

:::step{why="Check the current domain's row: D3 has only 'r' on report, so 'w' is not in the set."}
(a) No — M[D3, report] = r.
:::

:::step{why="D2's row has an empty D1 column; 'switch' on D1 is not in D2's set."}
(b) No — only D1 holds switch on D2, not the reverse.
:::

:::step{why="D1's printer cell is empty — no right at all, not even print."}
(c) No — M[D1, printer] is empty.
:::

:::answer
(a) No, (b) No, (c) No. Every answer is one set-membership check against the current domain.
:::
::::

::::example{#ex-switch level="medium" title="What a switch changes" depth="standard"}
A process starts in D1, writes `report`, switches to D2, tries to write `report` again, then switches
back to D1 (allowed) and writes again. Which writes succeed?

:::step{why="In D1, write on report is in the set (rw)."}
First write: allowed.
:::

:::step{why="In D2 the cell holds only 'r'; the kernel checks the CURRENT domain."}
Second write: denied.
:::

:::step{why="D1 holds switch on D2, and switching back needs switch on D1 — which D2 does not hold, so in this matrix the process is stuck in D2. (In systems with symmetric switch rights it could return.)"}
The return switch is denied in our matrix; a well-designed system gives the caller a way back, e.g. D2 also holding switch on D1.
:::

:::answer
Only the first write succeeds in this matrix. The lesson: a switch changes what the very same process
may do, instantly, with no change to the process's code.
:::
::::

## The access matrix

:::intuition{#matrix-analogy title="The master chart on the watchman's wall" depth="standard"}
Let us write down everything in one big table. One row for each card, one column for each door, and in each field what this card may do there. "May the cook enter the pool?" Row *cook*, column *pool*, look. This table is the **access matrix**.
:::

:::definition{#matrix-def term="Access matrix" depth="standard"}
The **access matrix** M has one row per domain and one column per object. The cell M[D, O] is the
set of rights domain D holds on object O. An operation *op* on object O by a process in domain D is
allowed exactly when $op \in M[D, O]$.

A column of the matrix stored with the object is its **access-control list (ACL)**; a row stored
with the domain is its **capability list**. The matrix is the model; the two lists are the two ways
real systems store it (next sections).
:::

:::viz{#matrix-viz spec="os-protection-and-security-matrix" mode="animate" depth="standard"}
:::

The animation walks five requests against the matrix. Three are allowed — D1 writing `report`
(cell `rw` contains `w`), D2 printing (`p`), D2 reading `report` (`r`) — and two are denied — D3
reading `code` (empty cell) and D3 writing `report` (cell has only `r`).

**Why it matters:** the matrix is the single idea behind every permission system you will meet —
Unix modes, page-table bits, database grants. *Common mistake:* checking the *caller's* rights
instead of the *current domain's* cell after a switch, or forgetting that an empty cell means deny.

:::trick{#trick-matrix title="Shortcut: answer matrix questions by cell, never by intuition" depth="standard"}
Write the row of the current domain and look up the one cell. *Worked use:* "may D3 write report?"
→ row D3, column report = `r` → `w` ∉ {r} → **denied**, in one line. If the question involves a
switch, apply the switch first, then read the new domain's row.
:::

::::example{#ex-matrix-count level="easy" title="How many of five requests pass?" depth="quick"}
For the matrix of the animation, how many of the five requests (D1 w report, D3 r code, D2 p printer,
D3 w report, D2 r report) are allowed?

:::step{why="Check each cell: rw contains w -> yes; empty -> no; p contains p -> yes; r lacks w -> no; r contains r -> yes."}
Yes, no, yes, no, yes.
:::

:::answer
3 of 5 allowed.
:::
::::

::::example{#ex-matrix-design level="medium" title="Designing a row for a compiler" depth="standard"}
A compiler should read source files, write its output file, and use the printer — but must not read
the password file. Give its domain's row over objects {source, output, printer, passwd}.

:::step{why="Give exactly the rights the job needs: read source, write output, print, and nothing on passwd."}
M[compiler, source] = r; M[compiler, output] = w; M[compiler, printer] = p; M[compiler, passwd] = {} (empty).
:::

:::answer
{r on source, w on output, p on printer, ∅ on passwd}. This is least privilege expressed as a matrix
row — the next sections show how to store and hand out such rows safely.
:::
::::

## Copy, owner and control rights

:::intuition{#rights-analogy title="Lending a key, owning a flat" depth="standard"}
Who may *change* the table? Three special rights take care of that:

- **copy:** you may pass on a right that you have;
- **owner:** for this object, you may give and take rights;
- **control:** you may change the row of another domain.
:::

The basic matrix has only plain rights. Three extensions make it manageable (Silberschatz's model):

:::definition{#rights-ext term="Copy, owner and control rights" depth="standard"}
- A right followed by `*` (e.g. `r*`) is **copyable**: the holder may transfer that right to another
  domain's cell. A right without the star cannot be copied.
- The right **owner** (`o`) on an object lets the holder grant or withdraw any rights on that
  object, and delete it.
- The right **control** on a domain lets the holder modify that domain's row of the matrix — add or
  remove any of its rights.

A starred right still *contains* the underlying right: `r*` allows reading, and additionally allows
copying `r`.
:::

:::viz{#rights-viz spec="os-protection-and-security-rights" mode="animate" depth="standard"}
:::

The animation runs the five right-operations: editor copies `r` to guest (allowed, because `r*`),
guest tries to copy `r` onward (denied, no star), admin as owner grants `w` to guest (allowed),
admin with `control` on guest-domain removes guest's `w` (allowed), and guest tries to grant `w` to
editor (denied — neither owner nor control).

**Why it matters:** these three rights are the difference between a matrix you can administer and one
that ossifies. *Common mistake:* thinking a copied right can be copied again — only starred rights
propagate; and thinking `control` is about objects — it is about *domains* (rows).

::::example{#ex-copy level="medium" title="Who may copy what?" depth="standard"}
admin has `rwo` on report, editor has `r*w*`, guest has `r`. For each attempted transfer, allowed or
denied: (a) editor copies `r` to guest; (b) guest copies `r` to admin; (c) editor copies `w` to
guest; (d) guest copies `r` to editor.

:::step{why="(a) r* in editor's cell: copyable. (c) w* likewise. (b) guest's r has no star. (d) same."}
(a) allowed, (b) denied, (c) allowed, (d) denied.
:::

:::answer
(a) and (c) allowed; (b) and (d) denied. Only starred rights propagate, and the star does not
propagate itself: the copy lands as a plain `r`/`w`.
:::
::::

::::example{#ex-owner-control level="medium" title="Owner vs control" depth="standard"}
admin holds `o` on report and `control` on guest-domain. (a) May admin add `x` to guest's rights on
report? (b) May admin remove editor's `r` on report? (c) May admin add `r` to guest's row on code?

:::step{why="(a),(b) owner on report covers all rights on report. (c) control on guest-domain covers guest's whole row, any object."}
(a) yes (owner). (b) yes (owner). (c) yes (control on the domain, not the object).
:::

:::answer
All three yes — but via different rights: owner acts on the object's column, control acts on the
domain's row.
:::
::::

## Storing the matrix: global table, ACLs and capability lists

:::intuition{#storage-analogy title="One big chart vs sticky notes on each door" depth="standard"}
The table is huge, and nearly all its fields are empty: a guest has rights for two doors out of three hundred. So nobody stores it as a table. You can cut it in two ways:

- **by columns:** each door has a list of who may enter. These are **access-control lists**.
- **by rows:** each person carries their own keys. These are **capabilities**.

The information is the same. What is easy and what is hard is not.
:::

Silberschatz lists three classic implementations of the access matrix, plus the lock-key scheme:

1. **Global table**: one list of (domain, object, rights) triples. Simple, but checking an access
   means scanning the list for the right triple.
2. **Access-control lists (ACLs)**: one list per **object**, stored with the object. Checking "may u
   touch f" searches only f's list. This is what Unix file permissions generalise to.
3. **Capability lists**: one list per **domain**, kept by the domain (in the kernel, unforgeable).
   Checking "may this domain do op on O" asks the domain to *present a ticket* for O.

:::viz{#storage-viz spec="os-protection-and-security-storage" mode="animate" depth="standard"}
:::

**Try it: one table, cut in two ways.** Tap a field to ask about it, and choose how the rights are kept. Count how many entries have to be looked at.

:::machine{#fig-rights spec="os-07-rights" depth="quick"}
:::

- **May web read the report?** With lists, three entries of the report are looked at. With tickets only one, since web has only one.
- **Nobody may use the report any more:** with lists, everything stands in one place. With tickets, all users have to be searched.
- **An empty field means no.** Nobody has to write down what is forbidden.

The animation works out how much is saved, for 120 domains and 800 objects:

- **As a full table:** 96,000 fields × 2 bytes = 192,000 bytes ≈ 187.5 KiB.
- **Only the 2,400 fields in use** (2.5 %), with 12 bytes each: 28,800 bytes ≈ 28.1 KiB. That is 85 % less.
- **Equal** at 192,000 / 12 = 16,000 entries. Only above that would the full table be smaller.

Real systems are far below that.

**Why it matters:** the representation decides which questions are cheap. ACLs make per-object
questions cheap ("who may read this file?"); capability lists make per-domain questions cheap ("what
may this process do?"). *Common mistake:* computing density with the wrong cell size or forgetting
that the break-even uses entries, not cells.

### Access-control lists

:::definition{#acl-def term="Access-control list (ACL)" depth="standard"}
The **ACL of object O** is the column of O: a list of pairs (domain, rights), kept with the object. When D wants something from O, the kernel looks for D in this list and checks the right.

**Default deny:** if D is not in the list, the answer is no.
:::

:::viz{#acl-viz spec="os-protection-and-security-acl" mode="animate" depth="standard"}
:::

In the animation, `report`'s ACL is editor=rw, guest=r, auditor=r; `code`'s ACL is editor=rwx,
auditor=r (guest has no entry). Of the four requests, editor writing report is allowed, guest writing
report is denied (entry lacks `w`), auditor reading report is allowed, and guest executing code is
denied (no entry at all — default deny).

::::example{#ex-acl-scan level="easy" title="Reading an ACL" depth="quick"}
An object's ACL is (alice: rw, bob: r). (a) May carol read? (b) May bob write? (c) May alice execute?

:::step{why="carol has no entry -> default deny. bob's entry has r only. alice's entry has rw, no x."}
(a) no, (b) no, (c) no.
:::

:::answer
All three denied — ACLs are whitelists, not blacklists.
:::
::::

::::example{#ex-acl-vs-matrix level="medium" title="Same information, two directions" depth="standard"}
Matrix rows: D1 = {report: rw}, D2 = {report: r, printer: p}. Write report's ACL and D2's capability
list. Which check is cheaper: "who may write report?" or "may D2 print?"

:::step{why="report's ACL = the report column: (D1: rw, D2: r). D2's capability list = D2's row: (report: r, printer: p)."}
"Who may write report?" scans one ACL (report's list); "may D2 print?" scans one capability list (D2's row).
:::

:::answer
Both are single-list scans — the matrix direction you store is the question you can answer fast.
:::
::::

### Capability lists

:::definition{#caps-def term="Capability" depth="standard"}
A **capability** (or **ticket**) is a reference to an object together with rights: (id, object, rights). Each domain has a list of its tickets.

- **Check:** the domain shows a ticket for O. Does it contain this right? Then it is allowed.
- **It cannot be forged.** The list is in the kernel's memory, and only the kernel makes tickets. A process can only say "use my ticket number 7".
:::

:::viz{#caps-viz spec="os-protection-and-security-caps" mode="animate" depth="standard"}
:::

In the animation, D1 has the tickets #7 (report: rw) and #9 (printer: p), D2 has #8 (report: r), and D3 has none.

- D1 writes the report with #7: **allowed**.
- D2 reads the report with #8: **allowed**.
- D2 shows #7: **denied**. That ticket is not in D2's list.
- D3 shows anything: **denied**. Its list is empty.

**Why it matters:** capabilities answer "may this process do X?" without consulting any central
table, and they can be *passed* to other processes — which is both their power (delegation) and
their weakness (revocation, next section). *Common mistake:* thinking a stolen ticket is useless —
it is not; possession of the ticket IS the right. Guard tickets like keys.

:::trick{#trick-acl-vs-cap title="Shortcut: pick the representation from the question" depth="standard"}
"Who may access object O?" → ACL (scan O's list). "What may domain D do?" → capability list (scan D's
row). "Revoke immediately?" → ACL edit; capability needs a generation bump. *Worked use:* a question
asks "which users can read report?" — that is a column question, so the ACL answers it in one scan;
the matrix rows would need all rows scanned.
:::

::::example{#ex-caps-count level="easy" title="Counting allowed capability requests" depth="quick"}
For the capability lists of the animation, how many of the four requests (D1 #7 w report, D2 #8 r
report, D2 #7 w report, D3 #9 p printer) are allowed?

:::step{why="A request is allowed iff the ticket id is in the domain's list AND object and right match."}
#7 is in D1's list with rw -> yes. #8 in D2 with r -> yes. #7 not in D2's list -> no. D3's list is empty -> no.
:::

:::answer
2 of 4 allowed.
:::
::::

::::example{#ex-cap-delegate level="medium" title="Delegating a subset" depth="standard"}
D1 holds ticket #7 (report: rw, delegate allowed). D1 delegates {w} to D3. May D3 then write report?
May D3 delegate onward?

:::step{why="Delegation is allowed only if the source ticket permits it and the requested rights are a subset of the ticket's rights."}
{w} ⊆ {r, w} and delegate=true -> allowed; D3 receives a new ticket (report: w) that is NOT delegable.
:::

:::step{why="The new ticket has delegate=false, so D3 cannot pass it on."}
D3 may write report once delegated; D3 may not delegate further.
:::

:::answer
Yes to writing, no to further delegation. Delegation narrows rights and cannot be re-delegated unless
the original ticket allows it.
:::
::::

## The lock-key mechanism

:::intuition{#lockkey-analogy title="Changing the locks, not the keys" depth="standard"}
Now a mixture of both. Each door has a lock with a pattern, and each card has a pattern. If they are the same, the door opens. If a guest must not come in any more, change the lock of the *door*. All old cards are worthless at once, and you do not have to look for them.
:::

:::definition{#lockkey-def term="Lock-key mechanism" depth="standard"}
Each **object** is assigned a **lock**: a unique bit pattern. Each **capability** carries a **key**: a
bit pattern. An access is allowed when the presented key **equals** the object's lock and the
capability's rights contain the operation. The owner can change an object's lock at any time; all
previously issued keys then fail — revocation in one step.
:::

:::viz{#lock-key-viz spec="os-protection-and-security-lock-key" mode="animate" depth="standard"}
:::

In the animation, the lock of `report` is `1011` and that of `printer` is `0110`. The tickets are C1 (key 1011, report, rw), C2 (key 0011, report, r) and C3 (key 0110, printer, p).

- C1 writes the report: **allowed**, the patterns are equal.
- C2 reads the report: **denied**, because `0011` is not `1011`. Similar is not enough.
- C3 prints: **allowed**.
- C2 at the printer: **denied**. Wrong object and wrong key.

**Why it matters:** lock-key gives cheap, immediate, system-wide revocation (change the lock) at the
cost of key comparison. *Common mistake:* treating key match as bitwise-subset — it is equality.

::::example{#ex-lockkey level="medium" title="Which keys open which locks?" depth="standard"}
Locks: file A = 1100, file B = 1010. Keys: k1 = 1100, k2 = 1000, k3 = 1010. May k2 open A? May k2
open B? May k1 open B?

:::step{why="Equality only: k2=1000 matches neither 1100 nor 1010. k1=1100 ≠ 1010."}
k2: no to both. k1 on B: no.
:::

:::answer
Only k1 opens A and only k3 opens B. A key that is a subset of the lock bits still fails.
:::
::::

## Revocation of rights

:::intuition{#revocation-analogy title="Taking back the guest key" depth="standard"}
Giving a right is easy. Taking it back is harder.

- With a **list at the door** you cross out the name. The next try fails.
- With **cards**, the card is in somebody's pocket, and perhaps they made copies. You must do something at the door that makes all of them worthless.
:::

:::definition{#revocation-def term="Revocation" depth="standard"}
**Revocation** means taking back a right.

- **ACL:** delete the entry. It works at the next check.
- **Capabilities:** the tickets may be anywhere. The usual trick is a **generation number** in the object and on each ticket. Raise the number in the object, and all old tickets are invalid.
- **Lock and key:** change the lock.
:::

:::viz{#revocation-viz spec="os-protection-and-security-revocation" mode="animate" depth="standard"}
:::

The animation shows both mechanisms side by side: after guest is removed from the ACL, the ACL check
denies immediately, but an old copied ticket at generation 7 still passes — until the object's
generation is bumped to 8, which kills the old ticket at the next check.

**Why it matters:** this is the classic trade-off — ACLs revoke instantly but must be found per
object; capabilities are fast to check and easy to delegate, but revocation is indirect and can be
delayed. *Common mistake:* claiming capabilities can be revoked "immediately" — only by bumping a
generation, which is all-or-nothing per object.

::::example{#ex-revocation level="medium" title="When does the old ticket die?" depth="standard"}
An object carries generation 7. guest holds a copied ticket stamped 7. The admin (a) removes guest
from the ACL, (b) bumps the object generation to 8. After each step, does the ticket still work?

:::step{why="ACL removal does not touch tickets; the generation bump makes stamp 7 ≠ current 8."}
After (a): ticket still works. After (b): ticket dead.
:::

:::answer
(a) still works, (b) dead. Capability revocation is by generation, not by list editing.
:::
::::

## The confused deputy

:::intuition{#deputy-analogy title="The trusted clerk with the master keyring" depth="standard"}
A hotel guest without any right to the office says to the cleaner, who has a master key: "Please put this envelope on the desk in *that* room." The cleaner opens the door, because their *own* key fits, and does not notice that the guest could never have gone there.

The cleaner is not bad, only **confused**: working for the guest, but with the cleaner's rights.
:::

:::definition{#deputy-def term="The confused deputy" depth="standard"}
A **confused deputy** is a program with *more* rights than its caller, which uses them on an object that the *caller* has chosen. The kernel checks the rights of the program that opens the file, the deputy, and says yes. So the caller reaches something they could never have opened themselves.

**The cure:** do not mix the two sources of rights. Let the caller hand over a **capability** for the object, so that the caller's own right is used. Or let the helper have only the rights it really needs.
:::

:::viz{#deputy-viz spec="os-protection-and-security-deputy" mode="animate" depth="standard"}
:::

The animation shows the classic compiler example: the user calls `compile("myprog.c", "billing")`;
the compiler has a right of its own to write into `billing`, so the kernel says yes, although the user has no
right to that file.

**Why it matters:** this one pattern explains why modern systems use capabilities, sandboxes and
least-privilege helpers. *Common mistake:* assuming "the program is trusted, so its file choices are
safe" — the program's choices are inputs, and must be checked against the rights of whoever *supplied* them.

::::example{#ex-deputy-fix level="medium" title="Two fixes, one conclusion" depth="standard"}
A setuid-root mail helper writes to `/var/mail/$USER` where $USER comes from the caller. Name the
attack and the two standard fixes.

:::step{why="The caller can set $USER to a victim's name (or a path) and the root helper writes there — confused deputy."}
Attack: the caller chooses the file name, and the kernel checks the helper's (root's) rights.
:::

:::step{why="Fixes: the helper keeps its own privilege domain with write only to the spool (least privilege), or it receives a capability for exactly one file; plus it validates/normalises the name."}
Fixes: least-privilege domain, or explicit capability for the one allowed file, plus input validation.
:::

:::answer
Confused deputy; fix by separating the authority (capability for one object) or by dropping privilege
after opening the fixed path.
:::
::::

## The principle of least privilege

:::intuition{#least-analogy title="The office keyring" depth="standard"}
The cleaner of the second floor needs the rooms of the second floor. If this key is lost, *one* floor is in danger, and not the whole hotel. So for every key, ask: what is the least that is enough to do the work?
:::

:::definition{#least-def term="Principle of least privilege" depth="standard"}
Every process, component and user should hold **only the rights it needs right now** — no more. When
it needs a new right, it is granted temporarily and taken back. The damage any bug or attacker can
do is then bounded by that minimal set.
:::

:::viz{#least-viz spec="os-protection-and-security-least" mode="animate" depth="standard"}
:::

The animation compares a full application (which would like all 9 rights: read/write mail, contacts
and files, network send, install, administer) with its mail-reader component, which needs only 2
(read mail, network send). That is 7 fewer rights — a 77.8 % reduction in what a bug in that
component can touch.

**Why it matters:** least privilege is the single most effective protection principle; every other
mechanism (domains, capabilities, Unix ids) exists to implement it. *Common mistake:* granting
"temporary" rights that are never revoked — the average privilege only grows.

::::example{#ex-least-math level="easy" title="The reduction, as a number" depth="quick"}
A component could be given 9 rights but needs only 2. What percentage of rights are avoided?

:::step{why="Avoided = 9 − 2 = 7; percentage = 7/9 × 100."}
700/9 = 77.78%.
:::

:::answer
77.78% (about 78%) fewer rights.
:::
::::

::::example{#ex-least-apply level="medium" title="Applying it to a browser" depth="standard"}
A browser renders pages from the internet. Which rights should its page-rendering component hold:
(a) all user files, (b) network, (c) install software, (d) only a sandbox directory + network?

:::step{why="The renderer needs to receive bytes (network) and display them; it never needs files or install."}
Only (b) and (d), inside a sandbox.
:::

:::answer
(b) and (d). A malicious page then cannot read files or install anything — the classic reason
browsers run renderers in sandboxed, low-privilege processes.
:::
::::

## Unix access control in practice: the three user ids

:::intuition{#uid-analogy title="Three cards in the wallet" depth="standard"}
How does this look in Unix? You may change your own password, but it is kept in a file that only root may write. So the program `passwd` must have more rights than you, for a moment. For this, each process carries three user ids:

- the **real** one: who started it;
- the **effective** one: whose rights are checked now;
- the **saved** one: kept, so that the program can switch between them.
:::

The file lesson's permission bits are checked against exactly one id: the **effective** user id
(and the effective group). The three ids make setuid programs possible and safe:

:::definition{#unix-ids-def term="Real, effective and saved user ids" depth="standard"}
- **Real uid** (`getuid`): the user who started the process — for accounting and `whoami`.
- **Effective uid** (`geteuid`): the id whose rights the kernel checks on every access.
- **Saved uid**: set at `exec` time to the *previous* effective id. `seteuid(x)` sets the effective
  id to x if x is the real or the saved id. `setuid(x)`: if the caller is root, sets real = effective
  = saved = x (irreversible); otherwise sets only the effective id to one of real/effective/saved.

A file with the **setuid bit** makes `exec` set the effective id to the file's owner (root for
system tools). That is how `passwd` can write the root-owned password file.
:::

:::viz{#unix-ids-viz spec="os-protection-and-security-unix-ids" mode="animate" depth="standard"}
:::

The animation walks a setuid-root program: start (1000, 1000, 1000) → `exec` setuid-root (real 1000,
effective 0, saved 0) → `seteuid(1000)` to drop root while handling input → `seteuid(0)` to regain
it (allowed because saved is 0) → `setuid(1000)` which sets all three and drops root permanently.

```c
#include <stdio.h>
#include <string.h>
int main(int argc, char **argv) {
    const char *input = argc > 1 ? argv[1] : "security";
    char buf[8];
    int needed = snprintf(buf, sizeof buf, "%s", input);
    printf("needed=%d stored=%s wrote=%zu mode=%o truncated=%s\n",
           needed, buf, strlen(buf), 0600, needed >= (int)sizeof buf ? "yes" : "no");
    return 0;
}
```

```text
needed=8 stored=securit wrote=7 mode=600 truncated=yes
```

(The `mode=600` is the mode the companion program below creates a file with — owner-only — to show
that file permissions are the same protection idea at the file-system level.)

**Why it matters:** the effective id is checked at every access, so dropping it (`seteuid`) shrinks
what a running process can do *right now* — the runtime form of least privilege. *Common mistake:*
using `setuid()` where `seteuid()` was meant: `setuid` in a root process is permanent and cannot be
undone.

::::example{#ex-ids level="easy" title="Which id does the kernel check?" depth="quick"}
A process has real uid 1000 and effective uid 0. A file is owned by uid 1000 with mode 600. May the
process read it?

:::step{why="The kernel checks the EFFECTIVE id (0, root) — root bypasses the mode bits."}
Yes, because euid 0 passes permission checks regardless of the mode.
:::

:::answer
Yes. If the process first calls seteuid(1000), the same read is checked as uid 1000 — and succeeds
here because 1000 owns the file. The id that matters is the effective one.
:::
::::

::::example{#ex-setuid-seq level="medium" title="Trace the three ids" depth="standard"}
Start: real=effective=saved=1000. The process execs a setuid-root binary, then calls seteuid(1000),
then seteuid(0), then setuid(1000). Give (real, effective, saved) after each step.

:::step{why="exec of setuid-root: euid=owner=0, saved=previous euid=0? — the model of the animation: (1000, 0, 0)."}
After exec: (1000, 0, 0). After seteuid(1000): (1000, 1000, 0). After seteuid(0): (1000, 0, 0). After setuid(1000): (1000, 1000, 1000).
:::

:::answer
(1000,0,0) → (1000,1000,0) → (1000,0,0) → (1000,1000,1000). The saved id is what allows the toggle;
setuid(1000) from euid 0 clears it for good.
:::
::::

Here is the permission side in C — create a file owner-only and verify the access check:

```c
#include <stdio.h>
#include <fcntl.h>
#include <unistd.h>
#include <sys/stat.h>
int main(void) {
    umask(0);                       /* so the mode below is exact */
    int fd = open("secret.txt", O_CREAT | O_WRONLY | O_TRUNC, 0600);
    if (fd < 0) return 1;
    if (write(fd, "top secret\n", 11) != 11) return 1;
    close(fd);
    struct stat st;
    stat("secret.txt", &st);
    printf("mode=%o caller_can_rw=%s\n", st.st_mode & 0777,
           access("secret.txt", R_OK | W_OK) == 0 ? "yes" : "no");
    return 0;
}
```

```text
mode=600 caller_can_rw=yes
```

The file is created with mode `600` = `rw-` for the **owner** and nothing for group or others — the
same protection idea as the matrix, specialised to files. `access()` checks the *caller's* real ids
against those bits, which is why the answer is `yes` here (the caller owns the file).

## Authentication: proving who you are

:::intuition{#auth-analogy title="The gate list at a wedding" depth="standard"}
Rules are worth nothing if anybody can say "I am the manager". How can you prove who you are? In only three ways: with something you **know** (a password), something you **have** (a phone, a card), or something you **are** (a fingerprint).
:::

:::definition{#auth-def term="Authentication factors" depth="standard"}
**Authentication** proves a claimed identity. Factors: **knowledge** (password, PIN — something you
know), **possession** (OTP on your phone, smart card — something you have), **inherence**
(fingerprint, face — something you are). **Multi-factor authentication (MFA)** requires two kinds.
Authentication is not **authorisation**: after the system knows *who* you are, the protection
mechanisms of the earlier sections decide what you may *do*.
:::

:::viz{#auth-viz spec="os-protection-and-security-auth" mode="animate" depth="standard"}
:::

The animation quantifies the factors: a 6-digit OTP has $10^6$ possibilities, so one online guess
succeeds with probability $10^{-6}$; five allowed tries before lockout give $5 \times 10^{-6} =
0.0005\%$. A 4-word passphrase drawn from a 2048-word dictionary carries $4 \times \log_2 2048 = 44$
bits of entropy — far more than an 8-character password.

**Why it matters:** passwords are the weakest link because they are guessable and reused; every
strong system layers a second factor. *Common mistake:* treating a 99.9995% OTP success-per-5-tries
as "impossible" — over many accounts and attempts, small probabilities happen.

### Password storage: hashing, salt, work factor

:::intuition{#pw-analogy title="The locker with a one-way combination" depth="standard"}
A website must check your password, but it should not *know* it. If its list is stolen, all passwords would be known. So it stores only a **hash**, a value from which one cannot calculate back.

- Two people with the same password would have the same hash. So a random **salt** is mixed in for each.
- A thief can try out millions of passwords. So the hash is made **slow** on purpose.
:::

:::definition{#passwords-def term="Salted, slow password hashes" depth="standard"}
A password is stored as `H(salt, password)` with a **slow** hash function (PBKDF2, bcrypt, scrypt,
Argon2). The **salt** is a random per-user value stored next to the digest (it is not secret); it
makes identical passwords hash differently, defeating precomputed rainbow tables. The iteration
count is the **work factor**: it multiplies the cost of every guess.
:::

:::viz{#passwords-viz spec="os-protection-and-security-passwords" mode="animate" depth="standard"}
:::

The animation shows it with real numbers from our model: the password "correct horse" hashed with
salt `0A` gives one digest, with salt `2B` another — same password, different digests. With 100
users and 1000 guesses each, unsalted cracking costs 1000 hashes (one table fits all), while salted
cracking costs 100 × 1000 = 100 000 hashes — a 100× penalty.

::::example{#ex-salt level="easy" title="Why one table cannot crack a salted file" depth="quick"}
Two users both choose password "dragon". Unsalted MD5 gives them the same digest. Why does a salt
stop a precomputed table?

:::step{why="With per-user salts the digests differ, so a table built for 'dragon' matches only one of them."}
Table lookup hits at most the unsalted entry; each salted digest must be computed per user.
:::

:::answer
The salt personalises the hash, so the attacker must run the hash once per guess *per user* — the
table's amortisation (one hash, many users) disappears.
:::
::::

::::example{#ex-otp level="medium" title="The five-try probability" depth="standard"}
A 6-digit OTP is checked online, with lockout after 5 failed tries. What is the probability an
attacker guesses it within the allowed tries? And a 4-word passphrase entropy in bits?

:::step{why="5 tries out of 10^6 equally likely codes."}
$5 / 10^6 = 5 \times 10^{-6} = 0.0005\%$.
:::

:::step{why="4 words × log2(2048) = 4 × 11 bits."}
44 bits.
:::

:::answer
0.0005% per lockout window; 44 bits of passphrase entropy. Small probabilities still matter at scale
— hence short OTP lifetimes and lockouts.
:::
::::

## Common attacks at overview level

:::intuition{#attack-analogy title="The burglar's toolkit" depth="standard"}
Attackers have a few well-known ways, and each has a name:

- one uses a **mistake in a program**, like a window that does not close (buffer overflow);
- one looks like something useful, and you let it in yourself (**Trojan horse**);
- one hides in another program and spreads with it (**virus**);
- one travels through the network without any help (**worm**).

If you know the way, you know where the lock must be.
:::

### The buffer overflow

:::definition{#buffer-def term="Buffer overflow" depth="standard"}
A **buffer overflow** happens when a program writes more bytes into a buffer than fit. The rest lands in whatever comes next in memory. On the stack this can be the **return address**, and then the attacker decides where the program goes on. The classic cause is copying without a limit, such as `strcpy` into an array on the stack.
:::

:::viz{#buffer-viz spec="os-protection-and-security-buffer" mode="animate" depth="standard"}
:::

The animation copies `"security"` into `char buf[8]`. The 8 letters fill `buf[0..7]`. But a C string also has a zero byte at the end, the **9th** byte, and it lands outside.

`snprintf(buf, 8, ...)` stops in time. It stores `"securit"` and the zero byte. It also *returns 8*, the length it would have needed, so the program can notice that something was cut off.

**Why it matters:** buffer overflows are the most common exploit primitive; the OS-level defences
are the **NX bit** (stack not executable), **ASLR** (randomised addresses), and **stack canaries**
(a secret value checked before return). *Common mistake:* thinking `strncpy` is safe — it can leave
the buffer unterminated; use `snprintf`/`strlcpy` and check the return.

::::example{#ex-overflow level="easy" title="How many bytes overflow?" depth="quick"}
`char buf[8]`; the program does `strcpy(buf, "security")`. How many bytes land past the buffer, and
what is the safe replacement?

:::step{why='"security" is 8 chars; strcpy also writes the NUL, so 9 bytes into 8 — 1 byte over.'}
1 byte overflows. Replace with snprintf(buf, 8, "%s", "security") and check its return (8).
:::

:::answer
1 byte (the NUL); snprintf truncates to 7 chars + NUL and reports needed = 8.
:::
::::

::::example{#ex-overflow-defense level="medium" title="Name the three OS defences" depth="standard"}
A stack buffer overflow overwrites a return address. Name three defences and what each does.

:::step{why="Canary detects the overwrite; NX makes the stack non-executable; ASLR hides where to jump."}
Stack canary (abort on change), NX bit (injected code cannot run), ASLR (addresses randomised per run).
:::

:::answer
Canary, NX, ASLR — plus, at the language level, memory-safe languages and bounded functions.
:::
::::

### Trojans, viruses, worms and the rest

:::definition{#malware-classes term="Malware classes" depth="standard"}
- **Trojan horse**: looks useful, does harm; does not copy itself — the user installs it.
- **Virus**: attaches to a host file and runs when the host runs; spreads by the host being shared.
- **Worm**: copies itself across the network to vulnerable machines; needs no user.
- **Logic bomb**: dormant code that fires on a trigger (date, event) — e.g. deleting files.
- **Backdoor/trapdoor**: a hidden route around normal authentication.
- **Rootkit**: hides its own presence (processes, files, connections) from the OS's tools.
:::

:::viz{#malware-viz spec="os-protection-and-security-malware" mode="animate" depth="standard"}
:::

**Why it matters:** the class decides the countermeasure — block unexpected attachments and macros
(trojans, viruses), patch and firewall services (worms), keep offline backups (logic bombs), remove
hidden accounts (backdoors), boot from trusted media to detect rootkits. *Common mistake:* calling
every malicious program a "virus" — worms need no host, trojans need the user.

::::example{#ex-malware-class level="easy" title="Name the class" depth="quick"}
(a) A program emailed as a free game that, once installed, sends your contacts to a stranger.
(b) Code that copies itself to every machine with an open file share. (c) Code in a payroll program
that erases the database on the developer's last day.

:::step{why="(a) user-installed, no self-copy: trojan. (b) self-copying over the network: worm. (c) trigger-based: logic bomb."}
(a) trojan, (b) worm, (c) logic bomb.
:::

:::answer
(a) trojan horse, (b) worm, (c) logic bomb.
:::
::::

## Defence in depth

:::intuition{#defense-analogy title="The castle, not the single wall" depth="standard"}
No single lock is perfect. So a good hotel has several: the reception, the card, the safe in the room, the camera in the corridor. Somebody who gets past one still stands in front of the next. For computers this is called **defence in depth**.
:::

:::viz{#defense-viz spec="os-protection-and-security-defense" mode="animate" depth="standard"}
:::

The six layers in the animation:

1. **Check the source:** install only software you trust.
2. **Build safely:** check limits, use safe languages.
3. **Harden the running program:** canaries, NX, ASLR.
4. **Limit the rights:** least privilege.
5. **Watch:** logs and alarms.
6. **Recover:** backups that are kept apart and have been tested.

Layers 2 and 3 answer the buffer overflow, 1 and 5 malware, and 4 is the access matrix of this lesson.

**Why it matters:** no single defence stops every attack; the principle is that an attacker must
beat *all* layers while the defender needs only one to hold. *Common mistake:* relying on one
control (e.g. only a firewall) — defence in depth is the standard answer.

::::example{#ex-defense-map level="medium" title="Map each mechanism to its layer" depth="standard"}
Place these in the six layers: password hashing with salt; stack canary; running the compiler with
write only to a scratch dir; antivirus signature updates; an offline backup; refusing email macros.

:::step{why="Hashing is authentication hardening (run/observe), canary is run-time, scratch-dir is privilege, signatures+macro refusal are source/observe, backup is recover."}
Salt → run-time hardening of stored credentials; canary → run; scratch dir → privilege; signatures → observe; macro refusal → source; offline backup → recover.
:::

:::answer
Every mechanism of the lesson belongs to a layer; together they are the defence.
:::
::::

## GATE questions on this lesson

:::table{#radar title="GATE radar: protection and security" depth="quick"}
| What | Detail |
|:--|:--|
| PYQs mapped to this lesson | 0 — the topic is beyond the GATE syllabus; no `os/files` question in our bank (1991–2026) is tagged protection, access matrix, capability, ACL or security |
| Nearest PYQs (other lessons) | Dual-mode/protection questions live in the processes lesson; page-table protection-bit questions in the memory lessons; permission-bit questions in the file-system lesson |
| What examiners still test elsewhere | That privileged instructions need kernel mode; that page-table entries carry permission bits; that file modes decide access |
| What this lesson adds | The full university treatment: domains, access matrix, ACLs, capabilities, lock-key, revocation, least privilege, authentication, malware classes, defence in depth |
:::

There is no past question on this topic: it lies outside the GATE syllabus. Related questions are about user and kernel mode (Chapter 1), the protection bits of pages (Chapter 5) and the rights of files (this chapter).

If you are short of time before the exam, study those first. This lesson is for a complete picture and for interviews.

## Practice

Our own questions in GATE formats (MCQ / MSQ / NAT, marks 1–2), all re-derived in the check script:

:::practice{id="nx-os-07-06-q01" depth="standard"}
:::

:::practice{id="nx-os-07-06-q02" depth="standard"}
:::

:::practice{id="nx-os-07-06-q03" depth="standard"}
:::

:::practice{id="nx-os-07-06-q04" depth="standard"}
:::

:::practice{id="nx-os-07-06-q05" depth="standard"}
:::

:::practice{id="nx-os-07-06-q06" depth="standard"}
:::

:::practice{id="nx-os-07-06-q07" depth="standard"}
:::

:::practice{id="nx-os-07-06-q08" depth="standard"}
:::

:::practice{id="nx-os-07-06-q09" depth="standard"}
:::

:::practice{id="nx-os-07-06-q10" depth="standard"}
:::

:::practice{id="nx-os-07-06-q11" depth="standard"}
:::

:::practice{id="nx-os-07-06-q12" depth="standard"}
:::

:::practice{id="nx-os-07-06-q13" depth="standard"}
:::

:::practice{id="nx-os-07-06-q14" depth="standard"}
:::

:::practice{id="nx-os-07-06-q15" depth="standard"}
:::

:::summary{#summary title="Summary" depth="quick"}
- **Protection** = the OS mechanisms that check every access against the owner's rules; **security**
  is the wider goal. A **domain** is the set of (object, right) pairs the current process may use;
  `switch` on a domain lets a process change domain.
- The **access matrix** M[domain, object] = rights decides every check: allowed iff the right is in
  the current domain's cell. Special rights: `*` (copyable), `o` (owner), `control` (edit a domain's
  row).
- Three implementations: **global table** of triples, **ACLs** (per-object columns; default-deny),
  **capability lists** (per-domain unforgeable tickets; possession = right). Sparse storage wins
  until the break-even entry count; lock-key adds equality-checked keys so changing a lock revokes
  all old keys at once.
- **Revocation**: ACLs revoke immediately; capabilities need a generation bump. The **confused
  deputy** shows why a privileged program must not use its *own* rights on a file named by the caller — pass capabilities or
  drop privilege (**least privilege**: only the rights needed, nothing more).
- Unix checks the **effective** uid (real = identity, saved = toggle); setuid binaries swap the
  effective id to the file's owner; `setuid()` from root is a permanent drop.
- **Authentication** factors: knowledge, possession, inherence (MFA = two). Store passwords as
  **salted slow hashes**; OTPs and passphrase entropy quantify guessability.
- **Attacks**: buffer overflow (bounded copies + canary/NX/ASLR), trojan / virus / worm / logic
  bomb / backdoor / rootkit — class decides defence. **Defence in depth**: source, build, run,
  privilege, observe, recover.
:::
