#include <bits/stdc++.h>
using namespace std;

int main() {
    string a, b;
    cin >> a >> b;
    int cnt[26] = {0};
    for (char c : a) cnt[c - 'a']++;
    for (char c : b) cnt[c - 'a']--;
    bool ok = all_of(cnt, cnt + 26, [](int v) { return v == 0; });
    cout << (ok ? "YES" : "NO") << '\n';
}
