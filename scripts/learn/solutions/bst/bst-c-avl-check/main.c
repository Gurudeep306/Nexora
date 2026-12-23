#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#define MAXN 200005

/* node i: value val[i], children L[i] and R[i] (0 = none); node 1 is the root */
int n;
long long val[MAXN];
int L[MAXN], R[MAXN];

int ino[MAXN], st[MAXN], ord[MAXN], h[MAXN];

int answer(void) {
    int top = 0, k = 0, cur = 1;
    while (cur || top > 0) {
        while (cur) { st[top++] = cur; cur = L[cur]; }
        cur = st[--top];
        ino[k++] = cur;
        cur = R[cur];
    }
    for (int i = 1; i < n; i++)
        if (val[ino[i - 1]] >= val[ino[i]]) return 0;
    top = 0;
    k = 0;
    st[top++] = 1;
    while (top > 0) {
        int x = st[--top];
        ord[k++] = x;
        if (L[x]) st[top++] = L[x];
        if (R[x]) st[top++] = R[x];
    }
    for (int i = n - 1; i >= 0; i--) { /* children before parents */
        int x = ord[i];
        int hl = h[L[x]], hr = h[R[x]];
        if (abs(hl - hr) > 1) return 0;
        h[x] = 1 + (hl > hr ? hl : hr);
    }
    return 1;
}

int main(void) {
    if (scanf("%d", &n) != 1) return 0;
    for (int i = 1; i <= n; i++) scanf("%lld %d %d", &val[i], &L[i], &R[i]);
    printf(answer() ? "YES\n" : "NO\n");
    return 0;
}
