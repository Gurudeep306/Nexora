#include <stdio.h>

#define MAXN 100005
#define LOG 17 /* 2^17 > 10^5 */

int L[MAXN], R[MAXN], depth[MAXN], q[MAXN];
int up[LOG][MAXN];

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    for (int i = 1; i <= n; i++) scanf("%d %d", &L[i], &R[i]);
    for (int j = 0; j < LOG; j++)
        for (int x = 0; x <= n; x++) up[j][x] = 1;
    int head = 0, tail = 0;
    q[tail++] = 1;
    while (head < tail) {
        int x = q[head++];
        int kids[2] = {L[x], R[x]};
        for (int k = 0; k < 2; k++) {
            int c = kids[k];
            if (c) { up[0][c] = x; depth[c] = depth[x] + 1; q[tail++] = c; }
        }
    }
    for (int j = 1; j < LOG; j++)
        for (int x = 1; x <= n; x++) up[j][x] = up[j - 1][up[j - 1][x]];
    int qn;
    scanf("%d", &qn);
    while (qn--) {
        int a, b;
        scanf("%d %d", &a, &b);
        if (depth[a] < depth[b]) { int t = a; a = b; b = t; }
        int diff = depth[a] - depth[b];
        for (int j = 0; diff; j++, diff >>= 1)
            if (diff & 1) a = up[j][a];
        if (a != b) {
            for (int j = LOG - 1; j >= 0; j--)
                if (up[j][a] != up[j][b]) { a = up[j][a]; b = up[j][b]; }
            a = up[0][a];
        }
        printf("%d\n", a);
    }
    return 0;
}
