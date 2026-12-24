#include <bits/stdc++.h>
using namespace std;

int n;
vector<int> ones;                                 // switches on in the range
vector<char> fl;                                  // pending flip for the children

void apply(int v, int len) { ones[v] = len - ones[v]; fl[v] ^= 1; }
void push(int v, int l, int m, int r) {
    if (fl[v]) { apply(2 * v, m - l + 1); apply(2 * v + 1, r - m); fl[v] = 0; }
}
void build(int v, int l, int r, const string& s) {
    if (l == r) { ones[v] = s[l - 1] - '0'; return; }
    int m = (l + r) / 2;
    build(2 * v, l, m, s); build(2 * v + 1, m + 1, r, s);
    ones[v] = ones[2 * v] + ones[2 * v + 1];
}
void flip(int v, int l, int r, int ql, int qr) {
    if (qr < l || r < ql) return;
    if (ql <= l && r <= qr) { apply(v, r - l + 1); return; }
    int m = (l + r) / 2;
    push(v, l, m, r);
    flip(2 * v, l, m, ql, qr); flip(2 * v + 1, m + 1, r, ql, qr);
    ones[v] = ones[2 * v] + ones[2 * v + 1];
}
int count(int v, int l, int r, int ql, int qr) {
    if (qr < l || r < ql) return 0;
    if (ql <= l && r <= qr) return ones[v];
    int m = (l + r) / 2;
    push(v, l, m, r);
    return count(2 * v, l, m, ql, qr) + count(2 * v + 1, m + 1, r, ql, qr);
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int q;
    string s;
    cin >> n >> q >> s;
    ones.assign(4 * n, 0);
    fl.assign(4 * n, 0);
    build(1, 1, n, s);
    string out;
    while (q--) {
        int k, l, r;
        cin >> k >> l >> r;
        if (k == 1) flip(1, 1, n, l, r);
        else out += to_string(count(1, 1, n, l, r)) + '\n';
    }
    cout << out;
}
