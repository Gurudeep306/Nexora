#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    cin >> n;
    vector<long long> s;
    for (int t = 1; t <= n; t++) {
        long long x;
        cin >> x;
        s.insert(upper_bound(s.begin(), s.end(), x), x);   // one insertion-sort step
        cout << s[(t - 1) / 2] << (t < n ? ' ' : '\n');
    }
}
