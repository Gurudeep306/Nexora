#include <bits/stdc++.h>
using namespace std;

int n;
vector<int> a;

long long atMost(int m) {                               // subarrays with at most m different values
    vector<int> cnt(n + 1, 0);
    int left = 0, distinct = 0;
    long long tot = 0;
    for (int right = 0; right < n; right++) {
        if (cnt[a[right]]++ == 0) distinct++;
        while (distinct > m) if (--cnt[a[left++]] == 0) distinct--;
        tot += right - left + 1;                        // every start in [left, right]
    }
    return tot;
}

int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    int k; cin >> n >> k;
    a.resize(n);
    for (auto &x : a) cin >> x;
    cout << atMost(k) - atMost(k - 1) << "\n";          // exactly k
}
