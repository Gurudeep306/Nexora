#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#define MAXN 200010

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

int main(void) {
    if (scanf("%d", &n) != 1) return 0;
    for (int i = 0; i < n; i++) scanf("%lld", &key[i]);
    build();
    int q;
    scanf("%d", &q);
    for (int id = n; id < n + q; id++) {
        long long x;
        scanf("%lld", &x);
        key[id] = x;
        L[id] = R[id] = -1;
        int cur = 0;
        for (;;) {
            int *next = x < key[cur] ? &L[cur] : &R[cur];
            if (*next < 0) {
                *next = id;
                printf("%lld %c\n", key[cur], x < key[cur] ? 'L' : 'R');
                break;
            }
            cur = *next;
        }
    }
    return 0;
}
