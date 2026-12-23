#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    cin >> n;
    vector<string> v(n);
    for (auto &x : v) cin >> x;
    sort(v.begin(), v.end(), [](const string &a, const string &b) { return a + b > b + a; });
    string r;
    for (auto &x : v) r += x;
    cout << (r[0] == '0' ? "0" : r) << '\n';
}
