import { prog } from '../../prog'
import type { LangPack } from '../../pack'

const pack: LangPack = {
  lang: 'c',
  animations: {
    'pl-err-parse': prog`
int total = 0;                   // @start
for (int i = 0; i < count; i++) {
    int n;
    if (to_int(words[i], &n))    // @try
        total += n;              // @add
    else
        printf("skip %s\n",      // @fail
               words[i]);
}
printf("%d\n", total);           // @done`,
    'pl-err-way': prog`
int bill(const char *item) {     // @bill
    int p = price(item);         // @price,fail
    if (p < 0) return -1;        // @pass
    return p + 5;                // @add
}

// in main                       // @start
int b = bill("{=item}");
if (b < 0) puts("no bill");      // @catch
else printf("%d\n", b);          // @show`,
    'pl-err-refuse': prog`
bool take(int n) {               // @start
    if (n > balance)
        return false;            // @refuse
    balance -= n;                // @take
    return true;
}

printf("%d left\n", balance);    // @done`,
    'pl-err-hide': prog`
for (int i = 0; i < n; i++) {    // @start
    int mark;
    if (to_int(words[i], &mark)) {
        total += mark;           // @read
        count++;
    } else skipped++;            // @bad
}
// hide it
printf("%d\n", total / n);      // @hide
// say it
printf("%d %d\n",               // @say
       total / count, skipped);`,
  },
  syntax: {
    catch: [
      'int n;\nif (',
      ['to_int(word, &n)', 'hands back true or false'],
      ')\n    ',
      ['total += n;', 'only here is n a real number'],
      '\nelse\n    ',
      ['puts("skip");', 'what to do if it failed'],
    ],
    way: [
      'int bill(const char *item) {\n    int p = ',
      ['price(item)', 'hands back −1 if it failed'],
      ';\n    if (',
      ['p < 0', 'did it fail?'],
      ') ',
      ['return -1;', 'then bill has failed too'],
      '\n    ',
      ['return p + 5;', 'reached only if all went well'],
      '\n}',
    ],
    refuse: [
      ['bool', 'true if it worked'],
      ' take(int n) {\n    ',
      ['if (n > balance)', 'check before anything changes'],
      '\n        ',
      ['return false;', 'refuse, and touch nothing'],
      '\n    balance -= n;\n    ',
      ['return true;', 'it was done'],
      '\n}',
    ],
    quiet: [
      ['bool', 'is there an answer?'],
      ' average(const int marks[], int n, ',
      ['int *out', 'where the answer goes'],
      ') {\n    if (n == 0) ',
      ['return false;', 'says: there is no answer'],
      '\n    ',
      ['*out = ', 'write it for the caller'],
      'sum(marks, n) / n;\n    return true;\n}',
    ],
  },
  bridge: {
    catch: {
      code: prog`
int n;
if (!to_int(word, &n)) {
    n = 0;
}
printf("%d\n", n);`,
      rows: {
        try: { code: 'to_int(word, &n)', look: 'returns ok', means: 'hands back', note: 'Written by hand, with `strtol` inside.' },
        fail: { code: 'if (!ok) {', look: 'if' },
        quiet: { code: 'it goes on with a wrong value', look: 'goes on' },
      },
    },
    way: {
      code: prog`
int bill(const char *item) {
    int p = price(item);
    if (p < 0) return -1;
    return p + 5;
}`,
      rows: {
        on: { code: 'if (p < 0) return -1;', look: 'if, return', means: 'by hand' },
        see: { code: 'every if', look: 'yes' },
        nobody: { code: 'it goes on with −1', look: 'goes on' },
      },
    },
    refuse: {
      code: prog`
if (n > balance)
    return false;
balance -= n;`,
      rows: {
        refuse: { code: 'return false;', look: 'return false' },
        type: { code: 'bool, or an enum of reasons', look: 'bool' },
        text: { none: true, instead: 'Only the code you handed back. Turn it into words with a `switch`.' },
      },
    },
    quiet: {
      code: prog`
bool average(const int marks[], int n, int *out) {
    if (n == 0) return false;
    *out = sum(marks, n) / n;
    return true;
}`,
      rows: {
        only: { code: 'if (code == TOO_MUCH)', look: 'compare the value' },
        none: { code: 'return false;', look: 'bool', note: 'For pointers: `NULL`.' },
        bug: { code: 'assert(i < n);', look: 'assert' },
      },
    },
  },
  labs: {
    catch: {
      code: prog`
#include <stdbool.h>
#include <stdio.h>
#include <stdlib.h>

bool to_int(const char *text, int *n) {
    char *end;
    *n = (int)strtol(text, &end, 10);
    return end != text && *end == '\0';     // did it read all of it?
}

int main(void) {
    const char *words[] = {"7", "x", "5"};
    for (int i = 0; i < 3; i++) {
        int n;
        if (to_int(words[i], &n)) printf("read %d\n", n);
        else printf("%s is not a number\n", words[i]);
    }
    return 0;
}
`,
      out: 'read 7\nx is not a number\nread 5\n',
    },
    way: {
      code: prog`
#include <stdio.h>
#include <string.h>

int price(const char *item) {
    if (strcmp(item, "tea") == 0) return 20;
    if (strcmp(item, "milk") == 0) return 30;
    return -1;                  // not on the menu
}

int bill(const char *item) {
    int p = price(item);
    if (p < 0) return -1;       // hand the failure on
    puts("bill ready");
    return p + 5;
}

int main(void) {
    const char *items[] = {"tea", "cake"};
    for (int i = 0; i < 2; i++) {
        int b = bill(items[i]);
        if (b < 0) puts("no bill");
        else printf("%d\n", b);
    }
    return 0;
}
`,
      out: 'bill ready\n25\nno bill\n',
    },
    refuse: {
      code: prog`
#include <stdbool.h>
#include <stdio.h>

int balance = 100;

bool take(int n) {
    if (n > balance) return false;
    balance -= n;
    return true;
}

int main(void) {
    int amounts[] = {30, 90};
    for (int i = 0; i < 2; i++) {
        int n = amounts[i];
        if (!take(n)) printf("can't take %d, only %d left\n", n, balance);
        printf("%d left\n", balance);
    }
    return 0;
}
`,
      out: "70 left\ncan't take 90, only 70 left\n70 left\n",
    },
    quiet: {
      code: prog`
#include <stdbool.h>
#include <stdio.h>

bool average(const int marks[], int n, int *out) {
    if (n == 0) return false;
    int total = 0;
    for (int i = 0; i < n; i++) total += marks[i];
    *out = total / n;
    return true;
}

int main(void) {
    int marks[] = {80, 90};
    int sizes[] = {2, 0};       // the second class is empty
    for (int i = 0; i < 2; i++) {
        int a;
        if (average(marks, sizes[i], &a)) printf("%d\n", a);
        else puts("no marks");
    }
    return 0;
}
`,
      out: '85\nno marks\n',
    },
  },
  breaks: {
    catch: {
      code: prog`
#include <stdio.h>
#include <stdlib.h>

int main(void) {
    const char *words[] = {"7", "x", "5"};
    int total = 0, count = 0;
    for (int i = 0; i < 3; i++) {
        total += atoi(words[i]);
        count++;
    }
    printf("%d from %d numbers\n", total, count);
    return 0;
}
`,
      kind: 'wrong',
      line: [8, 9],
      shows: '12 from 3 numbers\n',
      why: '`atoi` hands back 0 for x and says nothing. So x is counted as a third number. `strtol` tells you where it stopped reading.',
      fix: prog`
#include <stdio.h>
#include <stdlib.h>

int main(void) {
    const char *words[] = {"7", "x", "5"};
    int total = 0, count = 0;
    for (int i = 0; i < 3; i++) {
        char *end;
        long n = strtol(words[i], &end, 10);
        if (end == words[i]) continue;      // nothing was read: leave it out
        total += (int)n;
        count++;
    }
    printf("%d from %d numbers\n", total, count);
    return 0;
}
`,
      out: '12 from 2 numbers\n',
    },
    way: {
      code: prog`
#include <stdio.h>
#include <string.h>

int price(const char *item) {
    if (strcmp(item, "tea") == 0) return 20;
    return -1;
}

int bill(const char *item) {
    int p = price(item);
    return p + 5;
}

int main(void) {
    int b = bill("cake");
    if (b < 0) puts("no bill");
    else printf("%d\n", b);
    puts("bye");
    return 0;
}
`,
      kind: 'wrong',
      line: [11, 10],
      shows: '4\nbye\n',
      why: 'price said −1, “I failed”. bill took it for a price and added 5, so main never hears of the failure.',
      fix: prog`
#include <stdio.h>
#include <string.h>

int price(const char *item) {
    if (strcmp(item, "tea") == 0) return 20;
    return -1;
}

int bill(const char *item) {
    int p = price(item);
    if (p < 0) return -1;
    return p + 5;
}

int main(void) {
    int b = bill("cake");
    if (b < 0) puts("no bill");
    else printf("%d\n", b);
    puts("bye");
    return 0;
}
`,
      out: 'no bill\nbye\n',
    },
    refuse: {
      code: prog`
#include <stdbool.h>
#include <stdio.h>

int balance = 100;

bool take(int n) {
    balance -= n;
    if (balance < 0) return false;
    return true;
}

int main(void) {
    if (!take(120)) puts("refused");
    printf("%d left\n", balance);
    return 0;
}
`,
      kind: 'wrong',
      line: [7, 8],
      shows: 'refused\n-20 left\n',
      why: 'It refuses, but the money is already gone. Handing back false does not undo the lines before it.',
      fix: prog`
#include <stdbool.h>
#include <stdio.h>

int balance = 100;

bool take(int n) {
    if (n > balance) return false;
    balance -= n;
    return true;
}

int main(void) {
    if (!take(120)) puts("refused");
    printf("%d left\n", balance);
    return 0;
}
`,
      out: 'refused\n100 left\n',
    },
    quiet: {
      code: prog`
#include <stdio.h>

int marks[] = {80, 90};

int mark(int i) {
    if (i < 0 || i >= 2) return -1;
    return marks[i];
}

int main(void) {
    int total = 0;
    for (int i = 1; i <= 2; i++) {
        int m = mark(i);
        if (m < 0) m = 0;
        total += m;
    }
    printf("%d\n", total / 2);
    return 0;
}
`,
      kind: 'wrong',
      line: [12, 14],
      shows: '45\n',
      why: 'The loop starts at 1 and runs past the end. mark reported that with −1, and `if (m < 0) m = 0` swept it under the carpet.',
      fix: prog`
#include <stdio.h>

int marks[] = {80, 90};

int mark(int i) {
    if (i < 0 || i >= 2) return -1;
    return marks[i];
}

int main(void) {
    int total = 0;
    for (int i = 0; i < 2; i++) {
        int m = mark(i);
        if (m < 0) return 1;
        total += m;
    }
    printf("%d\n", total / 2);
    return 0;
}
`,
      out: '85\n',
    },
  },
  arrange: {
    try: {
      before: prog`
#include <stdbool.h>
#include <stdio.h>
#include <stdlib.h>

bool to_int(const char *text, int *n) {
    char *end;
    *n = (int)strtol(text, &end, 10);
    return end != text && *end == '\0';
}

int main(void) {
    const char *words[] = {"7", "x"};
    for (int i = 0; i < 2; i++) {`,
      lines: [
        '        int n;',
        '        bool ok = to_int(words[i], {{&n|n}});',
        '        if ({{!ok|ok}})',
        '            n = -1;',
        '        printf("%d\\n", n);',
      ],
      after: prog`
    }
    return 0;
}
`,
      out: '7\n-1\n',
    },
    take: {
      before: prog`
#include <stdbool.h>
#include <stdio.h>

int balance = 100;

bool take(int n) {`,
      lines: [
        '    if ({{n > balance|n >= balance|balance > n}})',
        '        return {{false|true}};',
        '    balance -= n;',
        '    return true;',
      ],
      after: prog`
}

int main(void) {
    int amounts[] = {100, 1};
    for (int i = 0; i < 2; i++) {
        if (take(amounts[i])) printf("%d left\n", balance);
        else puts("refused");
    }
    return 0;
}
`,
      out: '0 left\nrefused\n',
    },
  },
  makes: {
    sum: {
      idiom: 'Hand back ok or not, and put the value behind a pointer.',
      starter: prog`
#include <stdbool.h>
#include <stdio.h>
#include <stdlib.h>

bool to_int(const char *text, int *n) {
    char *end;
    *n = (int)strtol(text, &end, 10);
    return end != text && *end == '\0';
}

int main(void) {
    int count, total = 0, bad = 0;
    if (scanf("%d", &count) != 1) return 1;
    for (int i = 0; i < count; i++) {
        char word[20];
        int n;
        if (scanf("%19s", word) != 1) return 1;
        // a number goes into total, anything else is counted in bad
        if (to_int(word, &n)) bad++;
    }
    printf("%d %d\n", total, bad);
    return 0;
}
`,
    },
    order: {
      idiom: 'After every call that can fail: look, and hand it on.',
      starter: prog`
#include <stdio.h>
#include <string.h>

int price(const char *item) {
    if (strcmp(item, "tea") == 0) return 20;
    if (strcmp(item, "milk") == 0) return 30;
    return -1;                  // not on the menu
}

int total(char items[][20], int n) {
    int result = 0;
    for (int i = 0; i < n; i++) {
        int p = price(items[i]);
        result += p;
    }
    return result;
}

int main(void) {
    int n;
    char items[50][20];
    if (scanf("%d", &n) != 1 || n > 50) return 1;
    for (int i = 0; i < n; i++)
        if (scanf("%19s", items[i]) != 1) return 1;
    // what if an item is not on the menu?
    int t = total(items, n);
    printf("%d\n", t);
    return 0;
}
`,
    },
    withdraw: {
      idiom: '`if (n <= 0 || n > balance) return false;` says both reasons in one line.',
      starter: prog`
#include <stdbool.h>
#include <stdio.h>

int balance = 100;

bool take(int n) {
    // refuse first: return false
    balance -= n;
    return true;
}

int main(void) {
    int count, n;
    if (scanf("%d", &count) != 1) return 1;
    while (scanf("%d", &n) == 1) {
        if (take(n)) printf("%d\n", balance);
        else puts("refused");
    }
    return 0;
}
`,
    },
    average: {
      idiom: 'Dividing by 0 crashes in C, so the check is not optional.',
      starter: prog`
#include <stdbool.h>
#include <stdio.h>
#include <stdlib.h>

bool to_int(const char *text, int *n) {
    char *end;
    *n = (int)strtol(text, &end, 10);
    return end != text && *end == '\0';
}

int main(void) {
    int words, total = 0, count = 0, skipped = 0;
    if (scanf("%d", &words) != 1) return 1;
    for (int i = 0; i < words; i++) {
        char word[20];
        int n;
        if (scanf("%19s", word) != 1) return 1;
        // which words count, and which are skipped?
        if (to_int(word, &n)) total++;
    }
    printf("%d %d\n", total + count, skipped);
    return 0;
}
`,
    },
  },
  questions: {
    'err-value': { title: 'An error as a value', prompt: 'a calls b. b fails and hands an error back to a. What happens to that error if a does nothing about it?', options: ['It jumps to main by itself', 'It goes no further than a', 'The program always ends', 'b runs again'], miss: ['This is an ordinary value. It jumps nowhere.', '', 'Only if a says so, for example with exit.', 'A returned call is over.'], explain: 'A value stays where it is handed. So a must look at it, and hand it on if it can’t help.' },
    'err-says': { prompt: 'The text is “x”. You ask `atoi` for a whole number. What does the call do?', options: ['It ends the program', 'It hands back an error beside the number', 'It hands back a box: either the number or an error', 'It hands back something that looks like an answer, without a word'], answer: 3, miss: ['Nothing ends. The program goes on with a wrong number.', 'atoi hands back one number and nothing else.', 'What comes back is a plain int, so there is no room for an error in it.', ''], explain: '`atoi` gives 0, just as it would for the text “0”. `strtol` lets you see the difference.' },
    'err-try': {
      prompt: 'A function makes four calls. After each one it checks for an error, and hands it back at once. The second call fails. Which calls were made?',
      miss: ['The function is left at the check after the failure.', '', 'What was done before the failure has happened, and stays.', 'It never comes back to finish the rest.'],
      explain: 'Call 1 worked, call 2 failed. The function returns there, so 3 and 4 are never made.',
    },
  },
}
export default pack
