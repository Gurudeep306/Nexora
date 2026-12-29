---
id: consistency
subject: dbms
chapter: many-machines
title: One answer from many machines
order: 3
prerequisites: [sharding]
pyq_topics: []
est_minutes: 34
difficulty: core
scope: beyond
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every quorum was found by trying all groups, and every commit by playing the messages, in _checks/dbms/ch19_tricks.py."
  - "Gray, Notes on Data Base Operating Systems, 1978 (two-phase commit) https://doi.org/10.1007/3-540-08755-9_9; PostgreSQL documentation, PREPARE TRANSACTION https://www.postgresql.org/docs/current/sql-prepare-transaction.html"
  - "Gilbert and Lynch, Brewer's Conjecture and the Feasibility of Consistent, Available, Partition-Tolerant Web Services, 2002 https://doi.org/10.1145/564585.564601"
  - "DeCandia and others, Dynamo: Amazon's Highly Available Key-value Store, 2007 (quorums) https://doi.org/10.1145/1294261.1294281"
updated: "2026-12-29"
---

The seats stand on one machine and the payments on another. Zoya pays for a seat, and at this moment one of the two machines dies. Does Zoya have a ticket?

This lesson is **beyond the GATE syllabus**.

:::why{#why}
- **The problem:** One booking changes rows on two machines. Both changes must happen, or none.
- **The obvious way:** Commit on the first machine, then on the second.
- **Where it hurts:** The second one can die in between. A commit cannot be taken back.
- **The idea:** First ask everybody for a **promise**, and only then decide. For copies there is a similar idea: ask enough of them, and one must know the truth.
:::

:::terms{#terms}
- **Coordinator:** The machine that leads a transaction and announces its end.
- **Vote:** The promise of a machine: “I can commit, whatever happens.”
- **Prepared:** Voted yes, but the end is not known yet. All locks are kept.
- **Quorum:** The number of copies that must answer before we go on.
- **Network partition:** Machines that are alive but cannot reach each other.
:::

## Two commits are not one

:::machine{#fig-half spec="dbms-19-half" depth="quick"}
:::

- Whichever machine commits first, there is a moment with **half** a booking.
- Trying again later does not always help: the seat machine may have a good reason to say no.
- If both rows stood on one machine, a normal transaction would do. That is the best reason to choose the shard key well.

## Enough copies to be sure

Now one row with several copies. A write need not wait for all of them, if a read asks enough of them:

:::machine{#fig-quorum spec="dbms-19-quorum" depth="quick"}
:::

:::note{#rule-quorum title="Rule: n copies, w written, r read" depth="quick"}
A read meets the newest write:

$$r + w > n$$

Two writes meet each other:

$$2w > n$$

Each copy keeps a version number, and the highest one wins.
:::

- You tell three of your five friends that you have moved. Whoever asks three of the five meets one who knows.
- Who asks only two can meet the two who have not heard of it.

:::intuition{#picture title="Keep this picture" depth="quick"}
Two groups in one room. If together they are more than the people in the room, somebody must be in both groups. This one person carries the news.
:::

:::world{#world}
- **PostgreSQL:** has [PREPARE TRANSACTION](https://www.postgresql.org/docs/current/sql-prepare-transaction.html), the first phase as a command. A program must play the coordinator.
- **Dynamo:** Amazon described in [2007](https://doi.org/10.1145/1294261.1294281) a store in which each table chooses its own r and w.
- **Without a shared commit:** Many shops do the steps one after another, and give the money back if a later one fails. This is called a saga.
:::

## Will it commit?

**Picture it:** a wedding. The registrar asks both: will you? Only after two times yes the words are spoken that make it true. If one says no, nothing has happened. If the registrar faints between the two, everybody stands there and waits.

- **Phase 1:** the coordinator asks, and every machine votes. Before a yes, it writes “ready” into its log.
- **Phase 2:** only if **all** said yes, the coordinator writes “commit” into its log and tells everybody.

:::machine{#fig-commit spec="dbms-19-commit" depth="quick"}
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
A votes yes. B votes no, because the card was refused. What happens to A's change?


:::step{why="Not all said yes."}
The coordinator decides: abort.
:::

:::answer
**A undoes it.** It was only prepared, never committed.
:::

:::machine{#fig-x-no spec="dbms-19-ex-no" depth="quick"}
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

:::machine{#fig-x-late spec="dbms-19-ex-late" depth="quick"}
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

:::practice{id="nx-dbms-19-01-q03" view="row" title="Yes, and then silence" depth="quick"}
:::
:::practice{id="nx-dbms-19-01-q04" view="row" title="Messages for six machines" depth="quick"}
:::

## Which reads are stale? CAP

**Picture it:** two ticket offices share one seat by telephone. The line goes dead. Neither clerk knows what the other one does. So each must choose: sell, and perhaps sell twice, or send the customer away.

:::machine{#fig-cut spec="dbms-19-cut" depth="quick"}
:::

:::note{#rule-cap title="Rule: the CAP theorem" depth="quick"}
While the network is cut, a system cannot do both:

- give **every** asker an answer
- always give the **newest** value

As long as the network is whole, it can do both. The rule is about the bad days only.
:::

::::example{#ex-side level="medium" title="Three copies, and a cut" depth="quick"}
Three copies of a row, $w = 2$ and $r = 2$. The network is cut: copy 1 stands alone, copies 2 and 3 can talk. Who can still book?


:::step{why="Only one copy is there, and two are needed."}
On the side of copy 1: no reading, no writing.
:::

:::step{why="Two copies are there."}
On the side of copies 2 and 3: both work, and the answers are right.
:::

:::answer
**The larger side goes on, the smaller one refuses.** Nobody gets an old answer, but some get none.
:::
::::

**Spot it:** “eventual consistency”, “quorum”, “$R + W > N$”, “network partition”, “availability”.

:::trick{#trick-overlap title="Subtract n" depth="quick"}
$r + w - n$ is the least number of copies that are in both groups. One is enough.


- **Works when:** every copy has a version number and the reader takes the highest.
- **Fails when:** the result is 0 or less. Then there is no promise, though most reads may still be new.
- **Example:** $n = 5$, $r = w = 3$: at least 1.
:::

:::trick{#trick-worse title="What is worse: no answer, or an old one?" depth="quick"}
Ask this for each kind of data. Seats and money: refuse. Train times, reviews, likes: answer.


- **Works when:** one of the two is much worse than the other.
- **Fails when:** both are bad, as for medical records. Then show the old value, and say how old it is.
- **Example:** “1 seat left” on the search page may be old. At the moment of booking it may not.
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
**Fast, but perhaps stale.** Good for likes, bad for seats.
:::

:::machine{#fig-x-one-one spec="dbms-19-ex-one-one" depth="quick"}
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

:::machine{#fig-x-two-two spec="dbms-19-ex-two-two" depth="quick"}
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

:::practice{id="nx-dbms-19-03-q03" view="row" title="Seven copies" depth="quick"}
:::
:::practice{id="nx-dbms-19-03-q04" view="row" title="True about many machines" depth="quick"}
:::
:::practice{id="nx-dbms-19-03-q05" view="row" title="Which side goes on?" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- Two commits one after the other can leave half a booking.
- Two-phase commit: all vote yes, then “commit” in the coordinator's log.
- Whoever voted yes must wait for the decision, with all locks.
- $r + w > n$ makes a read meet the newest write.
- CAP: while the network is cut, answer or be right.
- Rows that change together belong on one machine.
:::

Next: when a table itself is not the best shape.
