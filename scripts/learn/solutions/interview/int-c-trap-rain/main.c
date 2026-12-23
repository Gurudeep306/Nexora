#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    long long *h = malloc(sizeof(long long) * n), lm = 0, rm = 0, water = 0;
    for (int k = 0; k < n; k++) scanf("%lld", &h[k]);
    int L = 0, R = n - 1;
    while (L < R) {
        if (h[L] < h[R]) {                     /* the right holds a taller wall: leftMax decides */
            if (h[L] > lm) lm = h[L];
            water += lm - h[L++];
        } else {                               /* mirrored */
            if (h[R] > rm) rm = h[R];
            water += rm - h[R--];
        }
    }
    printf("%lld\n", water);
    free(h);
    return 0;
}
