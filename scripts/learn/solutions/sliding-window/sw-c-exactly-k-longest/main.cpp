#include <bits/stdc++.h>
using namespace std;

int main() {
    int k;
    string s;
    cin >> k >> s;
    int cnt[26] = {0}, distinct = 0, l = 0, best = -1;
    for (int r = 0; r < (int)s.size(); r++) {
        if (cnt[s[r] - 'a']++ == 0) distinct++;
        while (distinct > k) if (--cnt[s[l++] - 'a'] == 0) distinct--;
        if (distinct == k) best = max(best, r - l + 1);   // longest "at most k" with exactly k
    }
    cout << best << '\n';
}
