#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    int n; cin >> n;
    vector<long long> d(n);
    for (auto& x : d) cin >> x;
    sort(d.begin(), d.end());                   // shortest first
    long long wait = 0, clock = 0;
    for (long long x : d) { wait += clock; clock += x; }
    cout << wait << "\n";
}
