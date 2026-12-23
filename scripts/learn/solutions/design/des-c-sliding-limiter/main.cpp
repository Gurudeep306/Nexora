#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    long long k, w; int q;
    cin >> k >> w >> q;
    unordered_map<string, deque<long long>> log;          // allowed request times per user
    string u, out;
    while (q--) {
        long long t; cin >> u >> t;
        auto &d = log[u];
        while (!d.empty() && d.front() <= t - w) d.pop_front();   // out of the window
        if ((long long)d.size() < k) { d.push_back(t); out += "true\n"; }
        else out += "false\n";
    }
    cout << out;
}
