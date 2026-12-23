#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n;
    long long cap;
    if (scanf("%d %lld", &n, &cap) != 2) return 0;
    long long *d = calloc(1000002, sizeof(long long));
    for (int i = 0; i < n; i++) {
        int p, a, b;
        scanf("%d %d %d", &p, &a, &b);
        d[a] += p;
        d[b] -= p;
    }
    long long load = 0;
    int ok = 1;
    for (int x = 0; x <= 1000000; x++) {
        load += d[x];
        if (load > cap) { ok = 0; break; }
    }
    puts(ok ? "YES" : "NO");
    free(d);
    return 0;
}
