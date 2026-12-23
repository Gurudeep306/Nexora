#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    long long target, fuel; int n;
    cin >> target >> fuel >> n;
    vector<pair<long long,long long>> st(n);
    for (auto& [p, f] : st) cin >> p >> f;
    priority_queue<long long> passed;              // fuel of stations we drove past
    int i = 0, stops = 0;
    while (fuel < target) {
        while (i < n && st[i].first <= fuel) passed.push(st[i++].second);
        if (passed.empty()) { cout << -1 << "\n"; return 0; }
        fuel += passed.top(); passed.pop();        // stop at the richest one, after the fact
        stops++;
    }
    cout << stops << "\n";
}
