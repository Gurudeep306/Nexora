import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'
import { swap } from '../../../swap'

const MAIN = 'int main(void) {\n'
/** More lines at the end of `main`. */
const more = (code: string, lines: string) => code.replace(/ {4}return 0;\n}\n$/, () => lines + '    return 0;\n}\n')
const load = prog`
#include <stdio.h>

struct parcel {
    char name[20];
    int kilos;
};

int main(void) {
    int n, total = 0;
    struct parcel parcels[50];
    if (scanf("%d", &n) != 1 || n < 1 || n > 50) return 1;
    for (int i = 0; i < n; i++) {
        if (scanf("%19s %d", parcels[i].name, &parcels[i].kilos) != 2) return 1;
        total += parcels[i].kilos;
    }

    printf("Total: %d kg\n", total);
    printf("Parcels:");
    for (int i = 0; i < n; i++) printf(" %s", parcels[i].name);
    printf("\n");
    return 0;
}
`
const heaviest = more(
  swap(load, [MAIN, `struct parcel heaviest(const struct parcel parcels[], int n) {
    struct parcel best = parcels[0];
    for (int i = 1; i < n; i++) {
        if (parcels[i].kilos > best.kilos) best = parcels[i];
    }
    return best;
}

${MAIN}`]),
  String.raw`
    struct parcel top = heaviest(parcels, n);
    printf("Heaviest: %s, %d kg\n", top.name, top.kilos);
`,
)
const scans = more(
  swap(
    heaviest,
    ['struct parcel {\n', 'enum status { WAITING, ON_THE_WAY, DELIVERED };\n\nstruct parcel {\n'],
    ['    int kilos;\n', '    int kilos;\n    enum status status;\n'],
    ['        total += parcels[i].kilos;\n', '        parcels[i].status = WAITING;\n        total += parcels[i].kilos;\n'],
    [MAIN, `void scan(struct parcel *p) {
    p->status = p->status == WAITING ? ON_THE_WAY : DELIVERED;
}

int count(const struct parcel parcels[], int n, enum status status) {
    int found = 0;
    for (int i = 0; i < n; i++) {
        if (parcels[i].status == status) found++;
    }
    return found;
}

${MAIN}`],
  ),
  String.raw`
    int number;
    while (scanf("%d", &number) == 1) scan(&parcels[number - 1]);
    int waiting = count(parcels, n, WAITING);
    int on_the_way = count(parcels, n, ON_THE_WAY);
    int delivered = count(parcels, n, DELIVERED);
    printf("Waiting %d, on the way %d, delivered %d\n", waiting, on_the_way, delivered);
`,
)
const tomorrow = more(
  swap(scans, ['#include <stdio.h>\n', '#include <stdio.h>\n#include <stdlib.h>\n'], [MAIN, `struct parcel *left_over(const struct parcel parcels[], int n, int *size) {
    struct parcel *left = malloc(n * sizeof *left);
    *size = 0;
    if (left == NULL) return NULL;
    for (int i = 0; i < n; i++) {
        if (parcels[i].status == DELIVERED) continue;
        left[*size] = parcels[i];
        left[*size].status = WAITING;
        (*size)++;
    }
    return left;
}

${MAIN}`]),
  String.raw`
    int size;
    struct parcel *left = left_over(parcels, n, &size);
    if (left == NULL) return 1;
    printf("Tomorrow:");
    for (int i = 0; i < size; i++) printf(" %s", left[i].name);
    printf("\nWaiting tomorrow %d, today %d\n", count(left, size, WAITING), count(parcels, n, WAITING));
    free(left);
`,
)

const solutions: PackSolutions = {
  load,
  heaviest,
  scans,
  tomorrow,
  rises: prog`
#include <stdio.h>

void print(const int xs[], int n) {
    for (int i = 0; i < n; i++) printf(i ? " %d" : "%d", xs[i]);
    printf("\n");
}

int main(void) {
    int days[100], changes[100] = {0}, n = 0;
    while (n < 100 && scanf("%d", &days[n]) == 1) n++;

    for (int i = 1; i < n; i++) changes[i] = days[i] - days[i - 1];
    print(days, n);
    print(changes, n);
    return 0;
}
`,
  credit: prog`
#include <stdio.h>
#include <string.h>

struct person {
    char name[20];
    int owes;
};

int main(void) {
    int n, size = 0;
    struct person people[50];
    if (scanf("%d", &n) != 1 || n > 50) return 1;
    for (int i = 0; i < n; i++) {
        struct person one;
        if (scanf("%19s %d", one.name, &one.owes) != 2) return 1;
        int at = 0;
        while (at < size && strcmp(people[at].name, one.name) != 0) at++;
        if (at < size) people[at].owes += one.owes;
        else people[size++] = one;
    }

    for (int i = 0; i < size; i++) {
        if (people[i].owes != 0) printf("%s %d\n", people[i].name, people[i].owes);
    }
    return 0;
}
`,
}
export default solutions
