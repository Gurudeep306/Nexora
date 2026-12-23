#include <bits/stdc++.h>
using namespace std;
typedef long long ll;

const ll M1 = 67108859, M2 = 67108837, B1 = 131, B2 = 137;
vector<ll> h1, h2, p1, p2;

ll get(const vector<ll>& h, const vector<ll>& p, ll M, int l, int r) {   // s[l..r]
    return ((h[r + 1] - h[l] * p[r - l + 1]) % M + M) % M;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    string s;
    int q;
    cin >> s >> q;
    int n = s.size();
    h1.assign(n + 1, 0); h2.assign(n + 1, 0); p1.assign(n + 1, 1); p2.assign(n + 1, 1);
    for (int i = 0; i < n; i++) {
        h1[i + 1] = (h1[i] * B1 + s[i]) % M1;
        h2[i + 1] = (h2[i] * B2 + s[i]) % M2;
        p1[i + 1] = p1[i] * B1 % M1;
        p2[i + 1] = p2[i] * B2 % M2;
    }
    string out;
    while (q--) {
        int i, j;
        cin >> i >> j;
        // Binary search the longest length L whose two pieces have equal hashes.
        int lo = 0, hi = n - max(i, j);
        while (lo < hi) {
            int mid = (lo + hi + 1) / 2;
            bool same = get(h1, p1, M1, i, i + mid - 1) == get(h1, p1, M1, j, j + mid - 1) &&
                        get(h2, p2, M2, i, i + mid - 1) == get(h2, p2, M2, j, j + mid - 1);
            if (same) lo = mid; else hi = mid - 1;
        }
        out += to_string(lo) + '\n';
    }
    cout << out;
}
