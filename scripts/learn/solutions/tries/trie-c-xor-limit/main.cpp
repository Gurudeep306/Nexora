#include <bits/stdc++.h>
using namespace std;

const int B = 30;
vector<array<int, 2>> nxt(1, {0, 0});

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, q;
    cin >> n >> q;
    vector<int> a(n);
    for (auto& v : a) cin >> v;
    sort(a.begin(), a.end());
    vector<array<int, 3>> qs(q);                // m, x, position
    for (int i = 0; i < q; i++) { cin >> qs[i][1] >> qs[i][0]; qs[i][2] = i; }
    sort(qs.begin(), qs.end());
    vector<int> ans(q, -1);
    int k = 0;
    for (auto [m, x, i] : qs) {
        for (; k < n && a[k] <= m; k++) {       // these entries are now allowed
            int cur = 0;
            for (int b = B - 1; b >= 0; b--) {
                int bit = a[k] >> b & 1;
                if (!nxt[cur][bit]) { nxt[cur][bit] = nxt.size(); nxt.push_back({0, 0}); }
                cur = nxt[cur][bit];
            }
        }
        if (!k) continue;                       // nothing is at most m
        int cur = 0, r = 0;
        for (int b = B - 1; b >= 0; b--) {
            int want = !(x >> b & 1);
            if (nxt[cur][want]) { cur = nxt[cur][want]; r |= 1 << b; }
            else cur = nxt[cur][!want];
        }
        ans[i] = r;
    }
    string out;
    for (int v : ans) out += to_string(v) + "\n";
    cout << out;
}
