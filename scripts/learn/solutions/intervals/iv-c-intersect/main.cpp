#include <bits/stdc++.h>
using namespace std;

int main() {
    int n, m;
    scanf("%d", &n);
    vector<pair<int, int>> A(n);
    for (auto& [s, e] : A) scanf("%d %d", &s, &e);
    scanf("%d", &m);
    vector<pair<int, int>> B(m);
    for (auto& [s, e] : B) scanf("%d %d", &s, &e);
    vector<pair<int, int>> out;
    int i = 0, j = 0;
    while (i < n && j < m) {
        int lo = max(A[i].first, B[j].first), hi = min(A[i].second, B[j].second);
        if (lo <= hi) out.push_back({lo, hi});
        if (A[i].second < B[j].second) i++; else j++;
    }
    string res = to_string(out.size()) + "\n";
    for (auto& [a, b] : out) res += to_string(a) + " " + to_string(b) + "\n";
    fputs(res.c_str(), stdout);
}
