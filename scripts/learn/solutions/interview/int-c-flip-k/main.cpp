#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, k;
    cin >> n >> k;
    vector<int> a(n);
    for (auto& x : a) cin >> x;
    int left = 0, zeros = 0, best = 0;
    for (int right = 0; right < n; right++) {
        zeros += a[right] == 0;
        while (zeros > k) zeros -= a[left++] == 0;   // too many repairs: shrink from the left
        best = max(best, right - left + 1);
    }
    cout << best << '\n';
}
