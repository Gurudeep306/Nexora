#include <bits/stdc++.h>
using namespace std;
typedef long long ll;
struct Pt { ll x, y; };

ll dist2(Pt a, Pt b) { return (a.x - b.x) * (a.x - b.x) + (a.y - b.y) * (a.y - b.y); }
vector<Pt> p, tmp;
ll best = LLONG_MAX;

// p[l..r) is sorted by x; on return it is sorted by y.
void rec(int l, int r) {
    if (r - l <= 3) {
        for (int i = l; i < r; i++)
            for (int j = i + 1; j < r; j++) best = min(best, dist2(p[i], p[j]));
        sort(p.begin() + l, p.begin() + r, [](Pt a, Pt b) { return a.y < b.y; });
        return;
    }
    int m = (l + r) / 2;
    ll midx = p[m].x;
    rec(l, m);
    rec(m, r);
    inplace_merge(p.begin() + l, p.begin() + m, p.begin() + r, [](Pt a, Pt b) { return a.y < b.y; });
    int k = 0;
    for (int i = l; i < r; i++) {
        if ((p[i].x - midx) * (p[i].x - midx) >= best) continue;          // too far from the split line
        for (int j = k - 1; j >= 0 && (p[i].y - tmp[j].y) * (p[i].y - tmp[j].y) < best; j--)
            best = min(best, dist2(p[i], tmp[j]));
        tmp[k++] = p[i];
    }
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    cin >> n;
    p.resize(n);
    tmp.resize(n);
    for (auto& q : p) cin >> q.x >> q.y;
    sort(p.begin(), p.end(), [](Pt a, Pt b) { return a.x != b.x ? a.x < b.x : a.y < b.y; });
    rec(0, n);
    cout << best << '\n';
}
