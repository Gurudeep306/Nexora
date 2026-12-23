#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int q;
    cin >> q;
    priority_queue<long long, vector<long long>, greater<long long>> h;
    unordered_map<long long, int> dead;              // value -> deletions not yet carried out
    string op, out;
    while (q--) {
        cin >> op;
        if (op == "min") {
            while (!h.empty()) {
                auto it = dead.find(h.top());
                if (it == dead.end() || it->second == 0) break;
                it->second--;
                h.pop();
            }
            out += h.empty() ? "EMPTY\n" : to_string(h.top()) + "\n";
        } else {
            long long x;
            cin >> x;
            if (op == "add") h.push(x);
            else dead[x]++;
        }
    }
    cout << out;
}
