#include <bits/stdc++.h>
using namespace std;

int main() {
    string a, b;
    cin >> a >> b;
    int cnt[26] = {0};
    for (char c : a) cnt[c - 'a']++;
    for (char c : b) cnt[c - 'a']--;
    long long total = 0;
    for (int k = 0; k < 26; k++) total += abs(cnt[k]);
    cout << total << '\n';
}
