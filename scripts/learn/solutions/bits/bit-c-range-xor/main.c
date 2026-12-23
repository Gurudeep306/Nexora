#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n, q;
    if (scanf("%d", &n) != 1) return 0;
    int *p = malloc(sizeof(int) * (n + 1));
    p[0] = 0;
    for (int i = 1; i <= n; i++) { int v; scanf("%d", &v); p[i] = p[i - 1] ^ v; }
    scanf("%d", &q);
    while (q--) {
        int l, r;
        scanf("%d %d", &l, &r);
        printf("%d\n", p[r] ^ p[l - 1]);
    }
    free(p);
    return 0;
}
