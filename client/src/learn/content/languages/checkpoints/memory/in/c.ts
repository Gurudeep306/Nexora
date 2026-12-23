import { prog } from '../../../prog'
import type { CheckPack } from '../../shape'

const pack: CheckPack = {
  lang: 'c',
  starter: prog`
#include <stdio.h>

int main(void) {
    int n;
    if (scanf("%d", &n) != 1 || n < 1 || n > 50) return 1;
    for (int i = 0; i < n; i++) {
        char name[20];
        int kilos;
        if (scanf("%19s %d", name, &kilos) != 2) return 1;
    }

    printf("Total: 0 kg\n");
    printf("Parcels:\n");
    return 0;
}
`,
  idioms: {
    load: 'Room for 50 parcels is set aside, and `n` says how many are really there.',
    heaviest: 'A whole `struct` can be handed back with `return`. All of its fields are copied.',
    scans: 'To change the parcel in the list, hand over its address: `scan(&parcels[i])`.',
    tomorrow: '`malloc` gives the list a place that outlives the function. Whoever gets it also has to `free` it.',
    rises: 'A second array of the same size. `= {0}` fills it with zeros.',
    credit: 'Names are compared with `strcmp`: 0 means they are the same.',
  },
  tasks: {
    rises: { starter: prog`
#include <stdio.h>

void print(const int xs[], int n) {
    for (int i = 0; i < n; i++) printf(i ? " %d" : "%d", xs[i]);
    printf("\n");
}

int main(void) {
    int days[100], n = 0;
    while (n < 100 && scanf("%d", &days[n]) == 1) n++;

    print(days, n);
    return 0;
}
` },
    credit: { starter: prog`
#include <stdio.h>

int main(void) {
    int n;
    if (scanf("%d", &n) != 1 || n > 50) return 1;
    for (int i = 0; i < n; i++) {
        char name[20];
        int amount;
        if (scanf("%19s %d", name, &amount) != 2) return 1;
        printf("%s %d\n", name, amount);
    }
    return 0;
}
` },
  },
  questions: {
    names: { code: 'int a[2] = {{=p}, {=q}};\nint *b = a;\nint c[2] = {a[0], a[1]};\nb[1] = {=k};\nc[0] = 50;\nprintf("%d\\n", a[0] + a[1]);' },
    turn: { top: 'struct room { int w, h; };\n\nstruct room turn(struct room r) {\n    struct room t = {r.h, r.w};\n    return t;\n}', code: 'struct room r = {{=w}, {=h}};\nprintf("%d %d\\n", turn(r).w, r.w);' },
    order: { top: 'void count(int n) {\n    if (n == 0) return;\n    count(n - 1);\n    printf("%d ", n);\n}', code: 'count({=n});' },
    bigger: { top: 'struct room { int w, h; };\n\nstruct room bigger(struct room a, struct room b) {\n    if (b.w * b.h > a.w * a.w) return b;\n    return a;\n}', code: 'struct room a = {{=aw}, {=ah}}, b = {{=bw}, {=bh}};\nstruct room r = bigger(a, b);\nprintf("%d %d\\n", r.w, r.h);', line: 4, fix: '    if (b.w * b.h > a.w * a.h) return b;', why: 'For the second room it takes width times height, for the first width times width.' },
    kept: { code: 'int kept[10], n = 0;\nfor (int i = 1; i <= {=n}; i++) {\n    kept[n++] = i;\n    if (n > {=k}) {\n        for (int j = 1; j < n; j++) kept[j - 1] = kept[j];\n        n--;\n    }\n}\nfor (int i = 0; i < n; i++) printf("%d ", kept[i]);' },
    light: { top: 'enum light { RED, GREEN, YELLOW };\n\nint seconds(enum light light) {\n    switch (light) {\n    case RED:   return {=r};\n    case GREEN: return {=g};\n    default:    return {=y};\n    }\n}', code: 'enum light lights[] = {RED, YELLOW, RED};\nint total = 0;\nfor (int i = 0; i < 3; i++) total += seconds(lights[i]);\nprintf("%d\\n", total);' },
    untouched: { code: 'int a[2] = {{=p}, 1};\nint *b = a;\nb[0] = 99;\nprintf("%d\\n", a[0]);', line: 2, fix: 'int b[2] = {a[0], a[1]};', why: '`b` is only a pointer to `a`. A copy needs an array of its own with the same numbers.' },
    good: { top: 'struct student { char name[20]; int mark; };', code: 'struct student students[] = {{"Asha", 80}, {"Ravi", 74}, {"Meena", 91}};\nfor (int i = 0; i < 3; i++) {\n    if (students[i].mark > {=m}) printf("%s ", students[i].name);\n}' },
    blocks: { top: 'int *make(int n) {\n    int *xs = malloc(2 * sizeof *xs);\n    if (xs == NULL) exit(1);\n    xs[0] = xs[1] = n;\n    return xs;\n}', code: 'int *s = make({=a}), *t = make({=a});\ns[0] = {=k};\nprintf("%d\\n", s[0] + t[0]);\nfree(s);\nfree(t);' },
    again: { top: 'struct student { char name[20]; int mark; };', code: 'struct student s = {"Asha", {=m}};\nstruct student t = s;\nt.mark = {=k};\nprintf("%d\\n", s.mark);', forms: [{ out: '82', wrong: { '95': '`t = s` copies the fields here. The 95 goes into `t` only.', '177': 'Nothing is added. The 95 takes the place of the 82 in `t`.' }, why: '`t` is a second record with fields of its own. `s` keeps its 82.' }, { out: '60', wrong: { '75': '`t = s` copies the fields here. The 75 goes into `t` only.', '135': 'Nothing is added. The 75 takes the place of the 60 in `t`.' }, why: '`t` is a second record with fields of its own. `s` keeps its 60.' }] },
  },
}
export default pack
