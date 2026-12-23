#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    int *s = malloc(sizeof(int) * n), *e = malloc(sizeof(int) * n);
    for (int i = 0; i < n; i++) scanf("%d %d", &s[i], &e[i]);
    int a, b;
    scanf("%d %d", &a, &b);
    int *os = malloc(sizeof(int) * (n + 1)), *oe = malloc(sizeof(int) * (n + 1));
    int k = 0;
    for (int i = 0; i < n; i++) {
        if (e[i] <= a || s[i] >= b) { os[k] = s[i]; oe[k++] = e[i]; continue; }
        if (s[i] < a) { os[k] = s[i]; oe[k++] = a; }
        if (e[i] > b) { os[k] = b; oe[k++] = e[i]; }
    }
    printf("%d\n", k);
    for (int i = 0; i < k; i++) printf("%d %d\n", os[i], oe[i]);
    free(s); free(e); free(os); free(oe);
    return 0;
}
