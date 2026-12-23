#include <stdio.h>

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    long long first = -1, second = -1;                 /* values are >= 1, so -1 means "none" */
    for (int i = 0; i < n; i++) {
        long long x; scanf("%lld", &x);
        if (x > first) { second = first; first = x; }  /* a new largest pushes the old one down */
        else if (x < first && x > second) second = x;  /* strictly between the two */
    }
    printf("%lld\n", second);
    return 0;
}
