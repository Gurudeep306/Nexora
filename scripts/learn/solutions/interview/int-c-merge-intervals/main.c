#include <stdio.h>
#include <stdlib.h>

typedef struct { long long l, r; } Iv;

static int cmp(const void *x, const void *y) {
    const Iv *p = x, *q = y;
    if (p->l != q->l) return p->l < q->l ? -1 : 1;
    return (p->r > q->r) - (p->r < q->r);
}

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    Iv *iv = malloc(n * sizeof *iv), *out = malloc(n * sizeof *out);
    for (int i = 0; i < n; i++) scanf("%lld %lld", &iv[i].l, &iv[i].r);
    qsort(iv, n, sizeof *iv, cmp);                     /* by start, then end */
    int k = 0;
    for (int i = 0; i < n; i++) {
        if (k > 0 && iv[i].l <= out[k - 1].r) { if (iv[i].r > out[k - 1].r) out[k - 1].r = iv[i].r; }   /* joins the last block */
        else out[k++] = iv[i];
    }
    printf("%d\n", k);
    for (int i = 0; i < k; i++) printf("%lld %lld\n", out[i].l, out[i].r);
    free(iv); free(out);
    return 0;
}
