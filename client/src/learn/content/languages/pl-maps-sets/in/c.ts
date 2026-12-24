import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/*
 * C has no map and no set. These are the three things C programs do instead:
 * an array with one place for each key (small numbers, letters), a table
 * that is searched, and a hash table of their own. Outputs are recorded.
 */

export const STR = '#include <string.h>\n'
/** A whole program around the lines of main. */
export const main = (body: string, more = '', top = '') => `#include <stdio.h>\n${more}\n${top}int main(void) {\n${body}    return 0;\n}\n`
/** The same program up to where the lines to arrange go. */
const open = (body = '', more = '', top = '') => main(body, more, top).slice(0, -'\n    return 0;\n}\n'.length)
export const FIND = prog`
// The place of name in names, or -1.
int find(int n, char names[][20], const char *name) {
    for (int i = 0; i < n; i++) {
        if (strcmp(names[i], name) == 0) return i;
    }
    return -1;
}

`

const pack: LangPack = {
  lang: 'c',
  animations: {
    'pl-map-put': prog`
/* C has no map: build your own */
struct node *bucket[5] = {0}; // @start
for (int i = 0; i < n; i++) {
    int b = hash(keys[i]);    // @hash
    put(&bucket[b], keys[i], v); // @put
}
printf("%d\n", size);         // @after
`,
    'pl-set-add': prog`
bool seen[100] = {false}; // @start
int size = 0;
for (int i = 0; i < n; i++) {
    if (!seen[xs[i]]) size++;
    seen[xs[i]] = true;   // @add
}
printf("%d\n", size);     // @after
`,
    'pl-map-count': prog`
int count[128] = {0};     // @start
for (int i = 0; word[i]; i++) {
    count[(int)word[i]]++; // @count
}
// count is ready            @after
`,
    'pl-map-tree': prog`
// marks: an array of {name, mark}  @start
qsort(marks, n, sizeof marks[0],
      by_name);           // @sort
for (int i = 0; i < n; i++) // @after
    printf("%s\n", marks[i].name);
`,
    'pl-map-get': prog`
struct node *p =
    bucket[hash(key)];    // @start,hash
while (p && strcmp(p->key, key)) { // @found
    p = p->next;          // @equal
}
printf(p != NULL ? "yes\n"
                 : "no\n"); // @missing
`,
  },
  syntax: {
    maps: [
      ['struct entry', 'C has no map: a row of pairs does it'],
      ' {\n    const char *key;\n    int value;\n};\n\nint i = 0;\nwhile (',
      ['i < n', 'not past the last pair'],
      ' && ',
      ['strcmp(m[i].key, "asha") != 0', 'not this key: strcmp gives 0 for equal texts'],
      ') {\n    i++;\n}\nif (',
      ['i < n', 'it stopped early, so the key is there'],
      ') printf("%d\\n", ',
      ['m[i].value', 'the value beside the key'],
      ');',
    ],
    sets: [
      ['bool seen[100]', 'one place for each number from 0 to 99'],
      ' = ',
      ['{false}', 'nothing is in the set yet'],
      ';\n',
      ['seen[3] = true;', 'put 3 in'],
      '\nif (',
      ['seen[3]', 'is it there? One step'],
      ') {\n    printf("yes\\n");\n}',
    ],
    count: [
      'int ',
      ['count[26]', 'one place for each small letter'],
      ' = ',
      ['{0}', 'all of them start at 0'],
      ";\nfor (int i = 0; word[i] != '\\0'; i++) {\n    count[",
      ["word[i] - 'a'", 'a becomes 0, b becomes 1, z becomes 25'],
      ']',
      ['++', 'one more'],
      ';\n}',
    ],
    ordered: [
      ['int by_name(const void *a, const void *b)', 'answers: which of the two goes first?'],
      ' {\n    const struct entry *x = a, *y = b;\n    return ',
      ['strcmp(x->key, y->key)', 'below 0: x first; above 0: y first'],
      ';\n}\n\n',
      ['qsort(m, n, sizeof m[0], by_name)', 'sort n pairs with that rule'],
      ';',
    ],
    keys: [
      'struct point { int x, y; };\n\nbool ',
      ['same(struct point a, struct point b)', 'you write what “equal” means'],
      ' {\n    return ',
      ['a.x == b.x && a.y == b.y', 'both numbers have to agree'],
      ';\n}\n\nint key = ',
      ['x * 100 + y', 'or one number from two, if y stays below 100'],
      ';',
    ],
  },
  bridge: {
    maps: {
      code: 'struct entry m[100];\nint n = 0;\nm[n++] = (struct entry){"asha", 91};\nint i = find(m, n, "asha");\nprintf("%d\\n", m[i].value);',
      rows: {
        empty: { none: true, instead: 'No map in C. An array of pairs, `struct entry m[100]`, and a count `n`.' },
        put: { none: true, instead: 'Look for the key first. If it is new, `m[n++] = …`.' },
        get: { none: true, instead: 'A loop with `strcmp`, or your own hash table.' },
        missing: { none: true, instead: 'You decide. Many programs return −1 or `NULL`.' },
        has: { none: true, instead: 'The same loop.' },
        remove: { none: true, instead: 'Put the last pair in its place: `m[i] = m[--n]`.' },
      },
    },
    sets: {
      code: 'bool seen[100] = {false};\nseen[4] = true;\nprintf("%d\\n", seen[4]);',
      rows: {
        make: { none: true, instead: 'No set in C. For small numbers: `bool seen[100]`.' },
        add: { code: 'seen[x] = true', look: '= true' },
        has: { code: 'seen[x]', look: 's[x]', means: 'range', note: 'Only for 0 to 99 here. Outside that, it reads foreign memory.' },
        size: { none: true, instead: 'Count while you put them in.' },
        both: { code: 'a[x] && b[x]', look: '&&' },
      },
    },
    count: {
      code: "for (int i = 0; word[i] != '\\0'; i++) {\n    count[word[i] - 'a']++;\n}",
      rows: {
        more: { code: "count[c - 'a']++", look: '[c]++', means: 'array', note: 'An array, not a map. Good for letters and small numbers.' },
        each: { code: 'for (int k = 0; k < 26; k++)', look: 'for k' },
        order: { code: 'for (int k = 0; k < 26; k++)', look: 'for k', means: 'sorted', note: 'In order of the letters, by itself.' },
        group: { none: true, instead: 'Sort the items by their key. Then each group stands together.' },
      },
    },
    ordered: {
      code: 'qsort(m, n, sizeof m[0], by_name);\nfor (int i = 0; i < n; i++) {\n    printf("%s\\n", m[i].key);\n}',
      rows: {
        sorted: { none: true, instead: 'Keep the pairs in an array and sort it with `qsort`.' },
        walk: { code: 'qsort(m, n, sizeof m[0], by_name)', look: 'qsort' },
        smallest: { code: 'm[0].key', look: 'm[0]', note: 'After sorting.' },
        plain: { none: true, instead: 'There is none.' },
      },
    },
    keys: {
      code: 'struct point { int x, y; };\n\nif (a.x == b.x && a.y == b.y) {\n    printf("same\\n");\n}',
      rows: {
        pair: { code: 'struct point { int x, y; }', look: 'struct' },
        list: { none: true, instead: 'Compare the arrays with a loop, or with `memcmp`.' },
        equal: { code: 'a == b', look: '==', means: 'identity', note: 'For arrays: the same place in memory? Not the same content.' },
      },
    },
  },
  labs: {
    marks: {
      code: main(prog`
    const char *names[10];               // the keys; marks holds the values
    int marks[10];
    int n = 0;
    const char *put[] = {"asha", "ravi", "ravi"};
    int value[] = {91, 78, 80};
    for (int k = 0; k < 3; k++) {
        int i = find(n, names, put[k]);
        if (i == -1) {                   // a new key goes at the end
            i = n++;
            names[i] = put[k];
        }
        marks[i] = value[k];             // new or not: this is its value now
    }
    printf("keys %d\n", n);
    printf("ravi %d\n", marks[find(n, names, "ravi")]);
    int gone = find(n, names, "asha");
    n--;                                 // the last pair moves into its place
    names[gone] = names[n];
    marks[gone] = marks[n];
    printf("asha %s\n", find(n, names, "asha") != -1 ? "yes" : "no");
`, STR, FIND.replace('char names[][20]', 'const char *names[]')),
      out: 'keys 2\nravi 80\nasha no\n',
    },
    different: {
      code: main(prog`
    int xs[] = {3, 1, 3, 2, 1};
    bool seen[100] = {false};            // one place for each number
    int size = 0;
    for (int i = 0; i < 5; i++) {
        if (!seen[xs[i]]) size++;
        seen[xs[i]] = true;
    }
    printf("different %d\n", size);
    printf("2 %s\n", seen[2] ? "yes" : "no");
    printf("9 %s\n", seen[9] ? "yes" : "no");
`, '#include <stdbool.h>\n'),
      out: 'different 3\n2 yes\n9 no\n',
    },
    groups: {
      code: main(prog`
    bool a[10] = {false}, b[10] = {false};
    a[1] = a[2] = a[3] = true;
    b[2] = b[3] = b[4] = true;
    int both = 0, any = 0;
    for (int x = 0; x < 10; x++) {
        if (a[x] && b[x]) both++;
        if (a[x] || b[x]) any++;
    }
    printf("both %d\n", both);
    printf("any %d\n", any);
`, '#include <stdbool.h>\n'),
      out: 'both 2\nany 4\n',
    },
    letters: {
      code: main(prog`
    const char *word = "mississippi";
    int count[26] = {0};                 // one place for each letter
    for (int i = 0; word[i] != '\0'; i++) {
        count[word[i] - 'a']++;
    }
    const char *show = "misp";
    for (int i = 0; show[i] != '\0'; i++) {
        printf("%c %d\n", show[i], count[show[i] - 'a']);
    }
`),
      out: 'm 1\ni 4\ns 4\np 2\n',
    },
    group: {
      code: main(prog`
    const char *words[] = {"ant", "bee", "ape", "bat", "cow"};
    const char *group[26][5];            // for each letter, up to 5 words
    int size[26] = {0};
    for (int i = 0; i < 5; i++) {
        int g = words[i][0] - 'a';
        group[g][size[g]++] = words[i];
    }
    for (int i = 0; i < size[0]; i++) {
        printf("%s%s", i > 0 ? " " : "", group[0][i]);
    }
    printf("\n");
`),
      out: 'ant ape\n',
    },
    names: {
      code: main(prog`
    struct entry m[] = {{"ravi", 2}, {"asha", 5}, {"meena", 1}};
    qsort(m, 3, sizeof m[0], by_name);
    for (int i = 0; i < 3; i++) {
        printf("%s %d\n", m[i].name, m[i].mark);
    }
`, '#include <stdlib.h>\n#include <string.h>\n', prog`
struct entry {
    const char *name;
    int mark;
};

int by_name(const void *a, const void *b) {
    const struct entry *x = a, *y = b;
    return strcmp(x->name, y->name);
}

`),
      out: 'asha 5\nmeena 1\nravi 2\n',
    },
    board: {
      code: main(prog`
    struct piece pieces[] = {{0, 1, "X"}};   // only the places that hold something
    int at[2][2] = {{0, 1}, {1, 0}};
    for (int k = 0; k < 2; k++) {
        const char *found = "empty";
        for (int i = 0; i < 1; i++) {
            if (pieces[i].r == at[k][0] && pieces[i].c == at[k][1]) {
                found = pieces[i].name;
            }
        }
        printf("%d %d %s\n", at[k][0], at[k][1], found);
    }
`, '', prog`
struct piece {
    int r, c;
    const char *name;
};

`),
      out: '0 1 X\n1 0 empty\n',
    },
    'own-table': {
      code: prog`
#include <stdio.h>
#include <string.h>

struct node {
    const char *key;
    struct node *next;       // the next key in the same bucket
};

int main(void) {
    struct node nodes[] = {{"tom", NULL}, {"ravi", NULL}, {"meena", NULL}, {"asha", NULL}};
    struct node *bucket[5] = {NULL};
    for (int i = 0; i < 4; i++) {
        size_t b = strlen(nodes[i].key) % 5;      // a toy hash
        nodes[i].next = bucket[b];                // the others come behind it
        bucket[b] = &nodes[i];
    }
    for (int b = 0; b < 5; b++) {
        printf("%d:", b);
        for (struct node *p = bucket[b]; p != NULL; p = p->next) {
            printf(" %s", p->key);
        }
        printf("\n");
    }
    return 0;
}
`,
      out: '0: meena\n1:\n2:\n3: tom\n4: asha ravi\n',
    },
  },
  breaks: {
    missing: {
      code: main(prog`
    char names[3][20] = {"asha", "ravi"};
    int marks[3] = {91, 78};
    int n = 2;
    int i = 0;
    while (i < n && strcmp(names[i], "john") != 0) {
        i++;
    }
    printf("john %d\n", marks[i]);
`, STR),
      line: 12,
      kind: 'wrong',
      shows: 'john 0\n',
      why: 'The loop ran to the end, so `i` is 2 and points behind the last pair. Test `i < n` before you use it.',
      fix: main(prog`
    char names[3][20] = {"asha", "ravi"};
    int marks[3] = {91, 78};
    int n = 2;
    int i = 0;
    while (i < n && strcmp(names[i], "john") != 0) {
        i++;
    }
    if (i < n) {
        printf("john %d\n", marks[i]);
    } else {
        printf("john is not here\n");
    }
`, STR),
      out: 'john is not here\n',
    },
    'first-set': {
      code: main(prog`
    int xs[] = {3, 3};
    bool seen[100] = {false};
    int size = 0;
    for (int i = 0; i < 2; i++) {
        size++;
        seen[xs[i]] = true;
    }
    printf("%d %s\n", size, seen[3] ? "in" : "out");
`, '#include <stdbool.h>\n'),
      line: 9,
      kind: 'wrong',
      shows: '2 in\n',
      why: 'The size went up for both, although the second 3 is not new. Ask `seen` first, then count.',
      fix: main(prog`
    int xs[] = {3, 3};
    bool seen[100] = {false};
    int size = 0;
    for (int i = 0; i < 2; i++) {
        if (!seen[xs[i]]) size++;
        seen[xs[i]] = true;
    }
    printf("%d %s\n", size, seen[3] ? "in" : "out");
`, '#include <stdbool.h>\n'),
      out: '1 in\n',
    },
    'first-time': {
      code: main(prog`
    const char *word = "banana";
    int count[26] = {0};
    for (int i = 0; word[i] != '\0'; i++) {
        count[i]++;
    }
    printf("a %d\n", count['a' - 'a']);
`),
      line: 7,
      kind: 'wrong',
      shows: 'a 1\n',
      why: '`count[i]` counts **positions**: every position comes once. The place has to come from the letter.',
      fix: main(prog`
    const char *word = "banana";
    int count[26] = {0};
    for (int i = 0; word[i] != '\0'; i++) {
        count[word[i] - 'a']++;
    }
    printf("a %d\n", count['a' - 'a']);
`),
      out: 'a 3\n',
    },
    'ten-nine': {
      code: main(prog`
    char floors[2][3] = {"9", "10"};
    qsort(floors, 2, sizeof floors[0], by_text);
    printf("%s\n%s\n", floors[0], floors[1]);
`, '#include <stdlib.h>\n#include <string.h>\n', 'int by_text(const void *a, const void *b) {\n    return strcmp(a, b);\n}\n\n'),
      line: [11, 6],
      kind: 'wrong',
      shows: '10\n9\n',
      why: 'These are texts, and `strcmp` compares letter by letter. “1” comes before “9”.',
      fix: main(prog`
    char floors[2][3] = {"9", "10"};
    qsort(floors, 2, sizeof floors[0], by_number);
    printf("%s\n%s\n", floors[0], floors[1]);
`, '#include <stdlib.h>\n', 'int by_number(const void *a, const void *b) {\n    return atoi(a) - atoi(b);\n}\n\n'),
      out: '9\n10\n',
    },
    'same-place': {
      code: main(prog`
    struct point first = {1, 2}, second = {1, 2};
    int size = 1;
    if (first != second) {
        size++;
    }
    printf("%d\n", size);
`, '', 'struct point { int x, y; };\n\n'),
      line: 8,
      kind: 'compile',
      shows: 'main.c:8:15: error: invalid operands to binary != (have ‘struct point’ and ‘struct point’)\n    8 |     if (first != second) {\n      |               ^~\n',
      match: 'invalid operands to binary !=',
      why: 'C can’t compare two structs. You say what makes them equal, field by field.',
      fix: main(prog`
    struct point first = {1, 2}, second = {1, 2};
    int size = 1;
    if (first.x != second.x || first.y != second.y) {
        size++;
    }
    printf("%d\n", size);
`, '', 'struct point { int x, y; };\n\n'),
      out: '1\n',
    },
  },
  arrange: {
    stock: {
      before: open('', '', 'enum { PEAR, APPLE, KINDS };    // names for the places 0, 1 and the count 2\n\n'),
      lines: ['    int stock[KINDS] = {0};', '    stock[APPLE] = 5;', '    stock[APPLE] = {{stock[APPLE] + 3|3}};', '    printf("%d\\n", stock[APPLE]);'],
      after: '    return 0;\n}',
      out: '8\n',
    },
    'first-repeat': {
      before: open('    int xs[] = {3, 1, 2, 1, 3};\n    bool seen[10] = {false};\n', '#include <stdbool.h>\n'),
      lines: ['    for (int i = 0; i < 5; i++) {', '        if ({{seen[xs[i]]|!seen[xs[i]]}}) {', '            printf("%d\\n", xs[i]);', '            break;', '        }', '        seen[xs[i]] = true;'],
      after: '    }\n    return 0;\n}',
      out: '1\n',
    },
    most: {
      before: open("    char keys[] = {'b', 'a', 'n'};\n    int count[] = {1, 3, 2};\n"),
      lines: ['    int best = 0;', '    for (int i = 0; i < 3; i++) {', '        if (count[i] {{>|<}} count[best]) {', '            best = i;'],
      after: '        }\n    }\n    printf("%c\\n", keys[best]);\n    return 0;\n}',
      out: 'a\n',
    },
    'in-order': {
      before: open('    char names[3][20] = {"pear", "apple", "fig"};\n', '#include <stdlib.h>\n#include <string.h>\n', 'int by_text(const void *a, const void *b) {\n    return strcmp(a, b);\n}\n\n'),
      lines: ['    qsort(names, {{3|1}}, sizeof names[0], by_text);', '    printf("%s\\n", names[0]);', '    printf("%s\\n", names[1]);', '    printf("%s\\n", names[2]);'],
      after: '    return 0;\n}',
      out: 'apple\nfig\npear\n',
    },
    places: {
      before: open('    int xs[] = {1, 2, 1};\n    int ys[] = {2, 1, 2};\n    int size = 0;\n    static bool seen[10][10];\n', '#include <stdbool.h>\n'),
      lines: ['    for (int i = 0; i < 3; i++) {', '        if ({{!seen|seen}}[xs[i]][ys[i]]) {', '            size++;', '            seen[xs[i]][ys[i]] = true;'],
      after: '        }\n    }\n    printf("%d\\n", size);\n    return 0;\n}',
      free: [[2, 3]],
      out: '2\n',
    },
  },
  makes: {
    'phone-book': { idiom: 'For many keys, sort the names once and look them up with `bsearch`.', starter: main('    int n;\n    if (scanf("%d", &n) != 1) return 1;\n\n    // your code here: scanf("%19s %d", name, &number) reads one line\n    // keep them in char names[100][20] and int numbers[100]\n    printf("%d\\n", n);\n') },
    'no-repeats': { idiom: 'For small numbers, an array of `bool` is the fastest set there is.', starter: main('    bool seen[100] = {false};\n    int x;\n    while (scanf("%d", &x) == 1) {\n        // your code here\n        seen[x] = true;\n    }\n', '#include <stdbool.h>\n') },
    anagram: { idiom: '`c - \'a\'` turns a letter into a position from 0 to 25. The array is the map.', starter: main('    char a[50], b[50];\n    if (scanf("%49s %49s", a, b) != 2) return 1;\n\n    // your code here\n') },
    'word-count': { idiom: 'After `qsort`, equal words stand side by side. That saves the whole map.', starter: main('    char words[100][20];\n    int n = 0;\n    while (n < 100 && scanf("%19s", words[n]) == 1) n++;\n    qsort(words, (size_t)n, sizeof words[0], by_text);\n\n    // equal words now stand side by side: your code here\n', '#include <stdlib.h>\n#include <string.h>\n', 'int by_text(const void *a, const void *b) {\n    return strcmp(a, b);\n}\n\n') },
    walk: { idiom: 'Adding 50 keeps every index at 0 or above. Check that no walk can leave the grid.', starter: main('    char moves[51];\n    if (scanf("%50s", moves) != 1) return 1;\n\n    // your code here: with 50 moves, x and y stay between -50 and 50\n') },
  },
  questions: {
    'ms-map-none': { code: 'find(n, names, "john")', prompt: 'A table of names is searched by the `find` of this page. john is not in it. What does this do?', options: ['It gives 0', 'It gives -1', 'It gives NULL'], answer: 1, miss: ['0 is a real place: the first name in the table.', '', 'find hands back a place, not an address.'], explain: 'C has no map, so you decide what “not there” looks like. −1 can never be a place.' },
    'ms-set-ask': { prompt: 'C has no set. The numbers 0 to 99 are marked in `bool seen[100]`. Which one asks whether 7 is in it?', options: ['seen == 7', 'strchr(seen, 7)', 'seen[7]'], answer: 2, miss: ['That compares an address with a number.', 'strchr searches in a text, and it walks along.', ''], explain: 'The number itself is the position, so one step is enough.' },
    'ms-cnt-walk': { prompt: '`int count[26]` counts the letters of “cab”. Then a loop goes from 0 to 25 and prints each letter that came. In which order?', options: ['c, a, b', 'a, b, c', 'No order you can count on'], answer: 1, miss: ['The array does not know which letter came first.', '', 'The loop goes from 0 to 25, every time.'], explain: 'Place 0 belongs to a, place 1 to b. So the letters come out sorted, by themselves.' },
    'ms-cnt-more': { prompt: '`int count[26]` counts the letters a to z. Which line adds one for the letter `c`?', options: ["count[c - 'a']++", 'count[c]++', "count['a']++"], answer: 0, miss: ['', 'The letter a is number 97. That is far outside the array.', 'That is always the same place, and it lies outside the array.'], explain: "`'a' - 'a'` is 0, `'b' - 'a'` is 1, and so on up to 25." },
    'ms-ord-way': { prompt: 'Your pairs of name and number lie in an array. You want them from a to z. What helps you?', options: ['strcmp on the whole table', 'qsort, comparing with strcmp', 'Nothing: C keeps them sorted'], answer: 1, miss: ['strcmp compares two texts. It moves nothing.', '', 'An array keeps the order in which you filled it.'], explain: 'qsort moves the pairs, and strcmp tells it which of two names comes first.' },
    'ms-key-twice': { code: 'bool seen[9][9] = {false};\nint size = 0;\nfor (int k = 0; k < 2; k++) {\n    if (!seen[1][2]) size++;\n    seen[1][2] = true;\n}\nprintf("%d\\n", size);', prompt: 'A set of places, kept as marks in a grid. The same place goes in twice. What is printed?', explain: 'The second time, the place is marked already.' },
  },
}
export default pack
