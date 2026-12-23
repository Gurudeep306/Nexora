#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    int n; cin >> n;
    vector<long long> a(n);
    for (auto& x : a) cin >> x;
    int i = n - 2;
    while (i >= 0 && a[i] >= a[i + 1]) i--;       // skip the decreasing tail
    if (i >= 0) {
        int j = n - 1;
        while (a[j] <= a[i]) j--;                 // smallest bigger value in the tail
        swap(a[i], a[j]);
    }
    reverse(a.begin() + (i + 1), a.end());        // smallest arrangement of the tail
    string out;
    for (int k = 0; k < n; k++) { if (k) out += ' '; out += to_string(a[k]); }
    cout << out << "\n";
}
