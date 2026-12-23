#include <bits/stdc++.h>
using namespace std;

int main() {
    int k;
    string s;
    cin >> k >> s;
    int n = s.size(), cnt[26] = {0}, distinct = 0, good = 0;
    for (int r = 0; r < n; r++) {
        if (cnt[s[r] - 'a']++ == 0) distinct++;
        if (r >= k && --cnt[s[r - k] - 'a'] == 0) distinct--;
        if (r >= k - 1 && distinct == k) good++;     // k letters, all different
    }
    cout << good << '\n';
}
