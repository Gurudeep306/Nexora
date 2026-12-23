#include <stdio.h>
#include <stdlib.h>
#include <string.h>

struct ver { char s[40]; int p[4], len; };

static int cmp(const void *x, const void *y) {
    const struct ver *a = x, *b = y;
    int m = a->len < b->len ? a->len : b->len;
    for (int k = 0; k < m; k++) if (a->p[k] != b->p[k]) return a->p[k] < b->p[k] ? -1 : 1;
    return a->len - b->len;
}

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    struct ver *v = malloc(sizeof(struct ver) * n);
    for (int i = 0; i < n; i++) {
        scanf("%39s", v[i].s);
        v[i].len = 0;
        char *q = v[i].s;
        while (*q) {
            v[i].p[v[i].len++] = (int)strtol(q, &q, 10);
            if (*q == '.') q++;
        }
    }
    qsort(v, n, sizeof(struct ver), cmp);
    for (int i = 0; i < n; i++) puts(v[i].s);
    return 0;
}
