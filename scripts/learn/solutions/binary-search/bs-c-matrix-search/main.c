#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int r, c, q;
    if (scanf("%d %d %d", &r, &c, &q) != 3) return 0;
    int *M = malloc(sizeof(int) * r * c);
    for (int i = 0; i < r * c; i++) scanf("%d", &M[i]);
    while (q--) {
        int x;
        scanf("%d", &x);
        int lo = 0, hi = r * c - 1, ok = 0;
        while (lo <= hi) {
            int mid = lo + (hi - lo) / 2;
            int v = M[(mid / c) * c + mid % c];
            if (v == x) { ok = 1; break; }
            if (v < x) lo = mid + 1; else hi = mid - 1;
        }
        puts(ok ? "YES" : "NO");
    }
    free(M);
    return 0;
}
