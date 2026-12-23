import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'
import { swap } from '../../../swap'

const MAIN = 'int main(void) {\n'
const END = '    return 0;\n}\n'
const energy = prog`
#include <stdio.h>

int energy(int units) {
    if (units <= 100) return units * 3;
    if (units <= 300) return 300 + (units - 100) * 5;
    return 1300 + (units - 300) * 8;
}

int main(void) {
    int units;
    if (scanf("%d", &units) != 1) return 1;

    printf("Energy: %d\n", energy(units));
    return 0;
}
`
const total = swap(
  energy,
  ['#include <stdio.h>\n', '#include <stdio.h>\n#include <string.h>\n'],
  [MAIN, `int fixed(const char *kind) {
    if (strcmp(kind, "shop") == 0) return 120;
    return 50;
}

${MAIN}`],
  ['int units;\n', 'int units;\n    char kind[10];\n'],
  ['"%d", &units) != 1', '"%d %9s", &units, kind) != 2'],
  [END, String.raw`    int total = energy(units) + fixed(kind);
    printf("Fixed: %d\n", fixed(kind));
    printf("Total: %d\n", total);
` + END],
)
const late = swap(
  total,
  [MAIN, `int late(int amount, int months) {
    if (months == 0) return amount;
    return late(amount + amount * 2 / 100, months - 1);
}

${MAIN}`],
  ['int units;\n', 'int units, months;\n'],
  ['"%d %9s", &units, kind) != 2', '"%d %9s %d", &units, kind, &months) != 3'],
  [END, String.raw`    int amount = late(total, months);
    printf("After %d months: %d\n", months, amount);
` + END],
)
const offer = swap(
  late,
  [MAIN, `int hundred_off(int amount) { return amount - 100; }
int tenth_off(int amount) { return amount - amount / 10; }

int cheaper(int amount, int (*first)(int), int (*second)(int)) {
    int a = first(amount), b = second(amount);
    return a < b ? a : b;
}

${MAIN}`],
  [END, String.raw`    printf("To pay: %d\n", cheaper(amount, hundred_off, tenth_off));
` + END],
)

const solutions: PackSolutions = {
  energy,
  total,
  late,
  offer,
  tiles: prog`
#include <stdio.h>

int tile(int a, int b) {
    if (b == 0) return a;
    return tile(b, a % b);
}

int main(void) {
    int w, h;
    if (scanf("%d %d", &w, &h) != 2) return 1;

    printf("%d\n", tile(w, h));
    return 0;
}
`,
  repair: prog`
#include <stdio.h>

void repair(int *xs, int n) {
    for (int i = 1; i < n; i++) {
        if (xs[i] == -1) xs[i] = xs[i - 1];
    }
}

int main(void) {
    int readings[100], n = 0;
    while (n < 100 && scanf("%d", &readings[n]) == 1) n++;

    repair(readings, n);
    for (int i = 0; i < n; i++) printf(i ? " %d" : "%d", readings[i]);
    printf("\n");
    return 0;
}
`,
}
export default solutions
