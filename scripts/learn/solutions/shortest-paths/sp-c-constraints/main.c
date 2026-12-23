#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n, m;
    if (scanf("%d %d", &n, &m) != 2) return 0;
    int *ea = malloc(sizeof(int) * (m + 1)), *eb = malloc(sizeof(int) * (m + 1)), *ec = malloc(sizeof(int) * (m + 1));
    for (int i = 0; i < m; i++) scanf("%d %d %d", &ea[i], &eb[i], &ec[i]); /* arrow b -> a of weight c */
    long long *d = calloc(n + 1, sizeof(long long));
    for (int round = 1; round <= n; round++) {
        int changed = 0;
        for (int i = 0; i < m; i++)
            if (d[eb[i]] + ec[i] < d[ea[i]]) { d[ea[i]] = d[eb[i]] + ec[i]; changed = 1; } /* enforce x_a <= x_b + c */
        if (!changed) {
            long long lo = d[1];
            for (int v = 2; v <= n; v++) if (d[v] < lo) lo = d[v];
            printf("YES\n");
            for (int v = 1; v <= n; v++) printf("%lld%c", d[v] - lo, v == n ? '\n' : ' ');
            return 0;
        }
    }
    printf("NO\n");
    return 0;
}
