#include <stdio.h>

static int D[1000002];

int main(void) {
    int n, k;
    if (scanf("%d %d", &n, &k) != 2) return 0;
    for (int i = 0; i < n; i++) {
        int l, r;
        scanf("%d %d", &l, &r);
        D[l]++;
        D[r + 1]--;
    }
    int run = 0, cnt = 0;
    for (int x = 0; x <= 1000000; x++) { run += D[x]; if (run >= k) cnt++; }
    printf("%d\n", cnt);
    return 0;
}
