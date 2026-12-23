#include <stdio.h>

long long row[500];

int main(void) {
    int r, c;
    scanf("%d %d", &r, &c);
    const long long INF = (long long)4e18;
    for (int j = 0; j < c; j++) row[j] = INF;
    row[0] = 0;
    for (int i = 0; i < r; i++)
        for (int j = 0; j < c; j++) {
            long long x;
            scanf("%lld", &x);
            long long from = row[j];                    /* the cell above (or INF) */
            if (j && row[j - 1] < from) from = row[j - 1];   /* the cell on the left */
            row[j] = x + from;
        }
    printf("%lld\n", row[c - 1]);
    return 0;
}
