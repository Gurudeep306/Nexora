#include <stdio.h>
#include <stdlib.h>

static int n, k, target, a[20], bucket[10];

static int desc(const void* x, const void* y) { return *(const int*)y - *(const int*)x; }

static int go(int i) {
    if (i == n) return 1;                         /* all placed, none over: all exactly full */
    for (int j = 0; j < k; j++) {
        if (bucket[j] + a[i] > target) continue;
        int seen = 0;                             /* same load as an earlier bucket? same situation */
        for (int t = 0; t < j; t++) if (bucket[t] == bucket[j]) { seen = 1; break; }
        if (seen) continue;
        bucket[j] += a[i];
        if (go(i + 1)) return 1;
        bucket[j] -= a[i];
    }
    return 0;
}

int main(void) {
    int total = 0;
    scanf("%d %d", &n, &k);
    for (int i = 0; i < n; i++) { scanf("%d", &a[i]); total += a[i]; }
    qsort(a, n, sizeof(int), desc);               /* biggest first: dead ends show early */
    target = total / k;
    int ok = total % k == 0 && a[0] <= target && go(0);
    puts(ok ? "YES" : "NO");
    return 0;
}
