#include <stdio.h>

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    long long reach = 0;                          /* farthest stone reachable so far */
    for (int i = 0; i < n; i++) {
        long long x; scanf("%lld", &x);
        if (i > reach) { printf("NO\n"); return 0; }   /* nothing earlier gets here */
        if (i + x > reach) reach = i + x;
    }
    printf("YES\n");
    return 0;
}
