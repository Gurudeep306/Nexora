#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    cin >> n;
    vector<pair<long long, int>> v(n);
    for (int i = 0; i < n; i++) { cin >> v[i].first; v[i].second = i; }
    sort(v.begin(), v.end());
    vector<int> home(n);
    for (int p = 0; p < n; p++) home[v[p].second] = p;     // where the value at index i belongs
    vector<bool> seen(n, false);
    int cycles = 0;
    for (int i = 0; i < n; i++) {
        if (seen[i]) continue;
        cycles++;
        for (int j = i; !seen[j]; j = home[j]) seen[j] = true;
    }
    cout << n - cycles << '\n';
}
