#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    int n; long long L;
    cin >> n >> L;
    vector<long long> w(n);
    for (auto& x : w) cin >> x;
    sort(w.begin(), w.end());
    int i = 0, j = n - 1, boats = 0;
    while (i <= j) {
        if (w[i] + w[j] <= L) i++;      // the lightest rides along
        j--;                            // the heaviest always leaves now
        boats++;
    }
    cout << boats << "\n";
}
