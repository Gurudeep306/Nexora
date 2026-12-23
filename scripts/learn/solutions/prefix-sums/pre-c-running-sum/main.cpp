#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    cin >> n;
    long long run = 0;
    string out;
    for (int i = 0; i < n; i++) {
        long long x;
        cin >> x;
        run += x;                                   // the total so far
        out += to_string(run);
        out += (i + 1 < n ? ' ' : '\n');
    }
    cout << out;
}
