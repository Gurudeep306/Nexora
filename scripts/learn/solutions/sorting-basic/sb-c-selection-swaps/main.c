#include <stdio.h>

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    static long long a[2000];
    for (int i = 0; i < n; i++) scanf("%lld", &a[i]);
    int swaps = 0;
    for (int i = 0; i + 1 < n; i++) {
        int m = i;
        for (int j = i + 1; j < n; j++) if (a[j] < a[m]) m = j;
        if (m != i) { long long t = a[i]; a[i] = a[m]; a[m] = t; swaps++; }
    }
    printf("%d\n", swaps);
    return 0;
}
