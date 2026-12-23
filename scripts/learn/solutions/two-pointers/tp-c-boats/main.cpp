#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    long long L;
    cin >> n >> L;
    vector<long long> a(n);
    for (auto& x : a) cin >> x;
    sort(a.begin(), a.end());
    int lo = 0, hi = n - 1, boats = 0;
    while (lo <= hi) {
        if (a[lo] + a[hi] <= L) lo++;                // the lightest rides with the heaviest
        hi--;                                        // the heaviest always leaves
        boats++;
    }
    cout << boats << '\n';
}
