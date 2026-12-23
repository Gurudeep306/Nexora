#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    int n; cin >> n;
    vector<int> a(n), ans(n, -1), st;
    for (auto &x : a) cin >> x;
    for (int i = 0; i < n; i++) {
        while (!st.empty() && a[st.back()] < a[i]) {   // a[i] is their first taller student
            ans[st.back()] = a[i];
            st.pop_back();
        }
        st.push_back(i);                               // i waits for its answer
    }
    string out;
    for (int i = 0; i < n; i++) { if (i) out += ' '; out += to_string(ans[i]); }
    cout << out << "\n";
}
