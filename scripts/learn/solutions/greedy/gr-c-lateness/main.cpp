#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    int n; cin >> n;
    vector<pair<long long,long long>> j(n);         // (deadline, time)
    for (auto& [d, t] : j) cin >> t >> d;
    sort(j.begin(), j.end());                       // earliest deadline first
    long long clock = 0, worst = 0;
    for (auto [d, t] : j) {
        clock += t;
        worst = max(worst, clock - d);
    }
    cout << worst << "\n";
}
