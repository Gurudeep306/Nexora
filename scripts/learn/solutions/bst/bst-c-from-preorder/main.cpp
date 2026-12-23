#include <bits/stdc++.h>
using namespace std;

int n, i = 0;
vector<long long> a, out;

void build(long long low, long long high) {
    if (i == n || a[i] <= low || a[i] >= high) return;
    long long k = a[i++];
    build(low, k);
    build(k, high);
    out.push_back(k);
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    cin >> n;
    a.resize(n);
    for (auto &x : a) cin >> x;
    build(LLONG_MIN, LLONG_MAX);
    for (int j = 0; j < n; j++) cout << out[j] << (j + 1 == n ? '\n' : ' ');
    return 0;
}
