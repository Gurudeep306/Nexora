#include <bits/stdc++.h>
using namespace std;
typedef long long ll;
struct Pt { ll x, y; };

ll orient(Pt a, Pt b, Pt c) { return (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x); }

const char* locate(const vector<Pt>& p, Pt q) {
    int n = p.size();
    bool inside = false;
    for (int i = 0; i < n; i++) {
        Pt a = p[i], b = p[(i + 1) % n];
        ll o = orient(a, b, q);
        if (o == 0 && min(a.x, b.x) <= q.x && q.x <= max(a.x, b.x) && min(a.y, b.y) <= q.y && q.y <= max(a.y, b.y))
            return "BOUNDARY";
        // exactly one end strictly above Q, and the edge passes to the right of Q
        if ((a.y > q.y) != (b.y > q.y) && (o > 0) == (b.y > a.y)) inside = !inside;
    }
    return inside ? "INSIDE" : "OUTSIDE";
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, q;
    cin >> n;
    vector<Pt> p(n);
    for (auto& v : p) cin >> v.x >> v.y;
    cin >> q;
    string out;
    while (q--) {
        Pt v;
        cin >> v.x >> v.y;
        out += locate(p, v);
        out += '\n';
    }
    cout << out;
}
