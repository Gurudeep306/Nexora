#include <stdio.h>

static int ones[4 * 200005];                      /* switches on in the range */
static char fl[4 * 200005], s[200005];            /* pending flip for the children */
static void apply(int v, int len) { ones[v] = len - ones[v]; fl[v] ^= 1; }
static void push(int v, int l, int m, int r) {
    if (fl[v]) { apply(2 * v, m - l + 1); apply(2 * v + 1, r - m); fl[v] = 0; }
}
static void build(int v, int l, int r) {
    if (l == r) { ones[v] = s[l - 1] - '0'; return; }
    int m = (l + r) / 2;
    build(2 * v, l, m); build(2 * v + 1, m + 1, r);
    ones[v] = ones[2 * v] + ones[2 * v + 1];
}
static void flip(int v, int l, int r, int ql, int qr) {
    if (qr < l || r < ql) return;
    if (ql <= l && r <= qr) { apply(v, r - l + 1); return; }
    int m = (l + r) / 2;
    push(v, l, m, r);
    flip(2 * v, l, m, ql, qr); flip(2 * v + 1, m + 1, r, ql, qr);
    ones[v] = ones[2 * v] + ones[2 * v + 1];
}
static int count(int v, int l, int r, int ql, int qr) {
    if (qr < l || r < ql) return 0;
    if (ql <= l && r <= qr) return ones[v];
    int m = (l + r) / 2;
    push(v, l, m, r);
    return count(2 * v, l, m, ql, qr) + count(2 * v + 1, m + 1, r, ql, qr);
}

int main(void) {
    int n, q;
    if (scanf("%d %d %200004s", &n, &q, s) != 3) return 0;
    build(1, 1, n);
    while (q--) {
        int k, l, r;
        scanf("%d %d %d", &k, &l, &r);
        if (k == 1) flip(1, 1, n, l, r);
        else printf("%d\n", count(1, 1, n, l, r));
    }
    return 0;
}
