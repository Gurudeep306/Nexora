#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#define MAXN 200005

/* node i: value val[i], children L[i] and R[i] (0 = none); node 1 is the root */
int n;
long long val[MAXN];
int L[MAXN], R[MAXN];

int q[MAXN];

int height(int x) {
    if (x == 0) return 0;
    int a = height(L[x]), b = height(R[x]);
    return 1 + (a > b ? a : b);
}

int main(void) {
    if (scanf("%d", &n) != 1) return 0;
    for (int i = 1; i <= n; i++) scanf("%lld %d %d", &val[i], &L[i], &R[i]);
    int full = 1;
    for (int i = 1; i <= n; i++)
        if ((L[i] == 0) != (R[i] == 0)) full = 0;

    int complete = 1, gap = 0, head = 0, tail = 0;
    q[tail++] = 1;
    while (head < tail) {
        int x = q[head++];
        int kids[2] = {L[x], R[x]};
        for (int k = 0; k < 2; k++) {
            if (kids[k] == 0) gap = 1;
            else {
                if (gap) complete = 0;   /* a node after an empty slot */
                q[tail++] = kids[k];
            }
        }
    }

    int h = height(1);
    int perfect = h < 60 && (long long)n == (1LL << h) - 1;
    printf("%s\n%s\n%s\n", full ? "YES" : "NO", complete ? "YES" : "NO", perfect ? "YES" : "NO");
    return 0;
}
