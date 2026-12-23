#include <bits/stdc++.h>
using namespace std;

struct SplitMix {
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
    int n, k;
    cin >> n >> k;
    unordered_map<unsigned long long, long long, SplitMix> seen;
    seen.reserve(2 * n + 2);
    seen[0] = 1;
    int x = 0;
    long long cnt = 0;
    for (int i = 0; i < n; i++) {
        int a;
        cin >> a;
        x ^= a;
        auto it = seen.find(x ^ k);                  // earlier prefixes X[i] = x XOR k
        if (it != seen.end()) cnt += it->second;
        seen[x]++;
    }
    cout << cnt << '\n';
}
