#include <bits/stdc++.h>
using namespace std;

int main() {
    int r, c; scanf("%d %d", &r, &c);
    const long long INF = LLONG_MAX / 2;
    vector<long long> row(c, INF);
    row[0] = 0;
    for (int i = 0; i < r; i++)
        for (int j = 0; j < c; j++) {
            long long x; scanf("%lld", &x);
            long long from = row[j];                    // the cell above (or INF)
            if (j) from = min(from, row[j - 1]);        // the cell on the left
            row[j] = x + from;
        }
    printf("%lld\n", row[c - 1]);
}
