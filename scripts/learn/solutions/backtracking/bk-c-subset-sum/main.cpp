#include <bits/stdc++.h>
using namespace std;

int n;
vector<long long> a;

long long go(int i, long long left) {
    if (i == n) return left == 0;
    return go(i + 1, left)                 // skip a[i]
         + go(i + 1, left - a[i]);         // take a[i]
}

int main() {
    long long T; cin >> n >> T; a.resize(n);
    for (auto& x : a) cin >> x;
    cout << go(0, T) << "\n";
}
