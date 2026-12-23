#include <bits/stdc++.h>
using namespace std;

int main() {
    string s;
    cin >> s;
    int cnt[26] = {};
    for (char c : s) cnt[c - 'a']++;
    vector<int> order(26);
    iota(order.begin(), order.end(), 0);
    stable_sort(order.begin(), order.end(), [&](int x, int y) { return cnt[x] > cnt[y]; });  // stable keeps a..z for ties
    string out;
    for (int c : order) out.append(cnt[c], char('a' + c));
    cout << out << '\n';
}
