import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'
import { swap } from '../../../swap'

const MAIN = 'int main(void) {\n'
/** More lines at the end of `main`. */
const more = (code: string, lines: string) => code.replace(/ {4}return 0;\n}\n$/, () => lines + '    return 0;\n}\n')
const read = prog`
#include <stdio.h>
#include <stdlib.h>

int main(void) {
    char month[20], names[50][20];
    int count, good = 0;
    if (scanf("%19s %d", month, &count) != 2 || count > 50) return 1;
    for (int i = 1; i <= count; i++) {
        char text[20], *end;
        if (scanf("%19s %19s", names[good], text) != 2) return 1;
        strtol(text, &end, 10);
        if (end == text || *end != '\0') printf("Line %d: not a number\n", i);
        else good++;
    }
    printf("Good lines: %d\n", good);
    return 0;
}
`
const check = swap(
  read,
  [MAIN, `// NULL if it worked, or else the reason
const char *to_amount(const char *text, int *amount) {
    char *end;
    *amount = (int)strtol(text, &end, 10);
    if (end == text || *end != '\\0') return "not a number";
    if (*amount <= 0) return "not above 0";
    return NULL;
}

${MAIN}`],
  ['int count, good', 'int count, amounts[50], good'],
  ['char text[20], *end;', 'char text[20];'],
  [String.raw`        strtol(text, &end, 10);
        if (end == text || *end != '\0') printf("Line %d: not a number\n", i);
`, String.raw`        const char *reason = to_amount(text, &amounts[good]);
        if (reason != NULL) printf("Line %d: %s\n", i, reason);
`],
)
const save = more(check, String.raw`
    char path[30];
    snprintf(path, sizeof path, "%s.txt", month);
    FILE *f = fopen(path, "w");
    if (f == NULL) return 1;
    for (int i = 0; i < good; i++) fprintf(f, "%s %d\n", names[i], amounts[i]);
    fclose(f);

    int lines = 0, total = 0, amount;
    f = fopen(path, "r");
    if (f == NULL) return 1;
    while (fscanf(f, "%*s %d", &amount) == 1) {
        lines++;
        total += amount;
    }
    fclose(f);
    printf("%s: lines %d, sum %d\n", path, lines, total);
`)
const find = more(
  swap(save, ['#include <stdlib.h>\n', '#include <stdlib.h>\n#include <string.h>\n'], [MAIN, String.raw`void look_up(const char *month) {
    char path[30], name[20], best_name[20] = "nobody";
    int amount, best = 0;
    snprintf(path, sizeof path, "%s.txt", month);
    FILE *f = fopen(path, "r");
    if (f == NULL) {
        printf("%s: no file\n", month);
        return;
    }
    while (fscanf(f, "%19s %d", name, &amount) == 2) {
        if (amount > best) {
            strcpy(best_name, name);
            best = amount;
        }
    }
    fclose(f);
    printf("%s: most from %s, %d\n", month, best_name, best);
}

${MAIN}`]),
  `
    char wanted[20];
    if (scanf("%19s", wanted) != 1) return 1;
    look_up(wanted);
`,
)

const solutions: PackSolutions = {
  read,
  check,
  save,
  find,
  second: prog`
#include <stdio.h>

int main(void) {
    int mark, best = 0, second = 0;
    while (scanf("%d", &mark) == 1) {
        if (mark > best) {
            second = best;
            best = mark;
        } else if (mark < best && mark > second) {
            second = mark;
        }
    }
    printf("%d\n", second);
    return 0;
}
`,
  warmest: prog`
#include <stdio.h>
#include <string.h>

int main(void) {
    FILE *f = fopen("room.txt", "w");
    if (f == NULL) return 1;
    for (int ch = getchar(); ch != EOF; ch = getchar()) fputc(ch, f);
    fclose(f);

    char line[100];
    int warmest = 0, readings = 0, errors = 0, n;
    f = fopen("room.txt", "r");
    if (f == NULL) return 1;
    while (fgets(line, sizeof line, f)) {
        if (strcmp(line, "\n") == 0) continue;
        if (sscanf(line, "%d", &n) != 1) {
            errors++;
            continue;
        }
        if (readings == 0 || n > warmest) warmest = n;
        readings++;
    }
    fclose(f);
    if (readings > 0) printf("%d %d\n", warmest, errors);
    else puts("no readings");
    return 0;
}
`,
}
export default solutions
