#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    int *s = malloc(sizeof(int) * n), *e = malloc(sizeof(int) * n);
    for (int i = 0; i < n; i++) scanf("%d %d", &s[i], &e[i]);
    int a, b;
    scanf("%d %d", &a, &b);
    int i = 0, lo, hi;
    while (i < n && e[i] < a) i++;
    lo = i;                                   /* s[0..lo) come first */
    while (i < n && s[i] <= b) { if (s[i] < a) a = s[i]; if (e[i] > b) b = e[i]; i++; }
    hi = i;                                   /* s[hi..n) come after */
    printf("%d\n", lo + 1 + (n - hi));
    for (int j = 0; j < lo; j++) printf("%d %d\n", s[j], e[j]);
    printf("%d %d\n", a, b);
    for (int j = hi; j < n; j++) printf("%d %d\n", s[j], e[j]);
    free(s); free(e);
    return 0;
}
