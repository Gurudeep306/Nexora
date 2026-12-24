#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    cin >> n;
    vector<pair<long long, long long>> cs(n);        // (last day, duration)
    for (auto& c : cs) cin >> c.second >> c.first;
    sort(cs.begin(), cs.end());                      // by deadline
    priority_queue<long long> taken;                 // durations, longest on top
    long long time = 0;
    for (auto [last, d] : cs) {
        taken.push(d);
        time += d;
        if (time > last) { time -= taken.top(); taken.pop(); }   // drop the longest
    }
    cout << taken.size() << "\n";
}
