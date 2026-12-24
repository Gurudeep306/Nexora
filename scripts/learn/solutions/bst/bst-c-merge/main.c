#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#define MAXN 100005

long long ka[MAXN], kb[MAXN], xa[MAXN], xb[MAXN];
int L[MAXN], R[MAXN], st[MAXN];

/* build a BST by insertion (node 0 is the root) and write its inorder to out */
void sorted_keys(const long long *key, int n, long long *out) {
    for (int i = 0; i < n; i++) L[i] = R[i] = -1;
    for (int i = 1; i < n; i++) {
        int cur = 0;
        for (;;) {
            int *next = key[i] < key[cur] ? &L[cur] : &R[cur];
            if (*next < 0) { *next = i; break; }
            cur = *next;
        }
    }
    int top = 0, k = 0, cur = 0;
    while (cur >= 0 || top > 0) {
        while (cur >= 0) { st[top++] = cur; cur = L[cur]; }
        cur = st[--top];
        out[k++] = key[cur];
        cur = R[cur];
    }
}

int main(void) {
    int n, m;
    if (scanf("%d", &n) != 1) return 0;
    for (int i = 0; i < n; i++) scanf("%lld", &ka[i]);
    scanf("%d", &m);
    for (int i = 0; i < m; i++) scanf("%lld", &kb[i]);
    sorted_keys(ka, n, xa);
    sorted_keys(kb, m, xb);
    int i = 0, j = 0, first = 1;
    while (i < n || j < m) {
        long long v = (j == m || (i < n && xa[i] <= xb[j])) ? xa[i++] : xb[j++];
        printf(first ? "%lld" : " %lld", v);
        first = 0;
    }
    printf("\n");
    return 0;
}
