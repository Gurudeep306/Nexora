#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#define MAXN 200005

/* node i: value val[i], children L[i] and R[i] (0 = none); node 1 is the root */
int n;
long long val[MAXN];
int L[MAXN], R[MAXN];

int ord[MAXN], st[MAXN], sz[MAXN];
char ok[MAXN];
long long mn[MAXN], mx[MAXN];

int main(void) {
    if (scanf("%d", &n) != 1) return 0;
    for (int i = 1; i <= n; i++) scanf("%lld %d %d", &val[i], &L[i], &R[i]);
    /* a children-first order: reversed (node, right, left) preorder */
    int top = 0, k = 0, best = 0;
    st[top++] = 1;
    while (top > 0) {
        int x = st[--top];
        ord[k++] = x;
        if (L[x]) st[top++] = L[x];
        if (R[x]) st[top++] = R[x];
    }
    for (int i = n - 1; i >= 0; i--) {
        int x = ord[i], l = L[x], r = R[x];
        ok[x] = (!l || (ok[l] && mx[l] < val[x])) && (!r || (ok[r] && mn[r] > val[x]));
        sz[x] = 1 + (l ? sz[l] : 0) + (r ? sz[r] : 0);
        mn[x] = l && mn[l] < val[x] ? mn[l] : val[x];
        mx[x] = r && mx[r] > val[x] ? mx[r] : val[x];
        if (ok[x] && sz[x] > best) best = sz[x];
    }
    printf("%d\n", best);
    return 0;
}
