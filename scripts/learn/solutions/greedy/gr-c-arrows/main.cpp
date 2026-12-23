#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    int n; cin >> n;
    vector<pair<long long,long long>> iv(n);        // (end, start)
    for (auto& [e, s] : iv) cin >> s >> e;
    sort(iv.begin(), iv.end());                     // earliest end first
    int count = 0;
    long long last = LLONG_MIN;
    for (auto [e, s] : iv)
        if (s > last) { count++; last = e; }
    cout << count << "\n";
}
