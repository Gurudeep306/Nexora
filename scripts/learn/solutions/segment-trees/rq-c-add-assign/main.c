#include <stdio.h>

static long long sm[4 * 200005], sv[4 * 200005], ad[4 * 200005], a[200005];
static char has[4 * 200005];                      /* is a set pending? */
static void set_all(int v, int len, long long x) { sm[v] = x * len; has[v] = 1; sv[v] = x; ad[v] = 0; }
static void add_all(int v, int len, long long x) {
    sm[v] += x * len;
    if (has[v]) sv[v] += x; else ad[v] += x;      /* fold an add into a pending set */
}
static void push(int v, int l, int m, int r) {
    if (has[v]) { set_all(2 * v, m - l + 1, sv[v]); set_all(2 * v + 1, r - m, sv[v]); has[v] = 0; }
    if (ad[v]) { add_all(2 * v, m - l + 1, ad[v]); add_all(2 * v + 1, r - m, ad[v]); ad[v] = 0; }
}
static void build(int v, int l, int r) {
    if (l == r) { sm[v] = a[l]; return; }
    int m = (l + r) / 2;
    build(2 * v, l, m); build(2 * v + 1, m + 1, r);
    sm[v] = sm[2 * v] + sm[2 * v + 1];
}
static void update(int v, int l, int r, int ql, int qr, int kind, long long x) {
    if (qr < l || r < ql) return;
    if (ql <= l && r <= qr) { if (kind == 1) add_all(v, r - l + 1, x); else set_all(v, r - l + 1, x); return; }
    int m = (l + r) / 2;
    push(v, l, m, r);
    update(2 * v, l, m, ql, qr, kind, x); update(2 * v + 1, m + 1, r, ql, qr, kind, x);
    sm[v] = sm[2 * v] + sm[2 * v + 1];
}
static long long query(int v, int l, int r, int ql, int qr) {
    if (qr < l || r < ql) return 0;
    if (ql <= l && r <= qr) return sm[v];
    int m = (l + r) / 2;
    push(v, l, m, r);
    return query(2 * v, l, m, ql, qr) + query(2 * v + 1, m + 1, r, ql, qr);
}

int main(void) {
    int n, q;
    if (scanf("%d %d", &n, &q) != 2) return 0;
    for (int i = 1; i <= n; i++) scanf("%lld", &a[i]);
    build(1, 1, n);
    while (q--) {
        int k, l, r;
        scanf("%d %d %d", &k, &l, &r);
        if (k == 3) printf("%lld\n", query(1, 1, n, l, r));
        else { long long x; scanf("%lld", &x); update(1, 1, n, l, r, k, x); }
    }
    return 0;
}
