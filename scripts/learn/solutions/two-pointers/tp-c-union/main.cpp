#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, m;
    cin >> n >> m;
    vector<long long> A(n), B(m), out;
    for (auto& x : A) cin >> x;
    for (auto& x : B) cin >> x;
    int i = 0, j = 0;
    while (i < n || j < m) {
        long long v;
        if (j == m || (i < n && A[i] <= B[j])) v = A[i++];
        else v = B[j++];
        if (out.empty() || out.back() != v) out.push_back(v);   // keep only changes
    }
    string s = to_string(out.size()) + "\n";
    for (size_t k = 0; k < out.size(); k++) { s += to_string(out[k]); s += (k + 1 < out.size() ? ' ' : '\n'); }
    cout << s;
}
