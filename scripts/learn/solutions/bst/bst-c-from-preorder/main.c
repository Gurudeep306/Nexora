#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#include <limits.h>

int n, i = 0, k = 0;
long long a[100005], out[100005];

void build(long long low, long long high) {
    if (i == n || a[i] <= low || a[i] >= high) return;
    long long key = a[i++];
    build(low, key);
    build(key, high);
    out[k++] = key;
}

int main(void) {
    if (scanf("%d", &n) != 1) return 0;
    for (int j = 0; j < n; j++) scanf("%lld", &a[j]);
    build(LLONG_MIN, LLONG_MAX);
    for (int j = 0; j < n; j++) printf(j + 1 == n ? "%lld\n" : "%lld ", out[j]);
    return 0;
}
