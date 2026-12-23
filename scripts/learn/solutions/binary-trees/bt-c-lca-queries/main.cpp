#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    cin >> n;
    vector<int> L(n + 1), R(n + 1);
    for (int i = 1; i <= n; i++) cin >> L[i] >> R[i];
    const int LOG = 17;  // 2^17 > 10^5
    vector<vector<int>> up(LOG, vector<int>(n + 1, 1));
    vector<int> depth(n + 1, 0), q = {1};
    for (size_t h = 0; h < q.size(); h++) {
        int x = q[h];
        for (int c : {L[x], R[x]})
            if (c) { up[0][c] = x; depth[c] = depth[x] + 1; q.push_back(c); }
    }
    for (int j = 1; j < LOG; j++)
        for (int x = 1; x <= n; x++) up[j][x] = up[j - 1][up[j - 1][x]];
    int qn;
    cin >> qn;
    string out;
    while (qn--) {
        int a, b;
        cin >> a >> b;
        if (depth[a] < depth[b]) swap(a, b);
        int diff = depth[a] - depth[b];
        for (int j = 0; diff; j++, diff >>= 1)
            if (diff & 1) a = up[j][a];
        if (a != b) {
            for (int j = LOG - 1; j >= 0; j--)
                if (up[j][a] != up[j][b]) { a = up[j][a]; b = up[j][b]; }
            a = up[0][a];
        }
        out += to_string(a);
        out += '\n';
    }
    cout << out;
    return 0;
}
