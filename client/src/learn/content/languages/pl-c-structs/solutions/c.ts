import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  size: prog`
#include <stdio.h>

int main(void) {
    int size, at = 0, largest = 1;
    while (scanf("%d", &size) == 1) {
        while (at % size != 0) at++;
        at += size;
        if (size > largest) largest = size;
    }
    while (at % largest != 0) at++;
    printf("%d\n", at);
    return 0;
}
`,
  best: prog`
#include <stdio.h>

typedef struct { char name[20]; int marks; } Student;

const Student *best(const Student *s, int n) {
    const Student *top = s;
    for (const Student *p = s; p < s + n; p++) {
        if (p->marks > top->marks) top = p;
    }
    return top;
}

int main(void) {
    Student s[50];
    int n = 0;
    while (n < 50 && scanf("%19s %d", s[n].name, &s[n].marks) == 2) n++;
    const Student *p = best(s, n);
    printf("%s %d\n", p->name, p->marks);
    return 0;
}
`,
  clone: prog`
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

typedef struct { int n; int *items; } Box;

Box clone(const Box *a) {
    Box b = *a;
    b.items = calloc(a->n, sizeof *b.items);
    if (b.items != NULL) memcpy(b.items, a->items, a->n * sizeof *b.items);
    return b;
}

void show(const Box *b) {
    for (int i = 0; i < b->n; i++) printf("%s%d", i ? " " : "", b->items[i]);
    printf("\n");
}

int main(void) {
    int xs[100];
    Box a = {0, xs};
    while (a.n < 100 && scanf("%d", &xs[a.n]) == 1) a.n++;

    Box b = clone(&a);
    if (b.items == NULL) return 1;
    b.items[0] = 100;
    show(&a);
    show(&b);
    return 0;
}
`,
  robot: prog`
#include <stdio.h>

typedef struct { int x, y; } Robot;

void step(Robot *r, char c) {
    if (c == 'R') r->x++;
    if (c == 'L') r->x--;
    if (c == 'U') r->y++;
    if (c == 'D') r->y--;
}

int main(void) {
    Robot r = {0, 0};
    char c;
    while (scanf(" %c", &c) == 1) step(&r, c);
    printf("%d %d\n", r.x, r.y);
    return 0;
}
`,
  pack: prog`
#include <stdio.h>

int main(void) {
    unsigned d, m, y;
    if (scanf("%u %u %u", &d, &m, &y) != 3) return 1;
    unsigned all = d | m << 5 | y << 9;
    printf("%u\n", all);
    return 0;
}
`,
}
export default solutions
