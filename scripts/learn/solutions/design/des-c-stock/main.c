#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#ifndef HBITS
#define HBITS 19
#endif
#define HCAP (1 << HBITS)
static long long hkey[HCAP];
static int hid[HCAP], nids = 0;
static char hused[HCAP];

/* dense id of key k; -1 if absent and create is 0 */
static int id_of(long long k, int create) {
    unsigned long long h = (unsigned long long)k * 11400714819323198485ull;
    int i = (int)(h >> (64 - HBITS));
    while (hused[i] && hkey[i] != k) i = (i + 1) & (HCAP - 1);
    if (hused[i]) return hid[i];
    if (!create) return -1;
    hused[i] = 1; hkey[i] = k; hid[i] = nids;
    return nids++;
}

static long long price[HCAP / 2];            /* by id of the time */
typedef struct { long long x; int id; } E;
static E hi[HCAP / 2], lo[HCAP / 2];
static int nhi = 0, nlo = 0;

/* sign = 1: max-heap, sign = -1: min-heap */
static void push(E *h, int *n, E e, int sign) {
    int i = (*n)++;
    h[i] = e;
    while (i > 0 && sign * (h[i].x - h[(i - 1) / 2].x) > 0) { E t = h[i]; h[i] = h[(i - 1) / 2]; h[(i - 1) / 2] = t; i = (i - 1) / 2; }
}
static void pop(E *h, int *n, int sign) {
    h[0] = h[--(*n)];
    int i = 0;
    for (;;) {
        int l = 2 * i + 1, r = l + 1, m = i;
        if (l < *n && sign * (h[l].x - h[m].x) > 0) m = l;
        if (r < *n && sign * (h[r].x - h[m].x) > 0) m = r;
        if (m == i) break;
        E t = h[i]; h[i] = h[m]; h[m] = t; i = m;
    }
}

int main(void) {
    int q, printed = 0, latest = -1;
    long long latestT = 0;
    scanf("%d", &q);
    char op[10];
    while (q--) {
        scanf("%9s", op);
        if (op[0] == 'u') {
            long long t, x; scanf("%lld %lld", &t, &x);
            int id = id_of(t, 1);
            price[id] = x;
            if (t >= latestT) { latestT = t; latest = id; }
            E e = { x, id };
            push(hi, &nhi, e, 1); push(lo, &nlo, e, -1);
            continue;
        }
        printed = 1;
        if (op[0] == 'c') printf("%lld\n", price[latest]);
        else if (strcmp(op, "max") == 0) {
            while (price[hi[0].id] != hi[0].x) pop(hi, &nhi, 1);    /* stale: drop it */
            printf("%lld\n", hi[0].x);
        } else {
            while (price[lo[0].id] != lo[0].x) pop(lo, &nlo, -1);
            printf("%lld\n", lo[0].x);
        }
    }
    if (!printed) puts("NONE");
    return 0;
}
