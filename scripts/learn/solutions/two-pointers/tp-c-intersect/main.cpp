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
    while (i < n && j < m) {
        if (A[i] < B[j]) i++;
        else if (A[i] > B[j]) j++;
        else {
            long long v = A[i];
            out.push_back(v);
            while (i < n && A[i] == v) i++;          // skip the repeats on both sides
            while (j < m && B[j] == v) j++;
        }
    }
    string s = to_string(out.size()) + "\n";
    for (size_t k = 0; k < out.size(); k++) { s += to_string(out[k]); s += (k + 1 < out.size() ? ' ' : '\n'); }
    cout << s;
}
