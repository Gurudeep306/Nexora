#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n, k;
    if (scanf("%d", &n) != 1) return 0;
    int *d = calloc(1000002, sizeof(int));
    for (int i = 0; i < n; i++) {
        int s, e;
        scanf("%d %d", &s, &e);
        d[s]++;
        d[e + 1]--;
    }
    scanf("%d", &k);
    int run = 0, cnt = 0;
    for (int x = 0; x <= 1000000; x++) {
        run += d[x];
        if (run >= k) cnt++;
    }
    printf("%d\n", cnt);
    free(d);
    return 0;
}
