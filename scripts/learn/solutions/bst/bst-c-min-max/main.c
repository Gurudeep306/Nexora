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

int main(void) {
    if (scanf("%d", &n) != 1) return 0;
    for (int i = 0; i < n; i++) scanf("%lld", &key[i]);
    build();
    for (int dir = 0; dir < 2; dir++) {
        /* dir 0: keep going left (smallest); dir 1: keep going right (largest) */
        for (int x = 0; x >= 0; x = dir == 0 ? L[x] : R[x])
            printf(x == 0 ? "%lld" : " %lld", key[x]);
        printf("\n");
    }
    return 0;
}
