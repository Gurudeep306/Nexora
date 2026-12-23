#include <stdio.h>
#include <stdlib.h>

long long floor_div(long long a, long long b) {      /* rounded toward -infinity */
    long long q = a / b;
    if (a % b != 0 && (a < 0) != (b < 0)) q--;
    return q;
}

int main(void) {
    int n, k;
    scanf("%d %d", &n, &k);
    long long *buf = malloc(sizeof(long long) * k);  /* circular buffer holding the window */
    int head = 0, size = 0;
    long long tot = 0;
    for (int i = 0; i < n; i++) {
        long long x;
        scanf("%lld", &x);
        if (size == k) {                             /* the oldest leaves */
            tot -= buf[head];
            head = (head + 1) % k;
            size--;
        }
        buf[(head + size++) % k] = x;
        tot += x;
        printf(i + 1 == n ? "%lld\n" : "%lld ", floor_div(tot, size));
    }
    free(buf);
    return 0;
}
