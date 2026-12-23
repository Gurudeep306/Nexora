#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n, m;
    if (scanf("%d %d", &n, &m) != 2) return 0;
    int *in = calloc(n + 1, sizeof(int));
    int *out = calloc(n + 1, sizeof(int));
    for (int i = 0; i < m; i++) {
        int u, v;
        scanf("%d %d", &u, &v);
        out[u]++; /* u trusts someone */
        in[v]++;  /* v is trusted by one more person */
    }
    int ans = -1;
    for (int x = 1; x <= n; x++)
        if (in[x] == n - 1 && out[x] == 0) { ans = x; break; }
    printf("%d\n", ans);
    free(in);
    free(out);
    return 0;
}
