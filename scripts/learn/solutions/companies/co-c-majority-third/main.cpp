#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    int n; cin >> n;
    vector<long long> a(n);
    for (auto &x : a) cin >> x;
    long long c1 = 0, c2 = 0; int k1 = 0, k2 = 0;
    for (long long x : a) {                                   // pass 1: two candidates
        if (k1 && x == c1) k1++;
        else if (k2 && x == c2) k2++;
        else if (!k1) { c1 = x; k1 = 1; }
        else if (!k2) { c2 = x; k2 = 1; }
        else { k1--; k2--; }                                  // three different values cancel
    }
    vector<long long> out;
    for (int t = 0; t < 2; t++) {                             // pass 2: real counts
        if ((t == 0 ? k1 : k2) == 0) continue;
        long long c = t == 0 ? c1 : c2, cnt = 0;
        if (t == 1 && k1 && c == c1) continue;
        for (long long x : a) cnt += x == c;
        if (3 * cnt > n) out.push_back(c);
    }
    sort(out.begin(), out.end());
    if (out.empty()) cout << -1 << "\n";
    else { for (size_t i = 0; i < out.size(); i++) cout << out[i] << (i + 1 < out.size() ? ' ' : '\n'); }
}
