#include <stdio.h>
#include <stdlib.h>

typedef struct { long long d, p; } Job;
static int byProfit(const void *a, const void *b) {
    long long x = ((const Job *)a)->p, y = ((const Job *)b)->p;
    return (x < y) - (x > y);                   /* richest first */
}
static int *par;
static int find_free(int h) {                   /* latest free hour <= h (0 = none) */
    while (par[h] != h) { par[h] = par[par[h]]; h = par[h]; }
    return h;
}

int main(void) {
    int n;
    scanf("%d", &n);
    Job *j = malloc(sizeof(Job) * n);
    for (int i = 0; i < n; i++) scanf("%lld %lld", &j[i].d, &j[i].p);
    qsort(j, n, sizeof(Job), byProfit);
    par = malloc(sizeof(int) * (n + 1));
    for (int i = 0; i <= n; i++) par[i] = i;
    long long total = 0;
    for (int i = 0; i < n; i++) {
        int h = find_free(j[i].d < n ? (int)j[i].d : n);
        if (h > 0) { total += j[i].p; par[h] = h - 1; }
    }
    printf("%lld\n", total);
    return 0;
}
