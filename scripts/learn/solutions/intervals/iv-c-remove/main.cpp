#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    scanf("%d", &n);
    vector<pair<int, int>> v(n);
    for (auto& [s, e] : v) scanf("%d %d", &s, &e);
    int a, b;
    scanf("%d %d", &a, &b);
    vector<pair<int, int>> out;
    for (auto& [s, e] : v) {
        if (e <= a || s >= b) { out.push_back({s, e}); continue; }
        if (s < a) out.push_back({s, a});
        if (e > b) out.push_back({b, e});
    }
    string res = to_string(out.size()) + "\n";
    for (auto& [s, e] : out) res += to_string(s) + " " + to_string(e) + "\n";
    fputs(res.c_str(), stdout);
}
