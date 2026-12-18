import type { Page } from '@/learn/types'
import { prog } from '../prog'

/*
 * Dynamic memory in C and C++ — pages 4 and 5: the four classic bugs (leak,
 * dangling pointer, double free, overflow), and the tools that find them.
 */

export const bugs: Page = {
  id: 'bugs',
  title: 'Leaks, dangling pointers, double frees',
  summary: 'Forget a free and memory leaks. Use a block after freeing it, or free it twice, and the program\'s memory is corrupted. Most come from early returns and shared pointers.',
  minutes: 12,
  blocks: [
    {
      t: 'md',
      md: `Manual memory has four classic bugs:

1. **Leak**: a block is never freed. Usually the last pointer to it was overwritten, or a function returned early on an error path and skipped the \`free\`. A short program loses nothing (the system takes everything back at exit), but a long-running one grows until it is killed.
2. **Dangling pointer, use after free**: a block is freed while another pointer still holds its address, and that pointer is used later. The allocator may already have handed the block to someone else.
3. **Double free**: the same block is freed twice. The allocator's own records get corrupted, which can crash much later, far from the bug, or be exploited.
4. **Buffer overflow**: writing past the end of a block, into the allocator's records or a neighbouring block. A classic is forgetting the extra byte for a string's \`'\\0'\`.

Two habits prevent most of them:

- **One clear owner per block.** Decide which function or struct frees it, write it in a comment, and have everyone else only borrow it.
- **One way out of a function.** Free everything at a single exit (or a \`goto cleanup;\` label in C), so early returns cannot skip it. In C++, let an object's destructor do it, and every way out is covered.`,
    },
    { t: 'viz', algo: 'pl-dyn-leak', caption: 'Overwrite the only pointer to a block and the block can never be freed. Switch to "fixed" to free it first.' },
    {
      t: 'lab',
      title: 'Counting the frees',
      code: {
        c: prog`
#include <stdio.h>
#include <stdlib.h>

static int allocs = 0, frees = 0;

void *counted_malloc(size_t size) {
    allocs++;
    return malloc(size);
}

void counted_free(void *p) {
    if (p != NULL) {
        frees++;
    }
    free(p);
}

// Buggy: an early return skips the free.
int process_buggy(int value) {
    int *buf = counted_malloc(4 * sizeof *buf);
    if (buf == NULL) {
        return -1;
    }
    if (value < 0) {
        return -1;                          // leak: buf is never freed
    }
    buf[0] = value;
    int result = buf[0] * 2;
    counted_free(buf);
    return result;
}

// Fixed: one way out, and it always frees.
int process_fixed(int value) {
    int *buf = counted_malloc(4 * sizeof *buf);
    if (buf == NULL) {
        return -1;
    }
    int result = -1;
    if (value >= 0) {
        buf[0] = value;
        result = buf[0] * 2;
    }
    counted_free(buf);
    return result;
}

void report(const char *name) {
    printf("%s: %d allocations, %d frees, %d leaked\n", name, allocs, frees, allocs - frees);
    allocs = 0;
    frees = 0;
}

int main(void) {
    int inputs[3] = {4, -1, 7};
    for (int i = 0; i < 3; i++) {
        process_buggy(inputs[i]);
    }
    report("buggy");
    for (int i = 0; i < 3; i++) {
        process_fixed(inputs[i]);
    }
    report("fixed");
    return 0;
}
`,
        cpp: prog`
#include <iostream>

struct Buffer {
    static inline int made = 0;
    static inline int destroyed = 0;
    int data[4] = {};
    Buffer() { made++; }
    ~Buffer() { destroyed++; }
};

// Buggy: an early return skips the delete.
int processBuggy(int value) {
    Buffer *buf = new Buffer;
    if (value < 0) {
        return -1;                          // leak: buf is never deleted
    }
    buf->data[0] = value;
    int result = buf->data[0] * 2;
    delete buf;
    return result;
}

// Fixed: one way out, and it always deletes.
int processFixed(int value) {
    Buffer *buf = new Buffer;
    int result = -1;
    if (value >= 0) {
        buf->data[0] = value;
        result = buf->data[0] * 2;
    }
    delete buf;
    return result;
}

void report(const char *name) {
    std::cout << name << ": " << Buffer::made << " allocations, " << Buffer::destroyed
              << " frees, " << Buffer::made - Buffer::destroyed << " leaked\n";
    Buffer::made = 0;
    Buffer::destroyed = 0;
}

int main() {
    int inputs[3] = {4, -1, 7};
    for (int v : inputs) {
        processBuggy(v);
    }
    report("buggy");
    for (int v : inputs) {
        processFixed(v);
    }
    report("fixed");
}
`,
      },
      out: {
        c: 'buggy: 3 allocations, 2 frees, 1 leaked\nfixed: 3 allocations, 3 frees, 0 leaked\n',
        cpp: 'buggy: 3 allocations, 2 frees, 1 leaked\nfixed: 3 allocations, 3 frees, 0 leaked\n',
      },
      note: 'The input -1 takes the early return, and in the buggy version that path never frees its block. Counting allocations against frees is the idea behind every leak checker. In C++ a std::unique_ptr<Buffer> would make the buggy version correct as written, because its destructor runs on every return.',
    },
    {
      t: 'compare',
      title: 'The four classic bugs',
      rows: [
        { aspect: 'Leak', cells: { c: 'a path that skips `free`', cpp: 'a path that skips `delete` (or an exception)' } },
        { aspect: 'Use after free', cells: { c: 'a second pointer used after `free`', cpp: 'a pointer or reference used after `delete`, or into a vector that grew' } },
        { aspect: 'Double free', cells: { c: '`free(p)` twice, often via two pointers', cpp: '`delete p` twice, or two owners of one object' } },
        { aspect: 'Overflow', cells: { c: 'writing at `a[n]`, or no room for `\'\\0\'`', cpp: 'the same with `new[]`; `.at(i)` on containers checks' } },
        { aspect: 'The structural fix', cells: { c: 'one owner, one exit, `p = NULL` after free', cpp: 'RAII: containers and smart pointers' } },
      ],
    },
    { t: 'check', ids: ['dyn-bug-leak', 'dyn-bug-which', 'dyn-bug-double', 'dyn-bug-string'] },
  ],
}

export const tools: Page = {
  id: 'tools',
  title: 'Tools that find memory bugs',
  summary: 'Memory bugs often look fine when tested. AddressSanitizer and Valgrind watch every access and report leaks, overflows and use after free at the exact line.',
  minutes: 11,
  blocks: [
    {
      t: 'md',
      md: `The worst thing about memory bugs is that the program often **seems to work**. A use after free reads the old value until the block is reused; an overflow by one byte lands in padding; a leak is invisible until the server has run for a week. So you do not look for them by eye: you run tools that check every access.

- **AddressSanitizer (ASan)**: compile with \`-fsanitize=address -g\` (GCC and Clang, also MSVC). The program runs about twice as slow and stops at the **first** bad access with a report: what went wrong, the line, and where the block was allocated and freed. Its leak checker reports what was never freed when the program ends.
- **Valgrind** (Linux, macOS on Intel): \`valgrind --leak-check=full ./prog\` runs the unchanged program on a simulated CPU, 20 to 50 times slower, and reports invalid reads and writes and every leak.
- **Compiler warnings**: \`-Wall -Wextra\` already catch returning the address of a local, and GCC's \`-fanalyzer\` finds some leaks and double frees without running anything.

An ASan report looks like this (shortened):

\`\`\`text
ERROR: AddressSanitizer: heap-use-after-free
READ of size 4 at 0x602000000010 thread T0
    #0 in main demo.c:9
freed by thread T0 here:
    #0 in free
    #1 in main demo.c:7
previously allocated by thread T0 here:
    #0 in malloc
    #1 in main demo.c:5
\`\`\`

Read it bottom up: allocated at line 5, freed at line 7, used at line 9. Run your tests under ASan regularly, not just when something breaks.`,
    },
    { t: 'viz', algo: 'pl-dyn-dangle', caption: 'After free(p), q still holds the address. The next malloc reuses the block, and *q reads the new owner\'s data.' },
    {
      t: 'lab',
      title: 'A string the caller must free',
      code: {
        c: prog`
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

// Returns a new string a + b on the heap. The caller owns it and must free it.
char *join(const char *a, const char *b) {
    size_t la = strlen(a), lb = strlen(b);
    char *s = malloc(la + lb + 1);          // + 1 for the '\0' that ends the string
    if (s == NULL) {
        return NULL;
    }
    memcpy(s, a, la);
    memcpy(s + la, b, lb + 1);              // copies b's '\0' too
    return s;
}

int main(void) {
    char *s = join("hello, ", "world");
    if (s == NULL) {
        return 1;
    }
    printf("joined: %s\n", s);
    printf("length %zu, plus 1 byte for the end mark\n", strlen(s));
    free(s);                                // main owns s, so main frees it
    return 0;
}
`,
        cpp: prog`
#include <cstring>
#include <iostream>

// Returns a new string a + b on the heap. The caller owns it and must delete[] it.
// (Real C++ would return std::string, which manages the block itself.)
char *join(const char *a, const char *b) {
    std::size_t la = std::strlen(a), lb = std::strlen(b);
    char *s = new char[la + lb + 1];        // + 1 for the '\0' that ends the string
    std::memcpy(s, a, la);
    std::memcpy(s + la, b, lb + 1);         // copies b's '\0' too
    return s;
}

int main() {
    char *s = join("hello, ", "world");
    std::cout << "joined: " << s << "\n";
    std::cout << "length " << std::strlen(s) << ", plus 1 byte for the end mark\n";
    delete[] s;                             // main owns s, so main frees it
}
`,
      },
      out: {
        c: 'joined: hello, world\nlength 12, plus 1 byte for the end mark\n',
        cpp: 'joined: hello, world\nlength 12, plus 1 byte for the end mark\n',
      },
      note: 'The comment above join is part of its contract: it says who frees the result. Forgetting the + 1 would make memcpy write the \'\\0\' one byte past the block, a heap overflow that ASan reports at once and that a normal run usually hides. Try the lab locally with -fsanitize=address after removing the + 1.',
    },
    {
      t: 'compare',
      title: 'Finding memory bugs',
      rows: [
        { aspect: 'AddressSanitizer', cells: { c: '`gcc -fsanitize=address -g prog.c`', cpp: '`g++ -fsanitize=address -g prog.cpp`' } },
        { aspect: 'Valgrind', cells: { c: '`valgrind --leak-check=full ./prog`', cpp: '`valgrind --leak-check=full ./prog`' } },
        { aspect: 'Undefined behaviour checks', cells: { c: '`-fsanitize=undefined`', cpp: '`-fsanitize=undefined`' } },
        { aspect: 'Without running', cells: { c: '`-Wall -Wextra`, `gcc -fanalyzer`', cpp: '`-Wall -Wextra`, `clang-tidy`' } },
        { aspect: 'Avoid the bugs instead', cells: { c: 'one owner per block, documented', cpp: '`std::vector`, `std::string`, `std::unique_ptr`' } },
      ],
    },
    {
      t: 'callout',
      kind: 'insight',
      title: 'Why the other five languages skip this topic',
      md: 'Java, Python, JavaScript and Go have a garbage collector, so a block is freed only when nothing can reach it: no dangling pointers and no double frees (leaks are still possible, by keeping references you no longer need). Rust has no collector but its compiler proves, before the program runs, that every block has one owner and is freed once (topic *Ownership and borrowing*). C and C++ trust you instead, which is why these tools exist.',
    },
    { t: 'check', ids: ['dyn-tool-which', 'dyn-tool-read', 'dyn-tool-seems', 'dyn-tool-match'] },
  ],
}
