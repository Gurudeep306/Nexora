#include <stdio.h>
#include <stdlib.h>

typedef struct { int s, e; } Iv;

int cmp(const void *p, const void *q) {
    const Iv *x = p, *y = q;
    if (x->s != y->s) return (x->s > y->s) - (x->s < y->s);
    return (x->e > y->e) - (x->e < y->e);
}

int main(void) {
    int k, D;
    if (scanf("%d %d", &k, &D) != 2) return 0;
    int cap = 1024, cnt = 0;
    Iv *b = malloc(sizeof(Iv) * cap);
    for (int i = 0; i < k; i++) {
        int m;
        scanf("%d", &m);
        while (m--) {
            if (cnt == cap) { cap *= 2; b = realloc(b, sizeof(Iv) * cap); }
            scanf("%d %d", &b[cnt].s, &b[cnt].e);
            cnt++;
        }
    }
    qsort(b, cnt, sizeof(Iv), cmp);
    Iv *out = malloc(sizeof(Iv) * (cnt + 1));
    int f = 0, t = 0;
    for (int i = 0; i < cnt; i++) {
        if (b[i].s > t) { out[f].s = t; out[f].e = b[i].s; f++; }
        if (b[i].e > t) t = b[i].e;
    }
    if (t < D) { out[f].s = t; out[f].e = D; f++; }
    printf("%d\n", f);
    for (int i = 0; i < f; i++) printf("%d %d\n", out[i].s, out[i].e);
    free(b); free(out);
    return 0;
}
