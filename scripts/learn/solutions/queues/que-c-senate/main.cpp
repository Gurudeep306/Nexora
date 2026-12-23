#include <bits/stdc++.h>
using namespace std;

int main() {
    string s;
    cin >> s;
    int n = s.size();
    queue<int> r, d;                         // turn positions of each party
    for (int i = 0; i < n; i++) (s[i] == 'R' ? r : d).push(i);
    while (!r.empty() && !d.empty()) {
        int a = r.front(), b = d.front();
        r.pop(); d.pop();
        if (a < b) r.push(a + n);            // R acts first and bans b; a acts again next round
        else d.push(b + n);
    }
    puts(r.empty() ? "Dire" : "Radiant");
}
