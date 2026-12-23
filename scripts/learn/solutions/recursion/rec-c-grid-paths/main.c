#include <stdio.h>
#define MOD 1000000007LL

int r, c;
char g[105][105];
long long memo[105][105];

long long paths(int i, int j) {
    if (i < 0 || j < 0 || g[i][j] == '#') return 0;
    if (i == 0 && j == 0) return 1;
    if (memo[i][j] != -1) return memo[i][j];
    return memo[i][j] = (paths(i - 1, j) + paths(i, j - 1)) % MOD;   /* from above + from the left */
}

int main(void) {
    if (scanf("%d %d", &r, &c) != 2) return 0;
    for (int i = 0; i < r; i++) scanf("%104s", g[i]);
    for (int i = 0; i < r; i++) for (int j = 0; j < c; j++) memo[i][j] = -1;
    printf("%lld\n", paths(r - 1, c - 1));
    return 0;
}
