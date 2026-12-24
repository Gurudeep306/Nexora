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

long long lo, hi;
int st[MAXN];

int trim(int x) {
    while (x >= 0 && (key[x] < lo || key[x] > hi)) x = key[x] < lo ? R[x] : L[x];
    if (x < 0) return -1;
    L[x] = trim(L[x]);
    R[x] = trim(R[x]);
    return x;
}

int main(void) {
    if (scanf("%d", &n) != 1) return 0;
    for (int i = 0; i < n; i++) scanf("%lld", &key[i]);
    build();
    scanf("%lld %lld", &lo, &hi);
    int root = trim(0);
    if (root < 0) { printf("EMPTY\n"); return 0; }
    int top = 0, first = 1;
    st[top++] = root;
    while (top > 0) {
        int x = st[--top];
        printf(first ? "%lld" : " %lld", key[x]);
        first = 0;
        if (R[x] >= 0) st[top++] = R[x];
        if (L[x] >= 0) st[top++] = L[x];
    }
    printf("\n");
    return 0;
}
