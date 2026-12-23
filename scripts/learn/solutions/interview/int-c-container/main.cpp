#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    int n; cin >> n;
    vector<long long> h(n);
    for (auto &x : h) cin >> x;
    int i = 0, j = n - 1;
    long long best = 0;
    while (i < j) {
        best = max(best, min(h[i], h[j]) * (j - i));
        if (h[i] < h[j]) i++;       // the shorter wall has no better partner left
        else j--;
    }
    cout << best << "\n";
}
