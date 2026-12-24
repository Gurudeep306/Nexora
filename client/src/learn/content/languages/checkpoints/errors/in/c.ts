import { prog } from '../../../prog'
import type { CheckPack } from '../../shape'

const pack: CheckPack = {
  lang: 'c',
  starter: prog`
#include <stdio.h>
#include <stdlib.h>

int main(void) {
    char month[20];
    int count, good = 0;
    if (scanf("%19s %d", month, &count) != 2 || count > 50) return 1;
    for (int i = 1; i <= count; i++) {
        char name[20], text[20];
        if (scanf("%19s %19s", name, text) != 2) return 1;
    }
    printf("Good lines: %d\n", good);
    return 0;
}
`,
  idioms: {
    read: '`strtol` puts `end` where the number stopped. That should be the end of the text.',
    check: 'C has no exceptions. The function hands back the reason, or `NULL` if all went well.',
    save: 'Every `fopen` can hand back `NULL`, and every one that worked needs its `fclose`.',
    find: '`fopen` hands back `NULL` when there is no such file. Ask before you read.',
    second: 'Sorting would do it too. Finding a mistake is another skill.',
    warmest: '`fgets` keeps the line end, so an empty line is `"\\n"`.',
  },
  tasks: {
    second: { starter: prog`
#include <stdio.h>

int main(void) {
    int mark, best = 0, second = 0;
    while (scanf("%d", &mark) == 1) {
        if (mark > best) {
            best = mark;
        } else if (mark > second) {
            second = mark;
        }
    }
    printf("%d\n", second);
    return 0;
}
` },
    warmest: { starter: prog`
#include <stdio.h>

int main(void) {
    FILE *f = fopen("room.txt", "w");
    if (f == NULL) return 1;
    for (int ch = getchar(); ch != EOF; ch = getchar()) fputc(ch, f);
    fclose(f);

    char line[100];
    f = fopen("room.txt", "r");
    if (f == NULL) return 1;
    while (fgets(line, sizeof line, f)) {
        printf("%s", line);
    }
    fclose(f);
    return 0;
}
` },
  },
  questions: {
    way: { top: 'bool work(int n) {\n    printf("1 ");\n    if (n < 0) return false;\n    printf("2 ");\n    return true;\n}', code: 'if (!work({=n})) printf("3 ");\nprintf("4\\n");' },
    modes: { code: 'FILE *f = fopen("list.txt", "w");\nfputs("{=a}\\n", f);\nfclose(f);\nf = fopen("list.txt", "w");\nfputs("{=b}\\n", f);\nfclose(f);\nf = fopen("list.txt", "a");\nfputs("{=c}\\n", f);\nfclose(f);\n\nchar line[50];\nf = fopen("list.txt", "r");\nwhile (fgets(line, sizeof line, f)) printf("%s", line);\nfclose(f);' },
    trace: { code: 'int xs[] = {{=a}, {=b}, {=c}, {=d}};\nint best = xs[0];\nfor (int i = 0; i < 4; i++) {\n    if (xs[i] > best) best = xs[i];\n    printf("%d ", best);\n}', forms: [{ wrong: { '4 9 2 7': 'It prints `best`, not `xs[i]`.', '9': 'The print is inside the loop, so it runs in every round.', '4 9': 'It prints in every round, also when `best` stays the same.' } }, { wrong: { '5 3 8 6': 'It prints `best`, not `xs[i]`.', '8': 'The print is inside the loop, so it runs in every round.', '5 8': 'It prints in every round, also when `best` stays the same.' } }] },
    menu: { top: 'int price(const char *item) {\n    if (strcmp(item, "tea") == 0) return 20;\n    if (strcmp(item, "milk") == 0) return 30;\n    return -1;\n}\n\nint total(const char *items[], int n) {\n    int result = 0;\n    for (int i = 0; i < n; i++) {\n        int p = price(items[i]);\n        if (p < 0) return -1;\n        result += p;\n    }\n    return result;\n}', code: 'const char *items[] = {"tea", "{=x}", "milk"};\nint t = total(items, 3);\nif (t < 0) puts("no bill");\nelse printf("%d\\n", t);' },
    warmer: { code: 'int xs[] = {{=a}, {=b}, {=c}, {=d}};\nint warmer = 0;\nfor (int i = 1; i < 4; i++) {\n    if (xs[i] > xs[0]) warmer++;\n}\nprintf("%d\\n", warmer);', line: 4, fix: '    if (xs[i] > xs[i - 1]) warmer++;', why: 'Every day is compared with the first one. The day before it is at place `i - 1`.' },
    blank: { code: 'FILE *f = fopen("list.txt", "w");\nfputs("{=text}", f);\nfclose(f);\n\nchar line[50];\nint number = 0;\nf = fopen("list.txt", "r");\nwhile (fgets(line, sizeof line, f)) {\n    number++;\n    if (strcmp(line, "\\n") == 0) continue;\n    printf("%d ", number);\n}\nfclose(f);' },
    refuse: { top: 'int balance = {=b};\n\nbool take(int n) {\n    if (n > balance) return false;\n    balance -= n;\n    return true;\n}', code: 'if (!take(-5)) printf("refused ");\nprintf("%d\\n", balance);', line: 4, fix: '    if (n <= 0 || n > balance) return false;', why: '−5 is not more than the balance, so it gets through. Taking −5 away even adds 5.' },
    missing: { code: 'FILE *f = fopen("best.txt", "w");\nfputs("70", f);\nfclose(f);\n\nint best = 5;\nf = fopen("{=f}", "r");\nif (f != NULL) {\n    if (fscanf(f, "%d", &best) != 1) best = 0;\n    fclose(f);\n}\nprintf("%d\\n", best);' },
    hidden: { code: '// atoi gives 0 for a text that is no number\nconst char *words[] = {"{=a}", "x", "{=b}"};\nint total = 0;\nfor (int i = 0; i < 3; i++) total += atoi(words[i]);\nprintf("%d\\n", total / 3);' },
  },
}
export default pack
