#include <stdio.h>

static int D[1000002];

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    for (int i = 0; i < n; i++) {
        int s, e;
        scanf("%d %d", &s, &e);
        D[s]++;
        D[e]--;
    }
    int run = 0, best = 0;
    for (int t = 0; t < 1000002; t++) { run += D[t]; if (run > best) best = run; }
    printf("%d\n", best);
    return 0;
}
