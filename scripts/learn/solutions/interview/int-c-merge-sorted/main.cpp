#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, m;
    cin >> n >> m;                       // token reading skips the blank line of an empty list
    vector<long long> a(n), b(m), out;
    for (auto& x : a) cin >> x;
    for (auto& x : b) cin >> x;
    int i = 0, j = 0;
    while (i < n && j < m) out.push_back(a[i] <= b[j] ? a[i++] : b[j++]);   // smaller front first
    while (i < n) out.push_back(a[i++]);
    while (j < m) out.push_back(b[j++]);
    string s;
    for (size_t k = 0; k < out.size(); k++) s += to_string(out[k]) + (k + 1 < out.size() ? " " : "\n");
    cout << s;
}
