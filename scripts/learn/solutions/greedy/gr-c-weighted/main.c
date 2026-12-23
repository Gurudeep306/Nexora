#include <stdio.h>
#include <stdlib.h>

typedef struct { long long t, w; } Job;
static int smith(const void *a, const void *b) {
    const Job *x = a, *y = b;
    long long l = x->t * y->w, r = y->t * x->w;
    return (l > r) - (l < r);
}

int main(void) {
    int n;
    scanf("%d", &n);
    Job *j = malloc(sizeof(Job) * n);
    for (int i = 0; i < n; i++) scanf("%lld %lld", &j[i].t, &j[i].w);
    qsort(j, n, sizeof(Job), smith);
    long long clock = 0, cost = 0;
    for (int i = 0; i < n; i++) { clock += j[i].t; cost += j[i].w * clock; }
    printf("%lld\n", cost);
    return 0;
}
