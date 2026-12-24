#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, q;
    cin >> n >> q;
    vector<long long> key(n);
    vector<pair<long long, int>> start(n);
    for (int i = 0; i < n; i++) { cin >> key[i]; start[i] = {key[i], i}; }
    priority_queue<pair<long long, int>, vector<pair<long long, int>>, greater<>> h(greater<>(), start);
    string op, out;
    while (q--) {
        cin >> op;
        if (op == "set") {
            int i;
            long long v;
            cin >> i >> v;
            key[i] = v;
            h.push({v, i});                          // the old entry becomes outdated
        } else {
            while (h.top().first != key[h.top().second]) h.pop();   // skip outdated entries
            out += to_string(h.top().second) + " " + to_string(h.top().first) + "\n";
        }
    }
    cout << out;
}
