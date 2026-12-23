#include <stdio.h>
#include <stdlib.h>
#include <string.h>

struct rec { char name[12]; int marks; };

static int cmp(const void *p, const void *q) {
    const struct rec *x = p, *y = q;
    if (x->marks != y->marks) return y->marks - x->marks;
    return strcmp(x->name, y->name);
}

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    struct rec *r = malloc(sizeof(struct rec) * n);
    for (int i = 0; i < n; i++) scanf("%11s %d", r[i].name, &r[i].marks);
    qsort(r, n, sizeof(struct rec), cmp);
    for (int i = 0; i < n; i++) printf("%s %d\n", r[i].name, r[i].marks);
    return 0;
}
