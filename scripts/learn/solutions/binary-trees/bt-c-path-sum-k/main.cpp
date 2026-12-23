#include <bits/stdc++.h>
using namespace std;

// node i: value val[i], children L[i] and R[i] (0 = none); node 1 is the root
int n;
vector<long long> val;
vector<int> L, R;

long long K, cnt = 0;
unordered_map<long long, int> seen;

void walk(int x, long long run) {
    run += val[x];
    auto it = seen.find(run - K);
    if (it != seen.end()) cnt += it->second;
    seen[run]++;
    if (L[x]) walk(L[x], run);
    if (R[x]) walk(R[x], run);
    seen[run]--;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    cin >> n;
    val.assign(n + 1, 0);
    L.assign(n + 1, 0);
    R.assign(n + 1, 0);
    for (int i = 1; i <= n; i++) cin >> val[i] >> L[i] >> R[i];
    cin >> K;
    seen.reserve(4096);
    seen[0] = 1;
    walk(1, 0);
    cout << cnt << '\n';
    return 0;
}
