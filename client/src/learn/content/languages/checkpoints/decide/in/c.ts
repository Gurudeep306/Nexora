import { prog } from '../../../prog'
import type { CheckPack } from '../../shape'

const pack: CheckPack = {
  lang: 'c',
  starter: prog`
#include <stdio.h>

int main(void) {
    int secret, guess;
    if (scanf("%d %d", &secret, &guess) != 2) return 1;

    printf("%d\n", guess);
    return 0;
}
`,
  idioms: {
    answer: 'One chain: `if`, `else if`, `else`. The last case needs no question.',
    again: '`bool` comes from `<stdbool.h>`, and `while (!found)` reads like a sentence.',
    seven: 'A small choice inside a line: `used == 1 ? "try" : "tries"`.',
    close: '`abs` from `<stdlib.h>` gives the distance, whichever number is larger.',
    parking: 'Work out one price, then stop it: `if (price > 100) price = 100;`.',
    board: '`(row + col) % 2` changes with every step, right or down.',
  },
  tasks: {
    parking: {
      starter: prog`
#include <stdio.h>

int main(void) {
    int cars;
    if (scanf("%d", &cars) != 1) return 1;

    printf("%d\n", cars);
    return 0;
}
`,
    },
    board: {
      starter: prog`
#include <stdio.h>

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 1;

    printf("%d\n", n);
    return 0;
}
`,
    },
  },
  questions: {
    points: { code: 'int age = {=age}, points = 0;\nif (age >= 12) points += 1;\nif (age < 12 || age > 60) points += 10;\nif (!(age < 18)) points += 100;\nprintf("%d\\n", points);' },
    triangle: { code: 'int count = 0;\nfor (int r = 1; r <= {=n}; r++) {\n    for (int c = 1; c <= r; c++) {\n        count++;\n    }\n}\nprintf("%d\\n", count);' },
    chain: { code: 'int n = {=n};\nif (n >= {=a}) {\n    printf("{=x}\\n");\n} else if (n >= {=b}) {\n    printf("{=y}\\n");\n} else {\n    printf("{=z}\\n");\n}' },
    sum: { code: 'int total = 0;\nfor (int i = 1; i < {=n}; i++) {\n    total += i;\n}\nprintf("%d\\n", total);', line: 2, fix: 'for (int i = 1; i <= {=n}; i++) {', why: 'With `<` the loop ends before {=n} is added. `<=` includes it.' },
    guard: { code: 'int x = 0;\nif (x {=cmp} 0 {=op} 10 / x > 2) {\n    printf("yes\\n");\n} else {\n    printf("no\\n");\n}', prints: ['no\n', 'yes\n'] },
    halves: { code: 'int n = {=n}, rounds = 0;\nwhile (n > 1) {\n    n = n / 2;\n    rounds++;\n}\nprintf("%d %d\\n", rounds, n);' },
    stairs: { code: 'for (int r = 1; r <= {=n}; r++) {\n    for (int c = 1; c <= {=n}; c++) {\n        printf("*");\n    }\n    printf("\\n");\n}', line: 2, fix: '    for (int c = 1; c <= r; c++) {', why: 'Every row gets {=n} stars. The inner loop has to end at the number of the row.' },
    'two-ifs': { code: 'int n = {=n};\nif (n % 3 == 0) n = n + 1;\nif (n % 2 == 0) n = n + 10;\nprintf("%d\\n", n);' },
    largest: { code: 'int temps[] = {{=a}, {=b}, {=c}};\nint best = 0;\nfor (int i = 0; i < 3; i++) {\n    if (temps[i] > best) best = temps[i];\n}\nprintf("%d\\n", best);', line: 2, fix: 'int best = temps[0];', why: 'All of them are below 0, so nothing ever beats the 0. Start with the first number of the list.' },
    skip: { code: 'int total = 0;\nfor (int i = 1; i <= 10; i++) {\n    if (i % 2 == 0) continue;\n    if (i > {=m}) break;\n    total += i;\n}\nprintf("%d\\n", total);' },
  },
}
export default pack
