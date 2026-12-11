import type { Page } from '@/learn/types'
import { prog } from '../prog'

/*
 * Arrays and lists — pages 4 and 5: how growable lists grow (capacity and
 * amortised cost), and arrays of arrays.
 */

export const growth: Page = {
  id: 'growth',
  title: 'How lists grow',
  summary: 'Length and capacity: a growable list keeps spare room, and when it runs out it moves to a block twice the size. Why that makes appending cheap on average.',
  minutes: 12,
  blocks: [
    {
      t: 'md',
      md: `A growable list is an array with spare room. It tracks two numbers:

- **length** (or size): how many items it holds now;
- **capacity**: how many fit in its current block of memory.

Appending while length < capacity just writes into the next free slot. When the block is full, the list asks for a **new, bigger block**, copies every item across and frees the old one. Copying n items is slow, so the trick is to grow by a **factor**, not by one: double the capacity (C++'s libstdc++, Go for small slices, Rust), or grow by about 1.5× (Java's ArrayList, Microsoft's C++ library), or by about 1/8 (CPython).

Doubling means the copies get rarer as the list grows. For n appends the total copying is less than 2n, so each append costs a constant amount **on average**: **amortised O(1)**, even though one unlucky append copies everything.`,
    },
    { t: 'viz', algo: 'pl-arr-grow', caption: 'Each time the block fills, a new one twice the size is made and the items are copied across. Count the copies against the appends.' },
    {
      t: 'lab',
      title: 'Watching the capacity',
      code: {
        c: prog`
#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int *data = NULL;                    // no block yet
    int length = 0, capacity = 0, copied = 0;
    for (int x = 1; x <= 10; x++) {
        if (length == capacity) {
            capacity = capacity == 0 ? 1 : capacity * 2;
            int *bigger = realloc(data, capacity * sizeof *bigger); // new block, items copied
            if (bigger == NULL) {
                free(data);
                return 1;
            }
            data = bigger;
            copied += length;
            printf("grew to %d\n", capacity);
        }
        data[length++] = x;
    }
    printf("length %d, capacity %d\n", length, capacity);
    printf("copied %d items in all\n", copied);
    free(data);
    return 0;
}
`,
        cpp: prog`
#include <iostream>
#include <vector>

int main() {
    std::vector<int> v;
    int copied = 0;
    for (int x = 1; x <= 10; x++) {
        std::size_t before = v.capacity();
        if (v.size() == before) {
            copied += v.size();          // a full vector copies (moves) all on growth
        }
        v.push_back(x);
        if (v.capacity() != before) {
            std::cout << "grew to " << v.capacity() << "\n";
        }
    }
    std::cout << "length " << v.size() << ", capacity " << v.capacity() << "\n";
    std::cout << "copied " << copied << " items in all\n";
}
`,
        java: prog`
public class Main {
    // ArrayList hides its capacity, so this is the same idea by hand
    // (ArrayList itself grows by 1.5x).
    public static void main(String[] args) {
        int[] data = new int[0];
        int length = 0, copied = 0;
        for (int x = 1; x <= 10; x++) {
            if (length == data.length) {
                int[] bigger = new int[data.length == 0 ? 1 : data.length * 2];
                for (int i = 0; i < length; i++) {
                    bigger[i] = data[i];
                }
                copied += length;
                data = bigger;
                System.out.println("grew to " + data.length);
            }
            data[length++] = x;
        }
        System.out.println("length " + length + ", capacity " + data.length);
        System.out.println("copied " + copied + " items in all");
    }
}
`,
        python: prog`
# A Python list hides its capacity, so this is the same idea by hand.
data = []
capacity = 0
length = 0
copied = 0
for x in range(1, 11):
    if length == capacity:
        capacity = 1 if capacity == 0 else capacity * 2
        bigger = [None] * capacity
        for i in range(length):
            bigger[i] = data[i]
        copied += length
        data = bigger
        print("grew to", capacity)
    data[length] = x
    length += 1
print(f"length {length}, capacity {capacity}")
print(f"copied {copied} items in all")
`,
        js: prog`
// A JavaScript array hides its capacity, so this is the same idea by hand.
let data = [];
let capacity = 0;
let length = 0;
let copied = 0;
for (let x = 1; x <= 10; x++) {
  if (length === capacity) {
    capacity = capacity === 0 ? 1 : capacity * 2;
    const bigger = new Array(capacity);
    for (let i = 0; i < length; i++) {
      bigger[i] = data[i];
    }
    copied += length;
    data = bigger;
    console.log("grew to", capacity);
  }
  data[length] = x;
  length++;
}
console.log(${'`'}length ${'$'}{length}, capacity ${'$'}{capacity}${'`'});
console.log(${'`'}copied ${'$'}{copied} items in all${'`'});
`,
        go: prog`
package main

import "fmt"

func main() {
	s := make([]int, 0, 4) // room for 4 up front
	copied := 0
	for x := 1; x <= 10; x++ {
		before := cap(s)
		if len(s) == before {
			copied += len(s) // a full slice is copied to a new array
		}
		s = append(s, x)
		if cap(s) != before {
			fmt.Println("grew to", cap(s))
		}
	}
	fmt.Printf("length %d, capacity %d\n", len(s), cap(s))
	fmt.Printf("copied %d items in all\n", copied)
}
`,
        rust: prog`
fn main() {
    let mut v: Vec<i32> = Vec::new();
    let mut copied = 0;
    for x in 1..=10 {
        let before = v.capacity();
        if v.len() == before {
            copied += v.len(); // a full Vec moves its items to a new block
        }
        v.push(x);
        if v.capacity() != before {
            println!("grew to {}", v.capacity());
        }
    }
    println!("length {}, capacity {}", v.len(), v.capacity());
    println!("copied {copied} items in all");
}
`,
      },
      out: {
        c: 'grew to 1\ngrew to 2\ngrew to 4\ngrew to 8\ngrew to 16\nlength 10, capacity 16\ncopied 15 items in all\n',
        cpp: 'grew to 1\ngrew to 2\ngrew to 4\ngrew to 8\ngrew to 16\nlength 10, capacity 16\ncopied 15 items in all\n',
        java: 'grew to 1\ngrew to 2\ngrew to 4\ngrew to 8\ngrew to 16\nlength 10, capacity 16\ncopied 15 items in all\n',
        python: 'grew to 1\ngrew to 2\ngrew to 4\ngrew to 8\ngrew to 16\nlength 10, capacity 16\ncopied 15 items in all\n',
        js: 'grew to 1\ngrew to 2\ngrew to 4\ngrew to 8\ngrew to 16\nlength 10, capacity 16\ncopied 15 items in all\n',
        go: 'grew to 8\ngrew to 16\nlength 10, capacity 16\ncopied 12 items in all\n',
        rust: 'grew to 4\ngrew to 8\ngrew to 16\nlength 10, capacity 16\ncopied 12 items in all\n',
      },
      note: 'Ten appends, five new blocks, 15 copies: 1 + 2 + 4 + 8, under two per append. Rust skips the tiny sizes and starts a Vec of small items at capacity 4, and the Go version asks for 4 up front with make (where an empty slice starts depends on the Go version), so both copy 4 + 8 = 12. C++, Go and Rust report their real capacity; Java, Python and JavaScript hide it, so their version does by hand what the library does inside.',
    },
    {
      t: 'compare',
      title: 'Capacity',
      rows: [
        { aspect: 'See it', cells: { c: 'you keep it yourself', cpp: '`v.capacity()`', java: 'hidden', python: 'hidden', js: 'hidden', go: '`cap(s)`', rust: '`v.capacity()`' } },
        { aspect: 'Reserve room in advance', cells: { c: '`malloc(n * sizeof *p)`', cpp: '`v.reserve(n)`', java: '`new ArrayList<>(n)`', python: 'none (build with a comprehension)', js: 'none', go: '`make([]int, 0, n)`', rust: '`Vec::with_capacity(n)`' } },
        { aspect: 'Grows by', cells: { c: 'what you choose', cpp: '2× (libstdc++), 1.5× (MSVC)', java: '1.5×', python: 'about 1.125× plus a little', js: 'engine-specific', go: '2× while small, then about 1.25×', rust: '2× (from 4 for small items)' } },
      ],
    },
    {
      t: 'only',
      langs: ['cpp', 'rust', 'go'],
      blocks: [
        {
          t: 'callout',
          kind: 'pitfall',
          title: 'Growth moves the items',
          md: 'After a growth the items live at new addresses. In C++ every pointer, reference and iterator into the vector is then invalid, and using one is undefined behaviour. Rust\'s borrow checker refuses to compile code that keeps a reference across a push. In Go, an old slice still points at the old array and stops seeing new changes.',
        },
      ],
    },
    {
      t: 'callout',
      kind: 'tip',
      title: 'Reserve when you know the size',
      md: 'If you know you will add 1,000,000 items, reserve room once (`reserve`, `with_capacity`, `make([]int, 0, n)`, `new ArrayList<>(n)`). That replaces about 20 growths and their copying with one allocation.',
    },
    { t: 'check', ids: ['ar-gro-copies', 'ar-gro-cap', 'ar-gro-why', 'ar-gro-reserve'] },
  ],
}

export const grid: Page = {
  id: 'grid',
  title: 'Arrays of arrays',
  summary: 'Two-dimensional data: a grid of rows and columns, stored as one block (C, Go and Rust arrays) or as a list of separate rows. Row-major order, and Python\'s shared-rows trap.',
  minutes: 11,
  blocks: [
    {
      t: 'md',
      md: `A table, a board or an image is **two-dimensional**: rows and columns. \`g[r][c]\` is row r, column c. There are two ways to store it:

- **One block, row after row** (row-major order): C's \`int g[3][4]\`, Go's \`[3][4]int\`, Rust's \`[[i32; 4]; 3]\`, C++'s \`std::array<std::array<int, 4>, 3>\`. Row 0's four items, then row 1's, and so on; \`g[r][c]\` is at position r × 4 + c of the block.
- **A list of separate rows**: Java's \`int[][]\`, Python's list of lists, JavaScript's array of arrays, Go's \`[][]int\`, C++'s \`std::vector<std::vector<int>>\`, Rust's \`Vec<Vec<i32>>\`. Each row is its own array, so rows can even have different lengths ("jagged" arrays).

Either way, walking along a row (\`c\` changing fastest) is the cache-friendly order: it reads memory that sits together.`,
    },
    {
      t: 'lab',
      title: 'A times table',
      code: {
        c: prog`
#include <stdio.h>

int main(void) {
    int g[3][4];                         // 3 rows of 4, one block
    for (int r = 0; r < 3; r++) {
        for (int c = 0; c < 4; c++) {
            g[r][c] = (r + 1) * (c + 1);
        }
    }
    for (int r = 0; r < 3; r++) {
        for (int c = 0; c < 4; c++) {
            printf(c == 0 ? "%d" : " %d", g[r][c]);
        }
        printf("\n");
    }
    int sum = 0;
    for (int r = 0; r < 3; r++) {
        sum += g[r][2];                  // column 2 of every row
    }
    printf("column 2 sum: %d\n", sum);
    return 0;
}
`,
        cpp: prog`
#include <iostream>
#include <vector>

int main() {
    std::vector<std::vector<int>> g(3, std::vector<int>(4)); // 3 rows of 4
    for (int r = 0; r < 3; r++) {
        for (int c = 0; c < 4; c++) {
            g[r][c] = (r + 1) * (c + 1);
        }
    }
    for (const auto &row : g) {
        for (std::size_t c = 0; c < row.size(); c++) {
            std::cout << (c == 0 ? "" : " ") << row[c];
        }
        std::cout << "\n";
    }
    int sum = 0;
    for (const auto &row : g) {
        sum += row[2];                   // column 2 of every row
    }
    std::cout << "column 2 sum: " << sum << "\n";
}
`,
        java: prog`
public class Main {
    public static void main(String[] args) {
        int[][] g = new int[3][4];       // an array of 3 row arrays
        for (int r = 0; r < 3; r++) {
            for (int c = 0; c < 4; c++) {
                g[r][c] = (r + 1) * (c + 1);
            }
        }
        for (int[] row : g) {
            StringBuilder line = new StringBuilder();
            for (int c = 0; c < row.length; c++) {
                line.append(c == 0 ? "" : " ").append(row[c]);
            }
            System.out.println(line);
        }
        int sum = 0;
        for (int[] row : g) {
            sum += row[2];               // column 2 of every row
        }
        System.out.println("column 2 sum: " + sum);
    }
}
`,
        python: prog`
g = [[0] * 4 for _ in range(3)]         # 3 separate rows of 4
for r in range(3):
    for c in range(4):
        g[r][c] = (r + 1) * (c + 1)
for row in g:
    print(*row)
total = 0
for row in g:
    total += row[2]                     # column 2 of every row
print("column 2 sum:", total)
`,
        js: prog`
const g = Array.from({ length: 3 }, () => new Array(4).fill(0)); // 3 separate rows
for (let r = 0; r < 3; r++) {
  for (let c = 0; c < 4; c++) {
    g[r][c] = (r + 1) * (c + 1);
  }
}
for (const row of g) {
  console.log(row.join(" "));
}
let sum = 0;
for (const row of g) {
  sum += row[2];                        // column 2 of every row
}
console.log("column 2 sum:", sum);
`,
        go: prog`
package main

import "fmt"

func main() {
	var g [3][4]int // 3 rows of 4, one block
	for r := 0; r < 3; r++ {
		for c := 0; c < 4; c++ {
			g[r][c] = (r + 1) * (c + 1)
		}
	}
	for _, row := range g {
		for c, x := range row {
			if c > 0 {
				fmt.Print(" ")
			}
			fmt.Print(x)
		}
		fmt.Println()
	}
	sum := 0
	for _, row := range g {
		sum += row[2] // column 2 of every row
	}
	fmt.Println("column 2 sum:", sum)
}
`,
        rust: prog`
fn main() {
    let mut g = [[0i32; 4]; 3]; // 3 rows of 4, one block
    for r in 0..3 {
        for c in 0..4 {
            g[r][c] = ((r + 1) * (c + 1)) as i32;
        }
    }
    for row in &g {
        let line: Vec<String> = row.iter().map(|x| x.to_string()).collect();
        println!("{}", line.join(" "));
    }
    let mut sum = 0;
    for row in &g {
        sum += row[2]; // column 2 of every row
    }
    println!("column 2 sum: {sum}");
}
`,
      },
      out: {
        c: '1 2 3 4\n2 4 6 8\n3 6 9 12\ncolumn 2 sum: 18\n',
        cpp: '1 2 3 4\n2 4 6 8\n3 6 9 12\ncolumn 2 sum: 18\n',
        java: '1 2 3 4\n2 4 6 8\n3 6 9 12\ncolumn 2 sum: 18\n',
        python: '1 2 3 4\n2 4 6 8\n3 6 9 12\ncolumn 2 sum: 18\n',
        js: '1 2 3 4\n2 4 6 8\n3 6 9 12\ncolumn 2 sum: 18\n',
        go: '1 2 3 4\n2 4 6 8\n3 6 9 12\ncolumn 2 sum: 18\n',
        rust: '1 2 3 4\n2 4 6 8\n3 6 9 12\ncolumn 2 sum: 18\n',
      },
      note: 'Column 2 is the third column: 3 + 6 + 9 = 18. Summing a column visits one item per row, jumping a whole row each time, while printing a row walks memory in order.',
    },
    {
      t: 'compare',
      title: 'A 3 × 4 grid',
      rows: [
        { aspect: 'One block', cells: { c: '`int g[3][4];`', cpp: '`std::array<std::array<int, 4>, 3>`', java: 'none', python: 'none (NumPy has it)', js: 'none (typed arrays, by hand)', go: '`[3][4]int`', rust: '`[[i32; 4]; 3]`' } },
        { aspect: 'Separate rows', cells: { c: 'an array of pointers, by hand', cpp: '`vector<vector<int>>(3, vector<int>(4))`', java: '`new int[3][4]`', python: '`[[0] * 4 for _ in range(3)]`', js: '`Array.from({length: 3}, () => Array(4).fill(0))`', go: '`make([][]int, 3)`, then each row', rust: '`vec![vec![0; 4]; 3]`' } },
        { aspect: 'Rows of different lengths', cells: { c: 'with pointers', cpp: 'yes (vectors)', java: 'yes', python: 'yes', js: 'yes', go: 'yes (slices)', rust: 'yes (Vecs)' } },
      ],
    },
    {
      t: 'only',
      langs: ['python', 'js'],
      blocks: [
        {
          t: 'callout',
          kind: 'pitfall',
          title: 'One row, three times',
          md: 'In Python, `[[0] * 4] * 3` makes a list holding the **same** row three times: `g[0][0] = 9` then shows 9 in every row. In JavaScript, `new Array(3).fill(new Array(4).fill(0))` has the same bug, because fill puts one array in every slot. Make each row separately: a comprehension, or `Array.from` with a function.',
        },
      ],
    },
    {
      t: 'callout',
      kind: 'insight',
      title: 'Row order is faster',
      md: 'Looping `for r … for c … g[r][c]` reads memory in order, which the CPU cache loves. Swapping the loops (`for c … for r …`) jumps across rows and can be several times slower on a big grid, with exactly the same result.',
    },
    { t: 'check', ids: ['ar-grd-pos', 'ar-grd-py', 'ar-grd-fill', 'ar-grd-order'] },
  ],
}
