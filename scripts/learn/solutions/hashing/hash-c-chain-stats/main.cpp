#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, m;
    cin >> n >> m;
    vector<long long> k(n);
    for (auto& x : k) cin >> x;
    sort(k.begin(), k.end());
    k.erase(unique(k.begin(), k.end()), k.end());     // a set stores each key once
    vector<int> len(m, 0);
    for (long long x : k) len[x % m]++;
    int longest = *max_element(len.begin(), len.end());
    int empty = count(len.begin(), len.end(), 0);
    cout << longest << ' ' << empty << '\n';
}
