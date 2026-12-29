---
id: replication
subject: dbms
chapter: many-machines
title: Copies on other machines
order: 1
prerequisites: [write-ahead-log]
pyq_topics: []
est_minutes: 30
difficulty: core
scope: beyond
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every booking that is lost or old was found by playing the messages one after another in _checks/dbms/_lib_beyond.py."
  - "PostgreSQL documentation: Log-Shipping Standby Servers https://www.postgresql.org/docs/current/warm-standby.html and Continuous Archiving and Point-in-Time Recovery https://www.postgresql.org/docs/current/continuous-archiving.html"
  - "Kleppmann, Designing Data-Intensive Applications (replication); Ongaro and Ousterhout, In Search of an Understandable Consensus Algorithm, 2014 https://raft.github.io/raft.pdf"
updated: "2026-12-29"
---

You book a seat. The page says “booked”. You open “My bookings”, and it is empty. You reload, and there it is. Nothing was broken. You were asking another machine.

This chapter is **beyond the GATE syllabus**. Every large website works like this.

:::why{#why}
- **The problem:** One machine has one power cable. If it stops, nobody can book a ticket.
- **The obvious way:** Copy the database to a second machine every night.
- **Where it hurts:** At noon the copy lacks half a day of bookings. And copying a large table all day long is too much work.
- **The idea:** The database already writes down every change, in its **log**. Send this log to the other machine, and let it repeat each entry.
:::

:::terms{#terms}
- **Leader:** The one machine that takes changes. Also called primary.
- **Follower:** A machine that repeats the log of the leader and answers questions. Also called replica or standby.
- **Lag:** How far a follower is behind, in ms or in bytes of the log.
- **Synchronous:** The leader waits for a follower before it says “done”.
- **Failover:** A follower becomes the new leader.
:::

## The log is sent

After a crash, a database reads its log and repeats the changes. A follower does the same, but it never stops.

:::machine{#fig-log spec="dbms-19-log" depth="quick"}
:::

- Only **one** machine takes changes. So there is only one order of changes, and all copies repeat the same one.
- The followers can answer questions. Ten followers can answer about ten times as many.
- Writing does **not** get faster: every machine still has to make every change.

## A copy is not a backup

What if somebody deletes the wrong rows? See what the follower does, then choose the backup:

:::machine{#fig-wipe spec="dbms-19-wipe" depth="quick"}
:::

- A **follower** helps when a machine breaks.
- A **backup** with the log since then helps when a person or a program makes a mistake. The log is repeated up to a moment that you choose.
- You need both.

:::intuition{#picture title="Keep this picture" depth="quick"}
The leader dictates, and the followers write along. Each has the same text, and each is a few words behind. If the leader says something wrong, everybody writes it down.
:::

:::world{#world}
- **PostgreSQL:** This is called [streaming replication](https://www.postgresql.org/docs/current/warm-standby.html). The view `pg_stat_replication` shows how far each follower is behind.
- **Who leads now?** Machines agree on that by a vote. [Raft](https://raft.github.io/raft.pdf) is the best known method.
- **A copy far away:** A follower in another city survives a fire. But its lag is longer.
- **Backups:** PostgreSQL can go back to [any moment](https://www.postgresql.org/docs/current/continuous-archiving.html) for which the log was kept.
:::

## Which reads are old?

**Picture it:** a train is late. The station master knows it at once. The board on platform 9 changes a little later. Whoever looks at the board in between is told something that was true a moment ago.

:::machine{#fig-lag spec="dbms-19-lag" depth="quick"}
:::

:::note{#rule-lag title="Rule: when is a read of a follower old?" depth="quick"}
$$\text{time since the change} < \text{lag of this follower}$$

The answer is not nonsense. It is what was true a moment ago. And it carries no warning.
:::

::::example{#ex-page level="medium" title="From page to page" depth="quick"}
Asha books. After 50 ms the page “My bookings” opens and asks follower 1, with a lag of 20 ms. She reloads after 30 ms more, and now follower 2 answers. Its lag is 100 ms. What does she see?


:::step{why="50 is more than 20."}
First page: the booking is there.
:::

:::step{why="50 + 30 = 80, and that is less than 100."}
Second page: the booking is gone.
:::

:::answer
**It appears, and then it is gone.** Time seems to run backwards. A program prevents this by sending all reads of one user to the same follower.
:::
::::

**Spot it:** “replication lag”, “read your own writes”, “eventual consistency”, “read replica”.

:::trick{#trick-own title="Has this user just written?" depth="quick"}
Send the reads of someone who has just written to the leader. All other reads may go to a follower.


- **Works when:** only the writer would notice the difference.
- **Fails when:** a decision hangs on the read, such as “is this seat free?”. That must be asked on the leader, by whoever it is.
- **Example:** after booking, one minute from the leader, then from a follower.
:::

::::example{#ex-own view="row" level="easy" title="Where is my booking?" adds="compare the moment of the read with the lag" depth="quick"}
The followers are 30 and 90 ms behind. Follower 2 is read 50 ms after the booking. What does it answer?


:::step{why="50 is less than 90."}
Its log has not arrived.
:::

:::answer
**Nothing: an old answer.** Follower 1 would have had it.
:::

:::machine{#fig-x-own spec="dbms-19-ex-own" depth="quick"}
:::
::::

::::example{#ex-near view="row" level="medium" title="Both followers are quick" adds="when no read can be old" depth="quick"}
The lags are 10 and 40 ms. No page opens sooner than 60 ms after a booking. Can a passenger miss the own booking?


:::step{why="60 is more than both lags."}
Each follower has the entry by then.
:::

:::answer
**No, as long as the lag stays that small.** But a long report on a follower can make it grow to minutes. So a program must not count on it.
:::

:::machine{#fig-x-near spec="dbms-19-ex-near" depth="quick"}
:::
::::

::::example{#ex-bytes view="row" level="gate" title="A follower that catches up" adds="lag as an amount of log" depth="quick"}
A follower was switched off for 10 minutes. The leader writes 2 MB of log each second, and the follower repeats 10 MB each second. How long until it is level again?


:::step{why="This was written while it was off."}
$600 \cdot 2 = 1200$ MB are missing
:::

:::step{why="While it repeats, new log arrives."}
It gains $10 - 2 = 8$ MB each second.
:::

:::answer
$1200 / 8 = 150$ seconds.
:::
::::

:::practice{id="nx-dbms-19-01-q01" view="row" title="Three reads after a booking" depth="quick"}
:::
:::practice{id="nx-dbms-19-01-q02" view="row" title="After the repair" depth="quick"}
:::

## What if the leader dies?

**Picture it:** you hand in a form. The clerk can say “accepted” at once, or only after a colleague has filed a copy. The first one is faster. But if the office burns down tonight, only the second “accepted” is worth something.

:::machine{#fig-failover spec="dbms-19-failover" depth="quick"}
:::

:::note{#rule-failover title="Rule: how long to wait, and what is safe" depth="quick"}
The leader waits for …

- **nobody:** no extra time. If the leader dies, the last confirmed bookings may be lost.
- **one follower:** there and back to the quickest. No confirmed booking is lost, and one follower may break.
- **all:** there and back to the slowest. Nothing is lost, but one broken follower stops everything.

The follower with the most log becomes the new leader.
:::

::::example{#ex-choice level="medium" title="A leader in Delhi" depth="quick"}
A message to the follower in the same building takes 1 ms, to the one in Mumbai 12 ms. A commit takes 5 ms without waiting. How long does it take in each of the three ways?


:::step{why="Nobody is waited for."}
5 ms
:::

:::step{why="There and back to the quickest."}
$5 + 2 = 7$ ms
:::

:::step{why="There and back to the slowest."}
$5 + 24 = 29$ ms
:::

:::answer
**5, 7 and 29 ms.** For 2 ms more, a broken leader costs no confirmed booking. But if the whole building burns, only the last way helps.
:::
::::

**Spot it:** “synchronous”, “asynchronous”, “failover”, “acknowledged write is lost”, “RPO”.

:::trick{#trick-told title="Compare two moments" depth="quick"}
A confirmed booking is lost if “told” comes **before** the crash and “arrived” comes **after** it.


- **Works when:** you know when each entry reached the new leader.
- **Fails when:** the old leader comes back with its disk whole. Then the rows can still be found there, but the seat may have been sold again.
- **Example:** told at 40 ms, crash at 50, arrival at 65: lost.
:::

:::trick{#trick-two-leaders title="Never two leaders" depth="quick"}
Before a follower takes over, the old leader must be cut off for sure. “It does not answer” is not enough.


- **Works when:** more than half of the machines must agree on a new leader. Two halves cannot both have more than half.
- **Fails when:** there are only two machines. Neither is more than half after a cut.
- **Example:** 3 machines: 2 agree and go on. The third one alone must stop.
:::

::::example{#ex-none view="row" level="easy" title="Told too early" adds="the entries that were on their way" depth="quick"}
Bookings are written at 0, 20 and 40 ms and confirmed at once. The way to the followers takes 25 and 30 ms. The leader dies at 50 ms. What is lost?


:::step{why="0 + 25, 20 + 25 and 40 + 25"}
They arrive at 25, 45 and 65 ms at follower 1.
:::

:::answer
**The third booking, 4116.** It was confirmed at 40 ms and was still on its way.
:::

:::machine{#fig-x-none spec="dbms-19-ex-none" depth="quick"}
:::
::::

::::example{#ex-all view="row" level="medium" title="Waiting for both" adds="a booking that is safe, but was not confirmed" depth="quick"}
The ways take 10 and 45 ms, and the leader waits for both. Bookings at 0, 40 and 80 ms, crash at 100 ms. Which are confirmed, and which survive?


:::step{why="There and back to the slower one takes 90 ms."}
Only 4114 is confirmed, at 90 ms.
:::

:::step{why="Follower 1 got them at 10, 50 and 90 ms."}
All three are on follower 1.
:::

:::answer
**One is confirmed, three survive.** The other two passengers do not know that they have a seat. Before trying again, a program must look first.
:::

:::machine{#fig-x-all spec="dbms-19-ex-all" depth="quick"}
:::
::::

::::example{#ex-third view="row" level="gate" title="How often is it all down?" adds="more copies, and what they do for each way of waiting" depth="quick"}
Each of three machines is down 1% of the time, independently of the others. How often do bookings stop, if the leader waits for (a) any one follower, (b) both? The leader is replaced at once.


:::step{why="(a) Two of three machines are needed. So two or three are down."}
$3 \cdot 0.01^2 \cdot 0.99 + 0.01^3 \approx 0.0003$
:::

:::step{why="(b) All three are needed."}
$1 - 0.99^3 \approx 0.0297$
:::

:::answer
**0.03% against 2.97%.** Waiting for all makes three machines worse than one alone.
:::
::::

:::practice{id="nx-dbms-19-01-q03" view="row" title="Confirmed, and lost" depth="quick"}
:::
:::practice{id="nx-dbms-19-01-q04" view="row" title="How long does a commit take?" depth="quick"}
:::
:::practice{id="nx-dbms-19-01-q05" view="row" title="True about copies" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- The leader takes all changes and sends its log. Followers repeat it.
- More followers answer more questions. Writing gets no faster.
- A read is old if it comes sooner than the lag.
- Wait for one follower: no confirmed booking is lost, and one may break.
- A follower repeats a wrong DELETE. You need backups as well.
:::

Next: the table is too large for one machine, so it must be cut.
