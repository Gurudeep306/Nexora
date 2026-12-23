#include <stdio.h>
#include <stdlib.h>

static int *a;

static int byValueDesc(const void *p, const void *q) {
    int x = a[*(const int *)p], y = a[*(const int *)q];
    return (x < y) - (x > y);
}

int main(void) {
    int r, c;
    if (scanf("%d %d", &r, &c) != 2) return 0;
    int N = r * c;
    a = malloc(sizeof(int) * N);
    int *idx = malloc(sizeof(int) * N), *best = malloc(sizeof(int) * N);
    for (int i = 0; i < N; i++) {
        scanf("%d", &a[i]);
        idx[i] = i;
    }
    qsort(idx, N, sizeof(int), byValueDesc); // larger cells first
    int ans = 1;
    for (int k = 0; k < N; k++) {
        int i = idx[k], y = i / c, x = i % c, b = 1; // b: most cells on a climb from here
        if (y > 0 && a[i - c] > a[i] && best[i - c] + 1 > b) b = best[i - c] + 1;
        if (y < r - 1 && a[i + c] > a[i] && best[i + c] + 1 > b) b = best[i + c] + 1;
        if (x > 0 && a[i - 1] > a[i] && best[i - 1] + 1 > b) b = best[i - 1] + 1;
        if (x < c - 1 && a[i + 1] > a[i] && best[i + 1] + 1 > b) b = best[i + 1] + 1;
        best[i] = b;
        if (b > ans) ans = b;
    }
    printf("%d\n", ans);
    return 0;
}
