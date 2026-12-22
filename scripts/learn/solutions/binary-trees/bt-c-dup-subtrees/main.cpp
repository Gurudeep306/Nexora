#include <bits/stdc++.h>
using namespace std;

// node i: value val[i], children L[i] and R[i] (0 = none); node 1 is the root
int n;
vector<long long> val;
vector<int> L, R;

struct H {
    size_t operator()(const array<long long, 3> &k) const {
        return k[0] * 1000003ULL ^ hash<long long>()(k[1]) * 31 ^ k[2];
    }
};
unordered_map<array<long long, 3>, int, H> ids;
vector<int> sid, cnt;

void go(int x) {
    if (x == 0) return;
    go(L[x]);
    go(R[x]);
    array<long long, 3> key = {sid[L[x]], val[x], sid[R[x]]};
    auto it = ids.find(key);
    int id;
    if (it == ids.end()) { id = ids.size() + 1; ids[key] = id; cnt.push_back(0); }
    else id = it->second;
    sid[x] = id;
    cnt[id]++;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    cin >> n;
    val.assign(n + 1, 0);
    L.assign(n + 1, 0);
    R.assign(n + 1, 0);
    for (int i = 1; i <= n; i++) cin >> val[i] >> L[i] >> R[i];
    sid.assign(n + 1, 0);  // sid[0] = 0 is the empty subtree
    cnt.assign(1, 0);
    ids.reserve(2 * n);
    go(1);
    int answer = 0;
    for (int c : cnt) if (c >= 2) answer++;
    cout << answer << '\n';
    return 0;
}
