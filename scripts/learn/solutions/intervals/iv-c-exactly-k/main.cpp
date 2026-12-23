#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    scanf("%d", &n);
    vector<pair<long long, int>> ev;
    for (int i = 0; i < n; i++) {
        long long s, e;
        scanf("%lld %lld", &s, &e);
        ev.push_back({s, 1});
        ev.push_back({e + 1, -1});
    }
    int k;
    scanf("%d", &k);
    sort(ev.begin(), ev.end());
    long long total = 0;
    int run = 0;
    for (size_t i = 0; i < ev.size();) {
        long long x = ev[i].first;
        while (i < ev.size() && ev[i].first == x) run += ev[i++].second;
        if (i < ev.size() && run == k) total += ev[i].first - x;
    }
    printf("%lld\n", total);
}
