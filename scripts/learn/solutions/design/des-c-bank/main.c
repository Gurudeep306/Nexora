#include <stdio.h>
#include <stdlib.h>
#include <string.h>

static int n;
static int ok(long long a) { return 1 <= a && a <= n; }

int main(void) {
    int q;
    scanf("%d", &n);
    long long *bal = calloc(n + 2, sizeof(long long));
    for (int i = 1; i <= n; i++) scanf("%lld", &bal[i]);
    scanf("%d", &q);
    char op[12];
    while (q--) {
        scanf("%11s", op);
        int r;
        if (strcmp(op, "deposit") == 0) {
            long long a, x; scanf("%lld %lld", &a, &x);
            r = ok(a);
            if (r) bal[a] += x;
        } else if (strcmp(op, "withdraw") == 0) {
            long long a, x; scanf("%lld %lld", &a, &x);
            r = ok(a) && bal[a] >= x;
            if (r) bal[a] -= x;
        } else {
            long long a, b, x; scanf("%lld %lld %lld", &a, &b, &x);
            r = ok(a) && ok(b) && bal[a] >= x;   /* check everything first */
            if (r) { bal[a] -= x; bal[b] += x; }
        }
        puts(r ? "true" : "false");
    }
    free(bal);
    return 0;
}
