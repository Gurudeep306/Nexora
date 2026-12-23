#include <bits/stdc++.h>
using namespace std;

// splitmix64 mixed with a seed fixed at start-up: inputs cannot be built against it
struct SafeHash {
    static uint64_t splitmix64(uint64_t x) {
        x += 0x9e3779b97f4a7c15ULL;
        x = (x ^ (x >> 30)) * 0xbf58476d1ce4e5b9ULL;
        x = (x ^ (x >> 27)) * 0x94d049bb133111ebULL;
        return x ^ (x >> 31);
    }
    size_t operator()(uint64_t x) const {
        static const uint64_t SEED = chrono::steady_clock::now().time_since_epoch().count();
        return splitmix64(x + SEED);
    }
};

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, q;
    cin >> n;
    unordered_map<uint64_t, int, SafeHash> cnt;
    cnt.reserve(2 * n);
    for (int i = 0; i < n; i++) { uint64_t x; cin >> x; cnt[x]++; }
    cin >> q;
    string out;
    while (q--) {
        uint64_t x;
        cin >> x;
        auto it = cnt.find(x);
        out += to_string(it == cnt.end() ? 0 : it->second);
        out += '\n';
    }
    cout << out;
}
