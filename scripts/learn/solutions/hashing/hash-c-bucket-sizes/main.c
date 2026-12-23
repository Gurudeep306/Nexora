#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n, m;
    if (scanf("%d %d", &n, &m) != 2) return 0;
    int *cnt = calloc(m, sizeof(int));
    for (int i = 0; i < n; i++) {
        long long k;
        scanf("%lld", &k);
        cnt[((k % m) + m) % m]++;
    }
    for (int b = 0; b < m; b++) printf("%d%c", cnt[b], b + 1 < m ? ' ' : '\n');
    free(cnt);
    return 0;
}
