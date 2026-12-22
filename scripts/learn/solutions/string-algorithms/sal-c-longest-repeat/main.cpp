#include <bits/stdc++.h>
using namespace std;
typedef long long ll;

const ll M1 = 67108859, M2 = 67108837, B1 = 131, B2 = 137;
int n;
vector<ll> h1, h2, p1, p2;

bool repeats(int L) {   // does some window of length L occur twice?
    vector<ll> keys(n - L + 1);
    for (int i = 0; i + L <= n; i++) {
        ll a = ((h1[i + L] - h1[i] * p1[L]) % M1 + M1) % M1;
        ll b = ((h2[i + L] - h2[i] * p2[L]) % M2 + M2) % M2;
        keys[i] = a * M2 + b;
    }
    sort(keys.begin(), keys.end());
    return adjacent_find(keys.begin(), keys.end()) != keys.end();
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    string s;
    cin >> s;
    n = s.size();
    h1.assign(n + 1, 0); h2.assign(n + 1, 0); p1.assign(n + 1, 1); p2.assign(n + 1, 1);
    for (int i = 0; i < n; i++) {
        h1[i + 1] = (h1[i] * B1 + s[i]) % M1;
        h2[i + 1] = (h2[i] * B2 + s[i]) % M2;
        p1[i + 1] = p1[i] * B1 % M1;
        p2[i + 1] = p2[i] * B2 % M2;
    }
    int lo = 0, hi = n - 1;   // repeats(lo) is true
    while (lo < hi) {
        int mid = (lo + hi + 1) / 2;
        if (repeats(mid)) lo = mid;
        else hi = mid - 1;
    }
    cout << lo << '\n';
}
