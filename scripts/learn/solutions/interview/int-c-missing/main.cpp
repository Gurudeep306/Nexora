#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    long long n, sum = 0, x;
    cin >> n;
    for (long long i = 0; i < n; i++) { cin >> x; sum += x; }
    cout << n * (n + 1) / 2 - sum << '\n';   // the full 0..n sum minus what is there
}
