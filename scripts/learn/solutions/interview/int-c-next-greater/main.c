#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    int *a = malloc(sizeof(int) * n), *ans = malloc(sizeof(int) * n), *st = malloc(sizeof(int) * n);
    int top = 0;
    for (int i = 0; i < n; i++) { scanf("%d", &a[i]); ans[i] = -1; }
    for (int i = 0; i < n; i++) {
        while (top > 0 && a[st[top - 1]] < a[i]) ans[st[--top]] = a[i];   /* a[i] answers them */
        st[top++] = i;                                                     /* i waits */
    }
    for (int i = 0; i < n; i++) printf(i ? " %d" : "%d", ans[i]);
    printf("\n");
    free(a); free(ans); free(st);
    return 0;
}
