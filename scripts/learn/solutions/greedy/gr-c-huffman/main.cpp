#include <bits/stdc++.h>
using namespace std;

int main() {
    string s; cin >> s;
    long long cnt[26] = {};
    for (char c : s) cnt[c - 'a']++;
    priority_queue<long long, vector<long long>, greater<long long>> pq;
    for (long long c : cnt) if (c) pq.push(c);
    if (pq.size() == 1) { cout << s.size() << "\n"; return 0; }   // one letter: 1 bit each
    long long bits = 0;
    while (pq.size() > 1) {
        long long x = pq.top(); pq.pop();
        long long y = pq.top(); pq.pop();       // the two rarest groups
        bits += x + y;
        pq.push(x + y);
    }
    cout << bits << "\n";
}
