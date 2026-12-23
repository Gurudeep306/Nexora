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
        int i = 0, j = c - 1, ok = 0;
        while (i < r && j >= 0) {
            int v = M[i * c + j];
            if (v == x) { ok = 1; break; }
            if (v > x) j--; else i++;
        }
        puts(ok ? "YES" : "NO");
    }
    free(M);
    return 0;
}
