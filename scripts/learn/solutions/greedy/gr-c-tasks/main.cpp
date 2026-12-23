#include <bits/stdc++.h>
using namespace std;

int main() {
    string s; long long c;
    cin >> s >> c;
    long long cnt[26] = {};
    for (char ch : s) cnt[ch - 'A']++;
    long long m = *max_element(cnt, cnt + 26), k = count(cnt, cnt + 26, m);
    long long frames = (m - 1) * (c + 1) + k;           // shape set by the top letter
    cout << max((long long)s.size(), frames) << "\n";
}
