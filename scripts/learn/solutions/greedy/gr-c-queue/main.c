#include <stdio.h>
#include <stdlib.h>
#include <string.h>

typedef struct { long long h; int k; } Person;
static Person p[2005], q[2005];

static int cmp(const void* a, const void* b) {
    const Person *x = a, *y = b;
    if (x->h != y->h) return x->h < y->h ? 1 : -1;   /* tallest first */
    return x->k - y->k;
}

int main(void) {
    int n, len = 0;
    scanf("%d", &n);
    for (int i = 0; i < n; i++) scanf("%lld %d", &p[i].h, &p[i].k);
    qsort(p, n, sizeof(Person), cmp);
    for (int i = 0; i < n; i++) {
        int at = p[i].k;                        /* k taller people are in front */
        memmove(q + at + 1, q + at, (len - at) * sizeof(Person));
        q[at] = p[i]; len++;
    }
    for (int i = 0; i < n; i++) printf("%lld %d\n", q[i].h, q[i].k);
    return 0;
}
