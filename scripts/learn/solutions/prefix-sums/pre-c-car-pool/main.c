#include <stdio.h>

int main(void) {
    int n;
    long long c;
    if (scanf("%d %lld", &n, &c) != 2) return 0;
    static long long D[1002];
    for (int i = 0; i < n; i++) {
        int p, f, t;
        scanf("%d %d %d", &p, &f, &t);
        D[f] += p;
        D[t] -= p;
    }
    long long run = 0;
    int ok = 1;
    for (int s = 0; s < 1002; s++) { run += D[s]; if (run > c) { ok = 0; break; } }
    puts(ok ? "YES" : "NO");
    return 0;
}
