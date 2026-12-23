#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int k, q;
    scanf("%d %d", &k, &q);
    long long *a = malloc(sizeof(long long) * k);
    int head = 0, size = 0, printed = 0;
    char op[10];
    while (q--) {
        scanf("%9s", op);
        if (op[0] == 'e') {
            long long x;
            scanf("%lld", &x);
            if (size == k) { puts("FULL"); printed = 1; }
            else a[(head + size++) % k] = x;            /* next free cell, wrapping round */
            continue;
        }
        printed = 1;
        if (size == 0) puts("EMPTY");
        else if (op[0] == 'd') {
            printf("%lld\n", a[head]);
            head = (head + 1) % k;
            size--;
        } else if (op[0] == 'f') printf("%lld\n", a[head]);
        else printf("%lld\n", a[(head + size - 1) % k]);
    }
    if (!printed) puts("NONE");
    free(a);
    return 0;
}
