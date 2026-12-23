#include <bits/stdc++.h>
using namespace std;

int main() {
    int k;
    string s;
    cin >> k >> s;
    int cnt[26] = {0}, l = 0, best = 0;
    for (int r = 0; r < (int)s.size(); r++) {
        cnt[s[r] - 'A']++;
        while (r - l + 1 - *max_element(cnt, cnt + 26) > k) cnt[s[l++] - 'A']--;
        best = max(best, r - l + 1);                 // keep the most common letter, replace the rest
    }
    cout << best << '\n';
}
