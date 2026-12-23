#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n, m;
    if (scanf("%d %d", &n, &m) != 2) return 0;
    int *ind = calloc(n + 1, sizeof(int));
    for (int i = 0; i < m; i++) {
        int u, v;
        scanf("%d %d", &u, &v);
        ind[v]++; // one more arrow points into v
    }
    int k = 0;
    for (int x = 1; x <= n; x++) if (ind[x] == 0) k++;
    printf("%d\n", k);
    int printed = 0;
    for (int x = 1; x <= n; x++) {
        if (ind[x] == 0) printf(printed++ ? " %d" : "%d", x);
    }
    if (k) printf("\n");
    return 0;
}
