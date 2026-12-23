#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n, q;
    scanf("%d %d", &n, &q);
    long long *a = malloc(sizeof(long long) * n);
    int t1 = -1, t2 = n, printed = 0;
    char op[8];
    for (int i = 0; i < q; i++) {
        int k;
        scanf("%7s %d", op, &k);
        if (op[1] == 'u') {
            long long x;
            scanf("%lld", &x);
            if (t1 + 1 == t2) { puts("FULL"); printed = 1; }
            else if (k == 1) a[++t1] = x;
            else a[--t2] = x;
        } else if (k == 1) {
            if (t1 < 0) puts("EMPTY"); else printf("%lld\n", a[t1--]);
            printed = 1;
        } else {
            if (t2 >= n) puts("EMPTY"); else printf("%lld\n", a[t2++]);
            printed = 1;
        }
    }
    if (!printed) puts("NONE");
    return 0;
}
