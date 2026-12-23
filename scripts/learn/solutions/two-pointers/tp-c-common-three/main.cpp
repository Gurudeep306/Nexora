#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, m, p;
    cin >> n >> m >> p;
    vector<long long> A(n), B(m), C(p), out;
    for (auto& x : A) cin >> x;
    for (auto& x : B) cin >> x;
    for (auto& x : C) cin >> x;
    int i = 0, j = 0, k = 0;
    while (i < n && j < m && k < p) {
        if (A[i] == B[j] && B[j] == C[k]) {
            long long v = A[i];
            out.push_back(v);
            while (i < n && A[i] == v) i++;
            while (j < m && B[j] == v) j++;
            while (k < p && C[k] == v) k++;
        } else {
            long long lo = min({A[i], B[j], C[k]});   // the smallest cannot be common
            if (A[i] == lo) i++;
            if (B[j] == lo) j++;
            if (C[k] == lo) k++;
        }
    }
    string s = to_string(out.size()) + "\n";
    for (size_t t = 0; t < out.size(); t++) { s += to_string(out[t]); s += (t + 1 < out.size() ? ' ' : '\n'); }
    cout << s;
}
