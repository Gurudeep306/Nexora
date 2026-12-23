#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    int *a = malloc(sizeof(int) * n);
    char *in = calloc(10001, 1);
    for (int i = 0; i < n; i++) scanf("%d", &a[i]);
    long long s = 0, best = 0;
    int l = 0;
    for (int r = 0; r < n; r++) {
        while (in[a[r]]) { in[a[l]] = 0; s -= a[l]; l++; }
        in[a[r]] = 1;
        s += a[r];
        if (s > best) best = s;
    }
    printf("%lld\n", best);
    return 0;
}
