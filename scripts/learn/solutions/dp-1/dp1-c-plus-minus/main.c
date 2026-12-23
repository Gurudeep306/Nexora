#include <stdio.h>
#include <stdlib.h>

int main(void) {
    const long long MOD = 1000000007LL;
    int n, t, a[100], S = 0;
    scanf("%d %d", &n, &t);
    for (int i = 0; i < n; i++) { scanf("%d", &a[i]); S += a[i]; }
    if (abs(t) > S || (S + t) % 2) { puts("0"); return 0; }
    int goal = (S + t) / 2;                         /* the +-numbers must sum to this */
    long long *ways = calloc(goal + 1, sizeof(long long));
    ways[0] = 1;
    for (int i = 0; i < n; i++)
        for (int s = goal; s >= a[i]; s--) ways[s] = (ways[s] + ways[s - a[i]]) % MOD;
    printf("%lld\n", ways[goal]);
    free(ways);
    return 0;
}
