#include <stdio.h>

static int n;
static long long fw[200005];                      /* Fenwick tree over the differences */
static void add(int i, long long d) { for (; i <= n + 1; i += i & -i) fw[i] += d; }
static long long prefix(int i) { long long s = 0; for (; i > 0; i -= i & -i) s += fw[i]; return s; }

int main(void) {
    int q;
    if (scanf("%d %d", &n, &q) != 2) return 0;
    long long prev = 0;
    for (int i = 1; i <= n; i++) { long long x; scanf("%lld", &x); add(i, x - prev); prev = x; }
    while (q--) {
        int t;
        scanf("%d", &t);
        if (t == 1) {
            int l, r;
            long long x;
            scanf("%d %d %lld", &l, &r, &x);
            add(l, x);                            /* the jump up at l */
            add(r + 1, -x);                       /* and back down after r */
        } else {
            int i;
            scanf("%d", &i);
            printf("%lld\n", prefix(i));
        }
    }
    return 0;
}
