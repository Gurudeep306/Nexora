#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#define MAXN 100005

int cnt = 0;
long long key[MAXN];
int L[MAXN], R[MAXN], H[MAXN], st[MAXN];

int h(int x) { return x < 0 ? 0 : H[x]; }
void upd(int x) { int a = h(L[x]), b = h(R[x]); H[x] = 1 + (a > b ? a : b); }

int rot_right(int y) {
    int x = L[y];
    L[y] = R[x];
    R[x] = y;
    upd(y);
    upd(x);
    return x;
}

int rot_left(int x) {
    int y = R[x];
    R[x] = L[y];
    L[y] = x;
    upd(x);
    upd(y);
    return y;
}

int insert(int x, long long k) {
    if (x < 0) {
        key[cnt] = k;
        L[cnt] = R[cnt] = -1;
        H[cnt] = 1;
        return cnt++;
    }
    if (k < key[x]) L[x] = insert(L[x], k);
    else R[x] = insert(R[x], k);
    upd(x);
    int bal = h(L[x]) - h(R[x]);
    if (bal > 1) {
        if (k > key[L[x]]) L[x] = rot_left(L[x]); /* left-right: first make it a straight line */
        return rot_right(x);
    }
    if (bal < -1) {
        if (k < key[R[x]]) R[x] = rot_right(R[x]); /* right-left */
        return rot_left(x);
    }
    return x;
}

int main(void) {
    int n, root = -1;
    if (scanf("%d", &n) != 1) return 0;
    for (int i = 0; i < n; i++) {
        long long k;
        scanf("%lld", &k);
        root = insert(root, k);
    }
    printf("%d\n", H[root]);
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
