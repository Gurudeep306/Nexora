#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    cin >> n;
    vector<string> w(n);
    for (auto& x : w) cin >> x;
    sort(w.begin(), w.end(), [](const string& x, const string& y) {
        if (x.size() != y.size()) return x.size() < y.size();
        return x < y;
    });
    string out;
    for (auto& x : w) { out += x; out += '\n'; }
    cout << out;
}
