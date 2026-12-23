#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    int n; cin >> n;
    vector<long long> tails;                         // tails[L-1]: smallest end of a run of length L
    for (int i = 0; i < n; i++) {
        long long x; cin >> x;
        auto it = lower_bound(tails.begin(), tails.end(), x);   // first tail >= x
        if (it == tails.end()) tails.push_back(x);   // x makes a longer run
        else *it = x;                                // a smaller ending for that length
    }
    cout << tails.size() << "\n";
}
