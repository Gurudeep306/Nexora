#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, k;
    string s;
    cin >> n >> k >> s;
    const long long M1 = 1000000007LL, M2 = 998244353LL, B1 = 131, B2 = 137;
    long long p1 = 1, p2 = 1;
    for (int i = 0; i < k; i++) p1 = p1 * B1 % M1, p2 = p2 * B2 % M2;
    vector<unsigned long long> keys;
    keys.reserve(n);
    long long h1 = 0, h2 = 0;
    for (int i = 0; i < n; i++) {
        h1 = (h1 * B1 + s[i]) % M1;
        h2 = (h2 * B2 + s[i]) % M2;
        if (i >= k) {
            h1 = ((h1 - s[i - k] * p1) % M1 + M1) % M1;   // drop the letter that left
            h2 = ((h2 - s[i - k] * p2) % M2 + M2) % M2;
        }
        if (i >= k - 1) keys.push_back((unsigned long long)h1 << 32 | (unsigned long long)h2);
    }
    sort(keys.begin(), keys.end());                       // counting distinct pairs by sorting
    cout << (unique(keys.begin(), keys.end()) - keys.begin()) << '\n';
}
