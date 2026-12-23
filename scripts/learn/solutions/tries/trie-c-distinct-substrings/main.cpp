#include <bits/stdc++.h>
using namespace std;

static int nxt[500505][26];                     // node 0 is the root

int main() {
    string s;
    cin >> s;
    int n = s.size(), size = 1;
    for (int i = 0; i < n; i++) {               // insert the suffix s[i ...]
        int cur = 0;
        for (int j = i; j < n; j++) {
            int c = s[j] - 'a';
            if (!nxt[cur][c]) nxt[cur][c] = size++;   // a new substring s[i .. j]
            cur = nxt[cur][c];
        }
    }
    cout << size - 1 << "\n";
}
