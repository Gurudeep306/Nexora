---
id: file-allocation
subject: os
chapter: files-disks-io
title: "File allocation: contiguous, linked, indexed and inodes"
order: 2
prerequisites: [file-systems]
pyq_topics: [os/files]
est_minutes: 90
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and animations; every number is computed by content/gate-notes/_checks/os/oslib_c7_02.py and re-checked in ch7_l02_file-allocation.py (POSIX program compiled with gcc there)."
  - "Silberschatz, Galvin, Gagne, Operating System Concepts, 10th ed., ch. 13 (file-system interface), ch. 14 (implementation: 14.4 allocation methods, 14.5 free-space management) and ch. 10 (mass storage: disk blocks)."
  - "Tanenbaum, Bos, Modern Operating Systems, 4th ed., ch. 4 sec. 4.3 (allocating files to blocks: contiguous, linked, i-nodes, FAT; free space; block size trade-off)."
  - "Stallings, Operating Systems: Internals and Design Principles, 9th ed., ch. 12 (file management: contiguous, chained and indexed allocation; free-space management; the Unix inode)."
  - "Arpaci-Dusseau, Operating Systems: Three Easy Pieces, ch. 40 (file system implementation: data region, inode, multi-level index, free-space management)."
  - "Hailperin, Operating Systems and Middleware, ch. 9 (file systems: allocation methods and free-space management)."
  - "POSIX / Linux man pages (stat, inode) and xv6 (MIT) for the exact on-disk behaviour shown in the C program."
  - "PYQs from src/gate/questions.json (14 ids in the GATE radar); keys re-derived in ch7_l02_file-allocation.py."
updated: "2026-12-03"
---

You write a story into a big notebook that you share with others. Every page has a number. Your first chapter fills pages 3 and 4. When you want to go on, page 5 already belongs to somebody else. What now?

You can move the whole story to a place with more room. You can write at the bottom of page 4: "continued on page 9". Or you can put a small list in front: "my pages are 3, 4, 9, 12". A file system has the same three ways, and nothing more is needed for this lesson.

:::why{#why-allocation}
- **The problem:** a file needs several blocks. Which ones do we take, and how do we find them again?
- **The obvious way:** all in a row. Then the start and the length are enough. But a file that grows bumps into its neighbour.
- **The next idea:** each block says where the next one is. Any free block will do. But to reach the end, you must go through all blocks before it.
- **The idea that stayed:** a list of all blocks in one place, an **index**. Unix makes this list so that small files are quick and huge ones still possible.
:::

:::viz{#story-notebook-viz spec="os-story-notebook" mode="animate"}
:::

:::terms{#terms-allocation}
- **Block:** the unit in which the disk is read and written, often 4 KB.
- **Contiguous:** all blocks in a row.
- **Linked:** each block names the next one.
- **FAT:** all these "next" notes together in one table.
- **Index block:** a block that contains only block numbers.
- **Direct pointer:** a block number in the inode itself.
- **Indirect pointer:** the number of a block that contains more block numbers.
:::

:::world{#world-allocation}
- **USB sticks and camera cards** mostly use FAT32 or exFAT, which are linked schemes with a table.
- **Linux** (ext2, ext3) uses the inode with direct and indirect pointers from this lesson. Its successor ext4 notes whole runs of blocks.
- **"Defragmenting"** an old hard disk meant moving the blocks of each file next to each other again.
- **A DVD** is written once and never grows. So its files can simply lie in one piece.
:::

GATE likes this lesson for its numbers: the largest file, the disk accesses to reach a block, the cost of inserting in the middle. If you see the picture, each one is a short multiplication.

## Where this fits

- **You can already:** follow a name to the inode, the record of the file ([file systems](lesson:file-systems)). One field was still open: *where* are the blocks?
- **What you get here:** three ways to fill in this field, and how the system knows which blocks are free.
- **What comes next:** the blocks have been chosen. Now the disk arm has to go to them, in a clever order.

## From the FCB to the blocks: the allocation problem

The disk is one long row of numbered blocks. A file of $S$ bytes needs $\lceil S / B \rceil$ of them, if a block has $B$ bytes. Example: 10,000 bytes with blocks of 4096 bytes need 3 blocks, and the third is not full.

To **allocate** means: choose these blocks, and write down in the record of the file where they are.

:::definition{#alloc-problem term="Blocks and allocation" depth="standard"}
The disk is divided into fixed-size **blocks**, numbered $0, 1, 2, \dots$. A file is stored in some set
of blocks. **Allocation** is the scheme that decides which blocks a file gets and where the file system
records that choice:

- the **directory entry** stores the file's name and its inode number;
- the **inode (FCB)** stores, among other things, the file's size and its **block pointers** (or a
  pointer to them);
- the **free-space structure** remembers which blocks are not used by anyone.

Every allocation scheme answers three questions: how do I find the file's k-th block? how much space is
wasted? and how expensive is it to change the file (say, insert a block in the middle)?
:::

:::note{#alloc-gate title="Why this matters in GATE" depth="quick"}
Every numeric question in this lesson is one of those three questions turned into arithmetic.
**Common mistake:** counting the inode/FCB read as a disk access when the question says the FCB is
already in memory — read the question's assumptions before counting.
:::

## Blocks, block size and fragmentation

How large should a block be? Think of moving house with boxes of one size. With large boxes you walk less often, but a single lamp takes up a whole box. With small boxes nothing is wasted, but you walk all day.

:::definition{#block-size term="Block size and its trade-off" depth="standard"}
The **block size** $B$ is chosen when the disk is formatted.

- **Large blocks:** fewer blocks per file, fewer pointers, more data per disk access. So better **throughput**.
- **Small blocks:** less waste. A file takes whole blocks, so on average half a block per file is lost (**internal fragmentation**).

GATE 2003 puts it like this: larger blocks give better throughput but poorer use of the space.
:::

:::definition{#frag-def term="Internal vs external fragmentation" depth="standard"}
- **Internal fragmentation**: wasted space *inside* the blocks a file already owns — the unused tail of
  its last block, and (in linked allocation) the pointer stored in every block. A file of 1000 bytes in
  512-byte blocks wastes 24 bytes: it occupies 2 blocks = 1024 bytes.
- **External fragmentation**: free space that exists but is scattered in pieces too small to hold a
  file that needs one contiguous run. It happens only with schemes that need contiguous runs.
:::

::::example{#ex-block-1 level="easy" title="Block size trade-off" depth="quick"}
A file system uses fixed-size blocks. What happens to disk throughput and disk space utilisation when
the block size is made larger?

:::step{why="More bytes move per disk read, and there are fewer blocks to address — metadata shrinks."}
Throughput improves: each read transfers more data and there are fewer, larger transfers.
:::

:::step{why="Files occupy whole blocks, so the unused tail of the last block grows on average with block size."}
Space utilisation worsens: internal fragmentation per file grows.
:::

:::answer
Better throughput, poorer space utilisation (option A of GATE 2003). The block size is a compromise
between the two.
:::
::::

::::example{#ex-frag-1 level="easy" title="Which fragmentation is which?" depth="quick"}
(a) A 10-block file stored in linked allocation wastes 4 bytes per block for pointers. (b) A disk has
8 free blocks but the largest free run is 6, and a 7-block contiguous file cannot be placed. Which is
internal and which is external fragmentation?

:::step{why="The pointer bytes sit inside blocks the file already owns — waste inside allocated space."}
(a) is internal fragmentation.
:::

:::step{why="The free blocks are outside any file, scattered so no single run of 7 exists — waste between files."}
(b) is external fragmentation.
:::

:::answer
(a) internal, (b) external. Internal lives inside allocated blocks; external lives in the free space
between them.
:::
::::

:::note{#frag-gate title="Why this matters in GATE" depth="quick"}
2017 asks which schemes avoid external fragmentation (only the per-block ones — linked and indexed),
2025 measures linked allocation's internal fragmentation, and IT-2005 counts bookkeeping blocks.
**Common mistake:** calling the pointer bytes of linked allocation "external" — they are inside the
file's own blocks, so internal.
:::

## Contiguous allocation

The first way in the notebook: all pages of the story in a row. The record needs only two numbers, the **start** and the **length**. Page number 7 of the story? Start + 7. There is nothing to look up. But it must fit in one piece, and it must be able to grow.

:::definition{#contiguous-def term="Contiguous allocation" depth="standard"}
In **contiguous allocation**, each file occupies a set of consecutive blocks. The FCB stores the
**start block** and the **number of blocks**. Block $k$ of the file (0-based) is simply at disk block
`start + k` — no pointers, no searching.
:::

:::viz{#contig-viz spec="os-file-allocation-contiguous" mode="animate" depth="standard"}
:::

:::theorem{#contiguous-props name="Properties of contiguous allocation" depth="standard"}
- Reading or writing block $k$ of a file costs exactly **1 disk access** (once the FCB is in memory):
  the address is computed as `start + k`. Direct access is free.
- Files can be read sequentially at disk speed: the whole run is one long transfer.
- **External fragmentation** appears as files are created and deleted: free space splits into runs, and
  a file needing one run of length $L$ cannot be placed even if more than $L$ blocks are free in total.
- **Compaction** (copying all files into one big run) restores a single free run but costs a huge
  number of disk accesses — real systems avoid it or do it rarely.
- Inserting a block at position $p$ of an $n$-block file (with free space at the end) shifts the last
  $n - p$ blocks: $2(n-p) + 1$ disk accesses.
:::

:::trap{#trap-contig title="Don't count the FCB read twice" depth="standard"}
When a question says "the FCB is already in memory", reading the start block costs **zero** disk
accesses. The first data access is then the only one. If the FCB is NOT in memory, add 1 for reading
the inode. GATE 2022 states "FCBs already in memory" precisely so that you count only data blocks.
:::

:::trick{#trick-contig title="Insert cost in one line" depth="standard"}
Contiguous insert at position $p$ of an $n$-block file: **shifted = n − p blocks; accesses =
2·shifted + 1** (read + write each shifted block, then write the new block). Worked use: insert after
the 50th of 100 blocks (GATE 2022): shifted = 50, accesses = 2·50 + 1 = 101.
:::

::::example{#ex-contig-1 level="easy" title="Placement and access" depth="quick"}
A 20-block disk is empty. Files A (4 blocks), B (6), C (5), D (2), E (3) are created in that order with
first-fit contiguous placement. Where does each go, and how many disk accesses reach block 2 of A?

:::step{why="First fit places each file in the first free run long enough: A 0-3, B 4-9, C 10-14, D 15-16, E 17-19."}
Start blocks: A 0, B 4, C 10, D 15, E 17.
:::

:::step{why="Block 2 of A is at start + 2 = disk block 2 — one computed address."}
1 disk access.
:::

:::answer
A at 0, B at 4, C at 10, D at 15, E at 17; block 2 of A needs exactly 1 access. That is the whole
advantage of contiguous allocation: any block is one arithmetic step away.
:::
::::

::::example{#ex-contig-2 level="medium" title="External fragmentation, counted" depth="standard"}
On the disk of the previous example, delete B and D. How many blocks are free, what is the largest free
run, and how much of the free space is external fragmentation?

:::step{why="Deleting B frees 4-9 (6 blocks); deleting D frees 15-16 (2 blocks): 8 free in total."}
Free space = 8 blocks, in two runs: 4-9 and 15-16.
:::

:::step{why="The largest run is 6, so 8 - 6 = 2 free blocks lie outside it."}
External fragmentation = 2 blocks. A new file of 7 or 8 blocks cannot be placed at all.
:::

:::answer
8 free, largest run 6, external fragmentation 2. This is why contiguous systems compact — or give
up and fragment.
:::
::::

::::example{#ex-contig-3 level="medium" title="Inserting in the middle, small numbers" depth="standard"}
A contiguous file occupies 10 blocks, and enough free blocks follow it. One block is inserted between
its 5th and 6th blocks. How many disk accesses does the insertion need (FCB in memory)?

:::step{why="Blocks 6..10 (5 blocks) shift one slot up: each is read then written."}
5 reads + 5 writes = 10 accesses.
:::

:::step{why="Then the new block is written into the opened gap."}
+ 1 write. Total 2·(10−5) + 1 = 11 accesses.
:::

:::answer
11 disk accesses. The cost grows with the distance from the insertion point to the end of the file —
GATE 2022's 100-block version of exactly this costs 101.
:::
::::

:::note{#contig-gate title="Why this matters in GATE" depth="quick"}
2022's $n_A$ is exactly the insert formula. **Common mistake:** forgetting the final write of the new
block (getting 100 instead of 101), or counting the FCB read. Both off-by-ones are classic wrong
answers.
:::

## Linked allocation and the FAT

The second way: "continued on page 9". Now *any* free page will do, and the story can grow as long as there is paper. But try to open the 100th page of it. You have to read the note on each page before it, from the first one on.

:::definition{#linked-def term="Linked allocation" depth="standard"}
In **linked allocation** each data block also holds a **pointer to the next block**. The last one holds an end mark. The record of the file knows only the **first** block.

- To reach block $k$ (counted from 0), blocks $0, 1, \dots, k$ are read: **$k + 1$** accesses.
- **No external fragmentation**, because every free block can be used.
- Each block loses a few bytes to the pointer. If one pointer is damaged, the rest of the file is lost. There is no direct access.
:::

:::viz{#linked-viz spec="os-file-allocation-linked" mode="animate" depth="standard"}
:::

:::definition{#fat-def term="The FAT (file allocation table)" depth="standard"}
A **FAT** takes all the "continued on" notes out of the blocks and puts them together in **one table** at a fixed place on the disk.

- The directory entry holds the **first block**. Entry $b$ of the table names the block after $b$.
- A special value, usually **0**, means "free". So the table is the list of free blocks too.
- The table is normally kept in memory. Then following a chain needs **no** disk access.
- With entries of $e$ bits, at most $2^e$ blocks can be named. This limits the size of the disk and of a file.
:::

:::viz{#fat-viz spec="os-file-allocation-fat" mode="animate" depth="standard"}
:::

:::trick{#trick-linked title="Access counts for linked files" depth="standard"}
Reach block $k$ (0-based): $k + 1$ reads. Insert after the $p$-th block: $p$ reads to get there, then 2
writes (rewrite the predecessor's pointer, write the new block) = $p + 2$ accesses — **no shifting,
ever**. Worked use: GATE 2022's linked side: $p = 50$, so $n_B = 52$.
:::

::::example{#ex-linked-1 level="easy" title="Reaching a block in a linked file" depth="quick"}
A file is stored linked, in blocks 7, 3, 19, 42, 8 in that order. How many disk accesses to read the
4th data block?

:::step{why="The 4th block (0-based index 3) is b42; you must read b7, b3, b19 to learn the pointers, then b42."}
3 + 1 = 4 accesses.
:::

:::answer
4 accesses — in general block $k$ costs $k + 1$. Linked allocation has O(k) random access, which is
why databases never use it.
:::
::::

::::example{#ex-linked-2 level="medium" title="Internal fragmentation of a linked file" depth="standard"}
A disk has 64 KiB blocks; linked allocation stores a 4-byte pointer in each block. A 1 MiB file is
stored. How many blocks does it need, and how many bytes are wasted inside those blocks by internal
fragmentation?

:::step{why="Usable bytes per block = 65536 - 4 = 65532 (the pointer is bookkeeping, not fragmentation)."}
Blocks needed = ceil(1048576 / 65532) = 17 (16 blocks hold only 1048512 bytes — 64 short).
:::

:::step{why="Data space given = 17 x 65532 = 1114044; the file is 1048576."}
Wasted = 1114044 - 1048576 = 65468 bytes.
:::

:::answer
17 blocks, 65468 bytes of internal fragmentation — almost a whole extra block, because the file just
missed fitting in 16. This is exactly GATE 2025-1's computation.
:::
::::

::::example{#ex-fat-1 level="medium" title="Reading a FAT chain" depth="standard"}
The FAT has entries: block 0 → 5, block 5 → 9, block 9 → EOF; block 2 → 4, block 4 → EOF. The
directory says `report` starts at block 0. Which blocks hold `report`, and what does a FAT entry of 0
mean for block 7?

:::step{why="Follow the chain from the start block: 0, then 5, then 9, then EOF."}
`report` occupies blocks 0, 5, 9.
:::

:::step{why="An entry of 0 is not a pointer — it marks the block free."}
Block 7 is free (its entry would be 0); the FAT's free list is just all the zero entries.
:::

:::answer
Blocks 0, 5, 9; entry 0 means "free block". With the FAT in memory, reaching any block of `report` is
1 data access after the in-memory lookup.
:::
::::

:::note{#linked-gate title="Why this matters in GATE" depth="quick"}
2022's $n_B = 52$ and 2025's 65468 both come straight from these two formulas. **Common mistake:**
counting a disk access for following a FAT pointer — when the FAT is in memory, pointer chasing is
free; only the final data block is read from disk.
:::

## Indexed allocation

The third way: a list in front. "My pages are 3, 4, 9, 12." Page 100 of the story? Look at line 100 of the list and go there. Any free page can be used, *and* you can jump. The price is one more page, just for the list.

:::definition{#indexed-def term="Indexed allocation" depth="standard"}
In **indexed allocation** all block numbers of a file are in one **index block**, and the record of the file knows where that is. To read block $k$: read the index block, then the data block. That is **2 accesses for any $k$**. There is no external fragmentation.

The largest file is
$$\text{max size} = (\text{number of index blocks}) \times \frac{B}{A} \times B,$$
with block size $B$ and address size $A$. So it depends on all three: the block size, the **number** of index blocks **and** the address size (GATE 2002).
:::

:::viz{#indexed-viz spec="os-file-allocation-indexed" mode="animate" depth="standard"}
:::

:::derivation{#indexed-access of="indexed-def" depth="standard"}
With one index block on the disk, each data block takes 2 accesses. If the list does not fit into one block, make a **list of lists**: 3 accesses, and room for $(B/A)^2$ data blocks. In general, $L$ levels give $L + 1$ accesses and $(B/A)^L$ blocks.

This is the idea of the multilevel page table again. The index blocks take up space too.
:::

::::example{#ex-indexed-1 level="medium" title="One index block" depth="standard"}
Block size 1 KiB, addresses 4 bytes, and a file gets exactly one index block. What is the maximum file
size, and how many disk accesses reach its last block?

:::step{why="One 1 KiB block holds 1024/4 = 256 addresses."}
Max size = 256 blocks × 1024 B = 256 KiB = 262144 bytes.
:::

:::step{why="Read the index block, then the data block: 2 accesses, for the last block as for the first."}
2 accesses.
:::

:::answer
262144 bytes (256 KiB) maximum, 2 accesses per block regardless of position. The index block's
capacity — not the disk — caps the file here.
:::
::::

::::example{#ex-indexed-2 level="gate" title="Two-level index" depth="standard"}
Block size 512 B, addresses 4 bytes, and the file system allows two index blocks per file at the top
level (a two-level index: top block points to index blocks, each of which points to data). What is the
maximum file size and the access count for a data block?

:::step{why="Each block holds 512/4 = 128 addresses."}
Two levels reach 128 × 128 = 16384 data blocks.
:::

:::step{why="Max size = 16384 × 512 = 8388608 bytes; accesses = top index + index block + data = 3."}
8 MiB maximum, 3 accesses per data block.
:::

:::answer
8388608 bytes (8 MiB), 3 accesses. Each level multiplies the reach by 128 and adds one access.
:::
::::

:::trick{#trick-indexed title="Indexed max size in one product" depth="standard"}
Max file size = **(number of index blocks) × (B/A) × B**. Worked use (GATE 2002): with one index
block the size depends on the block size, the address size AND how many index blocks the file gets —
all three appear in the product, so option C is the only complete answer.
:::

:::trap{#trap-indexed title="Three things, not two" depth="standard"}
GATE 2002's correct option names the block size, the **number of index blocks** and the address size.
Answers that list only the block size and the address size forget that more index blocks multiply the
reach — with a fixed number of index blocks, more blocks each of bigger size both help.
:::

:::note{#indexed-gate title="Why this matters in GATE" depth="quick"}
2002 (what max size depends on) and 2008 (Unix uses an extension of indexed allocation) are pure
concept questions. **Common mistake:** saying the max file size in indexed allocation is independent
of the disk — it is capped by the index structure, not by free space.
:::

## The Unix inode: direct plus indirect blocks

Most files are small, and a few are huge. A small file should not need an extra list, and a huge one needs a very long one. Unix does both: the inode names the first few blocks **directly**. Only a file that is larger gets a list, then a list of lists, and so on.

:::definition{#inode-def term="The Unix inode structure" depth="standard"}
A Unix **inode** holds

- some **direct pointers**, usually 10 or 12, straight to data blocks;
- a **single indirect** pointer: to a block full of data-block numbers;
- a **double indirect** one: to a block full of single indirect blocks;
- a **triple indirect** one: one level more.

If $P = B/A$ addresses fit into one block, the inode reaches
$$\text{max blocks} = D + S\cdot P + D_2\cdot P^2 + T\cdot P^3$$
blocks. $D$ is the number of direct pointers, and $S, D_2, T$ are the numbers of single, double and triple indirect ones, usually 0 or 1.
:::

:::viz{#inode-viz spec="os-file-allocation-inode" mode="animate" depth="standard"}
:::

:::viz{#maxsize-viz spec="os-file-allocation-maxsize" mode="animate" depth="standard"}
:::

**Try it: the way to any block.** Write its number, and change the size of a block or of a block number.

:::machine{#fig-inode spec="os-07-inode" depth="quick"}
:::

- **Block 5:** a direct pointer, 1 trip. **Block 100:** 2 trips. **Block 2000:** 3 trips. **Block 1,000,000:** 4 trips.
- **The largest file here** has 16.06 GB, and nearly all of it hangs on the triple indirect pointer.
- **8 bytes for a number instead of 4:** only 128 numbers fit into a block of 1 KB, and the largest file shrinks to 2.02 GB.
- **The numbers in the lists** are what is left after dividing. It is the same as with the digits of a number, only with 256 instead of 10.

:::theorem{#maxsize-formula name="Maximum file size of an inode" depth="standard"}
With block size $B$, address size $A$, $P = B/A$ addresses per block, and $D$ direct pointers plus
single/double/triple indirect pointers, the maximum file size is
$$ (D + P + P^2 + P^3) \times B \ \text{bytes}. $$
The triple-indirect term usually dwarfs the rest. The address size $A$ matters through $P$; a wider
**integer type in the program** does not widen the on-disk address.
:::

:::derivation{#accesses-formula of="inode-def" depth="standard"}
Disk accesses to reach data block number $k$ (0-based), with the inode in memory:

- $k < D$: **1** (direct pointer);
- $D \le k < D + P$: **2** (single indirect block, then data);
- $D + P \le k < D + P + P^2$: **3** (double);
- beyond: **4** (triple).

So no block ever costs more than 4 reads, and small files are reached in 1. If the inode itself is not
in memory, add 1 for reading it.
:::

Here is the same structure seen from C: `stat()` fills a `struct stat` whose fields are the inode's
public face — the inode number, the size, and how many 512-byte units the file occupies on disk:

```c
#include <fcntl.h>
#include <stdio.h>
#include <sys/stat.h>
#include <unistd.h>

int main(void) {
    int fd = open("data.bin", O_WRONLY | O_CREAT | O_TRUNC, 0644);
    char buf[5000];
    for (int i = 0; i < 5000; i++) buf[i] = 'x';
    write(fd, buf, 5000);
    close(fd);

    struct stat st;
    stat("data.bin", &st);
    printf("size=%lld\n", (long long)st.st_size);
    printf("inode>0: %s\n", st.st_ino > 0 ? "yes" : "no");
    printf("blocks cover size: %s\n", (long long)st.st_blocks * 512 >= st.st_size ? "yes" : "no");
    return 0;
}
```

On Linux it prints exactly:

```text
size=5000
inode>0: yes
blocks cover size: yes
```

The directory entry maps the name to `st_ino`; the inode behind it carries `st_size` and the block
list (reported by `st_blocks`). The check compiles and runs this program and asserts the output byte
for byte.

:::trick{#trick-maxsize title="Inode maximum size in three lines" depth="standard"}
$P = B / A$ (addresses per block); blocks $= D + P + P^2 + P^3$; bytes $=$ blocks $\times B$; then match
against the nearest power of two. Worked use (GATE 2004): $P = 1024/4 = 256$; blocks $= 10 + 256 +
65536 + 16777216 = 16843018$; bytes $= 16843018 \times 1024 = 17247250432$, which lies between
$2^{34}$ and $2^{35}$ — answer $2^{34}$.
:::

::::example{#ex-inode-1 level="easy" title="Which pointer range holds block k?" depth="standard"}
An inode has 10 direct pointers; blocks are 1 KiB; addresses are 4 bytes ($P = 256$). How many disk
accesses reach block 300, and which pointer serves it?

:::step{why="Direct covers 0-9; single covers 10-265 (10 + 256 - 1). 300 > 265, so it is past the single."}
Block 300 falls in the double-indirect range (266 and beyond).
:::

:::step{why="Double indirect: read the double-indirect block, then a single-indirect block, then the data."}
3 disk accesses.
:::

:::answer
3 accesses, via the double-indirect pointer. The ranges are: direct 0-9, single 10-265, double
266-65801, triple 65802+.
:::
::::

::::example{#ex-inode-2 level="medium" title="Small inode, small file cap" depth="standard"}
An inode has 8 direct pointers and one single-indirect pointer only. Blocks are 1 KiB, addresses 4
bytes. Maximum file size?

:::step{why="P = 256; blocks = 8 + 256 = 264; bytes = 264 x 1024."}
264 × 1024 = 270336 bytes = 264 KiB.
:::

:::answer
270336 bytes (264 KiB). Without the double indirect, the file caps at 264 blocks — the indirect
levels are what give Unix its huge-file reach.
:::
::::

::::example{#ex-inode-3 level="medium" title="Adding the double indirect" depth="standard"}
Same inode but with a double-indirect pointer added (8 direct, single, double). Blocks 1 KiB, addresses
4 bytes. Maximum file size in bytes?

:::step{why="Blocks = 8 + 256 + 256^2 = 8 + 256 + 65536 = 65802; bytes = 65802 x 1024."}
65802 × 1024 = 67,381,248 bytes.
:::

:::answer
67381248 bytes (65802 KiB = 64.26 MiB). One extra pointer level multiplied the reach by 256.
:::
::::

::::example{#ex-inode-4 level="gate" title="The full inode, GATE 2004 style" depth="standard"}
An inode has 10 direct, one single, one double and one triple indirect pointer. Block = 1 KiB, block
address = 32 bits, and the program uses 48-bit integers. Maximum file size?

:::step{why="The on-disk address is 32 bits = 4 bytes, so P = 256. The 48-bit integers change nothing on disk."}
Blocks = 10 + 256 + 65536 + 16777216 = 16843018.
:::

:::step{why="Bytes = 16843018 x 1024 = 17247250432. Compare: 2^34 = 17179869184, 2^35 = 34359738368."}
17247250432 lies between 2^34 and 2^35.
:::

:::answer
$2^{34}$ bytes — option C of GATE 2004. The 48-bit integer is a distractor: addresses on disk are 32
bits wide, so each block holds only 256 of them.
:::
::::

:::trap{#trap-inode title="The wider-integer distractor" depth="standard"}
When a question mentions 48-bit or 64-bit integers, check whether it also gives the **disk block
address** size. The file-size cap comes from the address stored in each block (32 bits → 256 pointers
per 1 KiB block), never from the CPU's integer width.
:::

:::note{#inode-gate title="Why this matters in GATE" depth="quick"}
2004, 2012, 2019 and IT-2004 are all the max-size formula with different numbers; 2008 asks what Unix
uses (an extension of indexed allocation). **Common mistake:** using the disk size as the cap — the
inode's pointers cap the file far below the disk size in 2012 (35 KB on a 300 GB disk!).
:::

## Choosing among the schemes

None of the three is best for everything. Ask what is done with the file. Is it read from beginning to end, like a film? Does the program jump around in it, like a database? Does it grow all the time, like a log? The answer chooses the scheme.

:::viz{#insert-viz spec="os-file-allocation-insert" mode="animate" depth="standard"}
:::

**Try it: count the trips yourself.** The same file of six blocks, kept in four ways. Tap a block to read it, or put a new one in between.

:::machine{#fig-alloc spec="os-07-alloc" depth="quick"}
:::

- **Read block 3:** 1 trip in a row, 4 trips when linked, 1 with a FAT in memory, 2 with an index block.
- **A new block after the first 3:** 7 trips in a row, 5 when linked, 2 with a FAT, 3 with an index block.
- **Why 7?** Three blocks have to move, with one read and one write each. Then comes the new one.
- **In a row, the block behind the end must be free.** If another file lies there, the whole file has to move.

:::table{#compare-table title="The allocation schemes compared" depth="standard"}
| Property | Contiguous | Linked (FAT) | Indexed | Inode (Unix) |
|:--|:--|:--|:--|:--|
| Where the block list lives | FCB: start + length | In each block (or the FAT) | In one index block | In the inode + indirect blocks |
| Accesses to reach block $k$ | 1 | $k + 1$ | 2 (1 + levels) | 1, 2, 3 or 4 by range |
| Direct access? | Yes | No | Yes | Yes, bounded by 4 |
| External fragmentation | Yes | No | No | No |
| Internal fragmentation | Last block only | Pointer per block + last block | Index block + last block | Last block only |
| Insert in the middle | $2(n-p)+1$ accesses | $p + 2$ accesses | 2-3 accesses | 2-4 accesses |
| Failure effect | Compaction needed | One lost pointer loses the tail | One lost index block loses the file | Same as indexed |
| Used by | Old/simple systems | MS-DOS (FAT) | Many systems | Unix, Linux, ext4 |
:::

:::note{#compare-gate title="Why this matters in GATE" depth="quick"}
2017: the schemes with **no external fragmentation** are linked and indexed (option D). 2008: Unix
allocates via **an extension of indexed allocation** (option D — the inode). **Common mistake:**
answering "contiguous has no external fragmentation" — it is the scheme that suffers from it.
:::

::::example{#ex-compare-1 level="medium" title="Picking a scheme" depth="standard"}
Match each need to a scheme: (a) a system where files are mostly read start-to-finish at full disk
speed and change rarely; (b) a system where files grow and shrink often and the disk fills up; (c) a
system that must fetch any record of any file in at most 4 disk accesses regardless of file size.

:::step{why="Sequential full-file reads at full speed want one big run; rare changes mean fragmentation matters less."}
(a) → contiguous.
:::

:::step{why="Frequent growth/shrinkage and a full disk punish external fragmentation; per-block schemes never suffer it."}
(b) → linked or indexed (FAT or inode).
:::

:::step{why="The inode reaches any block in 1-4 accesses by pointer range, independent of file size."}
(c) → the Unix inode.
:::

:::answer
(a) contiguous, (b) linked/indexed, (c) inode. Each scheme is the answer to a different workload.
:::
::::

## Free-space management

One question is left: when a new block is needed, how do we know which ones are free? You could mark each page of the notebook with yes or no on one sheet, or let each free page name the next free one. There are four classic ways.

:::definition{#free-bitmap term="Bit vector (bit map)" depth="standard"}
One bit per block: 1 = allocated, 0 = free. The whole vector for $B$ blocks is $B$ bits — a fixed cost.
Kept in memory, allocate/free are O(1) bit flips and cost no disk access; finding $k$ consecutive free
blocks is a scan of the vector.
:::

:::viz{#bitmap-viz spec="os-file-allocation-bitmap" mode="animate" depth="standard"}
:::

:::definition{#free-list term="Linked free list" depth="standard"}
All free blocks are chained into a list: each free block stores the **address of the next** free block.
The cost is one address (D bits) per free block: $F \times D$ bits for $F$ free blocks — it shrinks as
the disk fills. A variant stores a pointer to the first free block and keeps a count.
:::

:::definition{#free-grouping term="Grouping and counting" depth="standard"}
- **Grouping**: one block stores up to $g$ free-block addresses plus a pointer to the next group block;
  the first block of each group also stores how many free blocks that group has. Faster to find many
  free blocks at once than a plain list.
- **Counting**: each *run* of consecutive free blocks is stored as a pair (first address, run length) —
  2 addresses per run instead of one per block. Wins when free space is in long runs.
:::

:::viz{#free-viz spec="os-file-allocation-free" mode="animate" depth="standard"}
:::

:::theorem{#free-condition name="When the free list beats the bit map" depth="standard"}
For a disk of $B$ blocks with $F$ free blocks and $D$-bit addresses, the linked free list uses less space
than the bit vector exactly when
$$ F \cdot D < B. $$
On a nearly empty disk ($F \approx B$) the list costs about $B \cdot D$ bits — far worse than $B$ bits —
so the bit vector wins; on a nearly full disk the list wins.
:::

:::trick{#trick-free title="Free-space comparison in one line" depth="standard"}
Bit vector costs $B$ bits always; free list costs $F \cdot D$ bits. Compare the two numbers; the
smaller structure wins. Worked use (GATE 1998, B = 13): the list wins iff $F \cdot D < 13$; e.g.
$F = 4, D = 3$ gives $12 < 13$ — list wins; $F = 5$ gives $15 > 13$ — bit map wins.
:::

::::example{#ex-free-1 level="easy" title="Which structure is smaller?" depth="quick"}
A disk has 2000 blocks, addresses need 16 bits, and 100 blocks are free. Compare the bit vector and the
linked free list in bits.

:::step{why="Bit vector: one bit per block = 2000 bits."}
Bit map = 2000 bits.
:::

:::step{why="Free list: 100 addresses x 16 bits = 1600 bits, which is smaller."}
Free list = 1600 bits < 2000.
:::

:::answer
The free list (1600 bits) is smaller here because the disk is mostly full (F·D = 1600 < B = 2000).
:::
::::

::::example{#ex-free-2 level="medium" title="Grouping and counting" depth="standard"}
A disk of 1000 blocks has its 100 free blocks in 20 runs. Block addresses are 32 bits. Compare counting
(2 addresses per run) with the plain free list (1 address per free block), in bits.

:::step{why="Counting: 20 runs x 2 addresses x 32 bits = 1280 bits."}
Counting costs 1280 bits.
:::

:::step{why="Plain list: 100 x 32 = 3200 bits; grouping with g = 100: ceil(100/99) = 2 group blocks."}
The plain list costs 3200 bits; grouping needs only 2 group blocks (about 64 bits of pointers plus the
counts).
:::

:::answer
Counting 1280 bits, plain list 3200 bits, grouping 2 blocks. Counting wins when runs are long;
grouping wins when many free blocks must be found quickly.
:::
::::

::::example{#ex-free-3 level="gate" title="How many blocks hold the free list? (GATE 2026 style)" depth="standard"}
A 16 GiB disk is divided into 2 KiB blocks; block numbers are 32-bit. Free space is kept as a linked
list in which each list block uses a 4-byte pointer to the next list block. How many blocks are needed
to hold all the free block numbers?

:::step{why="Disk blocks = 16 x 2^30 / 2^11 = 2^23 = 8388608."}
8,388,608 block numbers must be stored.
:::

:::step{why="Each list block: 2048 - 4 = 2044 bytes for numbers, i.e. 2044/4 = 511 numbers."}
511 numbers per list block; 511 x 16416 = 8388576, leaving 32 numbers.
:::

:::step{why="So one more list block is needed."}
ceil(8388608 / 511) = 16417.
:::

:::answer
16417 blocks — GATE 2026-2's answer. Always ceil, and remember the next-pointer eats into each list
block.
:::
::::

:::note{#free-gate title="Why this matters in GATE" depth="quick"}
1998 (the $F \cdot D < B$ condition) and 2026 (the list-block count) are the two numeric patterns.
**Common mistake:** forgetting the 4-byte next-pointer inside each list block (then you'd compute
2048/4 = 512 per block and get 16384 instead of 16417).
:::

## GATE questions on this lesson

:::table{#radar title="GATE radar: file allocation and free space" depth="quick"}
| What | Detail |
|:--|:--|
| PYQs mapped to this lesson | 14 (1998, 2002, 2003, 2004, 2004 IT, 2005 IT, 2008, 2012, 2014, 2017, 2019, 2022, 2025, 2026) |
| Marks | 8 two-mark (2002, 2004, IT-2004, IT-2005, 2012, 2017, 2019, 2022, 2025, 2026 are 2-mark; 2003, 2008, 2014 are 1-mark) and 1 five-mark descriptive (1998) |
| Pattern 1 | Inode maximum file size from direct + indirect pointers: 2004, 2012, 2019, IT-2004 |
| Pattern 2 | Disk accesses to reach a block, and insert-in-the-middle counts: 2022 |
| Pattern 3 | FAT: entry 0 = free block; FAT size caps the max file: 2014 |
| Pattern 4 | Which schemes have no external fragmentation: 2017; indexed max size depends on three things: 2002; Unix = extension of indexed: 2008 |
| Pattern 5 | Free-space structures: bit vector vs free list condition (1998); free-list block count (2026) |
| Pattern 6 | Fragmentation arithmetic: block-size trade-off (2003), bookkeeping blocks (IT-2005), linked internal fragmentation (2025) |
| What examiners test | apb = block_bytes / addr_bytes; max blocks = direct + apb + apb^2 + apb^3; accesses 1/2/3/4 by pointer range; contiguous insert = 2 x shifted + 1; linked insert = pos + 2; F*D < B; ceil division everywhere |
:::

Each question below says what it tests and which part of the lesson to revise. Every numeric or trace
question also has its own animated walkthrough — watch it before you try the question.

**Free list vs bit map** — tests the $F \cdot D < B$ condition; revise "Free-space management". The
walkthrough derives the condition and checks two examples:

:::viz{#pyq98-viz spec="os-file-allocation-pyq1998" mode="animate" depth="standard"}
:::

:::pyq{id="cse-1998-b-77-a" tests="free-bitmap,free-list,free-condition,trick-free,ex-free-1" depth="standard"}
:::

**What the maximum file size depends on in indexed allocation** — tests that all three of block size,
number of index blocks and address size matter; revise "Indexed allocation":

:::pyq{id="cse-2002-a-47" tests="indexed-def,trick-indexed,trap-indexed,ex-indexed-1" depth="standard"}
:::

**Block size trade-off** — tests throughput vs utilisation; revise "Blocks, block size and
fragmentation":

:::pyq{id="cse-2003-cs-25" tests="block-size,frag-def,ex-block-1" depth="standard"}
:::

**Inode maximum file size, $2^{34}$** — tests the max-size formula with the 48-bit distractor; revise
"The Unix inode". The walkthrough adds up all four pointer levels:

:::viz{#pyq04-viz spec="os-file-allocation-pyq2004" mode="animate" depth="standard"}
:::

:::pyq{id="cse-2004-cs-49" tests="inode-def,maxsize-formula,trick-maxsize,trap-inode,ex-inode-4" depth="standard"}
:::

**IT-2004's inode, ~2 GB** — same formula with 128 addresses per block; revise "The Unix inode". The
walkthrough lands on 2.016 GiB:

:::viz{#pyqit04-viz spec="os-file-allocation-pyqit04" mode="animate" depth="standard"}
:::

:::pyq{id="it-2004-it-67" tests="inode-def,maxsize-formula,trick-maxsize,ex-inode-3" depth="standard"}
:::

**What Unix uses** — tests that the inode is an extension of indexed allocation; revise "The Unix
inode" and the comparison table:

:::pyq{id="cse-2008-cs-20" tests="inode-def,compare-table" depth="standard"}
:::

**Inode maximum file size, 35 KB** — tests that the pointers cap the file far below the disk size;
revise "The Unix inode". The walkthrough computes 280 blocks × 128 B:

:::viz{#pyq12-viz spec="os-file-allocation-pyq2012" mode="animate" depth="standard"}
:::

:::pyq{id="cse-2012-cs-41" tests="inode-def,maxsize-formula,accesses-formula,ex-inode-2,trap-inode" depth="standard"}
:::

**FAT maximum file size, 99.6** — tests that the FAT's own size comes off the disk; revise "Linked
allocation and the FAT". The walkthrough subtracts the FAT from the disk:

:::viz{#pyq14-viz spec="os-file-allocation-pyq2014" mode="animate" depth="standard"}
:::

:::pyq{id="cse-2014-2-cs-20" tests="fat-def,ex-fat-1" depth="standard"}
:::

**No external fragmentation** — tests which schemes allocate per block; revise the comparison table:

:::pyq{id="cse-2017-2-cs-8" tests="frag-def,compare-table,contiguous-props,linked-def,indexed-def,ex-compare-1" depth="standard"}
:::

**Inode maximum file size, 4.0 GB** — tests the formula at 4 kB blocks; revise "The Unix inode". The
walkthrough computes 1,049,612 blocks × 4096 B:

:::viz{#pyq19-viz spec="os-file-allocation-pyq2019" mode="animate" depth="standard"}
:::

:::pyq{id="cse-2019-cs-42" tests="inode-def,maxsize-formula,trick-maxsize,ex-inode-3" depth="standard"}
:::

**Insert in the middle: 153** — tests the contiguous vs linked insert counts; revise "Contiguous
allocation" and "Linked allocation". The concept animation shows the 10-block version; the walkthrough
runs the real 100-block question:

:::viz{#pyq22-viz spec="os-file-allocation-pyq2022" mode="animate" depth="standard"}
:::

:::pyq{id="cse-2022-cs-53" tests="trick-contig,trick-linked,contiguous-props,insert-viz,trap-contig,ex-contig-3" depth="standard"}
:::

**Linked internal fragmentation, 65468** — tests per-block waste in linked allocation; revise "Linked
allocation". The walkthrough counts the 17 blocks:

:::viz{#pyq25-viz spec="os-file-allocation-pyq2025" mode="animate" depth="standard"}
:::

:::pyq{id="cse-2025-1-cs-41" tests="linked-def,frag-def,ex-linked-2" depth="standard"}
:::

**Free-list block count, 16417** — tests the linked free list's own space; revise "Free-space
management". The walkthrough does the ceil division:

:::viz{#pyq26-viz spec="os-file-allocation-pyq2026" mode="animate" depth="standard"}
:::

:::pyq{id="cse-2026-2-cs-43" tests="free-list,free-grouping,ex-free-3,trick-free" depth="standard"}
:::

**Bookkeeping blocks** — tests block-space accounting with per-block bookkeeping; revise "Blocks,
block size and fragmentation":

:::pyq{id="it-2005-cs-63" tests="block-size,frag-def,ex-block-1" depth="standard"}
:::

## Practice

Our own questions in GATE formats: warm-ups first, then exam-level questions.

:::practice{id="nx-os-07-02-q01" depth="standard"}
:::

:::practice{id="nx-os-07-02-q02" depth="standard"}
:::

:::practice{id="nx-os-07-02-q03" depth="standard"}
:::

:::practice{id="nx-os-07-02-q04" depth="standard"}
:::

:::practice{id="nx-os-07-02-q05" depth="standard"}
:::

:::practice{id="nx-os-07-02-q06" depth="standard"}
:::

:::practice{id="nx-os-07-02-q07" depth="standard"}
:::

:::practice{id="nx-os-07-02-q08" depth="standard"}
:::

:::practice{id="nx-os-07-02-q09" depth="standard"}
:::

:::practice{id="nx-os-07-02-q10" depth="standard"}
:::

:::practice{id="nx-os-07-02-q11" depth="standard"}
:::

:::practice{id="nx-os-07-02-q12" depth="standard"}
:::

:::practice{id="nx-os-07-02-q13" depth="standard"}
:::

:::practice{id="nx-os-07-02-q14" depth="standard"}
:::

:::practice{id="nx-os-07-02-q15" depth="standard"}
:::

:::practice{id="nx-os-07-02-q16" depth="standard"}
:::

## Summary

:::summary{#summary-card title="Summary" depth="quick"}
- A file occupies $\lceil S/B \rceil$ blocks of size $B$. **Allocation** decides which blocks and where
  the list is recorded (FCB/inode). Internal fragmentation lives inside a file's blocks; external
  fragmentation is scattered free space that only contiguous allocation suffers.
- **Contiguous**: FCB stores start + length; block $k$ at `start + k` — **1 access**, direct access yes;
  external fragmentation; insert at position $p$ of $n$ blocks costs $2(n-p)+1$ accesses.
- **Linked**: each block holds the next pointer; FCB stores the head; block $k$ costs $k+1$ accesses;
  no external fragmentation, pointer bytes are internal fragmentation; insert after the $p$-th block
  costs $p+2$. **FAT** collects the pointers in one table (entry 0 = free block; entry width caps the
  chain at $2^e$ blocks; FAT size comes off the disk).
- **Indexed**: all pointers in one index block; 1 + levels accesses; max size = (#index blocks) ×
  $(B/A)$ × $B$ — depends on block size, number of index blocks and address size.
- **Unix inode**: $D$ direct + single/double/triple indirect; $P = B/A$ per block; max blocks =
  $D + P + P^2 + P^3$; accesses 1/2/3/4 by block range; the on-disk address width (not the CPU integer
  width) sets $P$. Unix = an extension of indexed allocation.
- **Free space**: bit vector costs $B$ bits; linked free list costs $F \cdot D$ bits and wins iff
  $F \cdot D < B$; grouping stores $g$ addresses + count per group block; counting stores 2 addresses per
  run. List blocks for the free list: $\lceil B / ((B_{blk} - p)/p) \rceil$.
:::
