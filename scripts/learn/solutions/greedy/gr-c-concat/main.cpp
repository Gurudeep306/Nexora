#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    int n; cin >> n;
    vector<string> a(n);
    for (auto& s : a) cin >> s;
    sort(a.begin(), a.end(), [](const string& x, const string& y) { return x + y > y + x; });
    string r;
    for (auto& s : a) r += s;
    if (r[0] == '0') r = "0";                   // every number was zero
    cout << r << "\n";
}
