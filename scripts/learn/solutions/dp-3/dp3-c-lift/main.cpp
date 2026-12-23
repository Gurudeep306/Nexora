#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    long long X;
    scanf("%d %lld", &n, &X);
    vector<long long> w(n);
    for (auto& x : w) scanf("%lld", &x);
    int FULL = 1 << n;
    vector<pair<int, long long>> best(FULL, {n + 1, 0});   // (trips, last load)
    best[0] = {1, 0};
    for (int S = 1; S < FULL; S++)
        for (int i = 0; i < n; i++)
            if (S >> i & 1) {
                auto [r, load] = best[S ^ (1 << i)];
                pair<int, long long> cand = load + w[i] <= X ? make_pair(r, load + w[i]) : make_pair(r + 1, w[i]);
                best[S] = min(best[S], cand);
            }
    printf("%d\n", best[FULL - 1].first);
}
