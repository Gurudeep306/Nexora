#include <stdio.h>

long long a[1005];
int n;

int isSorted(int i) {
    if (i >= n - 1) return 1;                   /* 0 or 1 elements left */
    return a[i] <= a[i + 1] && isSorted(i + 1);
}

int main(void) {
    if (scanf("%d", &n) != 1) return 0;
    for (int i = 0; i < n; i++) scanf("%lld", &a[i]);
    puts(isSorted(0) ? "YES" : "NO");
    return 0;
}
