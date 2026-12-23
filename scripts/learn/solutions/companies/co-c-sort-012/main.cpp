#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    int n; cin >> n;
    int cnt[3] = {0, 0, 0};
    for (int i = 0; i < n; i++) { int x; cin >> x; cnt[x]++; }
    string out;
    out.reserve(2 * n);
    for (int v = 0; v < 3; v++)
        for (int k = 0; k < cnt[v]; k++) { if (!out.empty()) out += ' '; out += char('0' + v); }   // cnt[v] copies of v
    cout << out << "\n";
}
