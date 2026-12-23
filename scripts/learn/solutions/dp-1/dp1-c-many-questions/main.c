#include <stdio.h>
#include <stdlib.h>

int main(void) {
    const long long MOD = 1000000007LL;
    int q;
    scanf("%d", &q);
    int *ns = malloc(sizeof(int) * q);
    int top = 0;
    for (int i = 0; i < q; i++) { scanf("%d", &ns[i]); if (ns[i] > top) top = ns[i]; }
    long long *ways = calloc(top + 1, sizeof(long long));
    ways[0] = 1;
    for (int i = 1; i <= top; i++)
        for (int s = 1; s <= 3 && s <= i; s++) ways[i] = (ways[i] + ways[i - s]) % MOD;
    for (int i = 0; i < q; i++) printf("%lld\n", ways[ns[i]]);   /* one lookup each */
    free(ns); free(ways);
    return 0;
}
