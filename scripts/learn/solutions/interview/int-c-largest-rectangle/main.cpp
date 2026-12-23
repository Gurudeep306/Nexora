#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    int n; cin >> n;
    vector<long long> h(n + 1, 0);                    // h[n] = 0: a sentinel that pops everything
    for (int i = 0; i < n; i++) cin >> h[i];
    vector<pair<int, long long>> st;                  // (start, height), heights rising
    long long best = 0;
    for (int i = 0; i <= n; i++) {
        int start = i;
        while (!st.empty() && st.back().second >= h[i]) {
            auto [j, y] = st.back(); st.pop_back();
            best = max(best, y * (i - j));            // widest rectangle of height y
            start = j;                                // the new bar reaches back this far
        }
        st.push_back({start, h[i]});
    }
    cout << best << "\n";
}
