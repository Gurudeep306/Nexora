#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    int *p = malloc(sizeof(int) * n), *pos = malloc(sizeof(int) * (n + 1)), *tree = calloc(n + 1, sizeof(int));
    for (int i = 0; i < n; i++) scanf("%d", &p[i]);
    for (int i = 0; i < n; i++) { int x; scanf("%d", &x); pos[x] = i; }
    long long inv = 0;
    for (int i = 0; i < n; i++) {
        int b = pos[p[i]] + 1, s = 0;
        for (int k = b; k > 0; k -= k & -k) s += tree[k];
        inv += i - s;
        for (int k = b; k <= n; k += k & -k) tree[k]++;
    }
    printf("%lld\n", inv);
    return 0;
}
