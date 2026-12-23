#include <stdio.h>
#include <stdlib.h>

typedef struct { long long t, d; } Job;
static int byDue(const void *a, const void *b) {
    long long x = ((const Job *)a)->d, y = ((const Job *)b)->d;
    return (x > y) - (x < y);
}

int main(void) {
    int n;
    scanf("%d", &n);
    Job *j = malloc(sizeof(Job) * n);
    for (int i = 0; i < n; i++) scanf("%lld %lld", &j[i].t, &j[i].d);
    qsort(j, n, sizeof(Job), byDue);                /* earliest deadline first */
    long long clock = 0, worst = 0;
    for (int i = 0; i < n; i++) {
        clock += j[i].t;
        if (clock - j[i].d > worst) worst = clock - j[i].d;
    }
    printf("%lld\n", worst);
    return 0;
}
