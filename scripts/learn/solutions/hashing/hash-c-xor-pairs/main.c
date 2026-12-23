#include <stdio.h>
#include <stdlib.h>

/* sort; equal values form runs, and each run meets its partner run (value ^ x) once */
int cmp(const void *a, const void *b) {
    int x = *(const int *)a, y = *(const int *)b;
    return (x > y) - (x < y);
}

int main(void) {
    int n, x;
    if (scanf("%d %d", &n, &x) != 2) return 0;
    int *a = malloc(sizeof(int) * n);
    for (int i = 0; i < n; i++) scanf("%d", &a[i]);
    qsort(a, n, sizeof(int), cmp);
    long long pairs = 0;
    for (int i = 0; i < n;) {
        int j = i;
        while (j < n && a[j] == a[i]) j++;
        long long c = j - i;
        int want = a[i] ^ x;
        if (x == 0) pairs += c * (c - 1) / 2;
        else if (want > a[i]) {                      /* count each pair of runs from its smaller side */
            int key = want, *p = bsearch(&key, a + j, n - j, sizeof(int), cmp);
            if (p) {
                int lo = (int)(p - a), hi = lo;
                while (lo > j && a[lo - 1] == want) lo--;
                while (hi < n && a[hi] == want) hi++;
                pairs += c * (hi - lo);
            }
        }
        i = j;
    }
    printf("%lld\n", pairs);
    return 0;
}
