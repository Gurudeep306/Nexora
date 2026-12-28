---
id: distributed
subject: dbms
chapter: beyond-relational
title: "Many machines: partitions, copies, commit"
order: 1
prerequisites: []
pyq_topics: []
est_minutes: 45
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every number of moved keys and every quorum is counted by trying all cases in _checks/dbms/_lib_beyond.py."
  - "The ideas checked against Kleppmann, Designing Data-Intensive Applications (partitioning, replication, consistency), and Silberschatz, Korth and Sudarshan, Database System Concepts (distributed transactions, two-phase commit)."
updated: "2026-12-26"
---

The chess club has one notebook with all games. It is full, and only one person can write in it at a time. So the club buys a second notebook. Now there are two questions that nobody ever had to ask before.

This lesson goes **beyond the GATE syllabus**. It is asked in interviews, and every large website works like this.

:::why{#why}
- **The problem:** One server has one disk, one memory and one power cable. Some day it is full, too slow, or broken.
- **The obvious way:** Buy a larger server. That works for a while. Then the next size costs ten times as much, or does not exist.
- **Where it hurts:** With many small machines there is room for everything. But which one has the row? What if one of them breaks in the middle of a transfer?
- **The idea:** **Cut** the data into parts for more room, **copy** each part for safety, and agree on fixed rules for finding, for committing and for reading.
:::

:::terms{#terms}
- **Partition (shard):** One part of a table, kept on one machine.
- **Replica:** A copy of the same rows on another machine.
- **Coordinator:** The machine that leads a transaction and announces its end.
- **Vote:** The promise of a machine: “I can commit, whatever happens.”
- **Quorum:** The number of copies that must answer before we go on.
:::

## Cut it, or copy it

Two machines can help in two different ways. They solve different problems.

:::machine{#fig-split spec="dbms-15-split" depth="quick"}
:::

- **Partitioning** gives room and speed. If a machine breaks, its part is gone.
- **Replication** gives safety, and more machines that can answer. But each change must reach all copies.
- Large systems do **both**: ten parts, and three copies of each.

## Which rule finds the row?

A rule must name the machine from the key alone, without asking anybody. Three rules, each one an answer to the trouble of the last:

1. **Ranges:** each machine has a stretch of keys. *Trouble:* if all new keys are large, one machine does all the work.
2. **The rest of a division:** key mod number of machines. Even work. *Trouble:* one machine more, and nearly all keys must move.
3. **A circle:** machines and keys get places on a circle, and a key belongs to the next machine clockwise.

:::machine{#fig-circle spec="dbms-15-circle" depth="quick"}
:::

:::intuition{#picture title="Keep this picture" depth="quick"}
Watchmen stand around a round city wall. Each guards the wall from the last watchman up to his own place. One more watchman takes over a piece from **one** neighbour. All others stay where they are.
:::

:::world{#world}
- **Your messages:** Large chat services keep your data on a machine chosen from your number, with copies in other buildings.
- **Cassandra and DynamoDB:** They place rows by a hash on a circle.
- **A payment between two banks:** It must end on both sides or on neither, although no machine is shared.
:::

## On which machine is this row?

**Picture it:** three shelves for the letters of a town. Sorted by name, a whole family lies on one shelf. Thrown by the last digit of the house number, every shelf is equally full, but the family is scattered.

- A question for **one key** goes to one machine, with each rule.
- A question for a **range** is cheap with ranges, and goes to everybody with a hash.

:::machine{#fig-place spec="dbms-15-place" depth="quick"}
:::

:::note{#rule-move title="Rule: how many keys move when machine m + 1 comes" depth="quick"}
$$\text{rest of a division: } \frac{m}{m+1} \text{ of all keys}$$

$$\text{circle: about } \frac{1}{m+1} \text{ of all keys}$$

The second number is an average over many places on the circle.
:::

::::example{#ex-move level="medium" title="From three to four" depth="quick"}
The keys 1 to 12 are placed by key mod 3. Then a fourth machine comes, and the rule becomes key mod 4. How many keys must move?


:::step{why="A key stays only when both rests are equal."}
1: rests 1 and 1. 2: rests 2 and 2. 12: rests 0 and 0.
:::

:::step{why="All others change, 5 for example: rest 2, then rest 1."}
$12 - 3 = 9$
:::

:::answer
**9 of 12 keys**, exactly $\tfrac34$. On a circle about 3 would move.
:::
::::

**Spot it:** “shard”, “partition key”, “hot spot”, “a node is added”, “consistent hashing”.

:::trick{#trick-stay title="Count what stays" depth="quick"}
Going from $m$ to $m + 1$ machines with key mod $m$, only one key in $m + 1$ stays.


- **Works when:** there are many keys, evenly spread, and **one** machine is added.
- **Fails when:** the number of machines is doubled. Then half of the keys stay.
- **Example:** from 4 to 5: a fifth stays, 80% move.
:::

:::trick{#trick-neighbours title="Are neighbours asked for together?" depth="quick"}
A range in the question, such as “all of March”: choose ranges. Only single keys: choose a hash.


- **Works when:** the reads decide.
- **Fails when:** new keys are always the largest, like dates. With ranges, one machine gets every write.
- **Example:** users by id: hash. A price list from A to Z: ranges.
:::

::::example{#ex-hot view="row" level="easy" title="All writes on one machine" adds="ranges and growing keys make a hot spot" depth="quick"}
Order numbers count upwards. M1 has the orders up to 40, M2 up to 80, M3 the rest. The orders 101 to 106 arrive. What does each machine do?


:::step{why="All six are above 80."}
M3 writes all of them.
:::

:::answer
**M3 does everything**, M1 and M2 do nothing. More machines would not help here.
:::

:::machine{#fig-x-hot spec="dbms-15-ex-hot" depth="quick"}
:::
::::

::::example{#ex-mod view="row" level="medium" title="Everybody packs" adds="a small set can even move completely" depth="quick"}
The keys 10 to 17 stand on 4 machines by key mod 4. A fifth machine comes. Which keys may stay?


:::step{why="Equal rests by 4 and by 5 come only at 0 to 3, 20 to 23, 40 to 43 and so on."}
None of 10 to 17 is among them.
:::

:::answer
**None: 8 of 8 move.** Over many keys it is $\tfrac45$.
:::

:::machine{#fig-x-mod spec="dbms-15-ex-mod" depth="quick"}
:::
::::

::::example{#ex-ring view="row" level="gate" title="A new place on the circle" adds="only the stretch before the new machine moves" depth="quick"}
M1 stands at 20, M2 at 55, M3 at 85. The keys are at 5, 14, 28, 37, 49, 62, 74 and 93. M4 joins at 70. Which keys move, and from where?


:::step{why="M4 takes the stretch after 55 up to 70."}
Only 62 lies there.
:::

:::step{why="Before, the next machine after 62 was the one at 85."}
It comes from M3.
:::

:::answer
**One key, 62, from M3.** The other seven stay.
:::
::::

:::practice{id="nx-dbms-15-01-q01" view="row" title="Twenty keys, one machine more" depth="quick"}
:::
:::practice{id="nx-dbms-15-01-q02" view="row" title="A machine on the circle breaks" depth="quick"}
:::

## Will it commit?

**Picture it:** a wedding. The registrar asks both: will you? Only after two times yes the words are spoken that make it true. If one says no, nothing has happened. If the registrar faints between the two, everybody stands there and waits.

- **Phase 1:** the coordinator asks, and every machine votes. Before a yes, it writes “ready” into its log.
- **Phase 2:** only if **all** said yes, the coordinator writes “commit” into its log and tells everybody.

:::machine{#fig-commit spec="dbms-15-commit" depth="quick"}
:::

:::note{#rule-commit title="Rule: two-phase commit" depth="quick"}
The transaction commits exactly when **every** vote is yes and the coordinator has written “commit” into its log. In every other case it aborts.

A machine that said yes may no longer decide alone. For $n$ machines and a commit, $4n$ messages are sent.
:::

::::example{#ex-logged level="medium" title="The coordinator dies later" depth="quick"}
A, B and D have voted yes. The coordinator writes “commit” into its log and dies before it can tell anybody. How does the transaction end?


:::step{why="They promised, and they have heard nothing."}
A, B and D wait and keep their locks.
:::

:::step{why="The log is on the disk, so it is still there."}
The coordinator wakes up and finds “commit”.
:::

:::step{why="What is in the log has been decided."}
It sends “commit” to all three.
:::

:::answer
**It commits**, but only after the coordinator is back. This waiting is the weak point of the method.
:::
::::

**Spot it:** “prepare”, “vote”, “coordinator failure”, “blocking protocol”, “in-doubt transaction”.

:::trick{#trick-last-line title="Read its last line in the log" depth="quick"}
A machine wakes up. Nothing about the transaction: it aborts alone. “Ready”: it must ask. “Commit” or “abort”: do that.


- **Works when:** the machine is one of those that **vote**.
- **Fails when:** it is the coordinator. Without a decision in its log it need not ask: it decides to abort.
- **Example:** B finds “ready” and asks. The answer is commit, so it commits.
:::

:::trick{#trick-four title="Four messages for each machine" depth="quick"}
Question, vote, decision, done: $4n$ messages for $n$ machines beside the coordinator.


- **Works when:** everybody votes yes and nothing is lost.
- **Fails when:** a machine votes no. It knows the end already and need not be told.
- **Example:** 5 machines: 20 messages.
:::

::::example{#ex-no view="row" level="easy" title="One machine says no" adds="a single no ends it for all" depth="quick"}
A votes yes. B votes no, because the account does not exist. What happens to A's change?


:::step{why="Not all said yes."}
The coordinator decides: abort.
:::

:::answer
**A undoes it.** It was only prepared, never committed.
:::

:::machine{#fig-x-no spec="dbms-15-ex-no" depth="quick"}
:::
::::

::::example{#ex-late view="row" level="medium" title="Asleep when the decision came" adds="a machine that said yes finishes later, from its log" depth="quick"}
B votes yes and then loses power. The others commit. What must B do when it is back?


:::step{why="Its last line is “ready”."}
It may not undo and not commit alone. It asks.
:::

:::step{why="The coordinator has “commit” in its log."}
The answer is: commit.
:::

:::answer
**B commits too**, perhaps hours later.
:::

:::machine{#fig-x-late spec="dbms-15-ex-late" depth="quick"}
:::
::::

::::example{#ex-knows view="row" level="gate" title="One of them knows" adds="without the coordinator, another machine can help" depth="quick"}
All voted yes. The coordinator told A “commit” and then died, before it reached B. Must B wait?


:::step{why="A has heard the decision, so it cannot be changed any more."}
B asks A, and A says: commit.
:::

:::answer
**No, B may commit.** It is stuck only if **nobody** alive knows the decision.
:::
::::

:::practice{id="nx-dbms-15-01-q03" view="row" title="Yes, and then silence" depth="quick"}
:::
:::practice{id="nx-dbms-15-01-q04" view="row" title="Messages for six machines" depth="quick"}
:::

## Which reads are stale?

**Picture it:** you move, and tell three of your five friends. Somebody asks two of the five for your address. Perhaps both are the ones who do not know yet. If they ask **three**, one of them must know.

:::machine{#fig-quorum spec="dbms-15-quorum" depth="quick"}
:::

:::note{#rule-quorum title="Rule: n copies, w written, r read" depth="quick"}
$$r + w > n: \text{ a read meets the newest write}$$

$$2w > n: \text{ two writes meet each other}$$

Each copy keeps a version number, and the highest one wins.
:::

But what if the cable between the copies is cut? Then a machine can answer with what it has, or refuse:

:::machine{#fig-cut spec="dbms-15-cut" depth="quick"}
:::

This is the **CAP theorem**: while the network is cut, a system cannot give every asker an answer **and** always the newest value.

::::example{#ex-quorum level="medium" title="Two written, three read" depth="quick"}
There are $n = 5$ copies. A write waits for 2 of them, a read asks 3. Can a read miss the last write?


:::step{why="The two groups can stand side by side."}
$2 + 3 = 5$, and that is not **more** than 5.
:::

:::step{why="Copies 1 and 2 are new, copies 3, 4 and 5 are asked."}
No copy is in both groups.
:::

:::answer
**Yes, it can.** With $r = 4$ it could not: $2 + 4 > 5$.
:::
::::

**Spot it:** “eventual consistency”, “quorum”, “$R + W > N$”, “network partition”.

:::trick{#trick-overlap title="Subtract n" depth="quick"}
$r + w - n$ is the least number of copies that are in both groups. One is enough.


- **Works when:** every copy has a version number and the reader takes the highest.
- **Fails when:** the result is 0 or less. Then there is no promise, though most reads may still be new.
- **Example:** $n = 5$, $r = w = 3$: at least 1.
:::

::::example{#ex-one-one view="row" level="easy" title="Fast, and perhaps old" adds="the fastest choice gives no promise" depth="quick"}
Three copies, one written, one read. What is won and what is lost?


:::step{why="Only one machine is waited for."}
Both are as fast as possible, and bear two broken machines.
:::

:::step{why="1 + 1 is not more than 3."}
A read can miss the last write.
:::

:::answer
**Fast, but perhaps stale.** Good for likes, bad for a bank balance.
:::

:::machine{#fig-x-one-one spec="dbms-15-ex-one-one" depth="quick"}
:::
::::

::::example{#ex-two-two view="row" level="medium" title="Two and two of three" adds="the usual choice bears one broken machine" depth="quick"}
Three copies, two written, two read. How many machines may be down?


:::step{why="2 + 2 is more than 3."}
A read always meets the last write.
:::

:::step{why="Two of three must answer."}
$3 - 2 = 1$
:::

:::answer
**One**, for reading and for writing.
:::

:::machine{#fig-x-two-two spec="dbms-15-ex-two-two" depth="quick"}
:::
::::

::::example{#ex-cheapest view="row" level="gate" title="Mostly reading" adds="the smallest r under two conditions" depth="quick"}
Five copies. Reads must always see the last write, and writing must still work with one machine down. What is the smallest $r$?


:::step{why="One of five may be missing."}
$w \le 4$
:::

:::step{why="r + w must be more than 5."}
$r \ge 6 - 4 = 2$
:::

:::answer
$r = 2$, $w = 4$. With $w = 5$ one copy would do for reading, but a single broken machine would stop every write.
:::
::::

:::practice{id="nx-dbms-15-01-q05" view="row" title="Seven copies" depth="quick"}
:::
:::practice{id="nx-dbms-15-01-q06" view="row" title="True about many machines" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- Cut for room, copy for safety. Large systems do both.
- Ranges keep neighbours together, a hash spreads the work.
- key mod m moves nearly everything when a machine comes, a circle only one stretch.
- Two-phase commit: all vote yes, then “commit” in the coordinator's log.
- Whoever voted yes must wait for the decision.
- $r + w > n$ makes a read meet the newest write.
- While the network is cut: answer, or be right.
:::

Next: when the table itself is not the best shape.
