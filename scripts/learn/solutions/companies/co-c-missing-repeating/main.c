#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    int *cnt = calloc(n + 1, sizeof(int));
    for (int i = 0; i < n; i++) { int x; scanf("%d", &x); cnt[x]++; }
    int rep = 0, miss = 0;
    for (int x = 1; x <= n; x++) {
        if (cnt[x] == 2) rep = x;        /* seen twice */
        if (cnt[x] == 0) miss = x;       /* never seen */
    }
    printf("%d %d\n", rep, miss);
    free(cnt);
    return 0;
}
