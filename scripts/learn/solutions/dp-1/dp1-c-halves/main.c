#include <stdio.h>

/* a small open-addressing hash map: about 1000 states are ever stored */
#define CAP 8192
long long keys[CAP], vals[CAP];
char used[CAP];

long long f(long long k) {
    if (k == 0) return 1;
    unsigned long long h = (unsigned long long)k * 11400714819323198485ULL;
    int i = (int)(h >> 51);                 /* top 13 bits: 0 .. 8191 */
    while (used[i]) {
        if (keys[i] == k) return vals[i];
        i = (i + 1) & (CAP - 1);
    }
    long long v = f(k / 2) + f(k / 3);
    /* the recursion may have filled slots: find a free one again */
    i = (int)(h >> 51);
    while (used[i]) i = (i + 1) & (CAP - 1);
    used[i] = 1; keys[i] = k; vals[i] = v;
    return v;
}

int main(void) {
    long long n;
    scanf("%lld", &n);
    printf("%lld\n", f(n));
    return 0;
}
