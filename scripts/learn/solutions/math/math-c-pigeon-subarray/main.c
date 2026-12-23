#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    int *seen = malloc(sizeof(int) * n);
    for (int r = 0; r < n; r++) seen[r] = -1;
    seen[0] = 0;
    long long s = 0, x;
    for (int i = 1; i <= n; i++) {
        scanf("%lld", &x);
        s = (s + x) % n;
        if (seen[s] != -1) { printf("%d %d\n", seen[s] + 1, i); break; }
        seen[s] = i;
    }
    free(seen);
    return 0;
}
