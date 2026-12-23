#include <bits/stdc++.h>
using namespace std;

// node i: value val[i], children L[i] and R[i] (0 = none); node 1 is the root
int n;
vector<long long> val;
vector<int> L, R;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    cin >> n;
    val.assign(n + 1, 0);
    L.assign(n + 1, 0);
    R.assign(n + 1, 0);
    for (int i = 1; i <= n; i++) cin >> val[i] >> L[i] >> R[i];
    long long target;
    cin >> target;
    long long K; cin >> K;
    vector<int> par(n + 1, 0), dist(n + 1, -1), q;
    for (int i = 1; i <= n; i++) {
        if (L[i]) par[L[i]] = i;
        if (R[i]) par[R[i]] = i;
    }
    int src = 1;
    for (int i = 1; i <= n; i++) if (val[i] == target) src = i;
    dist[src] = 0;
    q.push_back(src);
    for (size_t h = 0; h < q.size(); h++) {
        int x = q[h];
        for (int y : {L[x], R[x], par[x]})
            if (y && dist[y] < 0) { dist[y] = dist[x] + 1; q.push_back(y); }
    }
    vector<long long> res;
    for (int i = 1; i <= n; i++) if (dist[i] == K) res.push_back(val[i]);
    sort(res.begin(), res.end());
    if (res.empty()) cout << "NONE\n";
    for (size_t i = 0; i < res.size(); i++) cout << res[i] << (i + 1 < res.size() ? ' ' : '\n');
    return 0;
}
