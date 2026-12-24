import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'


const solutions: PackSolutions = {
  'count-if': prog`
#include <stdio.h>

int is_even(int x) { return x % 2 == 0; }
int is_big(int x) { return x > 10; }

int count(int xs[], int n, int (*test)(int)) {
    int found = 0;
    for (int i = 0; i < n; i++) {
        if (test(xs[i])) found++;
    }
    return found;
}

int main(void) {
    int xs[100], n = 0;
    while (n < 100 && scanf("%d", &xs[n]) == 1) n++;
    printf("even %d\n", count(xs, n, is_even));
    printf("big %d\n", count(xs, n, is_big));
    return 0;
}
`,
  'even-first': prog`
#include <stdio.h>
#include <stdlib.h>

int cmp(const void *a, const void *b) {
    int x = *(const int *)a, y = *(const int *)b;
    if (x % 2 != y % 2) return x % 2 - y % 2;
    return (x > y) - (x < y);
}

int main(void) {
    int xs[100], n = 0;
    while (n < 100 && scanf("%d", &xs[n]) == 1) n++;
    qsort(xs, n, sizeof xs[0], cmp);
    for (int i = 0; i < n; i++) printf("%s%d", i ? " " : "", xs[i]);
    printf("\n");
    return 0;
}
`,
  different: prog`
#include <stdio.h>
#include <stdlib.h>

int cmp(const void *a, const void *b) {
    int x = *(const int *)a, y = *(const int *)b;
    return (x > y) - (x < y);
}

int main(void) {
    int xs[100], n = 0;
    while (n < 100 && scanf("%d", &xs[n]) == 1) n++;

    qsort(xs, n, sizeof xs[0], cmp);
    int found = 0;
    for (int i = 0; i < n; i++) {
        if (i == 0 || xs[i] != xs[i - 1]) found++;
    }
    printf("%d\n", found);
    return 0;
}
`,
  board: prog`
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

typedef struct { char name[20]; int marks; } Student;

int cmp(const void *a, const void *b) {
    const Student *p = a, *q = b;
    if (p->marks > q->marks) return -1;
    if (p->marks < q->marks) return 1;
    return strcmp(p->name, q->name);
}

int main(void) {
    Student s[50];
    int n = 0;
    while (n < 50 && scanf("%19s %d", s[n].name, &s[n].marks) == 2) n++;
    qsort(s, n, sizeof s[0], cmp);
    for (int i = 0; i < n; i++) printf("%s\n", s[i].name);
    return 0;
}
`,
  price: prog`
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

typedef struct { char name[20]; int price; } Item;

int by_name(const void *a, const void *b) {
    const Item *p = a, *q = b;
    return strcmp(p->name, q->name);
}

int main(void) {
    Item list[50], key = {.price = 0};
    int n;
    if (scanf("%d", &n) != 1 || n > 50) return 1;
    for (int i = 0; i < n; i++) {
        if (scanf("%19s %d", list[i].name, &list[i].price) != 2) return 1;
    }
    if (scanf("%19s", key.name) != 1) return 1;

    qsort(list, n, sizeof list[0], by_name);
    Item *p = bsearch(&key, list, n, sizeof list[0], by_name);
    if (p == NULL) printf("not sold\n");
    else printf("%d\n", p->price);
    return 0;
}
`,
}
export default solutions
