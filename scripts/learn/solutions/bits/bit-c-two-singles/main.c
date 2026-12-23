#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    int *a = malloc(sizeof(int) * n);
    int x = 0;
    for (int i = 0; i < n; i++) { scanf("%d", &a[i]); x ^= a[i]; }
    int low = x & -x;
    int p = 0, q = 0;
    for (int i = 0; i < n; i++) { if (a[i] & low) p ^= a[i]; else q ^= a[i]; }
    printf("%d %d\n", p < q ? p : q, p < q ? q : p);
    free(a);
    return 0;
}
