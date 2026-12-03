---
id: file-systems
subject: os
chapter: files-disks-io
title: "The file-system interface and directories"
order: 1
prerequisites: []
pyq_topics: [os/files]
est_minutes: 90
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and animations; every number is computed by content/gate-notes/_checks/os/oslib_c7_01.py and re-checked in ch7_l01_file-system-interface.py (POSIX programs compiled with gcc there)."
  - "Silberschatz, Galvin, Gagne, Operating System Concepts, 10th ed., ch. 13 (13.1 file concept and operations; 13.2 access methods; 13.3 directory structure; open-file tables) and ch. 14 (file-system structure, mounting, protection)."
  - "Tanenbaum, Bos, Modern Operating Systems, 4th ed., ch. 4 (4.1 files and operations; 4.2 directories, path names, hard and symbolic links; mounting file systems)."
  - "Stallings, Operating Systems: Internals and Design Principles, 9th ed., ch. 11 (files, file organisation, access methods, file directories)."
  - "Arpaci-Dusseau, Operating Systems: Three Easy Pieces, ch. 39-41 (the file-system interface, open/read/write/close, fork and shared offsets, links, mounting)."
  - "POSIX / Linux man pages and xv6 (MIT) for the exact system-call behaviour shown in the C programs."
  - "PYQs from src/gate/questions.json: cse-1993-ii-a-7-8, cse-1996-b-71, cse-1997-a-22, it-2005-cs-17, it-2008-it-14, cse-2021-1-cs-15; keys re-derived in ch7_l01_file-system-interface.py."
updated: "2026-12-03"
---

Picture a records office in a college: every student has a folder, and on the folder is a slip of paper
with the student's name, roll number, the date it was opened, who is allowed to read it, and which
shelf and slot hold the actual papers. The papers inside the folder are the file's **contents**; the
slip of paper is everything the **file system** knows about the file. When you ask the office for
"roll number 42's folder", the clerk does not search by the papers inside — she finds the slip, and
the slip tells her where the papers are. This lesson is about that slip and about the clerk's
ledgers: what a file is, what operations exist on it, how `open()` works and what it returns, how
files are read (sequentially, directly, by index), how directories are organised, what links and
mounting are, and who is allowed to do what.

The file system is the part of the OS that turns the raw disk — a long row of numbered blocks — into
the abstraction everyone uses: named files in named directories. GATE tests this interface from both
sides: the concepts (what is a hard link, why does the root directory live at a fixed place) and the
mechanics (how many disk reads a direct access needs, how many entries fit in a directory block, how
many scans an operation needs).

## Where this fits

This is the first lesson of the files, disks and I/O chapter. It assumes nothing from the chapter; it
only assumes that you know a disk is read in **blocks** (from the memory-hierarchy lesson of the
computer-organisation subject) and that a **system call** crosses from user mode to kernel mode (the
processes lesson). The next lesson of this chapter (file allocation: contiguous, linked, indexed,
inodes) takes the "blocks on disk" field of the file's record and shows the three ways to fill it; the
disk-scheduling lesson after that shows how the disk arm visits those blocks.

:::table{#radar title="GATE radar: the file-system interface and directories" depth="quick"}
| What | Detail |
|:--|:--|
| PYQs mapped to this lesson | 6 (1993, 1996, 1997, 2005 IT, 2008 IT, 2021) |
| Marks | 4 one-mark (1993 is 2-mark MSQ, 1997, IT-2005, IT-2008, 2021 are 1-mark) and 1 five-mark descriptive (1996) |
| Pattern 1 | Directory structures and their limits: one-level directory capacity, FAT chain length (1996); which operations scan a linear-list directory fully (2021) |
| Pattern 2 | Links: what a symbolic-link chain destroys (IT-2005); hard link + delete + append (IT-2008) |
| Pattern 3 | Interface concepts: where the root directory lives (1993); what I/O redirection does (1997) |
| What examiners test | Attribute vs content; open-file tables and shared vs own offsets; sequential vs direct vs indexed cost; directory structures and path resolution; hard vs soft links, link counts, dangling links; mounting; permission bits; the FCB/inode |
:::

## What a file is: attributes and operations

Think of a library book: the book itself is the content, but the catalogue card carries the title,
the accession number, the author, the shelf, the issue dates and who may borrow it. You never find a
book by reading all the books — you find the card, and the card points to the shelf. A **file** is
the book; its **attributes** are the card.

:::definition{#file-attrs term="File and file attributes" depth="standard"}
A **file** is, from the user's view, an unstructured sequence of bytes (or records) with a name. The
file system stores, for every file, a record of **attributes**:

- **name** — the human-readable name; it is unique only inside its directory;
- **identifier** — a number that identifies the file uniquely within the whole file system (in Unix,
  the **inode number**);
- **type** — regular file, directory, device, pipe, and so on;
- **location** — a pointer to where the file's blocks are on the disk;
- **size** — the current size in bytes (and sometimes a maximum allowed size);
- **protection** — who may read, write or execute it;
- **timestamps** — creation time, last-modified time, last-accessed time;
- **owner** — the user who owns it (and may change its protection).

All of these live in the file's **file control block (FCB)** — on disk in Unix it is called the
**inode**; in memory the kernel keeps a copy while the file is open (last section of this lesson).
:::

:::viz{#attrs-viz spec="os-file-system-interface-attrs" mode="animate" depth="standard"}
:::

:::note{#attrs-gate title="Why this matters in GATE" depth="quick"}
GATE 1996's directory/FAT question starts exactly here: the directory is a table of fixed-size
entries, and the number of entries is a capacity computation. **Common mistake:** thinking the file's
name is what identifies it system-wide — it is the identifier (inode number); the same name can exist
in many directories, and after a hard link even two names in one directory can share one inode.
:::

### Operations on files

A file is useless without operations. The basic set every file system provides:

:::definition{#file-ops term="File operations" depth="standard"}
- **create** — make a new file (allocate its FCB, give it a name in a directory);
- **write** — append or overwrite bytes at the current position;
- **read** — copy bytes from the current position into memory;
- **reposition (seek / lseek)** — move the current position anywhere in the file (the basis of direct
  access);
- **delete (unlink)** — remove the directory entry and free the file when its last link goes away;
- **truncate** — keep the name but set the size to zero (or to a given length);
- **open / close** — bring the file's FCB into memory and register the fd (next section).

Directory operations mirror these: search, create file, delete file, list directory, rename, traverse
the graph of directories.
:::

::::example{#ex-attr-1 level="easy" title="Reading a file's record" depth="quick"}
A file system lists for `report.pdf`: name `report.pdf`, identifier 7, type regular, size 8192,
protection 644, owner `user`. Which of these is the file's content?

:::step{why="The attributes describe the file; the content is the bytes the file holds."}
None of the listed fields is content — they are all metadata in the FCB. The content is the 8192
bytes that the FCB's location pointer leads to on disk.
:::

:::answer
The content is the 8192 bytes; size 8192 only records how many there are. The identifier 7 is what
the whole system uses to refer to the file internally.
:::
::::

:::note{#redirection-note title="I/O redirection: files as standard input/output" depth="standard"}
Because a file is just a sequence of bytes with a position pointer, a program's "standard input" does
not have to be the keyboard: the shell can make an existing file serve as the program's input, and
another file collect its output. That is **I/O redirection** — `prog < in.txt` reads from `in.txt`,
`prog > out.txt` writes to `out.txt`, `prog1 | prog2` connects the output of one program to the input
of the next (a pipe, which is an unnamed file). Redirection does not change the name of any file and
does not copy anything — it just points the process's input/output at a different open file. This is
GATE 1997's question, embedded in full later in this lesson.
:::

:::trick{#trick-attr-id title="Name vs identifier, in one line" depth="quick"}
The **name** is unique only inside one directory; the **identifier (inode number)** is unique across
the whole file system. If a question asks "how does the system find the file", the answer is the
identifier, not the name. Worked use: after `ln a b`, both names have the same identifier — that is
why deleting one name does not delete the data (links section).
:::

## open() and the open-file tables

Picture the records office again: to take a folder out of the shelf you do not just walk in — you
show your card at the counter, the clerk writes your name on the folder's **checkout card**, and
hands you a small receipt with a number. While you hold the folder, the checkout card has your name
and the current page you are on. When you are done, you return it and the clerk erases your name.
`open()` is that counter.

:::definition{#open-tables term="open(), the fd, and the two open-file tables" depth="standard"}
`open(name, flags)` translates the path name to the file's FCB, brings a copy of the FCB into memory,
and returns a small non-negative integer called a **file descriptor (fd)**. The kernel keeps two
tables:

- a **per-process open-file table**: fd → pointer to an entry of the system-wide table;
- the **system-wide open-file table**: one entry per `open()` call, holding a pointer to the
  in-memory FCB, the current **file offset** (position), the access mode (read/write/append), and an
  **open count** of how many fds point to it.

`read(fd, buf, n)` copies n bytes from the entry's current offset and **advances that offset**.
`close(fd)` removes the fd and decrements the count; when the count reaches zero the entry is removed
and the FCB copy is written back if it changed.

Two rules decide every GATE question here: **each `open()` call creates its own entry with its own
offset** (two opens of the same file are independent), and **`fork()` copies the fd table, so parent
and child share the same entries — and therefore the same offsets**.
:::

:::viz{#open-viz spec="os-file-system-interface-open" mode="animate" depth="standard"}
:::

Here is the interface in C — small and complete. The program writes a file, then opens it twice and
reads from both fds; each open has its own offset:

```c
#include <fcntl.h>
#include <stdio.h>
#include <unistd.h>

int main(void) {
    int fd = open("demo.txt", O_WRONLY | O_CREAT | O_TRUNC, 0644);
    write(fd, "hello files", 11);
    close(fd);

    int a = open("demo.txt", O_RDONLY);   /* first open:  fd 3, own offset 0 */
    int b = open("demo.txt", O_RDONLY);   /* second open: fd 4, own offset 0 */
    char buf[12] = {0};
    read(a, buf, 5);
    printf("fd %d read '%s', now at offset %ld\n", a, buf, (long)lseek(a, 0, SEEK_CUR));
    read(a, buf, 3);
    printf("fd %d read 3 more, now at offset %ld\n", a, (long)lseek(a, 0, SEEK_CUR));
    read(b, buf, 5);
    printf("fd %d read '%s', now at offset %ld (independent of fd %d)\n",
           b, buf, (long)lseek(b, 0, SEEK_CUR), a);
    return 0;
}
```

On Linux it prints exactly:

```text
fd 3 read 'hello', now at offset 5
fd 3 read 3 more, now at offset 8
fd 4 read 'hello', now at offset 5 (independent of fd 3)
```

Both checks compile and run this program; the printed output is asserted byte for byte.

:::trap{#trap-open-offset title="Two opens are independent; fork is not" depth="standard"}
The classic wrong answer: "reading from one fd moves the other too, because both point to the same
file". False — they point to the same FCB but to different open-file entries with different offsets.
Only after `fork()` (or `dup()`) do two fds share one entry and one offset. If a question says
"parent and child share the file position", it is talking about fork, not about two opens.
:::

::::example{#ex-open-1 level="medium" title="Two opens, two offsets" depth="standard"}
A process opens `data` twice (fds 5 and 6) and reads 10 bytes from fd 5, then reads 4 bytes from
fd 6. What offset does each fd sit at, and what would the next read from fd 5 return?

:::step{why="Each open() created its own system-wide entry with offset 0."}
fd 5's entry: offset 0 → 10 after its read. fd 6's entry: still 0 → 4 after its read.
:::

:::step{why="The next read from fd 5 continues fd 5's own entry."}
It returns bytes 10..13 of the file (0-based), not bytes 4..7.
:::

:::answer
fd 5 is at offset 10, fd 6 at offset 4; the next read from fd 5 returns bytes 10–13. The two entries
are independent because they came from two open() calls.
:::
::::

::::example{#ex-open-fork level="medium" title="fork shares the offset" depth="standard"}
A process opens `log`, reads 20 bytes (fd at offset 20), then forks. The child reads 5 bytes from
the same fd. What offset does the parent's fd show afterwards, and what does the child's read
return?

:::step{why="fork() copies the fd table: the child's fd points at the SAME system-wide entry, and the open count goes 1 → 2."}
The child's read advances the shared entry: 20 → 25.
:::

:::step{why="The parent's fd points to that same entry."}
The parent now sees offset 25, and its next read returns bytes 25 onward.
:::

:::answer
After the child's read the shared offset is 25; the parent sees 25 too. fork shares the open-file
description (and thus the position); a second open() would not.
:::
::::

:::note{#open-gate title="Why this matters in GATE" depth="quick"}
Questions ask "after fork, the parent and child read from the same fd — do they see each other's
position?" (yes) or "two opens — independent?" (yes). **Common mistake:** mixing the two up. The
rule: same open-file entry (fork/dup) → shared offset; different entries (separate open) → separate
offsets.
:::

## Access methods: sequential, direct, indexed

Think of a cassette tape versus a CD. On a tape you must play everything before the song you want —
that is **sequential access**. On a CD you can jump straight to track 7 — that is **direct access**,
because you know the track number. If the CD has no track numbers but comes with a printed index
"song → track", you look at the index first and then jump — that is **indexed access**.

:::definition{#access-methods term="Access methods" depth="standard"}
- **Sequential access**: records are read in order, one after another. `read` returns the next record
  and advances the position. To reach record k you must pass records 0..k−1.
- **Direct (relative) access**: the file is a numbered sequence of fixed-size blocks or records, and
  record k can be read or written directly, in one step, because its location is computed from k.
- **Indexed access**: an **index** maps keys (or record numbers) to blocks. A lookup probes the index
  (in memory, or itself on disk in levels) and then reads exactly one block.
:::

:::viz{#access-viz spec="os-file-system-interface-access" mode="animate" depth="standard"}
:::

:::derivation{#access-direct-formula of="access-methods" depth="standard"}
Suppose records are $r$ bytes and a disk block holds $b$ bytes. Record number $n$ (0-based) starts at
byte $n \cdot r$ of the file, so it lives in block

$$ \text{block}(n) = \left\lfloor \frac{n \cdot r}{b} \right\rfloor $$

$$ \text{offset}(n) = (n \cdot r) \bmod b $$

The read is then: seek to block $\text{block}(n)$ and read from byte $\text{offset}(n)$ — one seek and
one block read, regardless of how big the file is. That O(1) behaviour is the whole point of direct
access.
:::

:::trick{#trick-direct title="Direct access in one line" depth="standard"}
`block = floor(record × record_size / block_size)`, `offset = (record × record_size) mod block_size`.
Worked use: record 20 of 100-byte records in 512-byte blocks starts at byte 2000, so it is in block
$\lfloor 2000/512 \rfloor = 3$ at offset $2000 \bmod 512 = 464$ — exactly what the animation shows.
:::

::::example{#ex-access-seq level="easy" title="The cost of sequential access" depth="quick"}
A file has 1000 records. Under sequential access, how many records must be read to reach record 700?

:::step{why="Sequential access passes every earlier record first."}
Records 0..699 must be read before record 700: 700 records.
:::

:::answer
700 records (and under direct access it would be exactly 1 record read). The gap grows with the
file — that is why databases and GATE questions use direct or indexed access for lookups.
:::
::::

::::example{#ex-access-direct level="medium" title="Record to block, by the formula" depth="standard"}
Records are 200 bytes, blocks are 1 KB (1024 bytes). Which block holds record 37, and at what
offset inside it?

:::step{why="Apply block = floor(n·r / b) with n = 37, r = 200, b = 1024."}
byte = 37 × 200 = 7400; block = floor(7400 / 1024) = 7; offset = 7400 mod 1024 = 232.
:::

:::step{why="Sanity check."}
Block 7 covers bytes 7168..8191; 7400 is inside, at 7400 − 7168 = 232. ✓
:::

:::answer
Block 7, offset 232. One seek + one block read fetches record 37 without touching records 0..36.
:::
::::

::::example{#ex-access-index level="easy" title="Indexed access: count the reads" depth="quick"}
A file of 1 000 000 blocks has an in-memory index mapping each record key to its block. How many
disk reads does fetching the record with key "report" need? What if the index is itself too big for
memory and sits on disk as a two-level index?

:::step{why="In-memory index: one probe (memory) gives the block number; then one disk read."}
1 disk read.
:::

:::step{why="Two-level on-disk index: read level-1 block, then level-2 block, then the data block."}
3 disk reads — the same pattern as a two-level page table.
:::

:::answer
1 disk read with the index in memory; 3 with a two-level index on disk. Indexed access trades a
small lookup structure for skipping the whole scan.
:::
::::

:::note{#access-gate title="Why this matters in GATE" depth="quick"}
GATE asks for the block/offset arithmetic and for read counts (index in memory vs on disk, one level
vs two). **Common mistake:** forgetting the final data-block read when counting indexed accesses, or
using the record number as the block number. Always compute `floor(n·r/b)` first.
:::

## Directory structures

A **directory** is itself a file — a special file whose content is a list of entries, one per file or
subdirectory, giving the name and the identifier (inode number) of each. Think of a directory as the
table of contents at the front of a book: it maps names to page numbers.

:::definition{#dir-single term="Single-level directory" depth="standard"}
The simplest structure: ONE directory for the whole system, containing every file. Lookup scans the
list; creation must check the whole list for a duplicate name. The fatal flaw: two users cannot both
have a file called `notes`. Capacity is also limited by the list's size — GATE 1996's question.
:::

:::definition{#dir-two-level term="Two-level directory" depth="standard"}
A **master file directory (MFD)** holds one entry per user; each user has a **user file directory
(UFD)** with that user's files. Names must be unique only within one UFD, so `/u1/notes` and
`/u2/notes` can coexist. Lookup always starts at the MFD, so paths are longer: `user/name`.
:::

:::viz{#dir1-viz spec="os-file-system-interface-dir1" mode="animate" depth="standard"}
:::

:::definition{#dir-tree term="Tree-structured directory" depth="standard"}
The generalisation used everywhere today: a single **root directory** (`/`), and every directory may
contain files and further directories. Every file (except the root) has exactly one parent, so each
file has exactly one absolute path. A **path name** lists the components from the root (absolute,
`/home/user/notes.txt`) or from the current directory (relative, `notes.txt`, with `..` going up).
Resolving a path = one directory search per component.
:::

:::viz{#tree-viz spec="os-file-system-interface-tree" mode="animate" depth="standard"}
:::

::::example{#ex-path-resolve level="medium" title="How many searches does a path need?" depth="standard"}
In a tree-structured directory, how many directory searches does resolving `/home/u1/notes.txt`
take, and where does a resolution fail if `u1` has no `notes.txt`?

:::step{why="One component, one directory search: home (in root), u1 (in home), notes.txt (in u1)."}
3 searches, in that order.
:::

:::step{why="The last search happens inside u1's list and finds nothing."}
Resolution stops there with "no such file"; the earlier components were found fine.
:::

:::answer
3 directory searches. A path is only as good as every component on it: the failure happens at the
last component, inside u1's directory.
:::
::::

::::example{#ex-twolevel level="easy" title="Same name, different users" depth="quick"}
In a two-level directory, user u1 has `notes` and user u2 also has `notes`. Is that allowed, and what
are the two full path names?

:::step{why="Uniqueness is required only within one UFD, and u1's and u2's UFDs are different lists."}
Yes — allowed. The names are `/u1/notes` and `/u2/notes`.
:::

:::answer
Allowed. Two-level directories give each user a private namespace at the price of always searching
the MFD first.
:::
::::

:::trick{#trick-scan title="Linear-list directories: who scans everything?" depth="standard"}
In a directory stored as a linear list, **create and rename necessarily scan the whole list** (the new
name could collide with any entry), while **delete and open stop at the entry they are looking for**.
So they do not NECESSARILY scan everything. Worked use — GATE 2021: of create/delete/rename/open, the
ones that necessarily require a full scan are create and rename (options A and C).
:::

:::definition{#dir-linear-scan term="Linear-list directory and scan necessity" depth="standard"}
A directory implemented as a linear list of nodes (each node: file name + metadata, including the
block pointers) supports the operations above, but create and rename must check every node for name
uniqueness, so they require a full scan by necessity; delete and open scan only until the target node
is found. (A hashed or indexed directory structure removes even that — but the exam's linear list is
what GATE 2021 tests.)
:::

::::example{#ex-dir-scan level="gate" title="Which operations necessarily scan everything?" depth="standard"}
Directory `foo` is a linear list with entries a, b, c. For each of create a new file in foo, delete b
from foo, rename c to d, open b — does the operation NECESSARILY require a full scan of foo?

:::step{why="Create: the new name might duplicate any of the 3 existing entries, so all 3 must be checked."}
Create: yes, full scan (necessarily).
:::

:::step{why="Delete b and open b stop as soon as b's node is found (position 1 of 3) — a full scan is not necessary."}
Delete b: no. Open b: no.
:::

:::step{why="Rename c to d must check that d is not already present anywhere in the list."}
Rename: yes, full scan.
:::

:::answer
Create and rename necessarily scan everything; delete and open do not. Same pattern as GATE 2021.
:::
::::

### Acyclic-graph and general-graph directories

So far every file had exactly one path — the structure was a tree. Now let two different directories
contain an entry pointing at the SAME subdirectory: `shared`. The structure is no longer a tree but
an **acyclic graph (DAG)**: still no cycles, but a file can be reached by several paths
(`/alice/shared` and `/bob/shared` are the same directory). That is how directories are shared
without copying.

:::definition{#dir-graph term="Acyclic-graph and general-graph directories" depth="standard"}
- **Acyclic-graph directory**: sharing is allowed — several directory entries may point to the same
  subdirectory — but no path can loop back, so the structure is a DAG. Deletion must not free a
  shared subdirectory while another path still reaches it (link counts solve this).
- **General-graph directory**: links may point anywhere, including "up", so cycles are possible. Any
  traversal must remember visited nodes (or use link counts) to avoid looping forever.
:::

:::viz{#graph-viz spec="os-file-system-interface-graph" mode="animate" depth="standard"}
:::

::::example{#ex-graph-share level="medium" title="Sharing a subdirectory safely" depth="standard"}
`alice` and `bob` both have an entry pointing to the same directory `shared`. `alice` deletes her
entry `shared`. What happens to the directory and to `/bob/shared`?

:::step{why="Deleting alice's entry only decrements the shared directory's link count (2 → 1); the inode is freed only at 0."}
The directory survives; `/bob/shared` still resolves to it.
:::

:::step{why="Only when bob also deletes his entry does the count reach 0 and the directory get freed."}
Then, and only then, its blocks are released.
:::

:::answer
`/bob/shared` is unaffected. Reference counting — not traversal — is what makes shared
subdirectories safe in an acyclic graph.
:::
::::

:::note{#dirs-gate title="Why this matters in GATE" depth="quick"}
GATE 1996 computes a one-level directory's capacity from entry sizes; GATE 2021 asks which linear-list
operations necessarily scan everything; both are embedded below. **Common mistake:** counting only the
directory block when computing max files, or forgetting that rename needs the same uniqueness check as
create.
:::

## Links: hard links and symbolic (soft) links

Picture two sticky notes on the same folder: both say "see this folder". Removing one note does not
destroy the folder. A **hard link** is exactly that: a second directory entry pointing at the same
inode. Now picture a note that says "see the folder labelled X on the other shelf": a **symbolic
link** stores a path, not the folder itself — follow the note, then find the folder by name.

:::definition{#links-hard term="Hard link" depth="standard"}
`ln old new` (hard link) adds a directory entry `new` pointing to the SAME inode as `old` and
increments the inode's **link count**. No data is copied. `rm` (unlink) removes one entry and
decrements the count; the inode and its blocks are freed only when the count reaches 0. Hard links
cannot cross file systems (an inode number means nothing on another disk) and normally cannot link
directories (only the root of a mounted tree is special — see mounting).
:::

:::definition{#links-soft term="Symbolic (soft) link" depth="standard"}
`ln -s target name` creates a NEW small file of type symlink whose content is the path string
`target`, plus a directory entry `name` pointing to it. Opening `name` makes the system follow the
path — hop by hop, with a limit to catch loops. A symlink can point across file systems and to a
name that does not (yet) exist; if the target name later disappears, the symlink **dangles** —
following it fails with "no such file".
:::

:::viz{#links-viz spec="os-file-system-interface-links" mode="animate" depth="standard"}
:::

Here is the behaviour in C — create a file, hard-link it, remove the original name, then make a
symbolic link and read its target:

```c
#include <fcntl.h>
#include <stdio.h>
#include <sys/stat.h>
#include <unistd.h>

int main(void) {
    int fd = open("alpha.txt", O_WRONLY | O_CREAT | O_TRUNC, 0644);
    write(fd, "Mathematics\n", 12);
    close(fd);

    link("alpha.txt", "beta.txt");            /* hard link: same inode */
    struct stat st;
    stat("alpha.txt", &st);
    printf("after ln: links=%lu\n", (unsigned long)st.st_nlink);

    unlink("alpha.txt");                      /* rm: name gone, data alive via beta */
    stat("beta.txt", &st);
    printf("after rm alpha: beta links=%lu\n", (unsigned long)st.st_nlink);

    symlink("beta.txt", "soft.txt");          /* symbolic link: holds the path */
    char target[64];
    ssize_t n = readlink("soft.txt", target, sizeof target - 1);
    target[n] = 0;
    printf("soft.txt -> %s\n", target);
    return 0;
}
```

On Linux it prints exactly:

```text
after ln: links=2
after rm alpha: beta links=1
soft.txt -> beta.txt
```

::::example{#ex-link-count level="medium" title="Counting links" depth="standard"}
A file `x` has link count 1. The commands `ln x y`, `ln x z`, `rm x`, `rm y` run in order. After each
command, what is the link count, and after which command are the file's data blocks freed?

:::step{why="ln adds an entry for the same inode: count 1 → 2 → 3."}
After `ln x y`: 2. After `ln x z`: 3.
:::

:::step{why="rm removes an entry: 3 → 2 → 1. The count never reached 0, so the inode survives."}
After `rm x`: 2. After `rm y`: 1 — the only name left is z.
:::

:::answer
Counts: 2, 3, 2, 1. The data blocks are freed only when z is also removed (count 1 → 0). A hard link
protects content by keeping the count above zero.
:::
::::

::::example{#ex-symlink-chain level="gate" title="A chain of symbolic links" depth="standard"}
`file1` (hobbies), `file2` (friends), `file3` (courses) exist. The commands `ln -s file1 file2` and
`ln -s file2 file3` run (in the exam's model, each creates the link under the given name, replacing
any existing entry). Which information is lost, and what does reading `file3` return?

:::step{why="ln -s file1 file2 makes file2 a symlink to 'file1', replacing file2's old entry — the original friends file loses its name and is freed."}
Friends (II) is lost.
:::

:::step{why="ln -s file2 file3 likewise replaces file3's entry — courses (III) is lost."}
Courses (III) is lost. Hobbies (I) survives in file1.
:::

:::step{why="Reading file3 follows file3 → file2 → file1, landing on file1's content."}
It returns hobbies.
:::

:::answer
Lost: friends and courses — (II) and (III). Reading file3 resolves the chain to file1 and returns
hobbies. This is exactly IT 2005, embedded below.
:::
::::

:::trap{#trap-symlink-dangle title="Dangling symlinks" depth="standard"}
A symlink stores a NAME, not an inode. If the target name is later deleted, the symlink remains but
following it fails — a **dangling symlink**. Hard links never dangle (they hold the inode directly
and keep its count up). GATE's IT-2005 hinges on the opposite: the symlink REPLACES the target's
old entry, destroying the old file's only name.
:::

:::trap{#trap-link-delete title="rm removes a name, not the file" depth="standard"}
`rm x` unlinks the directory entry; the file's data survives while the link count is positive.
Believing "rm deletes the file's data immediately" breaks every link question. Also: deleting a file
inside a directory needs write permission on the DIRECTORY, not on the file.
:::

:::note{#links-gate title="Why this matters in GATE" depth="quick"}
IT-2005 and IT-2008 (both embedded below) are pure link semantics: track directory entries and link
counts step by step. **Common mistake:** thinking `ln -s` copies the file, or that `rm` frees the data
while another name still points to the inode.
:::

## Mounting file systems

A laptop has an internal disk, and you plug in a USB stick: both are disks with their own file
systems, yet after plugging in, the stick's files appear under `/mnt/usb` as if they were part of the
same tree. **Mounting** is the operation that attaches one file system at a **mount point** (a
directory) of another.

:::definition{#mounting term="Mounting" depth="standard"}
`mount(device, mount_point, type, ...)` records in the kernel's **mount table** that the subtree
rooted at `mount_point` is served by the file system on `device`. Path resolution crosses mount
points transparently: the longest matching mount point wins. `umount` removes the entry. The root
file system itself is mounted at boot from a FIXED location on the system disk — the kernel needs a
starting point before any mount table exists, which is why a disk's root directory must sit at a
fixed place on the disk (GATE 1993).
:::

:::viz{#mount-viz spec="os-file-system-interface-mount" mode="animate" depth="standard"}
:::

::::example{#ex-mount-path level="easy" title="Which file system serves a path?" depth="quick"}
The root file system is mounted at `/`; a USB file system is mounted at `/mnt/usb`. Which file system
serves `/mnt/usb/pic.jpg` and which serves `/home/u/x`?

:::step{why="Path resolution picks the longest matching mount point."}
`/mnt/usb/pic.jpg` is under `/mnt/usb` → the USB file system. `/home/u/x` matches no other mount →
the root file system.
:::

:::answer
USB for `/mnt/usb/pic.jpg`; root for `/home/u/x`. Mounting makes many disks look like one tree.
:::
::::

:::note{#mount-gate title="Why this matters in GATE" depth="quick"}
GATE 1993 (embedded below) asks where a disk's root directory should be placed: at a **fixed location
on the disk** — not in memory (it must survive reboots) and not "anywhere" (the boot code must find
it without a directory search). **Common mistake:** choosing "anywhere on the disk" — then nothing
could find it at boot.
:::

## Sharing, protection and the permission bits

Back at the records office: the slip on each folder also says who may read it. Unix encodes this as
nine bits — read, write, execute — for each of three classes: **owner**, **group**, **others**. The
three bits of a class form one octal digit, so the mode `644` means `rw-r--r--`.

:::definition{#sharing-protection term="Protection bits and access checks" depth="standard"}
The file's FCB stores the permission bits, the owner and the group. On each access the kernel picks
exactly ONE class — owner if the caller owns the file, else group if the caller's group matches, else
others — and checks only that class's bit. `chmod` changes the bits (owner or root only). Creating or
deleting a file inside a directory is governed by the write bit of the DIRECTORY, not of the file.
:::

:::derivation{#perm-bits of="sharing-protection" depth="standard"}
Each class's bits r, w, x have values 4, 2, 1. The mode is three octal digits:

$$ \text{mode} = 64 \cdot o + 8 \cdot g + 1 \cdot s \quad\text{where } o,g,s \in \{0..7\}. $$

For example `rw-r--r--` is $110_2 100_2 100_2 = 644_8$. The kernel checks
`bit(class) AND requested` for the single class that applies.
:::

:::viz{#share-viz spec="os-file-system-interface-share" mode="animate" depth="standard"}
:::

::::example{#ex-perm-check level="medium" title="Who may do what, mode 750" depth="standard"}
A file has mode 750 (`rwxr-x---`). For (a) the owner writing, (b) a group member writing, (c) another
user reading, (d) the owner executing — allowed or denied?

:::step{why="750 = owner rwx (7), group r-x (5), others none (0); each request is checked against its own class only."}
(a) owner w=1 → allowed. (b) group w=0 → denied. (c) others r=0 → denied. (d) owner x=1 → allowed.
:::

:::answer
Allowed: (a) and (d). Denied: (b) and (c). The group can read and execute but not write; others get
nothing at all.
:::
::::

::::example{#ex-share-1 level="easy" title="Sharing with a group" depth="quick"}
A project file must be readable by the whole `staff` group but writable only by its owner. What mode
and ownership achieve that, and who can delete it from the directory?

:::step{why="owner rw-, group r--, others none: mode 640, group staff."}
`chgrp staff file; chmod 640 file` — group members read, only the owner writes.
:::

:::step{why="Deletion is controlled by the directory's write bit."}
Anyone with write permission on the containing directory may delete the entry — protection of the
file does not protect its name.
:::

:::answer
Mode 640 with group `staff`. Deleting the file needs w on the directory, not on the file.
:::
::::

:::note{#perm-gate title="Why this matters in GATE" depth="quick"}
Permission questions are pure bit arithmetic plus the one-class rule. **Common mistake:** checking
all three rows, or forgetting that the file's own bits do not control deletion from its directory.
:::

## The file control block (FCB) and the in-memory picture

The last piece ties it together. On disk, each file's attributes live in its **inode** (Unix's name for
the FCB). When a file is opened, the kernel copies the inode into memory, links it into the
system-wide open-file table, and from then on works only with the inode number — never with the name
again. The directory file itself is just a list of (name, inode number) pairs; listing a directory
is reading that list.

:::definition{#fcb term="The file control block" depth="standard"}
The **FCB** holds: the file permissions, the dates (created / accessed / modified), the owner, group
and ACL, the size, and the pointers to the file's disk blocks (directly, or through index blocks —
next lesson). On disk it is the inode; in memory it is the copy in the open-file table. Everything the
system does to a file goes through its FCB.
:::

:::viz{#fcb-viz spec="os-file-system-interface-fcb" mode="animate" depth="standard"}
:::

And here is a directory being listed through the C interface — `opendir`/`readdir` simply read the
directory file's entries (sorted here, because readdir order is unspecified):

```c
#include <dirent.h>
#include <fcntl.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <unistd.h>

static int cmp(const void *a, const void *b) {
    return strcmp(*(const char **)a, *(const char **)b);
}

int main(void) {
    int fd = open("notes.txt", O_WRONLY | O_CREAT | O_TRUNC, 0644);
    write(fd, "n", 1); close(fd);
    fd = open("report.pdf", O_WRONLY | O_CREAT | O_TRUNC, 0644);
    write(fd, "r", 1); close(fd);

    DIR *d = opendir(".");
    struct dirent *e;
    const char *names[16];
    int n = 0;
    while ((e = readdir(d)) != NULL && n < 16)
        names[n++] = e->d_name;
    closedir(d);
    qsort(names, n, sizeof names[0], cmp);
    for (int i = 0; i < n; i++)
        printf("%s\n", names[i]);
    return 0;
}
```

Run in an empty directory it prints exactly:

```text
.
..
notes.txt
report.pdf
```

::::example{#ex-fcb-open level="easy" title="What open() actually does" depth="quick"}
`open("/home/u/notes.txt")` returns fd 3. List the steps the kernel performed, and state what the
system uses to refer to the file from now on.

:::step{why="Resolve the path component by component: home in /, u in home, notes.txt in u — 3 directory searches."}
Then read notes.txt's inode from u's directory entry.
:::

:::step{why="Copy the inode into memory, add an open-file table entry (offset 0, count 1), map fd 3 to it."}
From now on the system refers to the file by its inode number / open-file entry — the name is not
used again.
:::

:::answer
3 directory searches → inode found → in-memory FCB copy → open-file entry → fd 3. The file is now
known internally by its identifier, not its name.
:::
::::

:::note{#fcb-gate title="Why this matters in GATE" depth="quick"}
The FCB/inode is the bridge between this lesson and the next (allocation): the "blocks" field of the
FCB is filled by contiguous, linked or indexed allocation. **Common mistake:** thinking the directory
stores the file's data — it stores only (name, inode); the inode stores the block pointers.
:::

## GATE questions on this lesson

Each question below says what it tests and which part of the lesson to revise. Every numeric or trace
question also has its own animated walkthrough — watch it before you try the question.

**Where the root directory lives** — tests the boot/mounting reasoning; revise "Mounting file
systems":

:::pyq{id="cse-1993-ii-a-7-8" tests="mounting,dir-tree" depth="standard"}
:::

**Capacity of a one-level directory and FAT chain length** — tests directory capacity arithmetic and
the FCB/FAT fields; revise "Single-level directory" and "The file control block". The walkthrough
derives both numbers:

:::viz{#pyq96-viz spec="os-file-system-interface-pyq96" mode="animate" depth="standard"}
:::

:::pyq{id="cse-1996-b-71" tests="dir-single,fcb,ex-1996" depth="standard"}
:::

**I/O redirection** — tests the file-as-input idea; revise "Operations on files" (the redirection
note):

:::pyq{id="cse-1997-a-22" tests="file-ops,redirection-note" depth="standard"}
:::

**What a symbolic-link chain destroys** — tests soft links and entry replacement; revise "Links".
The walkthrough follows the chain:

:::viz{#pyqit5-viz spec="os-file-system-interface-pyqit5" mode="animate" depth="standard"}
:::

:::pyq{id="it-2005-cs-17" tests="links-soft,trap-symlink-dangle,ex-symlink-chain" depth="standard"}
:::

**Hard link, delete, append** — tests link counts; revise "Hard link". The walkthrough runs the exact
command sequence:

:::viz{#pyqit8-viz spec="os-file-system-interface-pyqit8" mode="animate" depth="standard"}
:::

:::pyq{id="it-2008-it-14" tests="links-hard,trap-link-delete,ex-link-count" depth="standard"}
:::

**Full scans in a linear-list directory** — tests scan necessity; revise "Linear-list directory".
The walkthrough checks all four operations:

:::viz{#pyq21-viz spec="os-file-system-interface-pyq21" mode="animate" depth="standard"}
:::

:::pyq{id="cse-2021-1-cs-15" tests="dir-linear-scan,trick-scan,ex-dir-scan" depth="standard"}
:::

::::example{#ex-1996 level="gate" title="Same pattern, our own numbers" depth="standard"}
A one-level directory lives in a single 8 KB block with 64-bit entries; the FAT has one 16-bit entry
per data block. Find (a) the maximum number of files and (b) the maximum file size in blocks.

:::step{why="Directory capacity: 8 KB = 8192 bytes; a 64-bit entry is 8 bytes."}
8192 / 8 = 1024 entries → 1024 files.
:::

:::step{why="FAT chain: a 16-bit entry holds 2^16 = 65536 values."}
Max file size = 65536 blocks.
:::

:::answer
(a) 1024 files, (b) 65536 blocks. The count comes from the directory block's capacity; the size from
the FAT entry width — same two limits as GATE 1996, different numbers.
:::
::::

## Practice

Our own questions in GATE formats: warm-ups first, then exam-level questions.

:::practice{id="nx-os-07-01-q01" depth="standard"}
:::

:::practice{id="nx-os-07-01-q02" depth="standard"}
:::

:::practice{id="nx-os-07-01-q03" depth="standard"}
:::

:::practice{id="nx-os-07-01-q04" depth="standard"}
:::

:::practice{id="nx-os-07-01-q05" depth="standard"}
:::

:::practice{id="nx-os-07-01-q06" depth="standard"}
:::

:::practice{id="nx-os-07-01-q07" depth="standard"}
:::

:::practice{id="nx-os-07-01-q08" depth="standard"}
:::

:::practice{id="nx-os-07-01-q09" depth="standard"}
:::

:::practice{id="nx-os-07-01-q10" depth="standard"}
:::

:::practice{id="nx-os-07-01-q11" depth="standard"}
:::

:::practice{id="nx-os-07-01-q12" depth="standard"}
:::

:::practice{id="nx-os-07-01-q13" depth="standard"}
:::

:::practice{id="nx-os-07-01-q14" depth="standard"}
:::

## Summary

:::summary{#summary-card title="Summary" depth="quick"}
- A **file** is named bytes; its **attributes** (name, identifier, type, location, size, protection,
  timestamps, owner) live in its **FCB** — the inode on disk, an in-memory copy while open.
- Operations: create, write, read, reposition (seek), delete (unlink), truncate, open/close. I/O
  redirection just points a process's input/output at a file; pipes are unnamed files.
- **open()** resolves the path (one directory search per component), copies the FCB into memory and
  returns an **fd**. Per-process table: fd → entry; system-wide table: FCB pointer, offset, open
  count. Each open() gets its **own offset**; **fork()/dup() share** the entry and the offset.
- Access methods: **sequential** (scan in order), **direct** (`block = floor(n·r/b)`, `offset =
  (n·r) mod b` — O(1)), **indexed** (probe the index, then one block; multi-level if the index is on
  disk).
- Directories: **single-level** (one global list, capacity = entries per block), **two-level** (MFD +
  per-user UFDs), **tree** (one parent, one absolute path; resolution = one search per component),
  **acyclic graph** (shared subdirectories, several paths, ref counts), **general graph** (cycles
  possible; traverse with visited set / link counts). In a **linear list**, create and rename
  necessarily scan everything; delete and open stop when found.
- **Hard link** (`ln`): another entry for the same inode, count up; data freed only at count 0;
  cannot cross file systems. **Symbolic link** (`ln -s`): a new file containing a path; resolved hop
  by hop; dangles if the target name vanishes.
- **Mounting** attaches one file system at a mount point; the longest matching mount point serves a
  path; the root directory must sit at a **fixed location on the disk** so boot can find it.
- **Protection**: 9 bits (rwx for owner/group/others) as three octal digits; only the caller's class
  is checked; deleting a file needs write permission on its directory.
:::
