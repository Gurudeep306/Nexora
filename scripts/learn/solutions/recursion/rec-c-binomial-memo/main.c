#include <stdio.h>
#define MOD 1000000007

int M[1001][1001];

int C(int n, int k) {
    if (k == 0 || k == n) return 1;
    if (M[n][k] != -1) return M[n][k];                          /* shared by every question */
    return M[n][k] = (C(n - 1, k - 1) + C(n - 1, k)) % MOD;     /* take it or leave it */
}

int main(void) {
    for (int i = 0; i <= 1000; i++) for (int j = 0; j <= 1000; j++) M[i][j] = -1;
    int t;
    if (scanf("%d", &t) != 1) return 0;
    while (t--) {
        int n, k;
        scanf("%d %d", &n, &k);
        printf("%d\n", C(n, k));
    }
    return 0;
}
