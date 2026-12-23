#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    int n; cin >> n;
    unordered_set<long long> st;
    st.reserve(2 * n);
    for (int i = 0; i < n; i++) { long long x; cin >> x; st.insert(x); }
    int best = 0;
    for (long long x : st) {
        if (st.count(x - 1)) continue;                 // not the start of a run
        long long y = x;
        while (st.count(y + 1)) y++;                   // walk up the run
        best = max(best, (int)(y - x + 1));
    }
    cout << best << "\n";
}
