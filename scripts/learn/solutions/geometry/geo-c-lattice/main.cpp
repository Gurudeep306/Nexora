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
    ll twice = 0, boundary = 0;
    for (int i = 0; i < n; i++) {
        int j = (i + 1) % n;
        twice += x[i] * y[j] - x[j] * y[i];                       // shoelace
        boundary += __gcd(llabs(x[j] - x[i]), llabs(y[j] - y[i]));   // lattice points on this edge, not counting P_i
    }
    twice = llabs(twice);
    ll inside = (twice - boundary + 2) / 2;                       // Pick: A = I + B/2 − 1
    cout << inside << ' ' << boundary << '\n';
}
