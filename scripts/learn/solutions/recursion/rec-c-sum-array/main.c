#include <stdio.h>

long long a[1005];
int n;

long long sum(int i) {
    if (i == n) return 0;           /* the empty suffix */
    return a[i] + sum(i + 1);       /* trust the rest */
}

int main(void) {
    if (scanf("%d", &n) != 1) return 0;
    for (int i = 0; i < n; i++) scanf("%lld", &a[i]);
    printf("%lld\n", sum(0));
    return 0;
}
