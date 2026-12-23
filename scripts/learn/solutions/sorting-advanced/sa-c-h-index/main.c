#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    int *cnt = calloc(n + 1, sizeof(int));
    for (int i = 0; i < n; i++) { long long c; scanf("%lld", &c); cnt[c < n ? c : n]++; }
    int atLeast = 0;
    for (int h = n; h >= 0; h--) {
        atLeast += cnt[h];
        if (atLeast >= h) { printf("%d\n", h); break; }
    }
    return 0;
}
