#include <bits/stdc++.h>
using namespace std;
typedef long long ll;
struct Pt { ll x, y; };

ll orient(Pt a, Pt b, Pt c) { return (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x); }
// P is on segment AB, given that it is on the line AB
bool inBox(Pt a, Pt b, Pt p) { return min(a.x, b.x) <= p.x && p.x <= max(a.x, b.x) && min(a.y, b.y) <= p.y && p.y <= max(a.y, b.y); }
int sgn(ll v) { return (v > 0) - (v < 0); }

bool meet(Pt a, Pt b, Pt c, Pt d) {
    ll d1 = orient(a, b, c), d2 = orient(a, b, d), d3 = orient(c, d, a), d4 = orient(c, d, b);
    if (sgn(d1) * sgn(d2) < 0 && sgn(d3) * sgn(d4) < 0) return true;   // a proper crossing
    return (d1 == 0 && inBox(a, b, c)) || (d2 == 0 && inBox(a, b, d)) || (d3 == 0 && inBox(c, d, a)) || (d4 == 0 && inBox(c, d, b));
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int q;
    cin >> q;
    string out;
    while (q--) {
        Pt a, b, c, d;
        cin >> a.x >> a.y >> b.x >> b.y >> c.x >> c.y >> d.x >> d.y;
        out += meet(a, b, c, d) ? "YES\n" : "NO\n";
    }
    cout << out;
}
