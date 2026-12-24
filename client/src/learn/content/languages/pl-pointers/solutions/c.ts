import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  split: prog`
#include <stdio.h>

void split(int total, int *hours, int *minutes) {
    *hours = total / 60;
    *minutes = total % 60;
}

int main(void) {
    int total, h = 0, m = 0;
    if (scanf("%d", &total) != 1) return 1;
    split(total, &h, &m);
    printf("%d %d\n", h, m);
    return 0;
}
`,
  largest: prog`
#include <stdio.h>

int *largest(int *a, int n) {
    int *best = a;
    for (int *p = a; p != a + n; p++) {
        if (*p > *best) best = p;
    }
    return best;
}

int main(void) {
    int a[100], n = 0;
    while (n < 100 && scanf("%d", &a[n]) == 1) n++;
    if (n == 0) return 1;
    int *p = largest(a, n);
    printf("%d at %td\n", *p, p - a);
    return 0;
}
`,
  negative: prog`
#include <stdio.h>

int *first_negative(int *a, int n) {
    for (int *p = a; p != a + n; p++) {
        if (*p < 0) return p;
    }
    return NULL;
}

int main(void) {
    int a[100], n = 0;
    while (n < 100 && scanf("%d", &a[n]) == 1) n++;
    int *p = first_negative(a, n);
    if (p == NULL) printf("none\n");
    else printf("%d at %td\n", *p, p - a);
    return 0;
}
`,
  later: prog`
#include <stdio.h>

struct Time { int h, m; };

void add_minutes(struct Time *t, int add) {
    int all = t->h * 60 + t->m + add;
    t->m = all % 60;
    t->h = all / 60 % 24;
}

int main(void) {
    struct Time t;
    int add;
    if (scanf("%d %d %d", &t.h, &t.m, &add) != 3) return 1;
    add_minutes(&t, add);
    printf("%02d:%02d\n", t.h, t.m);
    return 0;
}
`,
  take: prog`
#include <ctype.h>
#include <stdio.h>

int take(const char **s) {
    int n = 0;
    while (isdigit((unsigned char)**s)) {
        n = n * 10 + (**s - '0');
        (*s)++;
    }
    return n;
}

int main(void) {
    char text[100];
    if (scanf("%99s", text) != 1) return 1;
    const char *s = text;
    int sum = 0;
    for (int i = 0; i < 100 && *s != '\0'; i++) {
        sum += take(&s);
        if (*s == '+') s++;
    }
    printf("%d\n", sum);
    return 0;
}
`,
}
export default solutions
