#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n, m;
    if (scanf("%d %d", &n, &m) != 2) return 0;
    int *eu = malloc(sizeof(int) * (m + 1)), *ev = malloc(sizeof(int) * (m + 1)), *ew = malloc(sizeof(int) * (m + 1));
    for (int i = 0; i < m; i++) scanf("%d %d %d", &eu[i], &ev[i], &ew[i]);
    long long *d = calloc(n + 1, sizeof(long long)); /* a virtual node points to everyone with weight 0 */
    for (int round = 1; round <= n; round++) {
        int changed = 0;
        for (int i = 0; i < m; i++)
            if (d[eu[i]] + ew[i] < d[ev[i]]) { d[ev[i]] = d[eu[i]] + ew[i]; changed = 1; }
        if (!changed) { printf("NO\n"); return 0; }
    }
    printf("YES\n"); /* round n still improved something */
    return 0;
}
