#include <bits/stdc++.h>
using namespace std;

int main() {
    string w;
    cin >> w;
    int cnt[26] = {0};
    for (char ch : w) cnt[ch - 'a']++;
    vector<int> order;
    for (int c = 0; c < 26; c++) if (cnt[c]) order.push_back(c);
    sort(order.begin(), order.end(), [&](int x, int y) {
        if (cnt[x] != cnt[y]) return cnt[x] > cnt[y];
        return x < y;
    });
    string out;
    for (int c : order) out.append(cnt[c], char('a' + c));
    puts(out.c_str());
}
