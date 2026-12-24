#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#define MAXN 200005

/* node i: value val[i], children L[i] and R[i] (0 = none); node 1 is the root */
int n;
long long val[MAXN];
int L[MAXN], R[MAXN];

int ino[MAXN], st[MAXN];

/* fills ino[] with the inorder (node numbers) */
void inorder_nodes(void) {
    int top = 0, k = 0, cur = 1;
    while (cur || top > 0) {
        while (cur) { st[top++] = cur; cur = L[cur]; }
        cur = st[--top];
        ino[k++] = cur;
        cur = R[cur];
    }
}

int main(void) {
    if (scanf("%d", &n) != 1) return 0;
    for (int i = 1; i <= n; i++) scanf("%lld %d %d", &val[i], &L[i], &R[i]);
    inorder_nodes();
    long long first = 0, second = 0;
    int seen = 0;
    for (int i = 1; i < n; i++) {
        if (val[ino[i - 1]] > val[ino[i]]) {
            if (!seen) { first = val[ino[i - 1]]; seen = 1; }
            second = val[ino[i]];
        }
    }
    if (first > second) { long long t = first; first = second; second = t; }
    printf("%lld %lld\n", first, second);
    return 0;
}
