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

int st[MAXN];

int main(void) {
    if (scanf("%d", &n) != 1) return 0;
    for (int i = 0; i < n; i++) scanf("%lld", &key[i]);
    build();
    int top = 0;
    st[top++] = 0;
    int first = 1;
    while (top > 0) {
        int x = st[--top];
        printf(first ? "%lld" : " %lld", key[x]);
        first = 0;
        if (R[x] >= 0) st[top++] = R[x]; /* right first, so left comes out first */
        if (L[x] >= 0) st[top++] = L[x];
    }
    printf("\n");
    return 0;
}
