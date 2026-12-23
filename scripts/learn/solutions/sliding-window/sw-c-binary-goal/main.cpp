#include <bits/stdc++.h>
using namespace std;

long long atMost(const vector<int>& a, long long g) {
    if (g < 0) return 0;
    long long s = 0, count = 0;
    int l = 0;
    for (int r = 0; r < (int)a.size(); r++) {
        s += a[r];
        while (s > g) s -= a[l++];
        count += r - l + 1;
    }
    return count;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    long long g;
    cin >> n >> g;
    vector<int> a(n);
    for (auto& x : a) cin >> x;
    cout << atMost(a, g) - atMost(a, g - 1) << '\n';   // exactly g
}
