---
id: hash-indexes
subject: dbms
chapter: indexing
title: Hash indexes
order: 9
prerequisites: [bplus-deletion]
pyq_topics: [db/indexing]
est_minutes: 30
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every number is worked out by _checks/dbms/ch10_lessons.py, ch10_tricks.py and ch10_practice.py."
  - "Static and extendible hashing checked against Silberschatz, Korth and Sudarshan, Database System Concepts, and Ramakrishnan and Gehrke, Database Management Systems; the operators a hash index supports against the PostgreSQL manual."
updated: "2026-12-26"
---


You know the booking number exactly. A tree still goes down level by level, and compares keys on each one. Could we **calculate** the place of the entry instead, and read only one block?

:::why{#why}
- **The problem:** With 40,00,000 bookings a tree reads three index blocks for one key.
- **The obvious way:** Use the booking number itself as the place in the file.
- **Where it hurts:** Most numbers are not in use, so most places would stay empty. And a name is no number at all.
- **The idea:** A **hash function** turns any key into a small number. That number is the bucket where the entry lives.
:::

:::terms{#terms}
- **Hash function:** A calculation from a key to a number, always the same for the same key. Example: key mod 4.
- **Bucket:** One block, or a short chain of blocks, for all entries with the same number.
- **Overflow block:** An extra block behind a full bucket.
- **Directory:** A table of pointers to the buckets, used when the number of buckets grows.
:::

## One calculation, one bucket

Four buckets, two entries in a block. The function is key mod 4.

:::machine{#fig-fixed spec="dbms-10-fixed" depth="quick"}
:::

- The place is calculated. No other bucket is touched.
- A full bucket gets an overflow block. Then a search may read two blocks, or more.
- Keys such as 4, 8, 12 all land in bucket 0. A good hash function spreads such keys.

## Buckets that split

With a fixed number of buckets, the chains get longer as the table grows. So let full buckets split, and keep a directory that says where each bucket is.

:::machine{#fig-directory spec="dbms-10-directory" depth="quick"}
:::

- The directory reads the **last bits** of the key. With one bit there are two entries, 0 and 1.
- Bucket 0 is too full with 4, 12 and 2. One bit more separates them: 00 and 10.
- Bucket 1 was not full. So it stays one bucket, and two entries of the directory point to it.

:::intuition{#picture title="Keep this picture" depth="quick"}
A cloakroom with numbered hooks. Your ticket number tells the hook directly, so nobody searches. But ask for “all coats that came between six and seven”: the numbers on the hooks say nothing about time, so somebody must look at every coat.
:::

:::world{#world}
- **PostgreSQL:** `CREATE INDEX … USING hash` helps only with `=`. The normal index is a B-tree, because it can do more.
- **Hash join:** Databases build a hash table in memory while a query runs, even if no hash index exists.
- **Programming languages:** The dictionary of Python and the `HashMap` of Java use the same idea in memory.
:::

## Hash or tree for this query?

**Picture it:** a dictionary, and a set of numbered boxes with one card for each word. For one word, the box is quicker. For all words from “rail” to “rain”, the dictionary has them side by side. The cards lie in many boxes.

:::machine{#fig-which spec="dbms-10-which" depth="quick"}
:::

:::note{#rule-which title="Rule: equal: hash, order: tree" depth="quick"}
| Question | Hash index | B⁺ tree |
|---|---|---|
| key = 26 | 1 bucket | one node on each level |
| key from 14 to 26 | all buckets | down once, then along |
| sorted by key | no help | the leaves are sorted |
| smallest key | all buckets | the first leaf |
:::

::::example{#ex-which level="medium" title="One booking number" depth="quick"}
The tree on 40,00,000 bookings has 3 levels. The hash index has no overflow blocks. How many blocks are read for one booking, with its record?


:::step{why="Tree: one node on each level, then the record."}
$3 + 1 = 4$
:::

:::step{why="Hash: one bucket, then the record."}
$1 + 1 = 2$
:::

:::answer
**4 against 2.** If the upper levels of the tree are in memory, the difference nearly disappears.
:::
::::

**Spot it:** “ordered indexing or hashing”, “outperform”, a condition with $=$ beside one with $\le$.

:::trick{#trick-equals-sign title="Look only at the comparison" depth="quick"}
$A = c$: hashing wins. $c_1 \le A \le c_2$, sorting, smallest or largest: the ordered index wins. The columns in the projection do not matter.


- **Works when:** the condition is on the key of the index.
- **Fails when:** the range holds only a few whole numbers that can be asked one by one, such as 5, 6, 7. Then hashing can also do it, with one question for each.
- **Example:** `pnr = 4107` hash, `day > '2027-01-15'` tree.
:::

::::example{#ex-which-chain view="row" level="easy" title="A bucket with a chain" adds="overflow blocks spoil the single access" depth="quick"}
Four buckets, 2 entries in a block. The keys 4, 8, 12, 16, 20 are inserted. How many blocks are read at most to find 20?


:::step{why="All five have rest 0."}
One bucket
:::

:::step{why="$5 / 2$ rounded up."}
A chain of 3 blocks
:::

:::answer
**3 blocks.** The other three buckets are empty: the function does not suit these keys.
:::


:::machine{#fig-ex-which-chain spec="dbms-10-ex-which-chain" depth="quick"}
:::
::::

::::example{#ex-which-range view="row" level="medium" title="A range in both indexes" adds="a hash scatters neighbours over the buckets" depth="quick"}
Ten keys, 4 buckets, one block each. All keys from 14 to 21 are wanted. How many blocks does each index read?


:::step{why="Hash: 14, 17 and 21 lie in different buckets, and 15 or 16 could be anywhere."}
All 4 buckets
:::

:::step{why="Tree with 3 levels: down to 14, then along."}
Only the leaves with hits
:::

:::answer
The hash index reads **everything**. With a million keys that means the whole index.
:::


:::machine{#fig-ex-which-range spec="dbms-10-ex-which-range" depth="quick"}
:::
::::

::::example{#ex-which-part view="row" level="gate" title="Half of the key is known" adds="a hash of two columns needs both of them" depth="quick"}
A hash index is built on the pair (train_no, day). A query asks for all bookings of one train, on any day. Does the index help?


:::step{why="The function needs both values."}
The day is missing
:::

:::step{why="One train is scattered over many buckets."}
All buckets
:::

:::answer
**No.** A B⁺ tree on (train_no, day) helps, because equal train numbers stand side by side there.
:::
::::

:::pyq{id="cse-2011-cs-39" view="row" title="One value or a range" tests="trick-equals-sign" depth="quick"}
:::
:::practice{id="nx-dbms-10-09-q01" view="row" title="Which queries can use a hash index?" depth="quick"}
:::
:::practice{id="nx-dbms-10-09-q02" view="row" title="A chain of blocks" depth="quick"}
:::

## When does the directory double?

**Picture it:** pupils are sent to rooms by the last digit of their number. One room is too full, so two digits divide it. The list at the entrance gets longer. The other pupils stay, and several lines of the list name their room.

:::machine{#fig-extendible spec="dbms-10-extendible" depth="quick"}
:::

:::note{#rule-depth title="Rule: compare local and global depth" depth="quick"}
$$\text{directory entries} = 2^{\,g} \qquad \text{entries for one bucket} = 2^{\,g - \ell}$$

$g$ is the **global depth**, the bits the directory reads. $\ell$ is the **local depth**, the bits that all keys of one bucket share for sure.

A full bucket with $\ell < g$ splits alone. With $\ell = g$ the directory doubles first.
:::

::::example{#ex-depth level="medium" title="Three keys that end alike" depth="quick"}
Two keys in a bucket. The directory reads 1 bit. The buckets hold (4, 12) and (7, 1). Insert 8.


:::step{why="8 ends with 0. The bucket is full, and $\ell = g = 1$."}
Double: 2 bits
:::

:::step{why="4, 12 and 8 all end with 00."}
Still together, double again
:::

:::step{why="With 3 bits: 100, 100 and 000."}
(4, 12) and (8)
:::

:::answer
The directory has **8 entries**, and four of them point to (7, 1).
:::
::::

**Spot it:** “global depth”, “local depth”, “the directory doubles”, “number of pointers to a bucket”.

:::trick{#trick-depths title="Two numbers decide everything" depth="quick"}
Write the local depth on the bucket and the global depth on the directory. Smaller: only the bucket splits. Equal: the directory doubles.


- **Works when:** a bucket overflows because of one new key.
- **Fails when:** all keys of the bucket share the next bit too. Then compare again and repeat.
- **Example:** $g = 5$, $\ell = 3$: $2^{2} = 4$ entries point to the bucket, and it can split twice before the directory doubles.
:::

::::example{#ex-depth-alone view="row" level="easy" title="Only the bucket splits" adds="a bucket with a smaller local depth splits alone" depth="quick"}
Two keys in a bucket. After 4, 7, 12, 1, 2 the directory reads 2 bits, and (7, 1) has the local depth 1. Insert 5.


:::step{why="5 ends with 01, so it goes to (7, 1)."}
Full
:::

:::step{why="$\ell = 1$ is smaller than $g = 2$."}
No doubling
:::

:::step{why="The second bit separates them."}
(1, 5) and (7)
:::

:::answer
The directory keeps its **4 entries**.
:::


:::machine{#fig-ex-depth-alone spec="dbms-10-ex-depth-alone" depth="quick"}
:::
::::

::::example{#ex-depth-same view="row" level="medium" title="Keys that share many bits" adds="equal endings force the directory to double again and again" depth="quick"}
Two keys in a bucket, 1 bit at the start. Insert 4, 20 and 12. How many entries has the directory?


:::step{why="In bits: 00100, 10100, 01100."}
The last three bits are the same
:::

:::step{why="The fourth bit is 0, 0 and 1."}
Now 12 is apart
:::

:::answer
$2^4 =$ **16 entries** for three keys. This is the weak point of the method.
:::


:::machine{#fig-ex-depth-same spec="dbms-10-ex-depth-same" depth="quick"}
:::
::::

::::example{#ex-depth-count view="row" level="gate" title="Count the pointers" adds="the pointers of all buckets fill the directory" depth="quick"}
A directory has the global depth 3. Four buckets have the local depths 1, 2, 3 and 3. Is that possible?


:::step{why="Pointers to each bucket: $2^{3-1}, 2^{3-2}, 2^0, 2^0$."}
4, 2, 1, 1
:::

:::step{why="Together."}
8
:::

:::step{why="The directory has $2^3$ entries."}
8
:::

:::answer
**Yes.** The sum must always be exactly $2^g$.
:::
::::

:::practice{id="nx-dbms-10-09-q03" view="row" title="Pointers to one bucket" depth="quick"}
:::
:::practice{id="nx-dbms-10-09-q04" view="row" title="Split or double?" depth="quick"}
:::
:::practice{id="nx-dbms-10-09-q05" view="row" title="The size of the directory" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- A hash function calculates the bucket: about one access for $=$.
- A hash index has no order. Ranges and sorting need a tree.
- Fixed buckets grow chains of overflow blocks.
- Extendible hashing: only the full bucket splits, and the directory reads more bits.
- The directory doubles only when local and global depth are equal.
:::

Next: what a whole query costs, with and without these indexes.
