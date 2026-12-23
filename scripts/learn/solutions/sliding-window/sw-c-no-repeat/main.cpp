#include <bits/stdc++.h>
using namespace std;

int main() {
    string s;
    cin >> s;
    int last[26];
    fill(last, last + 26, -1);
    int l = 0, best = 0;
    for (int r = 0; r < (int)s.size(); r++) {
        int c = s[r] - 'a';
        if (last[c] >= l) l = last[c] + 1;           // jump past the earlier copy
        last[c] = r;
        best = max(best, r - l + 1);
    }
    cout << best << '\n';
}
