#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int q;
    cin >> q;
    string out;
    while (q--) {
        long long x;
        cin >> x;
        long long r = (long long)sqrtl((long double)x);   // a guess, maybe off by one
        while (r > 0 && r * r > x) r--;                    // correct it with exact integers
        while ((r + 1) * (r + 1) <= x) r++;
        out += to_string(r) + "\n";
    }
    cout << out;
}
