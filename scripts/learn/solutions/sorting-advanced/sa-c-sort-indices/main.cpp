#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    scanf("%d", &n);
    vector<long long> a(n);
    for (auto& x : a) scanf("%lld", &x);
    vector<int> idx(n);
    iota(idx.begin(), idx.end(), 0);
    sort(idx.begin(), idx.end(), [&](int x, int y) { return a[x] != a[y] ? a[x] < a[y] : x < y; });
    string s;
    for (int i = 0; i < n; i++) { if (i) s += ' '; s += to_string(idx[i] + 1); }
    puts(s.c_str());
}
