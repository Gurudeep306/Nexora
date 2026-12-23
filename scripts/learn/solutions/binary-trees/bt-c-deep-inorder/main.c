#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#define MAXN 200005

/* node i: value val[i], children L[i] and R[i] (0 = none); node 1 is the root */
int n;
long long val[MAXN];
int L[MAXN], R[MAXN];

int st[MAXN];

int main(void) {
    if (scanf("%d", &n) != 1) return 0;
    for (int i = 1; i <= n; i++) scanf("%lld %d %d", &val[i], &L[i], &R[i]);
    int top = 0, cur = 1, first = 1;
    while (cur || top) {
        while (cur) { st[top++] = cur; cur = L[cur]; }   /* go left as far as possible */
        cur = st[--top];
        printf(first ? "%lld" : " %lld", val[cur]);       /* its left side is done */
        first = 0;
        cur = R[cur];                                      /* then the right subtree */
    }
    printf("\n");
    return 0;
}
