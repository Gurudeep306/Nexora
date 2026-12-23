#include <stdio.h>

static char can[10005];

int main(void) {
    int n, a[205], total = 0;
    if (scanf("%d", &n) != 1) return 0;
    for (int i = 0; i < n; i++) { scanf("%d", &a[i]); total += a[i]; }
    if (total % 2) { printf("NO\n"); return 0; }             /* odd totals never split */
    int half = total / 2;
    can[0] = 1;
    for (int i = 0; i < n; i++)
        for (int s = half; s >= a[i]; s--) if (can[s - a[i]]) can[s] = 1;   /* downwards: each value once */
    printf(can[half] ? "YES\n" : "NO\n");
    return 0;
}
