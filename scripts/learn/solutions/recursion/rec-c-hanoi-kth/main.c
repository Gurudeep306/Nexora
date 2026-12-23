#include <stdio.h>

int main(void) {
    int t;
    if (scanf("%d", &t) != 1) return 0;
    while (t--) {
        int n;
        long long k;
        scanf("%d %lld", &n, &k);
        char from = 'A', via = 'B', to = 'C', tmp;
        while (1) {
            long long half = 1LL << (n - 1);
            if (k == half) break;                                   /* the largest disk's move */
            if (k < half) { tmp = via; via = to; to = tmp; }        /* first block */
            else { k -= half; tmp = from; from = via; via = tmp; }  /* last block */
            n--;
        }
        printf("%c %c\n", from, to);
    }
    return 0;
}
