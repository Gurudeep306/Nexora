#include <bits/stdc++.h>
using namespace std;

struct SplitMix {                                     // a hash that tests cannot attack
    size_t operator()(unsigned long long x) const {
        x += 0x9e3779b97f4a7c15ULL;
        x = (x ^ (x >> 30)) * 0xbf58476d1ce4e5b9ULL;
        x = (x ^ (x >> 27)) * 0x94d049bb133111ebULL;
        return x ^ (x >> 31);
    }
};

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    long long p;
    cin >> n >> p;
    vector<long long> a(n);
    long long r = 0;
    for (auto& x : a) { cin >> x; r = (r + x) % p; }
    if (r == 0) { cout << 0 << '\n'; return 0; }
    unordered_map<unsigned long long, int, SplitMix> last;
    last.reserve(2 * n + 2);
    last[0] = -1;
    long long cur = 0;
    int best = n;
    for (int j = 0; j < n; j++) {
        cur = (cur + a[j]) % p;
        long long want = ((cur - r) % p + p) % p;
        auto it = last.find(want);
        if (it != last.end()) best = min(best, j - it->second);
        last[cur] = j;                                // keep the latest position
    }
    cout << (best < n ? best : -1) << '\n';
}
