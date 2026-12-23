#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    cin >> n;
    vector<pair<long long, long long>> iv(n);
    for (auto& [l, r] : iv) cin >> l >> r;
    sort(iv.begin(), iv.end());                        // by start, then end
    vector<pair<long long, long long>> out;
    for (auto [l, r] : iv) {
        if (!out.empty() && l <= out.back().second) out.back().second = max(out.back().second, r);   // joins the last block
        else out.push_back({l, r});
    }
    string s = to_string(out.size()) + "\n";
    for (auto [l, r] : out) s += to_string(l) + " " + to_string(r) + "\n";
    cout << s;
}
