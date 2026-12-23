#include <bits/stdc++.h>
using namespace std;
typedef long long ll;

const ll M1 = 67108859, M2 = 67108837, B1 = 131, B2 = 137;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, k;
    string s;
    cin >> n >> k >> s;
    ll h1 = 0, h2 = 0, top1 = 1, top2 = 1;
    for (int i = 0; i < k; i++) {
        h1 = (h1 * B1 + s[i]) % M1;
        h2 = (h2 * B2 + s[i]) % M2;
        if (i) { top1 = top1 * B1 % M1; top2 = top2 * B2 % M2; }
    }
    vector<ll> keys;
    keys.reserve(n - k + 1);
    keys.push_back(h1 * M2 + h2);
    for (int i = k; i < n; i++) {   // roll the window one letter right
        h1 = (((h1 - s[i - k] * top1) % M1 + M1) * B1 + s[i]) % M1;
        h2 = (((h2 - s[i - k] * top2) % M2 + M2) * B2 + s[i]) % M2;
        keys.push_back(h1 * M2 + h2);
    }
    sort(keys.begin(), keys.end());
    cout << unique(keys.begin(), keys.end()) - keys.begin() << '\n';
}
