#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int q;
    cin >> q;
    map<long long, long long> booked;  // start -> end
    string out;
    while (q--) {
        long long s, e;
        cin >> s >> e;
        auto next = booked.lower_bound(s);  // first booking starting at or after s
        bool ok = true;
        if (next != booked.end() && next->first < e) ok = false;
        if (next != booked.begin() && prev(next)->second > s) ok = false;  // the one before must end by s
        if (ok) booked[s] = e;
        out += ok ? "YES\n" : "NO\n";
    }
    cout << out;
    return 0;
}
