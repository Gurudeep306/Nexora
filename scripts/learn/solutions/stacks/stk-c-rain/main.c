#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n;
    scanf("%d", &n);
    long long *a = malloc(sizeof(long long) * n);
    for (int i = 0; i < n; i++) scanf("%lld", &a[i]);
    int *st = malloc(sizeof(int) * n), top = 0;
    long long water = 0;
    for (int i = 0; i < n; i++) {
        while (top > 0 && a[st[top - 1]] < a[i]) {
            long long floor_h = a[st[--top]];
            if (top == 0) break;
            int left = st[top - 1];
            long long wall = a[left] < a[i] ? a[left] : a[i];
            water += (wall - floor_h) * (i - left - 1);
        }
        st[top++] = i;
    }
    printf("%lld\n", water);
    return 0;
}
