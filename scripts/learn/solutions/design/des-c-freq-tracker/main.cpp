#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int q; cin >> q;
    unordered_map<long long, int> cnt;
    vector<int> fc(q + 2, 0);                  // fc[f] = numbers with exactly f copies
    string op, out;
    for (int i = 0, qq = q; i < qq; i++) {
        long long x; cin >> op >> x;
        if (op == "add") {
            int &c = cnt[x];
            fc[c]--; c++; fc[c]++;
        } else if (op == "delete") {
            auto it = cnt.find(x);
            if (it == cnt.end() || it->second == 0) continue;
            fc[it->second]--; it->second--; fc[it->second]++;
        } else {
            out += (x <= q && fc[x] > 0) ? "true\n" : "false\n";
        }
    }
    cout << (out.empty() ? "NONE\n" : out);
}
