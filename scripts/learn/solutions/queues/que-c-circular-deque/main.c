#include <stdio.h>
#include <stdlib.h>
#include <string.h>

int main(void) {
    int k, q;
    scanf("%d %d", &k, &q);
    long long *a = malloc(sizeof(long long) * k);
    int head = 0, size = 0, printed = 0;
    char op[12];
    while (q--) {
        scanf("%11s", op);
        if (strncmp(op, "push", 4) == 0) {
            long long x;
            scanf("%lld", &x);
            if (size == k) { puts("FULL"); printed = 1; continue; }
            if (strcmp(op, "pushFront") == 0) { head = (head - 1 + k) % k; a[head] = x; }  /* step back, wrapping */
            else a[(head + size) % k] = x;
            size++;
            continue;
        }
        printed = 1;
        if (size == 0) puts("EMPTY");
        else if (strcmp(op, "popFront") == 0) { printf("%lld\n", a[head]); head = (head + 1) % k; size--; }
        else if (strcmp(op, "popBack") == 0) { printf("%lld\n", a[(head + size - 1) % k]); size--; }
        else if (strcmp(op, "front") == 0) printf("%lld\n", a[head]);
        else printf("%lld\n", a[(head + size - 1) % k]);
    }
    if (!printed) puts("NONE");
    free(a);
    return 0;
}
