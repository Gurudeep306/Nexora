#include <stdio.h>

int trips[1 << 16];
long long load[1 << 16], w[16];

int main(void) {
    int n;
    long long X;
    scanf("%d %lld", &n, &X);
    for (int i = 0; i < n; i++) scanf("%lld", &w[i]);
    int FULL = 1 << n;
    trips[0] = 1; load[0] = 0;
    for (int S = 1; S < FULL; S++) {
        trips[S] = n + 1; load[S] = 0;
        for (int i = 0; i < n; i++) {
            if (!(S >> i & 1)) continue;
            int P = S ^ (1 << i), r;
            long long l;
            if (load[P] + w[i] <= X) { r = trips[P]; l = load[P] + w[i]; }
            else { r = trips[P] + 1; l = w[i]; }
            if (r < trips[S] || (r == trips[S] && l < load[S])) { trips[S] = r; load[S] = l; }
        }
    }
    printf("%d\n", trips[FULL - 1]);
    return 0;
}
