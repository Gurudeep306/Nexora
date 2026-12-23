#include <stdio.h>
#include <stdlib.h>

static char s[200005];

int main(void) {
    int n, q;
    if (scanf("%d %d %200004s", &n, &q, s) != 3) return 0;
    int size = 1;
    while (size < n) size *= 2;
    int *t = calloc(2 * size, sizeof *t);         /* number of switches on in each node's range */
    for (int i = 0; i < n; i++) t[size + i] = s[i] - '0';
    for (int v = size - 1; v > 0; v--) t[v] = t[2 * v] + t[2 * v + 1];
    while (q--) {
        int k, x;
        scanf("%d %d", &k, &x);
        if (k == 1) {
            int v = size + x - 1;
            t[v] ^= 1;
            for (v /= 2; v > 0; v /= 2) t[v] = t[2 * v] + t[2 * v + 1];
        } else if (t[1] < x) puts("-1");
        else {
            int v = 1;
            while (v < size) {
                if (t[2 * v] >= x) v = 2 * v;                      /* the k-th one is on the left */
                else { x -= t[2 * v]; v = 2 * v + 1; }             /* skip the left's ones */
            }
            printf("%d\n", v - size + 1);
        }
    }
    free(t);
    return 0;
}
