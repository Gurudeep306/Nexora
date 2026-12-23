#include <bits/stdc++.h>
using namespace std;

int main() {
    string s;
    cin >> s;
    int cnt[26] = {0};
    vector<char> q(s.size());
    int head = 0, tail = 0;                         // the queue is q[head .. tail-1]
    string out(s.size(), '#');
    for (size_t i = 0; i < s.size(); i++) {
        cnt[s[i] - 'a']++;
        q[tail++] = s[i];
        while (head < tail && cnt[q[head] - 'a'] > 1) head++;   // repeated: never unique again
        if (head < tail) out[i] = q[head];
    }
    puts(out.c_str());
}
