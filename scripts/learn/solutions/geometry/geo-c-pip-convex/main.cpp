#include <bits/stdc++.h>
using namespace std;
typedef long long ll;
struct Pt { ll x, y; };

ll orient(Pt a, Pt b, Pt c) { return (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x); }

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, q;
    cin >> n;
    vector<Pt> h(n);
    for (auto& p : h) cin >> p.x >> p.y;
    cin >> q;
    string out;
    while (q--) {
        Pt p;
        cin >> p.x >> p.y;
        ll a = orient(h[0], h[1], p), b = orient(h[0], h[n - 1], p);
        if (a < 0 || b > 0) { out += "OUTSIDE\n"; continue; }        // outside the wedge at P_0
        int lo = 1, hi = n - 1;                                       // find the wedge P_0, P_lo, P_(lo+1) holding Q
        while (hi - lo > 1) {
            int mid = (lo + hi) / 2;
            if (orient(h[0], h[mid], p) >= 0) lo = mid; else hi = mid;
        }
        ll w = orient(h[lo], h[lo + 1], p);
        if (w < 0) out += "OUTSIDE\n";
        else if (w == 0 || (lo == 1 && a == 0) || (lo + 1 == n - 1 && b == 0)) out += "BOUNDARY\n";   // far edge, or an edge at P_0
        else out += "INSIDE\n";
    }
    cout << out;
}
