#include <stdio.h>
#include <stdlib.h>

typedef struct { long long s, e; } Iv;
static int byEnd(const void *a, const void *b) {
    long long x = ((const Iv *)a)->e, y = ((const Iv *)b)->e;
    return (x > y) - (x < y);                   /* earliest end first */
}

int main(void) {
    int n;
    scanf("%d", &n);
    Iv *iv = malloc(sizeof(Iv) * n);
    for (int i = 0; i < n; i++) scanf("%lld %lld", &iv[i].s, &iv[i].e);
    qsort(iv, n, sizeof(Iv), byEnd);
    int count = 0;
    long long last = -4000000000000000000LL;
    for (int i = 0; i < n; i++) {
        long long s = iv[i].s, e = iv[i].e;
        if (s > last) { count++; last = e; }
    }
    printf("%d\n", count);
    return 0;
}
