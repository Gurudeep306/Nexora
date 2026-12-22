#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    cin >> n;
    vector<long long> st;
    long long low = LLONG_MIN;
    bool ok = true;
    for (int i = 0; i < n; i++) {
        long long x;
        cin >> x;
        if (x < low) ok = false;
        while (!st.empty() && st.back() < x) { low = st.back(); st.pop_back(); }
        st.push_back(x);
    }
    cout << (ok ? "YES" : "NO") << '\n';
    return 0;
}
