#include <bits/stdc++.h>
using namespace std;

const int B = 30;                             // bits per number, highest first
vector<array<int, 2>> nxt(1, {0, 0});          // node 0 is the root; 0 also means "no child"

void insert(long long x) {
    int cur = 0;
    for (int b = B - 1; b >= 0; b--) {
        int bit = x >> b & 1;
        if (!nxt[cur][bit]) { nxt[cur][bit] = nxt.size(); nxt.push_back({0, 0}); }
        cur = nxt[cur][bit];
    }
}

long long best(long long x) {                   // largest x ^ y over the inserted y
    int cur = 0;
    long long r = 0;
    for (int b = B - 1; b >= 0; b--) {
        int want = !(x >> b & 1);               // the opposite bit makes this XOR bit 1
        if (nxt[cur][want]) { cur = nxt[cur][want]; r |= 1LL << b; }
        else cur = nxt[cur][!want];
    }
    return r;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    cin >> n;
    long long p = 0, ans = 0;
    insert(0);                                  // the empty prefix P[0]
    for (int i = 0; i < n; i++) {
        long long x;
        cin >> x;
        p ^= x;                                 // P[i + 1]
        ans = max(ans, best(p));                // best subarray ending here
        insert(p);
    }
    cout << ans << "\n";
}
