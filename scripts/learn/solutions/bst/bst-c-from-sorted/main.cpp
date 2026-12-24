#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    cin >> n;
    vector<long long> a(n);
    for (auto &x : a) cin >> x;
    vector<pair<int, int>> st = {{0, n - 1}};
    string out;
    while (!st.empty()) {
        auto [lo, hi] = st.back();
        st.pop_back();
        if (lo > hi) continue;
        int m = (lo + hi) / 2;
        if (!out.empty()) out += ' ';
        out += to_string(a[m]);
        st.push_back({m + 1, hi});  // right pushed first, so the left range comes out first
        st.push_back({lo, m - 1});
    }
    cout << out << '\n';
    return 0;
}
