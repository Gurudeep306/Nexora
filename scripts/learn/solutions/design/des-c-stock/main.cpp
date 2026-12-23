#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int q; cin >> q;
    unordered_map<long long, long long> price;
    long long latest = 0;
    priority_queue<pair<long long, long long>> hi;                                    // (price, time)
    priority_queue<pair<long long, long long>, vector<pair<long long, long long>>, greater<>> lo;
    string op, out;
    while (q--) {
        cin >> op;
        if (op == "update") {
            long long t, x; cin >> t >> x;
            price[t] = x; latest = max(latest, t);
            hi.push({x, t}); lo.push({x, t});
        } else if (op == "current") {
            out += to_string(price[latest]) + "\n";
        } else if (op == "max") {
            while (price[hi.top().second] != hi.top().first) hi.pop();   // stale: drop it
            out += to_string(hi.top().first) + "\n";
        } else {
            while (price[lo.top().second] != lo.top().first) lo.pop();
            out += to_string(lo.top().first) + "\n";
        }
    }
    cout << (out.empty() ? "NONE\n" : out);
}
