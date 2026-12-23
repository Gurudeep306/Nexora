#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    long long cap[3], used[3] = {0, 0, 0};
    int q;
    cin >> cap[0] >> cap[1] >> cap[2] >> q;
    string op, out;
    while (q--) {
        int t; cin >> op >> t; t--;
        bool r;
        if (op == "park") { r = used[t] < cap[t]; if (r) used[t]++; }
        else { r = used[t] > 0; if (r) used[t]--; }
        out += r ? "true\n" : "false\n";
    }
    cout << out;
}
