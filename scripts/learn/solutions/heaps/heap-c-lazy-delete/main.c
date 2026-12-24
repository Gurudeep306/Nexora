#include <stdio.h>
#include <string.h>

/* Deletions are kept in a second min-heap: when both tops are equal, that copy is dead. */
static long long A[200005], D[200005];
static int an = 0, dn = 0;

static void push(long long *h, int *n, long long x) {
    int i = (*n)++;
    h[i] = x;
    while (i > 0 && h[(i - 1) / 2] > h[i]) {
        int p = (i - 1) / 2;
        long long t = h[i]; h[i] = h[p]; h[p] = t;
        i = p;
    }
}

static void pop(long long *h, int *n) {
    h[0] = h[--(*n)];
    for (int i = 0;;) {
        int c = 2 * i + 1;
        if (c >= *n) break;
        if (c + 1 < *n && h[c + 1] < h[c]) c++;
        if (h[i] <= h[c]) break;
        long long t = h[i]; h[i] = h[c]; h[c] = t;
        i = c;
    }
}

int main(void) {
    int q;
    char op[8];
    if (scanf("%d", &q) != 1) return 0;
    while (q--) {
        scanf("%7s", op);
        if (strcmp(op, "min") == 0) {
            while (an && dn && A[0] == D[0]) {     /* the smallest live candidate was deleted */
                pop(A, &an);
                pop(D, &dn);
            }
            if (an) printf("%lld\n", A[0]); else printf("EMPTY\n");
        } else {
            long long x;
            scanf("%lld", &x);
            if (strcmp(op, "add") == 0) push(A, &an, x); else push(D, &dn, x);
        }
    }
    return 0;
}
