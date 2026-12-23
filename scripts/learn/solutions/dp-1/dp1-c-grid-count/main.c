#include <stdio.h>

long long row[1000];

int main(void) {
    const long long MOD = 1000000007LL;
    int r, c;
    scanf("%d %d", &r, &c);
    for (int j = 0; j < c; j++) row[j] = 1;         /* the top row: one route each */
    for (int i = 1; i < r; i++)
        for (int j = 1; j < c; j++)
            row[j] = (row[j] + row[j - 1]) % MOD;   /* from above + from the left */
    printf("%lld\n", row[c - 1]);
    return 0;
}
