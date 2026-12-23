#include <stdio.h>
#include <stdlib.h>

typedef struct { int w, h; } Env;
Env e[100000];
int tails[100000];

int cmp(const void *p, const void *q) {
    const Env *x = p, *y = q;
    if (x->w != y->w) return x->w < y->w ? -1 : 1;
    return x->h > y->h ? -1 : (x->h < y->h ? 1 : 0);   /* equal widths: tall first */
}

int main(void) {
    int n, size = 0;
    scanf("%d", &n);
    for (int i = 0; i < n; i++) scanf("%d %d", &e[i].w, &e[i].h);
    qsort(e, n, sizeof(Env), cmp);
    for (int i = 0; i < n; i++) {                   /* strict LIS on heights */
        int h = e[i].h, lo = 0, hi = size;
        while (lo < hi) {
            int mid = (lo + hi) / 2;
            if (tails[mid] < h) lo = mid + 1; else hi = mid;
        }
        tails[lo] = h;
        if (lo == size) size++;
    }
    printf("%d\n", size);
    return 0;
}
