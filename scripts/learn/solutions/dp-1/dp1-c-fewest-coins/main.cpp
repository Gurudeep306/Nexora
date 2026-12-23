#include <bits/stdc++.h>
using namespace std;

int main() {
    int k, x; scanf("%d %d", &k, &x);
    vector<int> coins(k);
    for (auto& c : coins) scanf("%d", &c);
    const int INF = INT_MAX / 2;
    vector<int> best(x + 1, INF);
    best[0] = 0;
    for (int a = 1; a <= x; a++)
        for (int c : coins)
            if (c <= a) best[a] = min(best[a], best[a - c] + 1);   // c is the last coin
    printf("%d\n", best[x] >= INF ? -1 : best[x]);
}
