#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    cin >> n;
    vector<long long> a(n);
    long long total = 0;
    for (auto& x : a) { cin >> x; total += x; }
    long long left = 0;
    string out;
    for (int i = 0; i < n; i++) {
        long long right = total - left - a[i];
        out += to_string(llabs(left - right));
        out += (i + 1 < n ? ' ' : '\n');
        left += a[i];
    }
    cout << out;
}
