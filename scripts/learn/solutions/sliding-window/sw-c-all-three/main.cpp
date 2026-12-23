#include <bits/stdc++.h>
using namespace std;

int main() {
    string s;
    cin >> s;
    int cnt[3] = {0, 0, 0}, l = 0;
    long long count = 0;
    for (int r = 0; r < (int)s.size(); r++) {
        cnt[s[r] - 'a']++;
        while (cnt[0] && cnt[1] && cnt[2]) cnt[s[l++] - 'a']--;
        count += l;                                  // starts 0..l-1 all contain a, b and c
    }
    cout << count << '\n';
}
