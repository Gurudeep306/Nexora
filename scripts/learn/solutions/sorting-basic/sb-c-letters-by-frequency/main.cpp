#include <bits/stdc++.h>
using namespace std;

int main() {
    string s;
    cin >> s;
    int cnt[26] = {0}, first[26];
    fill(first, first + 26, INT_MAX);
    for (int i = 0; i < (int)s.size(); i++) {
        int c = s[i] - 'a';
        cnt[c]++;
        first[c] = min(first[c], i);
    }
    vector<int> letters;
    for (int c = 0; c < 26; c++) if (cnt[c]) letters.push_back(c);
    sort(letters.begin(), letters.end(), [&](int x, int y) {
        return cnt[x] != cnt[y] ? cnt[x] > cnt[y] : first[x] < first[y];
    });
    string out;
    for (int c : letters) out += string(cnt[c], char('a' + c));
    cout << out << '\n';
}
