#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n;
    scanf("%d", &n);
    long long *a = malloc(sizeof(long long) * n);
    for (int i = 0; i < n; i++) scanf("%lld", &a[i]);
    long long jumps = 0, end = 0, far = 0;
    for (int i = 0; i + 1 < n; i++) {
        if (i + a[i] > far) far = i + a[i];
        if (i == end) {                         /* this window is used up */
            if (far <= i) { puts("-1"); return 0; }
            jumps++; end = far;
        }
    }
    printf("%lld\n", jumps);
    return 0;
}
