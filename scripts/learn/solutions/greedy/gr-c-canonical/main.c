#include <stdio.h>

static int best[20005];

int main(void) {
    int k, c[105];
    scanf("%d", &k);
    for (int i = 0; i < k; i++) scanf("%d", &c[i]);
    if (k < 2) { puts("-1"); return 0; }
    int B = c[k - 1] + c[k - 2];                /* a failure, if any, is below this */
    best[0] = 0;
    for (int a = 1; a <= B; a++) {
        best[a] = 1 << 30;
        for (int i = 0; i < k && c[i] <= a; i++)
            if (best[a - c[i]] + 1 < best[a]) best[a] = best[a - c[i]] + 1;
    }
    for (int x = 1; x <= B; x++) {
        int a = x, g = 0;
        for (int i = k - 1; i >= 0; i--) { g += a / c[i]; a %= c[i]; }   /* greedy's count */
        if (g > best[x]) { printf("%d\n", x); return 0; }
    }
    puts("-1");
    return 0;
}
