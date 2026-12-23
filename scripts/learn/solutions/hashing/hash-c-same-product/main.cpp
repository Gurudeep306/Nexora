#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    cin >> n;
    vector<long long> a(n);
    for (auto& x : a) cin >> x;
    unordered_map<long long, long long> cnt;
    cnt.reserve(n * n);
    long long total = 0;
    for (int i = 0; i < n; i++)
        for (int j = i + 1; j < n; j++)
            total += 8 * cnt[a[i] * a[j]]++;      // pairs with every earlier pair of the same product
    cout << total << '\n';
}
