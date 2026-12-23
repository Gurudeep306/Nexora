#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#define MAXN 100005

/* node i holds key[i]; L[i] and R[i] are its children (-1 = none); node 0 is the root */
int n;
long long key[MAXN];
int L[MAXN], R[MAXN];

/* insert the keys in input order: walk down, hang the new node on the free side */
void build(void) {
    for (int i = 0; i < n; i++) L[i] = R[i] = -1;
    for (int i = 1; i < n; i++) {
        int cur = 0;
        for (;;) {
            int *next = key[i] < key[cur] ? &L[cur] : &R[cur];
            if (*next < 0) { *next = i; break; }
            cur = *next;
        }
    }
}

long long dist(long long a, long long b) { return a > b ? a - b : b - a; }

int main(void) {
    if (scanf("%d", &n) != 1) return 0;
    for (int i = 0; i < n; i++) scanf("%lld", &key[i]);
    build();
    int q;
    scanf("%d", &q);
    while (q--) {
        long long x;
        scanf("%lld", &x);
        long long best = key[0];
        for (int cur = 0; cur >= 0;) {
            long long k = key[cur];
            if (dist(k, x) < dist(best, x) || (dist(k, x) == dist(best, x) && k < best)) best = k;
            if (k == x) break;
            cur = x < k ? L[cur] : R[cur];
        }
        printf("%lld\n", best);
    }
    return 0;
}
