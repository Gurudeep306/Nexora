#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#define MAXN 100005

int n, L[MAXN], R[MAXN], st[MAXN], ord[MAXN], bh[MAXN];
long long v[MAXN];
char red[MAXN];

int solve(void) {
    if (red[1]) return 0;
    /* inorder must be strictly increasing */
    int top = 0, cur = 1, have = 0;
    long long prev = 0;
    while (cur || top > 0) {
        while (cur) { st[top++] = cur; cur = L[cur]; }
        cur = st[--top];
        if (have && prev >= v[cur]) return 0;
        prev = v[cur];
        have = 1;
        cur = R[cur];
    }
    /* children first: reversed (node, right, left) preorder */
    int k = 0;
    top = 0;
    st[top++] = 1;
    while (top > 0) {
        int x = st[--top];
        ord[k++] = x;
        if (L[x]) st[top++] = L[x];
        if (R[x]) st[top++] = R[x];
    }
    bh[0] = 1; /* a missing child counts as black */
    for (int i = n - 1; i >= 0; i--) {
        int x = ord[i];
        if (red[x] && ((L[x] && red[L[x]]) || (R[x] && red[R[x]]))) return 0;
        if (bh[L[x]] != bh[R[x]]) return 0;
        bh[x] = bh[L[x]] + (red[x] ? 0 : 1);
    }
    return 1;
}

int main(void) {
    if (scanf("%d", &n) != 1) return 0;
    for (int i = 1; i <= n; i++) {
        char c;
        scanf("%lld %c %d %d", &v[i], &c, &L[i], &R[i]);
        red[i] = c == 'R';
    }
    printf(solve() ? "YES\n" : "NO\n");
    return 0;
}
