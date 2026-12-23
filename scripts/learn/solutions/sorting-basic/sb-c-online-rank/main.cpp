#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    cin >> n;
    vector<long long> s;                               // sorted arrivals so far
    for (int t = 0; t < n; t++) {
        long long x;
        cin >> x;
        s.push_back(x);
        int j = (int)s.size() - 2;
        while (j >= 0 && s[j] > x) { s[j + 1] = s[j]; j--; }
        s[j + 1] = x;
        cout << j + 2 << (t + 1 < n ? ' ' : '\n');
    }
}
