#include <stdio.h>
#include <stdlib.h>

/* collect every inner edge position, sort, and find the longest run */
int cmp(const void *a, const void *b) {
    long long x = *(const long long *)a, y = *(const long long *)b;
    return (x > y) - (x < y);
}

int main(void) {
    int r;
    if (scanf("%d", &r) != 1) return 0;
    int cap = 1 << 16, m = 0;
    long long *e = malloc(sizeof(long long) * cap);
    for (int i = 0; i < r; i++) {
        int c;
        scanf("%d", &c);
        long long x = 0;
        for (int j = 0; j < c; j++) {
            long long w;
            scanf("%lld", &w);
            x += w;
            if (j + 1 < c) {
                if (m == cap) { cap *= 2; e = realloc(e, sizeof(long long) * cap); }
                e[m++] = x;
            }
        }
    }
    qsort(e, m, sizeof(long long), cmp);
    int most = 0;
    for (int i = 0; i < m;) { int j = i; while (j < m && e[j] == e[i]) j++; if (j - i > most) most = j - i; i = j; }
    printf("%d\n", r - most);
    return 0;
}
