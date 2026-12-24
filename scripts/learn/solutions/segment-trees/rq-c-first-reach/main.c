#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n, q;
    if (scanf("%d %d", &n, &q) != 2) return 0;
    int size = 1;
    while (size < n) size *= 2;
    long long *t = calloc(2 * size, sizeof *t);   /* leaves at size .. size + n - 1 */
    for (int i = 0; i < n; i++) scanf("%lld", &t[size + i]);
    for (int v = size - 1; v > 0; v--) t[v] = t[2 * v] + t[2 * v + 1];
    while (q--) {
        int k;
        scanf("%d", &k);
        if (k == 1) {
            int i;
            long long x;
            scanf("%d %lld", &i, &x);
            int v = size + i - 1;
            t[v] = x;
            for (v /= 2; v > 0; v /= 2) t[v] = t[2 * v] + t[2 * v + 1];
        } else {
            long long need;
            scanf("%lld", &need);
            if (t[1] < need) { puts("-1"); continue; }
            int v = 1;
            while (v < size) {
                if (t[2 * v] >= need) v = 2 * v;                   /* the answer is on the left */
                else { need -= t[2 * v]; v = 2 * v + 1; }          /* take the left half, go right */
            }
            printf("%d\n", v - size + 1);
        }
    }
    free(t);
    return 0;
}
