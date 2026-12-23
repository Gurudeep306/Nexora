#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    cin >> n;
    vector<long long> a(n), out(n);
    for (auto& x : a) cin >> x;
    int lo = 0, hi = n - 1;
    for (int w = n - 1; w >= 0; w--) {               // the largest square is at an end
        if (llabs(a[lo]) > llabs(a[hi])) out[w] = a[lo] * a[lo], lo++;
        else out[w] = a[hi] * a[hi], hi--;
    }
    string s;
    for (int i = 0; i < n; i++) { s += to_string(out[i]); s += (i + 1 < n ? ' ' : '\n'); }
    cout << s;
}
