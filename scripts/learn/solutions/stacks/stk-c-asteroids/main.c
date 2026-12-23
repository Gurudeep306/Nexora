#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n;
    scanf("%d", &n);
    long long *a = malloc(sizeof(long long) * n);
    for (int i = 0; i < n; i++) scanf("%lld", &a[i]);
    long long *st = malloc(sizeof(long long) * n);
    int top = 0;
    for (int i = 0; i < n; i++) {
        long long x = a[i];
        int alive = 1;
        while (alive && x < 0 && top > 0 && st[top - 1] > 0) {
            if (st[top - 1] < -x) top--;
            else { if (st[top - 1] == -x) top--; alive = 0; }
        }
        if (alive) st[top++] = x;
    }
    if (top == 0) puts("EMPTY");
    else { for (int i = 0; i < top; i++) printf(i ? " %lld" : "%lld", st[i]); putchar('\n'); }
    return 0;
}
