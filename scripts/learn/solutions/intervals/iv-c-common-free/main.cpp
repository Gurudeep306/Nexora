#include <bits/stdc++.h>
using namespace std;

int main() {
    int k, D;
    scanf("%d %d", &k, &D);
    vector<pair<int, int>> busy;
    for (int i = 0; i < k; i++) {
        int m;
        scanf("%d", &m);
        while (m--) { int s, e; scanf("%d %d", &s, &e); busy.push_back({s, e}); }
    }
    sort(busy.begin(), busy.end());
    vector<pair<int, int>> out;
    int t = 0;
    for (auto& [s, e] : busy) {
        if (s > t) out.push_back({t, s});
        t = max(t, e);
    }
    if (t < D) out.push_back({t, D});
    string res = to_string(out.size()) + "\n";
    for (auto& [a, b] : out) res += to_string(a) + " " + to_string(b) + "\n";
    fputs(res.c_str(), stdout);
}
