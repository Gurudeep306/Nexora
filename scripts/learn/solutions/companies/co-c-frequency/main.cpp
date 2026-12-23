#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    int n; cin >> n;
    unordered_map<long long, int> cnt;
    vector<long long> order;                    // values in order of first appearance
    for (int i = 0; i < n; i++) {
        long long x; cin >> x;
        if (cnt[x]++ == 0) order.push_back(x);
    }
    string out;
    for (long long x : order) out += to_string(x) + " " + to_string(cnt[x]) + "\n";
    cout << out;
}
