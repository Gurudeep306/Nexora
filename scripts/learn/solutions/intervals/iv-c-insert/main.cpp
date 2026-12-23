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
    int i = 0;
    while (i < n && v[i].second < a) out.push_back(v[i++]);
    while (i < n && v[i].first <= b) { a = min(a, v[i].first); b = max(b, v[i].second); i++; }
    out.push_back({a, b});
    while (i < n) out.push_back(v[i++]);
    string res = to_string(out.size()) + "\n";
    for (auto& [s, e] : out) res += to_string(s) + " " + to_string(e) + "\n";
    fputs(res.c_str(), stdout);
}
