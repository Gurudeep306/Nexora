#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    long long p;
    cin >> n >> p;
    vector<long long> a(n);
    for (auto& x : a) cin >> x;
    int lo = 0, mid = 0, hi = n - 1;
    while (mid <= hi) {
        if (a[mid] < p) swap(a[lo++], a[mid++]);
        else if (a[mid] == p) mid++;
        else swap(a[mid], a[hi--]);                  // the new a[mid] is unknown: stay
    }
    string s = to_string(lo) + " " + to_string(mid) + "\n";
    for (int k = 0; k < n; k++) { s += to_string(a[k]); s += (k + 1 < n ? ' ' : '\n'); }
    cout << s;
}
