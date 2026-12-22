#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    cin >> n;
    long long best = 0;
    int pos = 0;
    for (int i = 1; i <= n; i++) {
        long long x;
        cin >> x;
        if (i == 1 || x > best) {     // strictly larger: ties keep the first
            best = x;
            pos = i;
        }
    }
    cout << pos << "\n";
    return 0;
}
