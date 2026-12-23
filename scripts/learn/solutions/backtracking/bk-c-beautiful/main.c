#include <stdio.h>

static int n, used[20];

static long long go(int pos) {
    if (pos > n) return 1;
    long long total = 0;
    for (int v = 1; v <= n; v++) {
        if (used[v] || (v % pos != 0 && pos % v != 0)) continue;   /* rule checked now */
        used[v] = 1;
        total += go(pos + 1);
        used[v] = 0;
    }
    return total;
}

int main(void) {
    scanf("%d", &n);
    printf("%lld\n", go(1));
    return 0;
}
