#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    int n; long long N;
    cin >> n >> N;
    vector<long long> a(n);
    for (auto& x : a) cin >> x;
    long long miss = 1; int i = 0, patches = 0;      // 1 … miss − 1 are payable
    while (miss <= N) {
        if (i < n && a[i] <= miss) miss += a[i++];
        else { miss += miss; patches++; }            // add a coin worth miss
    }
    cout << patches << "\n";
}
