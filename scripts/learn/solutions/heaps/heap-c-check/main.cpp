#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    cin >> n;
    vector<long long> a(n);
    for (auto& x : a) cin >> x;
    for (int i = 1; i < n; i++)
        if (a[i] < a[(i - 1) / 2]) {           // smaller than its parent
            cout << "NO " << i << "\n";
            return 0;
        }
    cout << "YES\n";
}
