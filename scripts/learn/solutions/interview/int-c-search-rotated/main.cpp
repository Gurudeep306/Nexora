#include <bits/stdc++.h>
using namespace std;

int find(const vector<long long>& a, long long x) {
    int lo = 0, hi = (int)a.size() - 1;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;
        if (a[mid] == x) return mid;
        if (a[lo] <= a[mid]) {                                // left half is sorted
            if (a[lo] <= x && x < a[mid]) hi = mid - 1; else lo = mid + 1;
        } else {                                              // right half is sorted
            if (a[mid] < x && x <= a[hi]) lo = mid + 1; else hi = mid - 1;
        }
    }
    return -1;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, q;
    cin >> n;
    vector<long long> a(n);
    for (auto& v : a) cin >> v;
    cin >> q;
    string out;
    while (q--) { long long x; cin >> x; out += to_string(find(a, x)) + "\n"; }
    cout << out;
}
