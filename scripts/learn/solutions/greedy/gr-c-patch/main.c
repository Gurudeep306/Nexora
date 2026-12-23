#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n; long long N;
    scanf("%d %lld", &n, &N);
    long long *a = malloc(sizeof(long long) * (n + 1));
    for (int k = 0; k < n; k++) scanf("%lld", &a[k]);
    long long miss = 1; int i = 0, patches = 0;      /* 1 … miss − 1 are payable */
    while (miss <= N) {
        if (i < n && a[i] <= miss) miss += a[i++];
        else { miss += miss; patches++; }            /* add a coin worth miss */
    }
    printf("%d\n", patches);
    return 0;
}
