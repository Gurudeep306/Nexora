#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n, q;
    if (scanf("%d %d", &n, &q) != 2) return 0;
    int *X = malloc(sizeof(int) * (n + 1));
    X[0] = 0;
    for (int i = 0; i < n; i++) { int x; scanf("%d", &x); X[i + 1] = X[i] ^ x; }
    while (q--) {
        int l, r;
        scanf("%d %d", &l, &r);
        printf("%d\n", X[r + 1] ^ X[l]);
    }
    return 0;
}
