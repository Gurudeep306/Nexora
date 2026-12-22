#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    long long t;
    cin >> n >> t;
    vector<int> first(2 * n + 3, -2);               // -2: balance never seen; index = balance + n + 1
    int bal = 0, best = 0;
    for (int j = 0; j < n; j++) {
        long long x;
        cin >> x;
        bal += x > t ? 1 : -1;
        if (bal > 0) best = j + 1;                  // the whole prefix is good
        else if (first[bal + n] != -2) best = max(best, j - first[bal + n]);
        if (first[bal + n + 1] == -2) first[bal + n + 1] = j;
    }
    cout << best << '\n';
}
