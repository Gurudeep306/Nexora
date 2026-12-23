#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    int n, k; cin >> n >> k;
    vector<int> a(n);
    for (auto &x : a) cin >> x;
    unordered_map<int, int> cnt;
    cnt.reserve(2 * k);
    for (int i = 0; i < k; i++) cnt[a[i]]++;
    string out = to_string(cnt.size());
    for (int i = k; i < n; i++) {
        cnt[a[i]]++;                                   // the new day enters
        if (--cnt[a[i - k]] == 0) cnt.erase(a[i - k]); // the old day leaves
        out += ' '; out += to_string(cnt.size());
    }
    cout << out << "\n";
}
