#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    cin >> n;
    vector<long long> x(n), y(n);
    for (int i = 0; i < n; i++) cin >> x[i] >> y[i];
    long long total = 0;
    unordered_map<long long, int> d;
    for (int i = 0; i < n; i++) {
        d.clear();
        for (int j = 0; j < n; j++) {
            if (j == i) continue;
            long long dx = x[j] - x[i], dy = y[j] - y[i];
            total += 2LL * d[dx * dx + dy * dy]++;     // the new point pairs both ways with each earlier one
        }
    }
    cout << total << '\n';
}
