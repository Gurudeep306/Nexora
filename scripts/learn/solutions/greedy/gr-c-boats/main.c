#include <stdio.h>
#include <stdlib.h>

static int cmp(const void *a, const void *b) {
    long long x = *(const long long *)a, y = *(const long long *)b;
    return (x > y) - (x < y);
}

int main(void) {
    int n; long long L;
    scanf("%d %lld", &n, &L);
    long long *w = malloc(sizeof(long long) * n);
    for (int k = 0; k < n; k++) scanf("%lld", &w[k]);
    qsort(w, n, sizeof(long long), cmp);
    int i = 0, j = n - 1, boats = 0;
    while (i <= j) {
        if (w[i] + w[j] <= L) i++;      /* the lightest rides along */
        j--;                            /* the heaviest always leaves now */
        boats++;
    }
    printf("%d\n", boats);
    return 0;
}
