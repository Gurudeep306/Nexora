#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    cin >> n;
    long long prev = 0;
    string out;
    for (int i = 0; i < n; i++) {
        long long s;
        cin >> s;
        out += to_string(s - prev);                // a[i] = S[i] - S[i-1], with S[-1] = 0
        out += (i + 1 < n ? ' ' : '\n');
        prev = s;
    }
    cout << out;
}
