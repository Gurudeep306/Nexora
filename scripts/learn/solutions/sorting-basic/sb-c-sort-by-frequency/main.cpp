#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    cin >> n;
    vector<long long> a(n);
    for (auto& x : a) cin >> x;
    sort(a.begin(), a.end());
    vector<pair<int, long long>> runs;                 // (count, value) for each distinct value
    for (int i = 0; i < n;) {
        int j = i;
        while (j < n && a[j] == a[i]) j++;
        runs.push_back({j - i, a[i]});
        i = j;
    }
    sort(runs.begin(), runs.end(), [](const auto& x, const auto& y) {
        return x.first != y.first ? x.first > y.first : x.second < y.second;
    });
    string out;
    for (auto& [c, v] : runs) for (int k = 0; k < c; k++) { out += to_string(v); out += ' '; }
    out.back() = '\n';
    cout << out;
}
