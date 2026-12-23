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
        int i = r - 1, j = 0;
        long long cnt = 0;
        while (i >= 0 && j < c) {
            if (M[i * c + j] <= x) { cnt += i + 1; j++; }
            else i--;
        }
        printf("%lld\n", cnt);
    }
    free(M);
    return 0;
}
