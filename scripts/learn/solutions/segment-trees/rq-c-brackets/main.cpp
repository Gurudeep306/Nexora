#include <bits/stdc++.h>
using namespace std;

struct Node { int pairs, open, close; };
Node merge(const Node& L, const Node& R) {
    int m = min(L.open, R.close);                 // left's open brackets close the right's
    return {L.pairs + R.pairs + m, L.open + R.open - m, L.close + R.close - m};
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    string s;
    int q;
    cin >> s >> q;
    int n = s.size(), size = 1;
    while (size < n) size *= 2;
    vector<Node> t(2 * size, {0, 0, 0});
    for (int i = 0; i < n; i++) t[size + i] = s[i] == '(' ? Node{0, 1, 0} : Node{0, 0, 1};
    for (int v = size - 1; v > 0; v--) t[v] = merge(t[2 * v], t[2 * v + 1]);
    string out;
    while (q--) {
        int l, r;
        cin >> l >> r;
        Node left = {0, 0, 0}, right = {0, 0, 0};  // results from the two sides, kept in order
        for (int lo = size + l - 1, hi = size + r; lo < hi; lo /= 2, hi /= 2) {
            if (lo & 1) left = merge(left, t[lo++]);
            if (hi & 1) right = merge(t[--hi], right);
        }
        out += to_string(2 * merge(left, right).pairs) + '\n';
    }
    cout << out;
}
