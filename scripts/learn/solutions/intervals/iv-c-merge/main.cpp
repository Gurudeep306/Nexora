#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    scanf("%d", &n);
    vector<pair<int, int>> v(n);
    for (auto& [s, e] : v) scanf("%d %d", &s, &e);
    sort(v.begin(), v.end());
    vector<pair<int, int>> out;
    for (auto& [s, e] : v) {
        if (!out.empty() && s <= out.back().second) out.back().second = max(out.back().second, e);
        else out.push_back({s, e});
    }
    string res = to_string(out.size()) + "\n";
    for (auto& [s, e] : out) res += to_string(s) + " " + to_string(e) + "\n";
    fputs(res.c_str(), stdout);
}
