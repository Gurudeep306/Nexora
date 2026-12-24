#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    long long target, fuel;
    int n;
    cin >> target >> fuel >> n;
    vector<pair<long long, long long>> st(n);
    for (auto& [p, f] : st) cin >> p >> f;
    st.push_back({target, 0});                       // the target is the last stop to reach
    priority_queue<long long> passed;                // fuel of stations already passed
    int stops = 0;
    for (auto [p, f] : st) {
        while (fuel < p && !passed.empty()) { fuel += passed.top(); passed.pop(); stops++; }
        if (fuel < p) { cout << -1 << "\n"; return 0; }
        passed.push(f);
    }
    cout << stops << "\n";
}
