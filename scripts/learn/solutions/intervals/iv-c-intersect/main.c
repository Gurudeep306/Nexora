#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n, m;
    if (scanf("%d", &n) != 1) return 0;
    int *as = malloc(sizeof(int) * n), *ae = malloc(sizeof(int) * n);
    for (int i = 0; i < n; i++) scanf("%d %d", &as[i], &ae[i]);
    scanf("%d", &m);
    int *bs = malloc(sizeof(int) * m), *be = malloc(sizeof(int) * m);
    for (int i = 0; i < m; i++) scanf("%d %d", &bs[i], &be[i]);
    int *os = malloc(sizeof(int) * (n + m)), *oe = malloc(sizeof(int) * (n + m));
    int k = 0, i = 0, j = 0;
    while (i < n && j < m) {
        int lo = as[i] > bs[j] ? as[i] : bs[j];
        int hi = ae[i] < be[j] ? ae[i] : be[j];
        if (lo <= hi) { os[k] = lo; oe[k++] = hi; }
        if (ae[i] < be[j]) i++; else j++;
    }
    printf("%d\n", k);
    for (int t = 0; t < k; t++) printf("%d %d\n", os[t], oe[t]);
    free(as); free(ae); free(bs); free(be); free(os); free(oe);
    return 0;
}
