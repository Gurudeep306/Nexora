---
id: virtual-memory-in-hardware
subject: coa
chapter: storage-and-virtual-memory
title: The TLB and the cache
order: 3
prerequisites: [disk-time]
pyq_topics: [coa/memory, coa/cache]
est_minutes: 45
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples, figures and pictures. Every number is computed, and checked by a second program."
  - "Facts checked against Patterson and Hennessy, Computer Organization and Design, chapter 5, and Hennessy and Patterson, Computer Architecture: A Quantitative Approach, appendix B."
updated: "2026-12-28"
---

Two programs run at the same time. Both write to address 2000. And neither destroys what the other has written.
How can one address be two places?

Because the address in a program is **not** the real one. On its way to memory, the hardware exchanges it, billions of times a second.

Scope: **GATE 2027**. How the operating system chooses pages belongs to that subject. Here you see the part that is built in hardware: TLB, page tables, and how they get on with the cache.

:::why{#why}
- **The problem:** Many programs share one memory. Each wants to begin at 0, and none may touch the others.
- **The obvious way:** Give each program one piece of memory, and add where it begins.
- **Where it hurts:** Pieces of different size leave holes. And a program larger than memory cannot run at all.
- **The idea:** Cut everything into **pages** of equal size. A table says where each page really is, or that it is still on the disk.
:::

:::terms{#terms}
- **Virtual address:** The address the program uses.
- **Physical address:** The real one, in main memory.
- **Page, frame:** A piece of the program, and a place of the same size in memory.
- **Offset:** The place inside the page. It is never changed.
- **Page table:** Says for each page which frame it is in. It lies in main memory.
- **TLB:** A small, fast memory in the processor with the last translations.
- **Page fault:** The page is not in memory. It must come from the disk.
- **Synonyms:** Two virtual addresses for one physical address.
:::

## A slip with door numbers

Asha and Bilal both have a “drawer 2”. Choose a drawer, then change the person.

:::machine{#fig-slip spec="coa-10-slip" depth="quick"}
:::

- Everyone counts their own drawers from 0. That is the **virtual** number.
- The slip gives the real door. That is the **page table**.
- What is not on your slip, you cannot open. So the programs are safe from each other.

## One address on its way

Send three addresses: one the TLB knows, one it does not know, and one whose page is on the disk.

:::machine{#fig-translate spec="coa-10-translate" depth="quick"}
:::

| What happens | Trips to memory | Time |
|---|---|---|
| TLB hit | 1, for the word | about 100 ns |
| TLB miss | the tables, then the word | a few hundred ns |
| Page fault | the disk first | about 10 ms |

:::world{#world}
- **Your phone:** Every app believes it has the memory for itself.
- **Too many open programs:** Memory is full, pages go to the disk and back, and everything becomes slow.
- **Shared libraries:** One copy in memory appears in many programs, each with a page number of its own.
- **When it is not this simple:** Processors have several TLBs and special caches for page tables. GATE asks with one TLB.
:::

## Size of the page and the tables

**Picture it:** a phone book too thick to carry. Cut it into thin books of equal size, and make a small one that says which thin book to take.

The address has 46 bits, with three tables. Change the offset until everything fits.

:::machine{#fig-split spec="coa-10-split" depth="quick"}
:::

**Rule:** a page of $2^p$ bytes holds $2^{p-e}$ entries of $2^e$ bytes. If every table fills one page, $L$ levels and the offset make up the address:

$$L \times (p - e) + p = \text{bits of the virtual address}$$

With one table for everything:

$$\text{table size} = \frac{2^{\text{virtual bits}}}{\text{page size}} \times \text{entry size}$$

And with a TLB, only a miss pays for the $L$ tables:

$$T = \text{TLB} + \text{memory} + \text{miss ratio} \times L \times \text{memory}$$

::::example{#ex-page level="medium" title="Two levels, 32 bits" depth="quick"}
A virtual address has 32 bits. There are two levels of page tables, each table fills exactly one page, and an entry has 4 bytes. How large is a page?

:::step{why="Call the page size 2 to the power p. An entry has 2² bytes."}
Each index has $p - 2$ bits.
:::

:::step{why="Two indexes and the offset."}
$2(p - 2) + p = 32$, so $3p = 36$.
:::

:::answer
$p = 12$: a page has **4 KB**. The address is cut into 10, 10 and 12 bits.
:::
::::

:::machine{#fig-ex-split spec="coa-10-ex-split" depth="quick"}
:::

**Spot it:** “three-level paged page table”, “occupies exactly one page”, “PTE is 32 bits”, “TLB hit ratio”, “size of the page table”.

:::trick{#trick-page title="One line for the page size" depth="quick"}
Solve the rule once and for all: add $L \times e$ to the address bits and divide by $L + 1$.

- **Works when:** every table, the first one too, fills exactly one page.
- **Fails when:** the first table is smaller. Then the division leaves a rest, or the page size is given anyway.
- **Example:** 32 bits, 2 levels, entries of $2^2$ bytes: $(32 + 4)/3 = 12$, so 4 KB.
:::

::::example{#ex-flat view="row" level="easy" title="One flat table" adds="how large is it without levels?" depth="quick"}
Virtual addresses have 32 bits, pages 4 KB, entries 4 bytes. How large is a page table with one level?

:::step{why="32 bits minus 12 for the offset."}
$2^{20}$ pages.
:::

:::answer
$2^{20} \times 4 = $ **4 MB**, for every running program.
:::

:::machine{#fig-ex-table spec="coa-10-ex-table" depth="quick"}
:::
::::

::::example{#ex-levels view="row" level="medium" title="How many levels?" adds="count levels instead of bits" depth="quick"}
Virtual addresses have 48 bits, pages 4 KB, entries 8 bytes. No table may be larger than a page. How many levels does it take?

:::step{why="A page holds 4096/8 entries."}
$2^9$ entries, so 9 bits for an index.
:::

:::step{why="48 minus 12 for the offset."}
$36$ bits are left to translate.
:::

:::answer
$36/9 = $ **4 levels**. This is what most laptops use.
:::
::::

::::example{#ex-tlb view="row" level="gate" title="The average time" adds="hits and misses of the TLB" depth="quick"}
The TLB takes 5 ns and has the page in 90% of all cases. A trip to memory takes 100 ns, the page table has two levels. There is no cache. How long does an access take on average?

:::step{why="Everyone pays the TLB and the word."}
$5 + 100 = 105$ ns.
:::

:::step{why="One in ten also pays two tables."}
$0.1 \times 200 = 20$ ns.
:::

:::answer
**125 ns.**
:::

:::machine{#fig-ex-tlb spec="coa-10-ex-tlb" depth="quick"}
:::
::::

:::pyq{id="cse-2013-cs-52" view="row" title="Three levels, 46 bits" tests="fig-split,trick-page" depth="quick"}
:::
:::practice{id="nx-coa-10-03-q01" view="row" title="Page size for 39 bits" depth="quick"}
:::
:::practice{id="nx-coa-10-03-q02" view="row" title="Size of a flat table" depth="quick"}
:::
:::practice{id="nx-coa-10-03-q03" view="row" title="Average with three levels" depth="quick"}
:::

## Two names for one block

The TLB comes first, then the cache: that is safe, but slow. It would be better to ask both **at the same time**. Then the cache must begin with the virtual address.

**Picture it:** a letter has the new flat number, but still the old street. If you only need the flat number to begin, you can start at once.

:::machine{#fig-overlap spec="coa-10-overlap" depth="quick"}
:::

The offset is the same before and after the translation. If the index of the cache lies **inside** it, nothing can go wrong. If it sticks out, look at what may happen:

:::machine{#fig-colours spec="coa-10-colours" depth="quick"}
:::

**Rule:** compare one way of the cache with one page:

$$\text{colours} = \frac{\text{cache size} / \text{ways}}{\text{page size}}$$

- 1 or less: safe, cache and TLB can work at the same time.
- More than 1: the operating system must give all names of one frame the same **colour**, that is, the same lowest bits of the page number.

::::example{#ex-colours level="medium" title="A cache of 512 KB" depth="quick"}
A cache has 512 KB and 4 ways. It is indexed with the virtual address. Pages have 8 KB. How many colours are needed?

:::step{why="One way is a quarter of the cache."}
$512 / 4 = 128$ KB.
:::

:::step{why="How many pages fit into one way?"}
$128 / 8 = 16$.
:::

:::answer
**16 colours.** So 4 bits of the page number go into the index. The block size was not needed.
:::
::::

**Spot it:** “virtually indexed, physically tagged”, “synonyms”, “page colours”, “TLB and cache are accessed in parallel”.

:::trick{#trick-way title="One way against one page" depth="quick"}
Do not count index bits. Divide the cache by its ways, then by the page. The result is the number of colours. Block size and address length do not matter.

- **Works when:** the cache is indexed with the virtual address.
- **Fails when:** it is indexed with the physical address. Then two names always meet in one set.
- **Example:** 64 KB, 2 ways, pages of 4 KB: $32/4 = 8$ colours.
:::

::::example{#ex-safe view="row" level="easy" title="Exactly one page" adds="a cache that is safe" depth="quick"}
A cache has 32 KB and 8 ways, pages have 4 KB. Can it be asked at the same time as the TLB without any trouble?

:::step{why="One way of the cache."}
$32/8 = 4$ KB, exactly one page.
:::

:::answer
**Yes.** Index and block offset together have 12 bits, as many as the page offset. Many laptops are built like this.
:::
::::

::::example{#ex-ways view="row" level="medium" title="More ways instead of colours" adds="the hardware cures it" depth="quick"}
A cache has 32 KB and 4 ways, pages have 4 KB. How many ways would it need, at the same size, so that no index bit is translated?

:::step{why="One way may be at most one page."}
$32 / \text{ways} \le 4$.
:::

:::answer
**8 ways.** With 4 ways, one bit sticks out, and 2 colours are needed.
:::

:::machine{#fig-ex-overlap spec="coa-10-ex-overlap" depth="quick"}
:::
::::

::::example{#ex-names view="row" level="gate" title="Which page may share?" adds="use the colour" depth="quick"}
A cache has 64 KB and 4 ways and is indexed with the virtual address. Pages have 4 KB. One program sees a frame as page 18. A second program gets one of the pages 44, 45, 46, 47 for the same frame. Which one is safe?

:::step{why="One way has 16 KB, that is 4 pages."}
4 colours: the last 2 bits of the page number.
:::

:::step{why="18 is 10010."}
Colour 10, that is $18 \bmod 4 = 2$.
:::

:::answer
**Page 46**, because $46 \bmod 4 = 2$ too.
:::

:::machine{#fig-ex-colours spec="coa-10-ex-colours" depth="quick"}
:::
::::

:::pyq{id="cse-2013-cs-53" view="row" title="Colours for a cache of 1 MB" tests="fig-overlap,trick-way" depth="quick"}
:::
:::practice{id="nx-coa-10-03-q04" view="row" title="How many colours?" depth="quick"}
:::
:::practice{id="nx-coa-10-03-q05" view="row" title="How many ways?" depth="quick"}
:::
:::practice{id="nx-coa-10-03-q06" view="row" title="Four statements" depth="quick"}
:::

## Mistakes that cost marks

:::trap{#trap-miss title="A TLB miss is not a page fault" depth="quick"}
After a TLB miss the page is usually in memory. The table must be read, no more. Only when the **table** has no frame is it a page fault.
:::

:::trap{#trap-entry title="Bits or bytes of an entry" depth="quick"}
“The PTE is 32 bits in size” means 4 bytes, so $e = 2$. If you take 32 as bytes, the page size comes out wrong.
:::

:::trap{#trap-word title="The word itself also costs a trip" depth="quick"}
Two levels mean **three** trips to memory after a TLB miss: two tables and the word.
:::

:::summary{#summary}
- The page number is translated, the offset never.
- TLB hit: one trip to memory. Miss: one more for each level. Page fault: the disk.
- Tables that fill a page: $L(p - e) + p$ gives the bits of the address.
- Flat table: number of pages × size of an entry.
- Colours: one way of the cache divided by the page size.
- No colours are needed if one way is not larger than a page.
:::
