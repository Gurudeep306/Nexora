#include <stdio.h>

long long row[500];
char s[512];

int main(void) {
    const long long MOD = 1000000007LL;
    int r, c;
    scanf("%d %d", &r, &c);
    row[0] = 1;                                     /* one way to stand at the start */
    for (int i = 0; i < r; i++) {
        scanf("%511s", s);
        for (int j = 0; j < c; j++) {
            if (s[j] == '#') row[j] = 0;            /* no route enters a wall */
            else if (j) row[j] = (row[j] + row[j - 1]) % MOD;
        }
    }
    printf("%lld\n", row[c - 1]);
    return 0;
}
