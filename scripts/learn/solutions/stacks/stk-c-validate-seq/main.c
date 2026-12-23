#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n;
    scanf("%d", &n);
    int *pushed = malloc(sizeof(int) * n), *popped = malloc(sizeof(int) * n), *st = malloc(sizeof(int) * n);
    for (int i = 0; i < n; i++) scanf("%d", &pushed[i]);
    for (int i = 0; i < n; i++) scanf("%d", &popped[i]);
    int top = 0, j = 0;
    for (int i = 0; i < n; i++) {
        st[top++] = pushed[i];
        while (top > 0 && st[top - 1] == popped[j]) { top--; j++; }
    }
    puts(j == n ? "YES" : "NO");
    return 0;
}
