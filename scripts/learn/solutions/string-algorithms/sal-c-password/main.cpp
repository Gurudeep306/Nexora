#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    string s;
    cin >> s;
    int n = s.size(), l = 0, r = 0;
    vector<int> z(n, 0);
    for (int i = 1; i < n; i++) {
        if (i < r) z[i] = min(r - i, z[i - l]);
        while (i + z[i] < n && s[z[i]] == s[i + z[i]]) z[i]++;
        if (i + z[i] > r) { l = i; r = i + z[i]; }
    }
    int mid = 0;   // longest prefix seen strictly inside
    for (int j = 1; j < n; j++) mid = max(mid, min(z[j], n - 1 - j));
    for (int i = 1; i < n; i++)   // longest prefix-suffix first
        if (i + z[i] == n && z[i] <= mid) {
            cout << s.substr(0, z[i]) << '\n';
            return 0;
        }
    cout << "NONE\n";
}
