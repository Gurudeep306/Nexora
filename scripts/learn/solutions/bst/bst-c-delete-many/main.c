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

int root = 0;
int st[MAXN];

void erase_key(long long x) {
    int z = root, pz = -1;
    while (key[z] != x) { pz = z; z = x < key[z] ? L[z] : R[z]; }
    if (L[z] >= 0 && R[z] >= 0) {
        int s = R[z], ps = z; /* successor: right once, then left all the way */
        while (L[s] >= 0) { ps = s; s = L[s]; }
        key[z] = key[s];
        if (ps == z) R[z] = R[s]; else L[ps] = R[s];
        return;
    }
    int c = L[z] >= 0 ? L[z] : R[z];
    if (pz < 0) root = c;
    else if (L[pz] == z) L[pz] = c;
    else R[pz] = c;
}

void print_preorder(void) {
    if (root < 0) { printf("EMPTY\n"); return; }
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
}

int dep[MAXN];

int height(void) {
    if (root < 0) return 0;
    int top = 0, best = 0;
    st[top] = root; dep[top++] = 1;
    while (top > 0) {
        top--;
        int x = st[top], d = dep[top];
        if (d > best) best = d;
        if (L[x] >= 0) { st[top] = L[x]; dep[top++] = d + 1; }
        if (R[x] >= 0) { st[top] = R[x]; dep[top++] = d + 1; }
    }
    return best;
}

int main(void) {
    if (scanf("%d", &n) != 1) return 0;
    for (int i = 0; i < n; i++) scanf("%lld", &key[i]);
    build();
    int q;
    scanf("%d", &q);
    while (q--) {
        long long x;
        scanf("%lld", &x);
        erase_key(x);
    }
    printf("%d\n", height());
    print_preorder();
    return 0;
}
