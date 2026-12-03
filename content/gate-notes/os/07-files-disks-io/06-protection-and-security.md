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

Picture a large apartment building at night. The watchman at the gate checks every visitor against a
list — that is **authentication**. Once inside, each resident's key opens only their own flat and the
common lift — that is **protection**: the building's rules decide who may touch what. If a resident
leaves their key under the mat and a burglar uses it, no lock was broken — the *policy* failed. And
the burglar himself, wearing a uniform and carrying a clipboard, walking in through the front door
because the watchman trusted the costume — that is a **security** failure: an attack on the whole
system, not just one door. This lesson is about all three layers: the rules that say who may do what
(protection domains and the access matrix), the ways those rules are stored and checked (ACLs and
capabilities), and the attacks and defences around them (authentication, buffer overflows, malware).

The GATE syllabus does not list protection and security as its own item — this lesson is marked
**beyond GATE** — but the ideas appear inside other syllabus items: the dual-mode and privileged
instructions of the processes lesson, the protection bits in page-table entries of the memory
lessons, and the permission bits of the file lesson. GATE has never asked a question tagged
`os/files` about protection domains, ACLs or capabilities in the years in our bank, so this lesson
embeds no PYQ; the practice set below is our own. Everything here still matters for interviews,
for GATE's "beyond syllabus" understanding of how an OS keeps users apart, and for the security
chapters of every standard textbook.

## Where this fits

This is the last lesson of the files, disks and I/O chapter. The [file-system lesson](lesson:file-systems)
showed the permission bits stored in each file's record (`rw-r--r--` and friends); this lesson opens
that record up and shows the general machinery underneath: domains, the access matrix, ACLs,
capabilities, and the Unix id model that makes those bits work. The memory-management chapter's
page-table protection bits and the processes chapter's user/kernel mode are the same idea at
different places in the machine — here we study the idea itself.

:::table{#radar title="GATE radar: protection and security" depth="quick"}
| What | Detail |
|:--|:--|
| PYQs mapped to this lesson | 0 — the topic is beyond the GATE syllabus; no `os/files` question in our bank (1991–2026) is tagged protection, access matrix, capability, ACL or security |
| Nearest PYQs (other lessons) | Dual-mode/protection questions live in the processes lesson; page-table protection-bit questions in the memory lessons; permission-bit questions in the file-system lesson |
| What examiners still test elsewhere | That privileged instructions need kernel mode; that page-table entries carry permission bits; that file modes decide access |
| What this lesson adds | The full university treatment: domains, access matrix, ACLs, capabilities, lock-key, revocation, least privilege, authentication, malware classes, defence in depth |
:::

## What protection is, and what it is not

:::intuition{#prot-analogy title="The watchman's rule book" depth="standard"}
A building is only as safe as its rule book. The rule book says which keys open which doors, who may
lend a key, and what happens when someone misbehaves. The locks are just hardware; the *rule book*
is the policy. In a computer, **protection** is that rule book: the mechanisms that control which
process may access which resource, and how. **Security** is the wider promise that the whole system —
hardware, OS, network, users — is safe from attackers. Protection is a part of security.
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

A **resource** (also called an **object**) is anything that must be protected: files, directories,
memory segments, CPU time, devices, and even other processes (you can "access" a process by
switching to its domain or sending it a signal). An **access right** is one allowed operation on
one object: read, write, execute, print, delete, switch. A **domain** is the environment a process
is running in — the set of rights it currently holds.

:::note{#prot-gate-note title="Why this matters" depth="quick"}
GATE does not ask about protection directly in `os/files`, but it tests the same machinery where it
appears: privileged instructions require kernel mode (processes lesson), page-table entries carry
permission bits (memory lessons), file modes decide access (file-system lesson). The word to
remember is **least surprise**: the OS enforces the owner's rules, never the process's wishes.
*Common mistake:* thinking "the process is trusted, so let it" — every real breach starts there.
:::

## Protection domains

:::intuition{#domain-analogy title="Security zones in a factory" depth="standard"}
A factory has zones: the shop floor (any worker), the chemical store (only certified staff), the
server room (only IT admins). A worker carries a badge; the badge says which zones it opens. You do
not check the worker's job title at every door — you check the badge. A **protection domain** is
that badge: the set of (object, right) pairs the current process may use, checked at every access.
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

**Why it matters:** domains are how the OS isolates users from each other on one machine, and how a
privileged helper (a compiler, a mail agent) can be given *exactly* the rights it needs and no more.
*Common mistake:* thinking a process "is" privileged — privilege is not a property of the process
but of its current domain, and it can change with a switch.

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
Instead of writing each resident's rights on their badge, the watchman keeps one big chart: rows are
residents (domains), columns are doors (objects), and each cell lists the rights. Checking an access
is one glance at one cell. That chart is the **access matrix**.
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
Some keys may be copied (the watchman can stamp a duplicate), the flat's **owner** may hand out or
take back keys, and the building manager (**control**) may edit who lives where. Without rules about
copying, one leaked key spreads forever; without an owner, nobody can fix a mistake.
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
The watchman can keep the master chart on the wall (one global table), or stick a list of allowed
people on each door (per-object lists), or hand each resident a keyring (per-domain lists). Same
information, three storage shapes — and very different costs when the building is big and mostly
empty.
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

The animation computes the storage cost of a teaching model: 120 domains × 800 objects = 96 000
cells. Dense storage at 2 bytes per cell costs 192 000 B ≈ 187.5 KiB. But only 2 400 cells are
non-empty (2.5 %), so a sparse list of triples at 12 bytes per entry costs 2 400 × 12 = 28 800 B ≈
28.1 KiB — a 85 % saving. The break-even point is 192 000 / 12 = 16 000 entries: past that, the
dense matrix is smaller. Real systems are extremely sparse, which is why ACLs and capability lists
(not the raw matrix) are what you actually meet.

**Why it matters:** the representation decides which questions are cheap. ACLs make per-object
questions cheap ("who may read this file?"); capability lists make per-domain questions cheap ("what
may this process do?"). *Common mistake:* computing density with the wrong cell size or forgetting
that the break-even uses entries, not cells.

### Access-control lists

:::definition{#acl-def term="Access-control list (ACL)" depth="standard"}
The **ACL of object O** is the column M[·, O]: a list of (domain, rights) pairs stored with O. To
check an access by domain D on O, the kernel scans O's ACL for an entry naming D and checks whether
the right is in it. **Default-deny**: if D has no entry, the access is denied.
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
A **capability** (or **ticket**) is an unforgeable reference to an object together with a set of
rights: (id, object, rights). A domain holds a **capability list** of the tickets it owns. An
operation op on O is allowed exactly when the domain presents a ticket for O whose rights contain
op. The kernel validates the ticket itself — the domain cannot forge or edit it, because the list
lives in kernel memory and tickets are created only by the kernel.
:::

:::viz{#caps-viz spec="os-protection-and-security-caps" mode="animate" depth="standard"}
:::

In the animation, D1 holds tickets #7 (report: rw) and #9 (printer: p), D2 holds #8 (report: r), D3
holds none. Of the four requests, D1's #7 write on report is allowed, D2's #8 read is allowed, D2
presenting #7 is denied (not in D2's list — a ticket is valid only in the list it was issued to), and
D3 presenting anything is denied (empty list).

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
In a hotel, each door has a lock with a bit pattern, and each key card carries a matching pattern. To
ban a guest, the front desk changes the door's lock — every old card for that door stops working at
once, without hunting down the cards.
:::

:::definition{#lockkey-def term="Lock-key mechanism" depth="standard"}
Each **object** is assigned a **lock**: a unique bit pattern. Each **capability** carries a **key**: a
bit pattern. An access is allowed when the presented key **equals** the object's lock and the
capability's rights contain the operation. The owner can change an object's lock at any time; all
previously issued keys then fail — revocation in one step.
:::

:::viz{#lock-key-viz spec="os-protection-and-security-lock-key" mode="animate" depth="standard"}
:::

In the animation, `report`'s lock is `1011` and `printer`'s is `0110`. Tickets: C1 (key 1011, report,
rw), C2 (key 0011, report, r), C3 (key 0110, printer, p). C1 writing report succeeds (keys match);
C2 reading report fails — its key `0011` does not equal the lock `1011`; C3 printing succeeds; C2 on
printer fails (wrong object, and wrong key). Note that C2's key `0011` is a *subset* of the lock bits
— subset is not enough, the key must be equal.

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
A guest's key to the club must stop working the day they are expelled. With a list on the door (ACL)
you cross their name out and the next knock fails. With key cards (capabilities) the card in their
pocket keeps working until you change the lock — so you change the lock, and every old card dies.
:::

:::definition{#revocation-def term="Revocation" depth="standard"}
**Revocation** is withdrawing a right already granted. With ACLs, deleting the entry takes effect at
the very next check — immediate. With capabilities, a copied ticket remains valid until the system
invalidates it; the standard trick is a **generation number** stored in the object and stamped on
each ticket: bump the object's generation and all old tickets fail at once. With lock-key, change
the lock.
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
You hand your master keyring to a clerk to file one document. The clerk uses YOUR keys — so if
someone convinces the clerk to open the vault "just to check", the vault opens, because the check
used your authority, not the clerk's. The clerk was *confused* about whose authority it was acting
under.
:::

:::definition{#deputy-def term="The confused deputy" depth="standard"}
The **confused deputy** is a privileged program that performs an operation on an object chosen by a
less-privileged caller, while the kernel checks the *caller's* rights. If the caller can steer the
object choice (e.g. by passing a file name), it can make the privileged program access something the
caller itself could not. The fix is to never mix authorities: pass explicit **capabilities** for the
allowed objects, or run the helper in a domain that simply lacks the right (least privilege).
:::

:::viz{#deputy-viz spec="os-protection-and-security-deputy" mode="animate" depth="standard"}
:::

The animation shows the classic compiler example: the user calls `compile("myprog.c", "billing")`;
the compiler runs with the user's domain, opens the output file, and the kernel checks the *user's*
rights — so a tampered name can redirect a privileged write.

**Why it matters:** this one pattern explains why modern systems use capabilities, sandboxes and
least-privilege helpers. *Common mistake:* assuming "the program is trusted, so its file choices are
safe" — the program's choices are inputs, and must be constrained by *its* rights, not the caller's.

::::example{#ex-deputy-fix level="medium" title="Two fixes, one conclusion" depth="standard"}
A setuid-root mail helper writes to `/var/mail/$USER` where $USER comes from the caller. Name the
attack and the two standard fixes.

:::step{why="The caller can set $USER to a victim's name (or a path) and the root helper writes there — confused deputy."}
Attack: caller-controlled object name + caller's-authority check.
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
Nobody in an office needs the master key to the whole building. The mailroom clerk needs the mailroom
key only; the accountant, the accounts room only. If a keyring is stolen, the damage is exactly the
rooms that keyring opens — so give every person the smallest keyring that lets them work.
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
Unix gives every process three identity cards: the **real** id (who you actually are), the
**effective** id (whose rights are checked right now), and the **saved** id (a spare that lets a
privileged program toggle). A setuid-root program is a normal user whose effective card is swapped
for root's — temporarily.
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
The gatekeeper does not care what you claim — they check the invitation list (something you know),
the personal invitation card (something you have), or your face (something you are). A computer
authenticates the same three ways.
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
You never store the combination itself; you store a fingerprint of it that cannot be reversed. If
two users pick the same password, their fingerprints must still differ — so each gets a random
**salt** mixed in. And to make guessing slow, the fingerprint is computed thousands of times.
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
Burglars come in kinds: the one who dresses as staff (trojan), the one who hides in a delivered
parcel (virus), the one who walks in through a door left open (worm), and the one who smashes a
window (buffer overflow). Naming the kind tells you the defence.
:::

### The buffer overflow

:::definition{#buffer-def term="Buffer overflow" depth="standard"}
A **buffer overflow** happens when a program writes more bytes into a fixed-size buffer than it
holds. The extra bytes spill into whatever is next in memory — often a saved return address — and
can redirect the program to attacker-chosen code. The classic cause is unbounded copies like
`strcpy` into a stack buffer.
:::

:::viz{#buffer-viz spec="os-protection-and-security-buffer" mode="animate" depth="standard"}
:::

The animation writes the 8-character string `"security"` into `char buf[8]`: the 8 characters fill
`buf[0..7]`, and the terminating NUL — the 9th byte — lands one byte past the buffer. `snprintf(buf,
8, ...)` instead stores only `"securit"` (7 chars + NUL) and *returns 8*, telling the caller the
full length it would have needed — which the program can check (that is exactly what the C program
above prints).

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
A castle is not one wall: it has a moat, a gatehouse, guards, locked doors inside, and a plan to
rebuild if it falls. Each layer slows the attacker; the defenders win if any one layer holds.
:::

:::viz{#defense-viz spec="os-protection-and-security-defense" mode="animate" depth="standard"}
:::

The six layers of the animation: **verify at the source** (only trusted software, no unexpected
macros), **build safely** (bounds checks, memory-safe code), **harden at run time** (canaries, NX,
ASLR), **limit privilege** (small uid/capability sets — least privilege), **observe** (logs, alerts),
and **recover** (tested, separated backups). These map one-to-one onto the mechanisms of this
lesson: the access matrix and Unix ids limit privilege; NX/ASLR/canaries answer the buffer overflow;
source checks and monitoring answer malware.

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

No question in our bank with subject `os` and topic `os/files` (1991–2026) is about protection,
access matrices, ACLs, capabilities or security — this topic sits beyond the GATE syllabus, so this
lesson embeds no `:::pyq`. The nearest GATE questions test the same machinery where it appears in
syllabus topics: dual-mode and privileged instructions (the processes lesson), page-table protection
bits (the memory-management lessons) and file permission bits (the file-system lesson). If you are
revising for GATE, spend the time there; this lesson is for depth, interviews and the complete
course.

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
  deputy** shows why a privileged program must not use the caller's authority — pass capabilities or
  drop privilege (**least privilege**: only the rights needed, nothing more).
- Unix checks the **effective** uid (real = identity, saved = toggle); setuid binaries swap the
  effective id to the file's owner; `setuid()` from root is a permanent drop.
- **Authentication** factors: knowledge, possession, inherence (MFA = two). Store passwords as
  **salted slow hashes**; OTPs and passphrase entropy quantify guessability.
- **Attacks**: buffer overflow (bounded copies + canary/NX/ASLR), trojan / virus / worm / logic
  bomb / backdoor / rootkit — class decides defence. **Defence in depth**: source, build, run,
  privilege, observe, recover.
:::
