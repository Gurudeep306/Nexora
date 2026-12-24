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

long long srt[MAXN];
int st[MAXN];

/* inorder of the BST into srt[]: the keys in increasing order */
void inorder_keys(void) {
    int top = 0, k = 0, cur = 0;
    while (cur >= 0 || top > 0) {
        while (cur >= 0) { st[top++] = cur; cur = L[cur]; }
        cur = st[--top];
        srt[k++] = key[cur];
        cur = R[cur];
    }
}

int main(void) {
    if (scanf("%d", &n) != 1) return 0;
    for (int i = 0; i < n; i++) scanf("%lld", &key[i]);
    build();
    inorder_keys();
    int q;
    scanf("%d", &q);
    while (q--) {
        long long x;
        scanf("%lld", &x);
        int i = 0, j = n - 1, ok = 0;
        while (i < j) {
            long long s = srt[i] + srt[j];
            if (s == x) { ok = 1; break; }
            if (s < x) i++; else j--;
        }
        printf(ok ? "YES\n" : "NO\n");
    }
    return 0;
}
