#include <bits/stdc++.h>
using namespace std;

int main() {
    string s;
    cin >> s;
    int n = s.size(), kinds = 0, cnt[26] = {0}, seen[26] = {0};
    for (char c : s) if (!seen[c - 'a']++) kinds++;
    int have = 0, l = 0, best = n;
    for (int r = 0; r < n; r++) {
        if (cnt[s[r] - 'a']++ == 0) have++;
        while (have == kinds) {                      // every letter of s is inside: shrink
            best = min(best, r - l + 1);
            if (--cnt[s[l++] - 'a'] == 0) have--;
        }
    }
    cout << best << '\n';
}
