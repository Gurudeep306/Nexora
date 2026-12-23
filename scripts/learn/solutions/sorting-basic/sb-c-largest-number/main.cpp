#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    cin >> n;
    vector<string> s(n);
    for (auto& x : s) cin >> x;
    sort(s.begin(), s.end(), [](const string& x, const string& y) { return x + y > y + x; });
    if (s[0] == "0") { cout << "0\n"; return 0; }
    string out;
    for (auto& x : s) out += x;
    cout << out << '\n';
}
