#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    scanf("%d", &n);
    vector<int> d(2052, 0);
    for (int i = 0; i < n; i++) {
        int b, e;
        scanf("%d %d", &b, &e);
        d[b]++;
        d[e]--;
    }
    int run = 0, best = 0, year = 1950;
    for (int y = 1950; y <= 2050; y++) {
        run += d[y];
        if (run > best) { best = run; year = y; }
    }
    printf("%d\n", year);
}
