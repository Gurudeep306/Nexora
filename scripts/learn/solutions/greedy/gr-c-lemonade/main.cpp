#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    int n; cin >> n;
    long long five = 0, ten = 0;
    bool ok = true;
    for (int i = 0; i < n; i++) {
        int x; cin >> x;
        if (!ok) continue;
        if (x == 5) five++;
        else if (x == 10) {
            if (five == 0) ok = false; else { five--; ten++; }
        } else {                                   // a 20: prefer 10 + 5
            if (ten > 0 && five > 0) { ten--; five--; }
            else if (five >= 3) five -= 3;
            else ok = false;
        }
    }
    cout << (ok ? "YES" : "NO") << "\n";
}
