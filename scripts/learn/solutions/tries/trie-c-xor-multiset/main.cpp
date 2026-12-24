#include <bits/stdc++.h>
using namespace std;

const int B = 30;
vector<array<int, 2>> nxt(1, {0, 0});
vector<int> cnt(1, 0);

void change(int x, int d) {                     // add d copies of x
    int cur = 0;
    for (int b = B - 1; b >= 0; b--) {
        int bit = x >> b & 1;
        if (!nxt[cur][bit]) { nxt[cur][bit] = nxt.size(); nxt.push_back({0, 0}); cnt.push_back(0); }
        cur = nxt[cur][bit];
        cnt[cur] += d;
    }
}

int best(int x) {
    int cur = 0, r = 0;
    for (int b = B - 1; b >= 0; b--) {
        int want = !(x >> b & 1);
        int c = nxt[cur][want];
        if (c && cnt[c] > 0) { cur = c; r |= 1 << b; }   // a branch counts only if it still holds numbers
        else cur = nxt[cur][!want];
    }
    return r;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    change(0, 1);
    int q;
    cin >> q;
    string out;
    while (q--) {
        char op;
        int x;
        cin >> op >> x;
        if (op == '+') change(x, 1);
        else if (op == '-') change(x, -1);
        else out += to_string(best(x)) + "\n";
    }
    cout << out;
}
