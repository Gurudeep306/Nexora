#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    cin >> n;
    unordered_map<long long, int> cnt;
    cnt.reserve(2 * n);
    vector<long long> ff(n + 2, 0);          // ff[f] = number of values that appear exactly f times
    long long best = 0, maxf = 0;
    for (long long L = 1; L <= n; L++) {
        long long x;
        cin >> x;
        int& c = cnt[x];
        ff[c]--;
        c++;
        ff[c]++;
        maxf = max(maxf, (long long)c);
        if (maxf == 1
            || ff[maxf] * maxf + 1 == L
            || (ff[maxf] == 1 && ff[maxf - 1] * (maxf - 1) + maxf == L))
            best = L;
    }
    cout << best << '\n';
}
