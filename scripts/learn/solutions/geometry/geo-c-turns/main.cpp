#include <bits/stdc++.h>
using namespace std;
typedef long long ll;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    cin >> n;
    vector<ll> x(n), y(n);
    for (int i = 0; i < n; i++) cin >> x[i] >> y[i];
    string out;
    for (int i = 1; i + 1 < n; i++) {
        // (P[i] − P[i−1]) × (P[i+1] − P[i])
        ll c = (x[i] - x[i - 1]) * (y[i + 1] - y[i]) - (y[i] - y[i - 1]) * (x[i + 1] - x[i]);
        out += c > 0 ? 'L' : c < 0 ? 'R' : 'S';
    }
    cout << out << '\n';
}
