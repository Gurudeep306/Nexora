#include <bits/stdc++.h>
using namespace std;

int main() {
    string s;
    cin >> s;
    int n = s.size();
    long long total = 0;
    for (int c = 0; c < 2 * n - 1; c++) {              // centre: a letter or a gap
        int l = c / 2, r = l + c % 2;
        while (l >= 0 && r < n && s[l] == s[r]) {      // grow while the ends match
            total++;
            l--; r++;
        }
    }
    cout << total << "\n";
}
