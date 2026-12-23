#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    int n; cin >> n;
    vector<pair<long long, long long>> cs(n);           // (last day, duration)
    for (auto& [last, d] : cs) cin >> d >> last;
    sort(cs.begin(), cs.end());
    priority_queue<long long> pq;                       // chosen durations
    long long t = 0;
    for (auto [last, d] : cs) {
        t += d; pq.push(d);
        if (t > last) { t -= pq.top(); pq.pop(); }      // drop the longest course
    }
    cout << pq.size() << "\n";
}
