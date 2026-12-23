#include <stdio.h>
#include <stdlib.h>

typedef struct { long long c, u; } Box;
static int byUnits(const void *a, const void *b) {
    long long x = ((const Box *)a)->u, y = ((const Box *)b)->u;
    return (x < y) - (x > y);                       /* most units per box first */
}

int main(void) {
    int n; long long cap;
    scanf("%d %lld", &n, &cap);
    Box *b = malloc(sizeof(Box) * n);
    for (int i = 0; i < n; i++) scanf("%lld %lld", &b[i].c, &b[i].u);
    qsort(b, n, sizeof(Box), byUnits);
    long long total = 0;
    for (int i = 0; i < n && cap > 0; i++) {
        long long take = b[i].c < cap ? b[i].c : cap;
        total += take * b[i].u;
        cap -= take;
    }
    printf("%lld\n", total);
    return 0;
}
