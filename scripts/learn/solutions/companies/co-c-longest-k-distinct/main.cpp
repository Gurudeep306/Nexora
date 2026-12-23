#include <bits/stdc++.h>
using namespace std;

int main() {
    string s; int k; cin >> s >> k;
    int cnt[26] = {0}, distinct = 0, left = 0, best = 0;
    for (int right = 0; right < (int)s.size(); right++) {
        if (cnt[s[right] - 'a']++ == 0) distinct++;          // a new letter enters
        while (distinct > k)                                 // too many: shrink from the left
            if (--cnt[s[left++] - 'a'] == 0) distinct--;
        best = max(best, right - left + 1);
    }
    cout << best << "\n";
}
