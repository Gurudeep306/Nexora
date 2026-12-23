#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    int n; cin >> n;
    vector<long long> h(n);
    for (auto &x : h) cin >> x;
    int L = 0, R = n - 1;
    long long lm = 0, rm = 0, water = 0;
    while (L < R) {
        if (h[L] < h[R]) {                 // the right holds a taller wall: leftMax decides
            lm = max(lm, h[L]);
            water += lm - h[L++];
        } else {                           // mirrored
            rm = max(rm, h[R]);
            water += rm - h[R--];
        }
    }
    cout << water << "\n";
}
