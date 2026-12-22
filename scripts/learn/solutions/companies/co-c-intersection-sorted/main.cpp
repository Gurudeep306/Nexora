#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    int n; cin >> n; vector<long long> a(n); for (auto &x : a) cin >> x;
    int m; cin >> m; vector<long long> b(m); for (auto &x : b) cin >> x;
    string out;
    int i = 0, j = 0;
    while (i < n && j < m) {
        if (a[i] == b[j]) { if (!out.empty()) out += ' '; out += to_string(a[i]); i++; j++; }   // one copy from each
        else if (a[i] < b[j]) i++;        // a[i] has no partner left in b
        else j++;
    }
    cout << (out.empty() ? "NONE" : out) << "\n";
}
