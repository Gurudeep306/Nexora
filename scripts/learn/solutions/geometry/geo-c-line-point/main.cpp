#include <bits/stdc++.h>
using namespace std;
typedef long long ll;

string frac(ll p, ll q) {
    if (q < 0) p = -p, q = -q;
    ll g = __gcd(llabs(p), q);
    p /= g, q /= g;
    return q == 1 ? to_string(p) : to_string(p) + "/" + to_string(q);
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int q;
    cin >> q;
    string out;
    while (q--) {
        ll ax, ay, bx, by, cx, cy, dx, dy;
        cin >> ax >> ay >> bx >> by >> cx >> cy >> dx >> dy;
        ll ux = bx - ax, uy = by - ay, vx = dx - cx, vy = dy - cy;
        ll den = ux * vy - uy * vx;                          // cross(B − A, D − C)
        if (den == 0) {
            bool on = ux * (cy - ay) - uy * (cx - ax) == 0;  // is C on line AB?
            out += on ? "SAME\n" : "PARALLEL\n";
            continue;
        }
        ll num = (cx - ax) * vy - (cy - ay) * vx;            // cross(C − A, D − C)
        // X = A + (num / den)·(B − A), written over the common denominator den
        out += frac(ax * den + num * ux, den) + " " + frac(ay * den + num * uy, den) + "\n";
    }
    cout << out;
}
