#include <bits/stdc++.h>
using namespace std;

int n;
vector<long long> fw;                             // Fenwick tree over the differences
void add(int i, long long d) { for (; i <= n + 1; i += i & -i) fw[i] += d; }
long long prefix(int i) { long long s = 0; for (; i > 0; i -= i & -i) s += fw[i]; return s; }

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int q;
    cin >> n >> q;
    fw.assign(n + 2, 0);
    for (int i = 1; i <= n; i++) { long long x; cin >> x; add(i, x); add(i + 1, -x); }
    string out;
    while (q--) {
        int t;
        cin >> t;
        if (t == 1) {
            int l, r;
            long long x;
            cin >> l >> r >> x;
            add(l, x);                            // the jump up at l
            add(r + 1, -x);                       // and back down after r
        } else {
            int i;
            cin >> i;
            out += to_string(prefix(i)) + '\n';
        }
    }
    cout << out;
}
