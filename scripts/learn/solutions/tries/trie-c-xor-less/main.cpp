#include <bits/stdc++.h>
using namespace std;

const int B = 30;
vector<array<int, 2>> nxt(1, {0, 0});
vector<int> cnt(1, 0);

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, K;
    cin >> n >> K;
    long long total = 0;
    for (int i = 0; i < n; i++) {
        int x;
        cin >> x;
        int cur = 0;                            // count earlier y with x ^ y < K
        for (int b = B - 1; b >= 0 && cur >= 0; b--) {
            int xb = x >> b & 1, kb = K >> b & 1;
            if (kb) {
                if (nxt[cur][xb]) total += cnt[nxt[cur][xb]];   // XOR bit 0 < 1: all smaller
                cur = nxt[cur][1 - xb] ? nxt[cur][1 - xb] : -1;
            } else {
                cur = nxt[cur][xb] ? nxt[cur][xb] : -1;
            }
        }
        cur = 0;                                // then insert x
        for (int b = B - 1; b >= 0; b--) {
            int bit = x >> b & 1;
            if (!nxt[cur][bit]) { nxt[cur][bit] = nxt.size(); nxt.push_back({0, 0}); cnt.push_back(0); }
            cur = nxt[cur][bit];
            cnt[cur]++;
        }
    }
    cout << total << "\n";
}
