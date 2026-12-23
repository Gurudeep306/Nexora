#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    int *a = malloc(sizeof(int) * n), *ans = calloc(n, sizeof(int)), *st = malloc(sizeof(int) * n), top = 0;
    for (int i = 0; i < n; i++) scanf("%d", &a[i]);
    for (int i = 0; i < n; i++) {
        while (top > 0 && a[st[top - 1]] < a[i]) { int j = st[--top]; ans[j] = i - j; }   /* first warmer day */
        st[top++] = i;                                                                   /* today waits too */
    }
    for (int i = 0; i < n; i++) printf(i ? " %d" : "%d", ans[i]);
    printf("\n");
    free(a); free(ans); free(st);
    return 0;
}
